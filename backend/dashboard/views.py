import csv
import io
from django.contrib.auth import get_user_model
from django.db.models import Avg, Q, Sum
from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from certificates.models import Certificate
from payments.models import Payment
from questions.models import Question, QuestionCategory, QuestionOption
from questions.serializers import AdminQuestionSerializer
from results.models import TestResult
from results.serializers import TestResultSerializer
from tests.models import TestConfiguration, TestSession
from .models import FAQ, WebsiteSettings
from .serializers import FAQSerializer, WebsiteSettingsSerializer

User = get_user_model()


class PublicSiteConfigView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        settings_obj = WebsiteSettings.objects.first()
        if not settings_obj:
            settings_obj = WebsiteSettings.objects.create()
        faqs = FAQ.objects.filter(is_active=True)
        return Response(
            {
                'settings': WebsiteSettingsSerializer(settings_obj).data,
                'faqs': FAQSerializer(faqs, many=True).data,
            }
        )


class UserDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        results = TestResult.objects.filter(user=request.user).prefetch_related('category_performances__category')
        latest = results.first()
        avg_pct = results.aggregate(avg=Avg('percentage_score'))['avg'] or 0
        certs = Certificate.objects.filter(user=request.user).values(
            'id', 'verification_code', 'recipient_name', 'issued_at', 'result_id'
        )
        return Response(
            {
                'total_assessments': results.count(),
                'average_percentage': round(float(avg_pct), 2),
                'latest_result': TestResultSerializer(latest).data if latest else None,
                'certificates': list(certs),
            }
        )


class UserHistoryView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = TestResultSerializer

    def get_queryset(self):
        return TestResult.objects.filter(user=self.request.user).prefetch_related('category_performances__category')


# --- ADMIN VIEWS ---

class AdminDashboardOverviewView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        total_users = User.objects.count()
        total_sessions = TestSession.objects.count()
        completed_tests = TestSession.objects.filter(status__in=['completed', 'expired']).count()
        incomplete_tests = TestSession.objects.filter(status='in_progress').count()
        revenue = Payment.objects.filter(status='paid').aggregate(total=Sum('amount'))['total'] or 0

        recent_users = list(
            User.objects.order_by('-created_at')[:5].values('id', 'full_name', 'email', 'created_at', 'is_active')
        )
        recent_results = TestResult.objects.select_related('user').order_by('-created_at')[:5]
        recent_assessments = [
            {
                'id': str(r.id),
                'user_email': r.user.email if r.user else 'Guest',
                'raw_score': f'{r.correct_answers}/{r.total_questions}',
                'percentage_score': str(r.percentage_score),
                'created_at': r.created_at,
            }
            for r in recent_results
        ]

        return Response(
            {
                'total_users': total_users,
                'total_assessments': total_sessions,
                'completed_tests': completed_tests,
                'incomplete_tests': incomplete_tests,
                'revenue': float(revenue),
                'recent_registrations': recent_users,
                'recent_assessments': recent_assessments,
            }
        )


class AdminUsersListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        q = (request.query_params.get('search') or '').strip()
        qs = User.objects.all()
        if q:
            qs = qs.filter(Q(email__icontains=q) | Q(full_name__icontains=q) | Q(phone_number__icontains=q))
        users = qs[:100]
        data = [
            {
                'id': u.id,
                'email': u.email,
                'full_name': u.full_name,
                'phone_number': u.phone_number,
                'is_active': u.is_active,
                'is_staff': u.is_staff,
                'assessments_count': u.results.count(),
                'created_at': u.created_at,
            }
            for u in users
        ]
        return Response(data)


class AdminUserDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        if 'is_active' in request.data and user.id != request.user.id:
            user.is_active = bool(request.data['is_active'])
            user.save(update_fields=['is_active'])
        return Response({'id': user.id, 'is_active': user.is_active})


class AdminQuestionListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminQuestionSerializer

    def get_queryset(self):
        qs = Question.objects.select_related('category').prefetch_related('options')
        cat = self.request.query_params.get('category')
        if cat:
            qs = qs.filter(category_id=cat)
        return qs


class AdminQuestionDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminQuestionSerializer
    queryset = Question.objects.select_related('category').prefetch_related('options')


class AdminQuestionCSVImportView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        csv_file = request.FILES.get('file')
        if not csv_file:
            return Response({'detail': 'CSV file is required.'}, status=status.HTTP_400_BAD_REQUEST)

        decoded = csv_file.read().decode('utf-8-sig')
        reader = csv.DictReader(io.StringIO(decoded))
        created = 0
        for row in reader:
            cat_name = (row.get('category') or 'Logical Reasoning').strip()
            cat, _ = QuestionCategory.objects.get_or_create(
                slug=slugify(cat_name),
                defaults={'name': cat_name, 'is_active': True},
            )
            q_text = (row.get('question_text') or '').strip()
            if not q_text:
                continue
            q = Question.objects.create(
                category=cat,
                question_text=q_text,
                difficulty=(row.get('difficulty') or 'medium').strip().lower(),
                explanation=(row.get('explanation') or '').strip(),
                is_active=True,
            )
            correct_idx = int(row.get('correct_option') or 1)
            for idx in range(1, 5):
                opt_text = (row.get(f'option_{idx}') or f'Option {idx}').strip()
                QuestionOption.objects.create(
                    question=q,
                    option_text=opt_text,
                    is_correct=(idx == correct_idx),
                    display_order=idx,
                )
            created += 1
        return Response({'imported': created}, status=status.HTTP_201_CREATED)


class AdminTestConfigView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        config = TestConfiguration.objects.filter(is_active=True).first() or TestConfiguration.objects.create()
        return Response(
            {
                'id': config.id,
                'name': config.name,
                'total_questions': config.total_questions,
                'duration_minutes': config.duration_minutes,
                'allow_guest_test': config.allow_guest_test,
            }
        )

    def patch(self, request):
        config = TestConfiguration.objects.filter(is_active=True).first() or TestConfiguration.objects.create()
        for field in ('name', 'total_questions', 'duration_minutes', 'allow_guest_test'):
            if field in request.data:
                setattr(config, field, request.data[field])
        config.save()
        return Response(
            {
                'id': config.id,
                'name': config.name,
                'total_questions': config.total_questions,
                'duration_minutes': config.duration_minutes,
                'allow_guest_test': config.allow_guest_test,
            }
        )


class AdminPaymentsListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        payments = Payment.objects.select_related('user', 'result').all()[:100]
        return Response(
            [
                {
                    'id': str(p.id),
                    'user_email': p.user.email if p.user else 'Guest',
                    'result_id': str(p.result_id),
                    'gateway': p.gateway,
                    'amount': str(p.amount),
                    'currency': p.currency,
                    'status': p.status,
                    'gateway_order_id': p.gateway_order_id,
                    'created_at': p.created_at,
                }
                for p in payments
            ]
        )


class AdminPaymentRefundView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        payment = get_object_or_404(Payment, pk=pk)
        if payment.status != 'paid':
            return Response({'detail': 'Only paid transactions can be refunded.'}, status=status.HTTP_400_BAD_REQUEST)
        payment.status = 'refunded'
        payment.save(update_fields=['status', 'updated_at'])
        return Response({'id': str(payment.id), 'status': payment.status})


class AdminWebsiteSettingsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        obj = WebsiteSettings.objects.first() or WebsiteSettings.objects.create()
        return Response(WebsiteSettingsSerializer(obj).data)

    def patch(self, request):
        obj = WebsiteSettings.objects.first() or WebsiteSettings.objects.create()
        serializer = WebsiteSettingsSerializer(obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminFAQListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = FAQSerializer
    queryset = FAQ.objects.all()
    pagination_class = None


class AdminFAQDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = FAQSerializer
    queryset = FAQ.objects.all()
