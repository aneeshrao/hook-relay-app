from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/webhooks/', include('apps.webhooks.api_urls')),
    path('api/logs/', include('apps.webhooks.log_urls')),
    path('webhooks/', include('apps.webhooks.public_urls')),
]
