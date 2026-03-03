from django.urls import path
from .services import receive_webhook

urlpatterns = [
    path('<uuid:user_id>/<uuid:webhook_id>/', receive_webhook, name='webhook-receive'),
]
