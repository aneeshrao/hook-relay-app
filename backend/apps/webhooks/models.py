import uuid
import secrets
from django.db import models
from django.conf import settings


class Webhook(models.Model):
    """Represents a webhook endpoint created by a user."""

    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        INACTIVE = 'inactive', 'Inactive'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='webhooks',
    )
    secret = models.CharField(max_length=128)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'webhooks'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
        ]

    def __str__(self):
        return f"{self.name} ({self.id})"

    def save(self, *args, **kwargs):
        if not self.secret:
            self.secret = self.generate_secret()
        super().save(*args, **kwargs)

    @staticmethod
    def generate_secret():
        """Generate a cryptographically secure secret."""
        return secrets.token_hex(32)

    @property
    def webhook_url(self):
        base = settings.WEBHOOK_BASE_URL.rstrip('/')
        return f"{base}/webhooks/{self.user_id}/{self.id}/"

    @property
    def total_requests(self):
        return self.logs.count()

    @property
    def successful_requests(self):
        return self.logs.filter(signature_valid=True).count()

    @property
    def failed_requests(self):
        return self.logs.filter(signature_valid=False).count()


class WebhookLog(models.Model):
    """Stores every incoming webhook request for inspection."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    webhook = models.ForeignKey(
        Webhook,
        on_delete=models.CASCADE,
        related_name='logs',
    )
    headers = models.JSONField(default=dict)
    payload = models.TextField(default='')
    payload_json = models.JSONField(null=True, blank=True)
    signature_valid = models.BooleanField(default=False)
    signature_header = models.CharField(max_length=512, blank=True, default='')
    method = models.CharField(max_length=10, default='POST')
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    content_type = models.CharField(max_length=255, blank=True, default='')
    user_agent = models.CharField(max_length=512, blank=True, default='')
    response_status = models.IntegerField(default=200)
    processing_time_ms = models.FloatField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = 'webhook_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['webhook', '-created_at']),
            models.Index(fields=['-created_at']),
        ]

    def __str__(self):
        return f"Log {self.id} - {self.webhook.name}"

    @property
    def payload_preview(self):
        """Return first 200 characters of payload."""
        if self.payload:
            return self.payload[:200]
        return ''
