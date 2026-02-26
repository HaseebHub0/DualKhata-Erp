"""Finance app configuration."""
from django.apps import AppConfig


class FinanceConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "dualkhata.finance"
    label = "finance"
    verbose_name = "Finance"

    def ready(self):
        import dualkhata.finance.signals
