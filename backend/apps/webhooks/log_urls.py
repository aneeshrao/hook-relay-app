from django.urls import path
from . import views

urlpatterns = [
    path('<uuid:id>/', views.WebhookLogDetailView.as_view(), name='log-detail'),
]
