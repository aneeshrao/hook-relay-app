from django.contrib import admin
from .models import Webhook, WebhookLog


@admin.register(Webhook)
class WebhookAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'status', 'total_requests', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('name', 'user__email', 'id')
    readonly_fields = ('id', 'secret', 'webhook_url', 'total_requests', 'created_at', 'updated_at')
    raw_id_fields = ('user',)

    fieldsets = (
        (None, {'fields': ('id', 'name', 'description', 'user', 'status')}),
        ('Security', {'fields': ('secret', 'webhook_url')}),
        ('Metadata', {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(WebhookLog)
class WebhookLogAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'webhook', 'method', 'signature_valid',
        'ip_address', 'response_status', 'created_at',
    )
    list_filter = ('signature_valid', 'method', 'response_status', 'created_at')
    search_fields = ('webhook__name', 'ip_address', 'payload')
    readonly_fields = (
        'id', 'webhook', 'headers', 'payload', 'payload_json',
        'signature_valid', 'signature_header', 'method',
        'ip_address', 'content_type', 'user_agent',
        'response_status', 'processing_time_ms', 'created_at',
    )
    raw_id_fields = ('webhook',)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
