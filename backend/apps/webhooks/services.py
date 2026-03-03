import hashlib
import hmac
import json
import logging
import time

from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .models import Webhook, WebhookLog

logger = logging.getLogger(__name__)


class WebhookRateThrottle(AnonRateThrottle):
    rate = '500/minute'


def verify_signature(secret: str, payload: bytes, signature: str) -> bool:
    """
    Verify HMAC-SHA256 signature using constant-time comparison.
    """
    if not signature:
        return False

    computed = hmac.new(
        secret.encode('utf-8'),
        payload,
        hashlib.sha256,
    ).hexdigest()

    # Constant-time comparison to prevent timing attacks
    return hmac.compare_digest(computed, signature)


def get_client_ip(request):
    """Extract client IP from request, handling proxied requests."""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0].strip()
    x_real_ip = request.META.get('HTTP_X_REAL_IP')
    if x_real_ip:
        return x_real_ip
    return request.META.get('REMOTE_ADDR')


def extract_headers(request):
    """Extract relevant HTTP headers from the request."""
    headers = {}
    for key, value in request.META.items():
        if key.startswith('HTTP_'):
            header_name = key[5:].replace('_', '-').title()
            headers[header_name] = value
        elif key in ('CONTENT_TYPE', 'CONTENT_LENGTH'):
            header_name = key.replace('_', '-').title()
            headers[header_name] = value
    return headers


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([WebhookRateThrottle])
def receive_webhook(request, user_id, webhook_id):
    """
    Public endpoint to receive webhook requests.
    Logs every request regardless of signature validity.
    """
    start_time = time.time()

    # Validate payload size
    max_size = settings.PAYLOAD_MAX_SIZE_KB * 1024
    if request.body and len(request.body) > max_size:
        return Response(
            {'error': 'Payload too large'},
            status=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
        )

    # Look up webhook
    try:
        webhook = Webhook.objects.select_related('user').get(
            id=webhook_id,
            user_id=user_id,
        )
    except (Webhook.DoesNotExist, ValueError):
        return Response(
            {'error': 'Webhook not found'},
            status=status.HTTP_404_NOT_FOUND,
        )

    # Check webhook status
    is_active = webhook.status == Webhook.Status.ACTIVE
    response_status_code = status.HTTP_200_OK

    # Get signature and verify
    signature = request.META.get('HTTP_X_WEBHOOK_SIGNATURE', '')
    signature_valid = verify_signature(webhook.secret, request.body, signature)

    # Parse payload
    raw_payload = request.body.decode('utf-8', errors='replace')
    payload_json = None
    try:
        payload_json = json.loads(raw_payload) if raw_payload else None
    except (json.JSONDecodeError, ValueError):
        pass

    # Compute processing time
    processing_time = (time.time() - start_time) * 1000

    if not is_active:
        response_status_code = status.HTTP_410_GONE

    # Log the request (ALWAYS log, even on failure)
    try:
        WebhookLog.objects.create(
            webhook=webhook,
            headers=extract_headers(request),
            payload=raw_payload,
            payload_json=payload_json,
            signature_valid=signature_valid,
            signature_header=signature,
            method=request.method,
            ip_address=get_client_ip(request),
            content_type=request.content_type or '',
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            response_status=response_status_code,
            processing_time_ms=round(processing_time, 2),
        )
    except Exception as e:
        logger.error(f"Failed to log webhook request: {e}")

    if not is_active:
        return Response(
            {'status': 'webhook_inactive', 'message': 'This webhook is currently disabled.'},
            status=status.HTTP_410_GONE,
        )

    return Response({
        'status': 'received',
        'signature_valid': signature_valid,
        'message': 'Webhook received and logged successfully.',
    })
