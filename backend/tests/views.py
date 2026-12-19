import random
import secrets
from datetime import timedelta
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from questions.models import Question, QuestionOption
from questions.serializers import PublicQuestionSerializer
from results.services import evaluate_and_create_result
from .models import TestAnswer, TestConfiguration, TestSession


def _get_authorized_session(request, session_id):
    session = get_object_or_404(TestSession.objects.select_related('configuration'), pk=session_id)
    if session.user_id:
        if not request.user.is_authenticated or (request.user.id != session.user_id and not request.user.is_staff):
            return None, Response({'detail': 'Authentication required for this session.'}, status=status.HTTP_403_FORBIDDEN)
    else:
        guest_token = request.headers.get('X-Guest-Token') or request.query_params.get('guest_token', '')
        if session.guest_token and guest_token != session.guest_token:
            return None, Response({'detail': 'Invalid guest session token.'}, status=status.HTTP_403_FORBIDDEN)
    return session, None


def _serialize_session(session):
    q_ids = session.question_ids or []
    questions_by_id = {
        q.id: q
        for q in Question.objects.filter(id__in=q_ids)
        .select_related('category')
        .prefetch_related('options')
    }
    ordered_questions = [questions_by_id[qid] for qid in q_ids if qid in questions_by_id]
    answers = {
        str(a.question_id): {
            'selected_option_id': a.selected_option_id,
            'marked_for_review': a.marked_for_review,
        }
        for a in TestAnswer.objects.filter(session=session)
    }
    remaining = max(0, int((session.expires_at - timezone.now()).total_seconds()))
    return {
        'session_id': str(session.id),
        'status': session.status,
        'started_at': session.started_at,
        'expires_at': session.expires_at,
        'duration_seconds': session.configuration.duration_minutes * 60,
        'remaining_seconds': remaining,
        'total_questions': len(ordered_questions),
        'questions': PublicQuestionSerializer(ordered_questions, many=True).data,
        'answers': answers,
        'result_id': str(session.result.id) if hasattr(session, 'result') else None,
    }


class StartTestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        config = TestConfiguration.objects.filter(is_active=True).first()
        if not config:
            config = TestConfiguration.objects.create()

        if not config.allow_guest_test and not request.user.is_authenticated:
            return Response(
                {'detail': 'Please sign in to start the assessment.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        category_id = request.data.get('category_id')
        qs = Question.objects.filter(is_active=True, category__is_active=True)
        if category_id:
            qs = qs.filter(category_id=category_id)

        active_ids = list(qs.values_list('id', flat=True))
        if not active_ids:
            return Response(
                {'detail': 'No active questions are available.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        count = min(config.total_questions, len(active_ids))
        selected_ids = random.sample(active_ids, count)

        now = timezone.now()
        expires_at = now + timedelta(minutes=config.duration_minutes)
        guest_token = '' if request.user.is_authenticated else secrets.token_hex(24)

        session = TestSession.objects.create(
            user=request.user if request.user.is_authenticated else None,
            guest_token=guest_token,
            configuration=config,
            question_ids=selected_ids,
            expires_at=expires_at,
        )

        payload = _serialize_session(session)
        if guest_token:
            payload['guest_token'] = guest_token
        return Response(payload, status=status.HTTP_201_CREATED)


class TestSessionDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        session, err = _get_authorized_session(request, pk)
        if err:
            return err

        if session.status == 'in_progress' and timezone.now() >= session.expires_at:
            evaluate_and_create_result(session, expired=True)
            session.refresh_from_db()

        return Response(_serialize_session(session))


class SaveAnswerView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        session, err = _get_authorized_session(request, pk)
        if err:
            return err

        if session.status != 'in_progress':
            return Response(
                {
                    'detail': 'Test session is already completed.',
                    'result_id': str(session.result.id) if hasattr(session, 'result') else None,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if timezone.now() >= session.expires_at:
            result = evaluate_and_create_result(session, expired=True)
            return Response(
                {'detail': 'Time expired. Assessment auto-submitted.', 'result_id': str(result.id)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        question_id = request.data.get('question_id')
        if question_id not in (session.question_ids or []):
            return Response({'detail': 'Invalid question for this session.'}, status=status.HTTP_400_BAD_REQUEST)

        selected_option_id = request.data.get('selected_option_id')
        selected_option = None
        if selected_option_id is not None:
            selected_option = QuestionOption.objects.filter(
                id=selected_option_id,
                question_id=question_id,
            ).first()
            if not selected_option:
                return Response({'detail': 'Invalid option for this question.'}, status=status.HTTP_400_BAD_REQUEST)

        answer, _ = TestAnswer.objects.get_or_create(session=session, question_id=question_id)
        if 'selected_option_id' in request.data:
            answer.selected_option = selected_option
        if 'marked_for_review' in request.data:
            answer.marked_for_review = bool(request.data['marked_for_review'])
        answer.save()

        return Response(
            {
                'question_id': question_id,
                'selected_option_id': answer.selected_option_id,
                'marked_for_review': answer.marked_for_review,
                'remaining_seconds': max(0, int((session.expires_at - timezone.now()).total_seconds())),
            }
        )


class SubmitTestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        session, err = _get_authorized_session(request, pk)
        if err:
            return err

        if hasattr(session, 'result'):
            return Response(
                {'result_id': str(session.result.id), 'already_submitted': True},
                status=status.HTTP_200_OK,
            )

        expired = timezone.now() >= session.expires_at
        result = evaluate_and_create_result(session, expired=expired)
        return Response(
            {'result_id': str(result.id), 'already_submitted': False},
            status=status.HTTP_200_OK,
        )
