from django.apps import AppConfig


class AccountsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "dualkhata.accounts"
    verbose_name = "Accounts"

    def ready(self) -> None:
        import dualkhata.accounts.signals  # noqa: F401

