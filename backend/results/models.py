import uuid
from django.conf import settings
from django.db import models
from questions.models import QuestionCategory
from tests.models import TestSession


class TestResult(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.OneToOneField(
        TestSession,
        on_delete=models.CASCADE,
        related_name='result',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='results',
    )
    total_questions = models.PositiveIntegerField()
    correct_answers = models.PositiveIntegerField()
    incorrect_answers = models.PositiveIntegerField()
    unanswered_questions = models.PositiveIntegerField(default=0)
    raw_score = models.PositiveIntegerField()
    percentage_score = models.DecimalField(max_digits=5, decimal_places=2)
    completion_time_seconds = models.PositiveIntegerField()
    experimental_iq_estimate = models.PositiveIntegerField(null=True, blank=True)
    summary = models.TextField(blank=True)
    strengths = models.JSONField(default=list)
    improvement_areas = models.JSONField(default=list)
    is_premium_unlocked = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Result {self.id} ({self.correct_answers}/{self.total_questions})'


class CategoryPerformance(models.Model):
    result = models.ForeignKey(
        TestResult,
        on_delete=models.CASCADE,
        related_name='category_performances',
    )
    category = models.ForeignKey(QuestionCategory, on_delete=models.PROTECT)
    total_questions = models.PositiveIntegerField()
    correct_answers = models.PositiveIntegerField()
    percentage = models.DecimalField(max_digits=5, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('result', 'category')

    def __str__(self):
        return f'{self.category.name}: {self.percentage}%'
