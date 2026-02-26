/**
 * PaymentModal — JazzCash / Easypaisa / Bank Transfer checkout modal.
 */
import { useState } from "react";
import { X, Smartphone, Building2, CreditCard, Loader2 } from "lucide-react";

const METHODS = [
    { id: "jazzcash", label: "JazzCash", icon: Smartphone, color: "text-red-500" },
    { id: "easypaisa", label: "Easypaisa", icon: Smartphone, color: "text-green-600" },
    { id: "bank_transfer", label: "Bank Transfer", icon: Building2, color: "text-blue-600" },
];

export default function PaymentModal({ isOpen, onClose, amount, description, onConfirm }) {
    const [method, setMethod] = useState("jazzcash");
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handlePay = async () => {
        setLoading(true);
        try {
            await onConfirm(method);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Complete Payment</h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-5">
                    {/* Amount */}
                    <div className="text-center bg-brand-50 dark:bg-brand-950 rounded-xl py-4">
                        <p className="text-sm text-brand-600 font-medium mb-1">{description}</p>
                        <p className="text-4xl font-bold text-brand-700 dark:text-brand-400">
                            Rs. {Number(amount).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">PKR — One-time or recurring</p>
                    </div>

                    {/* Payment method selection */}
                    <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            Select Payment Method
                        </p>
                        <div className="grid grid-cols-3 gap-3">
                            {METHODS.map(({ id, label, icon: Icon, color }) => (
                                <button
                                    key={id}
                                    onClick={() => setMethod(id)}
                                    className={`flex flex-col items-center gap-2 rounded-xl border-2 p-3 text-xs font-medium transition-all
                    ${method === id
                                            ? "border-brand-500 bg-brand-50 dark:bg-brand-950 text-brand-700"
                                            : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                                        }`}
                                >
                                    <Icon size={22} className={method === id ? "text-brand-600" : color} />
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Bank details (conditional) */}
                    {method === "bank_transfer" && (
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-sm space-y-1.5">
                            <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Bank Transfer Details</p>
                            <p><span className="text-gray-500">Bank:</span> HBL</p>
                            <p><span className="text-gray-500">Account:</span> DualKhata Technologies</p>
                            <p><span className="text-gray-500">IBAN:</span> PK36HABB0000000000000000</p>
                            <p className="text-amber-600 text-xs mt-2">
                                ℹ️ Send payment receipt to billing@dualkhata.com for manual activation (1-2 business days).
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 pb-6">
                    <button
                        onClick={handlePay}
                        disabled={loading}
                        className="btn-primary w-full py-3 text-base"
                    >
                        {loading ? (
                            <><Loader2 size={18} className="animate-spin" /> Processing...</>
                        ) : method === "bank_transfer" ? (
                            "I've Made the Transfer"
                        ) : (
                            `Pay Rs. ${Number(amount).toLocaleString()} via ${METHODS.find(m => m.id === method)?.label}`
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
