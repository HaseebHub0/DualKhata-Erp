"""Business logic services for the subscriptions app."""
from __future__ import annotations

from datetime import timedelta
from decimal import Decimal

from django.utils import timezone

from dualkhata.accounts.models import Organization
from .constants import MODULE_MAP, TRIAL_DAYS, ANNUAL_DISCOUNT_PCT
from .models import CompanyModule, Invoice, Plan, PlanModule, Subscription


class SubscriptionService:
    """Handles subscription lifecycle: trial, upgrade, cancel, renewal."""

    @staticmethod
    def activate_trial(organization: Organization, plan: Plan) -> Subscription:
        """Create a 14-day trial subscription for a newly registered org."""
        now = timezone.now()
        sub, _ = Subscription.objects.update_or_create(
            organization=organization,
            defaults=dict(
                plan=plan,
                status=Subscription.Status.TRIAL,
                trial_ends_at=now + timedelta(days=TRIAL_DAYS),
                current_period_start=now,
                current_period_end=now + timedelta(days=TRIAL_DAYS),
                billing_cycle=Subscription.BillingCycle.MONTHLY,
                amount=Decimal("0.00"),
                auto_renew=False,
            ),
        )
        # Activate plan modules for trial
        ModuleService.sync_plan_modules(organization, plan)
        return sub

    @staticmethod
    def upgrade(
        organization: Organization,
        new_plan: Plan,
        billing_cycle: str,
        invoice: Invoice,
    ) -> Subscription:
        """Switch organization to a new plan after payment confirmation."""
        now = timezone.now()
        if billing_cycle == Subscription.BillingCycle.ANNUAL:
            period_end = now + timedelta(days=365)
            amount = new_plan.price_annual
        else:
            period_end = now + timedelta(days=30)
            amount = new_plan.price_monthly

        sub, _ = Subscription.objects.update_or_create(
            organization=organization,
            defaults=dict(
                plan=new_plan,
                billing_cycle=billing_cycle,
                status=Subscription.Status.ACTIVE,
                trial_ends_at=None,
                current_period_start=now,
                current_period_end=period_end,
                auto_renew=True,
                amount=amount,
                cancelled_at=None,
            ),
        )

        # Update active modules based on new plan
        ModuleService.sync_plan_modules(organization, new_plan)

        # Link invoice to subscription
        invoice.subscription = sub
        invoice.status = Invoice.Status.PAID
        invoice.paid_at = now
        invoice.save(update_fields=["subscription", "status", "paid_at"])

        return sub

    @staticmethod
    def cancel(organization: Organization) -> Subscription:
        """Mark subscription as cancelled (access remains until period end)."""
        sub = Subscription.objects.get(organization=organization)
        sub.status = Subscription.Status.CANCELLED
        sub.auto_renew = False
        sub.cancelled_at = timezone.now()
        sub.save(update_fields=["status", "auto_renew", "cancelled_at"])
        return sub

    @staticmethod
    def get_current(organization: Organization) -> Subscription | None:
        return (
            Subscription.objects.filter(organization=organization)
            .select_related("plan")
            .order_by("-created_at")
            .first()
        )


class ModuleService:
    """Manages per-organization module access."""

    @staticmethod
    def get_active_codes(organization: Organization) -> list[str]:
        """Returns list of active module codes for this org."""
        return list(
            CompanyModule.objects.filter(
                organization=organization,
                is_active=True,
            ).values_list("module_code", flat=True)
        )

    @staticmethod
    def sync_plan_modules(organization: Organization, plan: Plan) -> None:
        """Activate modules included in the plan. Does not deactivate add-ons."""
        included = PlanModule.objects.filter(plan=plan, is_included=True).values_list(
            "module_code", flat=True
        )
        for code in included:
            CompanyModule.objects.update_or_create(
                organization=organization,
                module_code=code,
                defaults=dict(
                    is_active=True,
                    is_addon=False,
                    activated_at=timezone.now(),
                    expires_at=None,
                ),
            )

    @staticmethod
    def activate_addon(
        organization: Organization,
        module_code: str,
        invoice: Invoice,
        expires_at=None,
    ) -> CompanyModule:
        """Activate an add-on module after payment confirmation."""
        cm, _ = CompanyModule.objects.update_or_create(
            organization=organization,
            module_code=module_code,
            defaults=dict(
                is_active=True,
                is_addon=True,
                activated_at=timezone.now(),
                expires_at=expires_at,
            ),
        )
        invoice.status = Invoice.Status.PAID
        invoice.paid_at = timezone.now()
        invoice.save(update_fields=["status", "paid_at"])
        return cm

    @staticmethod
    def has_access(organization: Organization, module_code: str) -> bool:
        return CompanyModule.objects.filter(
            organization=organization,
            module_code=module_code,
            is_active=True,
        ).exists()
