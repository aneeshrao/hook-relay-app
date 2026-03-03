from rest_framework import viewsets, status, permissions, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import Webhook, WebhookLog
from .serializers import (
    WebhookSerializer,
    WebhookListSerializer,
    WebhookLogSerializer,
    WebhookLogListSerializer,
)


class IsOwner(permissions.BasePermission):
    """Only allow owners of a webhook to access it."""

    def has_object_permission(self, request, view, obj):
        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'webhook'):
            return obj.webhook.user == request.user
        return False


class WebhookViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for webhooks.
    Users can only manage their own webhooks.
    """
    permission_classes = [permissions.IsAuthenticated, IsOwner]
    lookup_field = 'id'

    def get_serializer_class(self):
        if self.action == 'list':
            return WebhookListSerializer
        return WebhookSerializer

    def get_queryset(self):
        return Webhook.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        webhook = serializer.save()
        return Response({
            'success': True,
            'message': 'Webhook created successfully.',
            'data': WebhookSerializer(webhook, context={'request': request}).data,
        }, status=status.HTTP_201_CREATED)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'data': serializer.data,
        })

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({
            'success': True,
            'data': serializer.data,
        })

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'success': True,
            'message': 'Webhook updated successfully.',
            'data': serializer.data,
        })

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response({
            'success': True,
            'message': 'Webhook deleted successfully.',
        }, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='rotate-secret')
    def rotate_secret(self, request, id=None):
        """Generate a new secret for the webhook."""
        webhook = self.get_object()
        webhook.secret = Webhook.generate_secret()
        webhook.save(update_fields=['secret', 'updated_at'])
        return Response({
            'success': True,
            'message': 'Secret rotated successfully.',
            'data': {
                'secret': webhook.secret,
            },
        })

    @action(detail=True, methods=['get'], url_path='logs')
    def logs(self, request, id=None):
        """Get all logs for a specific webhook."""
        webhook = self.get_object()
        logs = WebhookLog.objects.filter(webhook=webhook)

        # Filter by signature validity
        sig_valid = request.query_params.get('signature_valid')
        if sig_valid is not None:
            logs = logs.filter(signature_valid=sig_valid.lower() == 'true')

        page = self.paginate_queryset(logs)
        if page is not None:
            serializer = WebhookLogListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = WebhookLogListSerializer(logs, many=True)
        return Response({
            'success': True,
            'data': serializer.data,
        })

    @action(detail=True, methods=['get'], url_path='stats')
    def stats(self, request, id=None):
        """Get statistics for a specific webhook."""
        webhook = self.get_object()
        logs = webhook.logs.all()

        total = logs.count()
        successful = logs.filter(signature_valid=True).count()
        failed = logs.filter(signature_valid=False).count()

        # Get recent activity (last 30 days)
        from django.utils import timezone
        from datetime import timedelta
        thirty_days_ago = timezone.now() - timedelta(days=30)
        recent_logs = logs.filter(created_at__gte=thirty_days_ago)

        avg_processing_time = recent_logs.exclude(
            processing_time_ms__isnull=True
        ).aggregate(
            avg=models.Avg('processing_time_ms')
        )['avg']

        return Response({
            'success': True,
            'data': {
                'total_requests': total,
                'successful_requests': successful,
                'failed_requests': failed,
                'success_rate': round((successful / total * 100), 2) if total > 0 else 0,
                'avg_processing_time_ms': round(avg_processing_time, 2) if avg_processing_time else 0,
                'last_30_days_requests': recent_logs.count(),
            },
        })


class WebhookLogDetailView(generics.RetrieveAPIView):
    """Get detailed view of a single webhook log entry."""
    serializer_class = WebhookLogSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwner]
    lookup_field = 'id'

    def get_queryset(self):
        return WebhookLog.objects.filter(webhook__user=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({
            'success': True,
            'data': serializer.data,
        })


# Import models for the stats action
from django.db import models
