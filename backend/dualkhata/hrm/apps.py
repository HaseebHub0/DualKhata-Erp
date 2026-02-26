"""HRM app configuration."""
from django.apps import AppConfig


class HrmConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "dualkhata.hrm"
    label = "hrm"
    verbose_name = "Human Resources"
