# This will make sure the app is always imported
from dualkhata.celery import app as celery_app

__all__ = ("celery_app",)
