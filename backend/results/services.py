from decimal import Decimal
from django.db import transaction
from django.utils import timezone
from dashboard.models import WebsiteSettings
from questions.models import Question
from tests.models import TestAnswer
from .models import CategoryPerformance, TestResult


@transaction.atomic
def evaluate_and_create_result(session, expired=False):
    """Securely evaluate a TestSession on the backend and create TestResult."""
    if hasattr(session, 'result'):
        return session.result

    now = timezone.now()
    submitted_at = min(now, session.expires_at) if expired else now
    session.submitted_at = submitted_at
    session.status = 'expired' if expired else 'completed'
    session.save(update_fields=['submitted_at', 'status', 'updated_at'])

    elapsed = int((submitted_at - session.started_at).total_seconds())
    max_seconds = session.configuration.duration_minutes * 60
    completion_time_seconds = max(1, min(elapsed, max_seconds))

    question_ids = session.question_ids or []
    questions = Question.objects.filter(id__in=question_ids).select_related('category').prefetch_related('options')
    question_map = {q.id: q for q in questions}

    answers = TestAnswer.objects.filter(session=session).select_related('selected_option')
    answer_map = {a.question_id: a for a in answers}

    correct_count = 0
    incorrect_count = 0
    unanswered_count = 0
    cat_stats = {}

    for qid in question_ids:
        q = question_map.get(qid)
        if not q:
            continue
        cat_id = q.category_id
        if cat_id not in cat_stats:
            cat_stats[cat_id] = {'category': q.category, 'total': 0, 'correct': 0}
        cat_stats[cat_id]['total'] += 1

        ans = answer_map.get(qid)
        if not ans or not ans.selected_option_id:
            unanswered_count += 1
        elif ans.selected_option.is_correct:
            correct_count += 1
            cat_stats[cat_id]['correct'] += 1
        else:
            incorrect_count += 1

    total_questions = len(question_ids)
    percentage = (
        Decimal(correct_count * 100) / Decimal(total_questions)
        if total_questions > 0
        else Decimal('0.00')
    ).quantize(Decimal('0.01'))

    # Experimental, non-clinical, unvalidated estimate strictly for illustrative context
    experimental_iq = round(70 + (float(percentage) / 100.0) * 60) if total_questions > 0 else None

    settings_obj = WebsiteSettings.objects.first()
    is_free_mode = not (settings_obj and settings_obj.certificate_is_paid)

    strengths = []
    improvement_areas = []
    for stat in cat_stats.values():
        cat_pct = (stat['correct'] / stat['total'] * 100) if stat['total'] else 0
        if cat_pct >= 70:
            strengths.append(stat['category'].name)
        elif cat_pct < 50:
            improvement_areas.append(stat['category'].name)

    summary = (
        f'You answered {correct_count} out of {total_questions} questions correctly '
        f'({percentage}%) in {completion_time_seconds // 60}m {completion_time_seconds % 60}s.'
    )

    result = TestResult.objects.create(
        session=session,
        user=session.user,
        total_questions=total_questions,
        correct_answers=correct_count,
        incorrect_answers=incorrect_count,
        unanswered_questions=unanswered_count,
        raw_score=correct_count,
        percentage_score=percentage,
        completion_time_seconds=completion_time_seconds,
        experimental_iq_estimate=experimental_iq,
        summary=summary,
        strengths=strengths,
        improvement_areas=improvement_areas,
        is_premium_unlocked=is_free_mode,
    )

    for stat in cat_stats.values():
        cat_pct = (
            Decimal(stat['correct'] * 100) / Decimal(stat['total'])
            if stat['total'] > 0
            else Decimal('0.00')
        ).quantize(Decimal('0.01'))
        CategoryPerformance.objects.create(
            result=result,
            category=stat['category'],
            total_questions=stat['total'],
            correct_answers=stat['correct'],
            percentage=cat_pct,
        )

    return result
