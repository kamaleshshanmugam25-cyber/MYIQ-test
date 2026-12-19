from django.urls import path
from .views import CreatePaymentView, PaymentConfigView, PaymentWebhookView, VerifyPaymentView

urlpatterns = [
    path('config/', PaymentConfigView.as_view(), name='payment-config'),
    path('create/', CreatePaymentView.as_view(), name='payment-create'),
    path('verify/', VerifyPaymentView.as_view(), name='payment-verify'),
    path('webhook/', PaymentWebhookView.as_view(), name='payment-webhook'),
]
