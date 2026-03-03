from rest_framework import serializers
from .models import Webhook, WebhookLog


class WebhookSerializer(serializers.ModelSerializer):
    webhook_url = serializers.ReadOnlyField()
    total_requests = serializers.ReadOnlyField()
    successful_requests = serializers.ReadOnlyField()
    failed_requests = serializers.ReadOnlyField()

    class Meta:
        model = Webhook
        fields = (
            'id', 'name', 'description', 'secret', 'status',
            'webhook_url', 'total_requests', 'successful_requests',
            'failed_requests', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'secret', 'created_at', 'updated_at')

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class WebhookListSerializer(serializers.ModelSerializer):
    """Lighter serializer for list views."""
    webhook_url = serializers.ReadOnlyField()
    total_requests = serializers.ReadOnlyField()
    successful_requests = serializers.ReadOnlyField()
    failed_requests = serializers.ReadOnlyField()

    class Meta:
        model = Webhook
        fields = (
            'id', 'name', 'description', 'status', 'webhook_url',
            'total_requests', 'successful_requests', 'failed_requests',
            'created_at', 'updated_at',
        )


class WebhookLogSerializer(serializers.ModelSerializer):
    payload_preview = serializers.ReadOnlyField()

    class Meta:
        model = WebhookLog
        fields = (
            'id', 'webhook', 'headers', 'payload', 'payload_json',
            'signature_valid', 'signature_header', 'method',
            'ip_address', 'content_type', 'user_agent',
            'response_status', 'processing_time_ms',
            'payload_preview', 'created_at',
        )
        read_only_fields = fields


class WebhookLogListSerializer(serializers.ModelSerializer):
    """Lighter serializer for log list views."""
    payload_preview = serializers.ReadOnlyField()

    class Meta:
        model = WebhookLog
        fields = (
            'id', 'signature_valid', 'method', 'ip_address',
            'content_type', 'response_status', 'processing_time_ms',
            'payload_preview', 'created_at',
        )
