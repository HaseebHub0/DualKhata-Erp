"""Manufacturing app configuration."""
from django.apps import AppConfig


class ManufacturingConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "dualkhata.manufacturing"
    label = "manufacturing"
    verbose_name = "Manufacturing"
