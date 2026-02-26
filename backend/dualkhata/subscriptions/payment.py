"""JazzCash and Easypaisa payment gateway integration."""
from __future__ import annotations

import hashlib
import hmac
import os
import uuid
from datetime import datetime
from decimal import Decimal


# ── JazzCash ───────────────────────────────────────────────────────────────────

JAZZCASH_MERCHANT_ID = os.getenv("JAZZCASH_MERCHANT_ID", "")
JAZZCASH_PASSWORD = os.getenv("JAZZCASH_PASSWORD", "")
JAZZCASH_INTEGRITY_SALT = os.getenv("JAZZCASH_INTEGRITY_SALT", "")
JAZZCASH_API_URL = os.getenv(
    "JAZZCASH_API_URL",
    "https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/",
)


def _jazzcash_hash(data: dict, salt: str) -> str:
    """Compute HMAC-SHA256 hash of sorted key=value pairs."""
    sorted_values = "&".join(
        str(v) for k, v in sorted(data.items()) if k != "pp_SecureHash"
    )
    hashed = hmac.new(salt.encode(), sorted_values.encode(), hashlib.sha256).hexdigest()
    return hashed.upper()


class JazzCashService:
    """Handles JazzCash redirect-based payment flow."""

    @staticmethod
    def build_payment_payload(
        amount_pkr: Decimal,
        description: str,
        return_url: str,
        invoice_number: str,
    ) -> dict:
        """Build the POST payload to redirect to JazzCash."""
        txn_ref = f"T-{invoice_number}"
        txn_date = datetime.now().strftime("%Y%m%d%H%M%S")
        expiry = datetime.now().replace(
            hour=23, minute=59, second=59
        ).strftime("%Y%m%d%H%M%S")
        amount_str = str(int(amount_pkr * 100))  # JazzCash expects paise

        payload = {
            "pp_Version": "1.1",
            "pp_TxnType": "MWALLET",
            "pp_Language": "EN",
            "pp_MerchantID": JAZZCASH_MERCHANT_ID,
            "pp_Password": JAZZCASH_PASSWORD,
            "pp_TxnRefNo": txn_ref,
            "pp_Amount": amount_str,
            "pp_TxnCurrency": "PKR",
            "pp_TxnDateTime": txn_date,
            "pp_BillReference": invoice_number,
            "pp_Description": description[:100],
            "pp_TxnExpiryDateTime": expiry,
            "pp_ReturnURL": return_url,
        }
        payload["pp_SecureHash"] = _jazzcash_hash(payload, JAZZCASH_INTEGRITY_SALT)
        return {
            "gateway_url": JAZZCASH_API_URL,
            "payload": payload,
        }

    @staticmethod
    def verify_callback(post_data: dict) -> bool:
        """Verify HMAC hash from JazzCash callback POST data."""
        received_hash = post_data.get("pp_SecureHash", "")
        expected_hash = _jazzcash_hash(post_data, JAZZCASH_INTEGRITY_SALT)
        return hmac.compare_digest(received_hash.upper(), expected_hash.upper())

    @staticmethod
    def is_successful(post_data: dict) -> bool:
        return post_data.get("pp_ResponseCode") == "000"


# ── Easypaisa ─────────────────────────────────────────────────────────────────

EASYPAISA_STORE_ID = os.getenv("EASYPAISA_STORE_ID", "")
EASYPAISA_STORE_PASSWORD = os.getenv("EASYPAISA_STORE_PASSWORD", "")
EASYPAISA_API_URL = os.getenv(
    "EASYPAISA_API_URL",
    "https://easypaisa.com.pk/easypay/",
)


class EasypaisaService:
    """Handles Easypaisa redirect-based payment flow."""

    @staticmethod
    def build_payment_payload(
        amount_pkr: Decimal,
        description: str,
        return_url: str,
        invoice_number: str,
    ) -> dict:
        """Build the POST payload to redirect to Easypaisa."""
        payload = {
            "storeId": EASYPAISA_STORE_ID,
            "amount": str(amount_pkr),
            "postBackURL": return_url,
            "orderRefNum": invoice_number,
            "autoRedirect": 0,
            "paymentMethod": "InitialRequest",
            "userName": EASYPAISA_STORE_ID,
            "password": EASYPAISA_STORE_PASSWORD,
            "merchantPaymentMethod": "MA",
            "description": description[:100],
        }
        return {
            "gateway_url": EASYPAISA_API_URL,
            "payload": payload,
        }

    @staticmethod
    def is_successful(response_data: dict) -> bool:
        return response_data.get("responseCode") == "0000"
