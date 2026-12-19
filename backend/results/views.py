from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from questions.models import Question
from tests.models import TestAnswer
from .models import TestResult
from .serializers import TestResultSerializer


def _can_access_result(request, result):
    if request.user.is_authenticated:
        if request.user.is_staff or result.user_id == request.user.id:
            return True
    guest_token = request.headers.get('X-Guest-Token') or request.query_params.get('guest_token', '')
    if result.session.guest_token and guest_token == result.session.guest_token:
        return True
    return result.user_id is None and not result.session.guest_token


class ResultListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = TestResultSerializer

    def get_queryset(self):
        return TestResult.objects.filter(user=self.request.user).prefetch_related('category_performances__category')


class ResultDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        result = get_object_or_404(
            TestResult.objects.prefetch_related('category_performances__category'),
            pk=pk,
        )
        if not _can_access_result(request, result):
            return Response({'detail': 'Not authorized to view this result.'}, status=status.HTTP_403_FORBIDDEN)

        data = TestResultSerializer(result).data

        # Detailed question-by-question review only when unlocked (or free mode)
        if result.is_premium_unlocked:
            q_ids = result.session.question_ids or []
            questions = {
                q.id: q
                for q in Question.objects.filter(id__in=q_ids)
                .select_related('category')
                .prefetch_related('options')
            }
            answers = {
                a.question_id: a
                for a in TestAnswer.objects.filter(session=result.session).select_related('selected_option')
            }
            review = []
            for qid in q_ids:
                q = questions.get(qid)
                if not q:
                    continue
                ans = answers.get(qid)
                correct_opt = next((o for o in q.options.all() if o.is_correct), None)
                review.append(
                    {
                        'question_id': q.id,
                        'category': q.category.name,
                        'question_text': q.question_text,
                        'selected_option': ans.selected_option.option_text if ans and ans.selected_option else None,
                        'correct_option': correct_opt.option_text if correct_opt else None,
                        'is_correct': bool(ans and ans.selected_option and ans.selected_option.is_correct),
                        'explanation': q.explanation,
                    }
                )
            data['detailed_review'] = review
        return Response(data)
