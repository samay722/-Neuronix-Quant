"""
Celery application and task definitions for Neuronix Quant.
Handles background processing: alert checks, portfolio updates, report generation.
"""
from celery import Celery
import os

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "neuronix",
    broker=REDIS_URL,
    backend=REDIS_URL,
    include=["app.workers.tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    result_expires=3600,
    beat_schedule={
        # Check all active alerts every 5 minutes
        "check-price-alerts": {
            "task": "app.workers.tasks.check_all_alerts",
            "schedule": 300.0,
        },
        # Refresh market overview every minute
        "refresh-market-overview": {
            "task": "app.workers.tasks.refresh_market_data",
            "schedule": 60.0,
        },
    },
)
