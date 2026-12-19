from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from results.models import TestResult
from results.views import _can_access_result
from .models import Certificate
from .services import build_result_pdf, get_or_create_certificate


class ResultReportPDFView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        result = get_object_or_404(
            TestResult.objects.prefetch_related('category_performances__category'),
            pk=pk,
        )
        if not _can_access_result(request, result):
            return Response({'detail': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)

        if not result.is_premium_unlocked:
            return Response(
                {'detail': 'Detailed PDF report requires payment unlock.'},
                status=status.HTTP_402_PAYMENT_REQUIRED,
            )

        cert = get_or_create_certificate(result)
        pdf_buffer = build_result_pdf(result, cert)
        response = HttpResponse(pdf_buffer.getvalue(), content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="MYIQ-Report-{cert.verification_code}.pdf"'
        return response


class VerifyCertificateView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, code):
        cert = get_object_or_404(Certificate.objects.select_related('result'), verification_code=code)
        return Response(
            {
                'valid': True,
                'verification_code': cert.verification_code,
                'recipient_name': cert.recipient_name,
                'issued_at': cert.issued_at,
                'raw_score': f'{cert.result.correct_answers}/{cert.result.total_questions}',
                'percentage_score': str(cert.result.percentage_score),
            }
        )
