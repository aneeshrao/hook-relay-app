from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from django.contrib.auth import authenticate, get_user_model
from django.conf import settings
from django.core.mail import send_mail

import logging

from .models import PasswordResetToken
from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserSerializer,
    ChangePasswordSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
)

User = get_user_model()
logger = logging.getLogger(__name__)


class RegisterView(generics.CreateAPIView):
    """Register a new user account."""
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)
        return Response({
            'success': True,
            'message': 'Registration successful.',
            'data': {
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                }
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """Authenticate user and return JWT tokens."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = authenticate(
            email=serializer.validated_data['email'],
            password=serializer.validated_data['password'],
        )

        if not user:
            return Response({
                'success': False,
                'error': {'detail': 'Invalid email or password.'}
            }, status=status.HTTP_401_UNAUTHORIZED)

        if not user.is_active:
            return Response({
                'success': False,
                'error': {'detail': 'Account is disabled.'}
            }, status=status.HTTP_403_FORBIDDEN)

        refresh = RefreshToken.for_user(user)
        return Response({
            'success': True,
            'message': 'Login successful.',
            'data': {
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                }
            }
        })


class LogoutView(APIView):
    """Blacklist the refresh token to logout."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if not refresh_token:
                return Response({
                    'success': False,
                    'error': {'detail': 'Refresh token is required.'}
                }, status=status.HTTP_400_BAD_REQUEST)

            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({
                'success': True,
                'message': 'Logout successful.'
            })
        except Exception:
            return Response({
                'success': False,
                'error': {'detail': 'Invalid token.'}
            }, status=status.HTTP_400_BAD_REQUEST)


class MeView(generics.RetrieveUpdateAPIView):
    """Get or update current user profile."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def retrieve(self, request, *args, **kwargs):
        serializer = self.get_serializer(request.user)
        return Response({
            'success': True,
            'data': serializer.data,
        })

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        serializer = self.get_serializer(request.user, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'success': True,
            'message': 'Profile updated.',
            'data': serializer.data,
        })


class ChangePasswordView(APIView):
    """Change the authenticated user's password."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()
        return Response({
            'success': True,
            'message': 'Password changed successfully.',
        })


class ForgotPasswordView(APIView):
    """Initiate password reset flow."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']

        # Always return success to prevent email enumeration
        try:
            user = User.objects.get(email=email)
            reset_token = PasswordResetToken.create_for_user(user)

            frontend_url = settings.FRONTEND_URL.rstrip('/')
            reset_link = f"{frontend_url}/reset-password?token={reset_token.token}"

            # Log to console (always, for dev convenience)
            logger.info(
                f"\n{'='*60}\n"
                f"PASSWORD RESET REQUEST\n"
                f"User: {user.email}\n"
                f"Token: {reset_token.token}\n"
                f"Link: {reset_link}\n"
                f"Expires: 1 hour\n"
                f"{'='*60}"
            )

            # Send email if configured (not console backend)
            if settings.EMAIL_BACKEND != 'django.core.mail.backends.console.EmailBackend':
                try:
                    send_mail(
                        subject='Hook Relay — Reset Your Password',
                        message=(
                            f"Hi {user.name},\n\n"
                            f"You requested a password reset. Click the link below to set a new password:\n\n"
                            f"{reset_link}\n\n"
                            f"This link expires in 1 hour.\n\n"
                            f"If you didn't request this, you can safely ignore this email.\n\n"
                            f"— Hook Relay"
                        ),
                        from_email=settings.DEFAULT_FROM_EMAIL,
                        recipient_list=[user.email],
                        fail_silently=False,
                    )
                except Exception as e:
                    logger.error(f"Failed to send reset email to {user.email}: {e}")

        except User.DoesNotExist:
            pass  # Don't reveal whether the email exists

        return Response({
            'success': True,
            'message': 'If an account with that email exists, a reset link has been sent.',
        })


class ResetPasswordView(APIView):
    """Reset password using a token."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        token_str = serializer.validated_data['token']
        new_password = serializer.validated_data['password']

        try:
            reset_token = PasswordResetToken.objects.get(token=token_str)
        except PasswordResetToken.DoesNotExist:
            return Response({
                'success': False,
                'error': {'detail': 'Invalid or expired reset token.'},
            }, status=status.HTTP_400_BAD_REQUEST)

        if not reset_token.is_valid:
            return Response({
                'success': False,
                'error': {'detail': 'This reset link has expired or has already been used.'},
            }, status=status.HTTP_400_BAD_REQUEST)

        # Reset the password
        user = reset_token.user
        user.set_password(new_password)
        user.save()

        # Mark token as used
        reset_token.used = True
        reset_token.save()

        logger.info(f"Password reset completed for {user.email}")

        return Response({
            'success': True,
            'message': 'Password has been reset successfully. You can now sign in.',
        })
