import hashlib
import hmac
import json
import os
import razorpay
import stripe
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from certificates.services import get_or_create_certificate
from dashboard.models import WebsiteSettings
from results.models import TestResult
from results.views import _can_access_result
from .models import Payment


class PaymentConfigView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        settings_obj = WebsiteSettings.objects.first()
        return Response(
            {
                'certificate_is_paid': settings_obj.certificate_is_paid if settings_obj else False,
                'price_usd': str(settings_obj.certificate_price_usd if settings_obj else '9.99'),
                'price_inr': str(settings_obj.certificate_price_inr if settings_obj else '499.00'),
                'razorpay_enabled': bool(os.getenv('RAZORPAY_KEY_ID') and os.getenv('RAZORPAY_KEY_SECRET')),
                'stripe_enabled': bool(os.getenv('STRIPE_SECRET_KEY')),
            }
        )


class CreatePaymentView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        result_id = request.data.get('result_id')
        gateway = (request.data.get('gateway') or 'stripe').lower()
        result = get_object_or_404(TestResult, pk=result_id)

        if not _can_access_result(request, result):
            return Response({'detail': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)

        if result.is_premium_unlocked:
            return Response({'detail': 'Premium report is already unlocked.'}, status=status.HTTP_200_OK)

        settings_obj = WebsiteSettings.objects.first()
        if not settings_obj or not settings_obj.certificate_is_paid:
            result.is_premium_unlocked = True
            result.save(update_fields=['is_premium_unlocked'])
            get_or_create_certificate(result)
            return Response({'unlocked': True, 'free': True})

        if gateway == 'razorpay':
            key_id = os.getenv('RAZORPAY_KEY_ID')
            key_secret = os.getenv('RAZORPAY_KEY_SECRET')
            if not key_id or not key_secret:
                return Response(
                    {'detail': 'Razorpay credentials are not configured on the server.'},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
            amount_inr = settings_obj.certificate_price_inr
            client = razorpay.Client(auth=(key_id, key_secret))
            order = client.order.create(
                {
                    'amount': int(amount_inr * 100),
                    'currency': 'INR',
                    'receipt': f'myiq_{str(result.id)[:16]}',
                }
            )
            payment = Payment.objects.create(
                user=request.user if request.user.is_authenticated else None,
                result=result,
                gateway='razorpay',
                amount=amount_inr,
                currency='INR',
                gateway_order_id=order['id'],
            )
            return Response(
                {
                    'payment_id': str(payment.id),
                    'gateway': 'razorpay',
                    'order_id': order['id'],
                    'amount': order['amount'],
                    'currency': 'INR',
                    'key_id': key_id,
                },
                status=status.HTTP_201_CREATED,
            )

        if gateway == 'stripe':
            secret_key = os.getenv('STRIPE_SECRET_KEY')
            if not secret_key:
                return Response(
                    {'detail': 'Stripe credentials are not configured on the server.'},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
            stripe.api_key = secret_key
            amount_usd = settings_obj.certificate_price_usd
            intent = stripe.PaymentIntent.create(
                amount=int(amount_usd * 100),
                currency='usd',
                metadata={'result_id': str(result.id)},
            )
            payment = Payment.objects.create(
                user=request.user if request.user.is_authenticated else None,
                result=result,
                gateway='stripe',
                amount=amount_usd,
                currency='USD',
                gateway_order_id=intent['id'],
            )
            return Response(
                {
                    'payment_id': str(payment.id),
                    'gateway': 'stripe',
                    'client_secret': intent['client_secret'],
                    'payment_intent_id': intent['id'],
                    'amount': int(amount_usd * 100),
                    'currency': 'USD',
                },
                status=status.HTTP_201_CREATED,
            )

        return Response({'detail': 'Unsupported payment gateway.'}, status=status.HTTP_400_BAD_REQUEST)


class VerifyPaymentView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        gateway = (request.data.get('gateway') or '').lower()

        if gateway == 'razorpay':
            order_id = request.data.get('razorpay_order_id', '')
            payment_id = request.data.get('razorpay_payment_id', '')
            signature = request.data.get('razorpay_signature', '')
            key_secret = os.getenv('RAZORPAY_KEY_SECRET', '')

            payment = get_object_or_404(Payment, gateway='razorpay', gateway_order_id=order_id)
            expected = hmac.new(
                key_secret.encode('utf-8'),
                f'{order_id}|{payment_id}'.encode('utf-8'),
                hashlib.sha256,
            ).hexdigest()

            if not key_secret or not hmac.compare_digest(expected, signature):
                payment.status = 'failed'
                payment.save(update_fields=['status', 'updated_at'])
                return Response({'detail': 'Invalid Razorpay signature.'}, status=status.HTTP_400_BAD_REQUEST)

            payment.status = 'paid'
            payment.gateway_payment_id = payment_id
            payment.gateway_signature = signature
            payment.save()
            payment.result.is_premium_unlocked = True
            payment.result.save(update_fields=['is_premium_unlocked'])
            get_or_create_certificate(payment.result)
            return Response({'verified': True, 'result_id': str(payment.result_id)})

        if gateway == 'stripe':
            intent_id = request.data.get('payment_intent_id', '')
            secret_key = os.getenv('STRIPE_SECRET_KEY', '')
            if not secret_key:
                return Response({'detail': 'Stripe not configured.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

            payment = get_object_or_404(Payment, gateway='stripe', gateway_order_id=intent_id)
            stripe.api_key = secret_key
            intent = stripe.PaymentIntent.retrieve(intent_id)
            if intent.get('status') != 'succeeded':
                return Response({'detail': 'Payment has not succeeded.'}, status=status.HTTP_400_BAD_REQUEST)

            payment.status = 'paid'
            payment.gateway_payment_id = intent['id']
            payment.save()
            payment.result.is_premium_unlocked = True
            payment.result.save(update_fields=['is_premium_unlocked'])
            get_or_create_certificate(payment.result)
            return Response({'verified': True, 'result_id': str(payment.result_id)})

        return Response({'detail': 'Unsupported gateway.'}, status=status.HTTP_400_BAD_REQUEST)


class PaymentWebhookView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        # Razorpay webhook signature check
        rzp_sig = request.headers.get('X-Razorpay-Signature')
        if rzp_sig:
            secret = os.getenv('RAZORPAY_WEBHOOK_SECRET', '')
            if not secret:
                return Response({'detail': 'Webhook secret not configured.'}, status=status.HTTP_400_BAD_REQUEST)
            expected = hmac.new(secret.encode('utf-8'), request.body, hashlib.sha256).hexdigest()
            if not hmac.compare_digest(expected, rzp_sig):
                return Response({'detail': 'Invalid signature.'}, status=status.HTTP_400_BAD_REQUEST)
            payload = json.loads(request.body.decode('utf-8'))
            if payload.get('event') == 'payment.captured':
                entity = payload['payload']['payment']['entity']
                payment = Payment.objects.filter(gateway_order_id=entity.get('order_id')).first()
                if payment:
                    payment.status = 'paid'
                    payment.gateway_payment_id = entity.get('id', '')
                    payment.save()
                    payment.result.is_premium_unlocked = True
                    payment.result.save(update_fields=['is_premium_unlocked'])
                    get_or_create_certificate(payment.result)
            return Response({'received': True})

        # Stripe webhook signature check
        stripe_sig = request.headers.get('Stripe-Signature')
        if stripe_sig:
            wh_secret = os.getenv('STRIPE_WEBHOOK_SECRET', '')
            if not wh_secret:
                return Response({'detail': 'Stripe webhook secret not configured.'}, status=status.HTTP_400_BAD_REQUEST)
            try:
                event = stripe.Webhook.construct_event(request.body, stripe_sig, wh_secret)
            except Exception:
                return Response({'detail': 'Invalid Stripe signature.'}, status=status.HTTP_400_BAD_REQUEST)
            if event['type'] == 'payment_intent.succeeded':
                intent = event['data']['object']
                payment = Payment.objects.filter(gateway_order_id=intent['id']).first()
                if payment:
                    payment.status = 'paid'
                    payment.gateway_payment_id = intent['id']
                    payment.save()
                    payment.result.is_premium_unlocked = True
                    payment.result.save(update_fields=['is_premium_unlocked'])
                    get_or_create_certificate(payment.result)
            return Response({'received': True})

        return Response({'detail': 'Missing webhook signature.'}, status=status.HTTP_400_BAD_REQUEST)
