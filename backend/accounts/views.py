import secrets
from datetime import timedelta
from django.conf import settings
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import UserProfile
from .serializers import (
    ForgotPasswordSerializer,
    LoginSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    UserSerializer,
)

User = get_user_model()


def _tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        user.email_verification_token = secrets.token_hex(24)
        user.save(update_fields=['email_verification_token'])
        payload = {
            'user': UserSerializer(user).data,
            'tokens': _tokens_for_user(user),
            'message': 'Registration successful.',
        }
        if settings.DEBUG:
            payload['email_verification_token'] = user.email_verification_token
        return Response(payload, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        UserProfile.objects.get_or_create(user=user)
        return Response(
            {
                'user': UserSerializer(user).data,
                'tokens': _tokens_for_user(user),
            }
        )


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].strip().lower()
        user = User.objects.filter(email=email, is_active=True).first()
        response_data = {
            'message': 'If an account exists with that email, a password reset link has been generated.'
        }
        if user:
            token = secrets.token_hex(24)
            user.password_reset_token = token
            user.password_reset_expires_at = timezone.now() + timedelta(hours=1)
            user.save(update_fields=['password_reset_token', 'password_reset_expires_at'])
            if settings.DEBUG:
                response_data['reset_token'] = token
        return Response(response_data, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token = serializer.validated_data['token']
        user = User.objects.filter(
            password_reset_token=token,
            password_reset_expires_at__gt=timezone.now(),
            is_active=True,
        ).first()
        if not user:
            return Response(
                {'detail': 'Invalid or expired reset token.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.set_password(serializer.validated_data['new_password'])
        user.password_reset_token = ''
        user.password_reset_expires_at = None
        user.save(update_fields=['password', 'password_reset_token', 'password_reset_expires_at'])
        return Response({'message': 'Password reset successful.'}, status=status.HTTP_200_OK)


class VerifyEmailView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        token = (request.data.get('token') or '').strip()
        if not token:
            return Response({'detail': 'Token is required.'}, status=status.HTTP_400_BAD_REQUEST)
        user = User.objects.filter(email_verification_token=token).first()
        if not user:
            return Response({'detail': 'Invalid verification token.'}, status=status.HTTP_400_BAD_REQUEST)
        user.is_email_verified = True
        user.email_verification_token = ''
        user.save(update_fields=['is_email_verified', 'email_verification_token'])
        return Response({'message': 'Email verified successfully.'})


class SendPhoneOTPView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not request.user.phone_number:
            return Response(
                {'detail': 'Add a phone number to your profile first.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        otp = f'{secrets.randbelow(900000) + 100000}'
        request.user.phone_otp_code = otp
        request.user.phone_otp_expires_at = timezone.now() + timedelta(minutes=10)
        request.user.save(update_fields=['phone_otp_code', 'phone_otp_expires_at'])
        payload = {'message': 'OTP generated.'}
        if settings.DEBUG:
            payload['otp'] = otp
        return Response(payload)


class VerifyPhoneOTPView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        otp = (request.data.get('otp') or '').strip()
        user = request.user
        if (
            not otp
            or user.phone_otp_code != otp
            or not user.phone_otp_expires_at
            or user.phone_otp_expires_at < timezone.now()
        ):
            return Response({'detail': 'Invalid or expired OTP.'}, status=status.HTTP_400_BAD_REQUEST)
        user.is_phone_verified = True
        user.phone_otp_code = ''
        user.phone_otp_expires_at = None
        user.save(update_fields=['is_phone_verified', 'phone_otp_code', 'phone_otp_expires_at'])
        return Response({'message': 'Phone number verified.'})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        UserProfile.objects.get_or_create(user=request.user)
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = ProfileUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = request.user
        profile, _ = UserProfile.objects.get_or_create(user=user)

        if 'full_name' in data:
            user.full_name = data['full_name']
        if 'phone_number' in data:
            if data['phone_number'] != user.phone_number:
                user.is_phone_verified = False
            user.phone_number = data['phone_number']
        user.save()

        for field in ('date_of_birth', 'country', 'preferred_currency', 'bio'):
            if field in data:
                setattr(profile, field, data[field])
        profile.save()

        return Response(UserSerializer(user).data)

    def delete(self, request):
        request.user.delete()
        return Response({'message': 'Account deleted.'}, status=status.HTTP_200_OK)
