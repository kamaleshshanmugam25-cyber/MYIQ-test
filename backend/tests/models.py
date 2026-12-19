import uuid
from django.conf import settings
from django.db import models
from questions.models import Question, QuestionOption


class TestConfiguration(models.Model):
    name = models.CharField(max_length=120, default='Standard Cognitive Assessment')
    total_questions = models.PositiveIntegerField(default=31)
    duration_minutes = models.PositiveIntegerField(default=9)
    allow_guest_test = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_active', '-updated_at']

    def __str__(self):
        return f'{self.name} ({self.total_questions} Qs, {self.duration_minutes} min)'


class TestSession(models.Model):
    STATUS_CHOICES = [
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('expired', 'Expired'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='test_sessions',
    )
    guest_token = models.CharField(max_length=64, blank=True, db_index=True)
    configuration = models.ForeignKey(TestConfiguration, on_delete=models.PROTECT)
    question_ids = models.JSONField(default=list)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='in_progress',
        db_index=True,
    )
    started_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    submitted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-started_at']

    def __str__(self):
        owner = self.user.email if self.user else f'Guest({self.guest_token[:8]})'
        return f'Session {self.id} - {owner} [{self.status}]'


class TestAnswer(models.Model):
    session = models.ForeignKey(
        TestSession,
        on_delete=models.CASCADE,
        related_name='answers',
    )
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    selected_option = models.ForeignKey(
        QuestionOption,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    marked_for_review = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('session', 'question')
        indexes = [models.Index(fields=['session', 'question'])]

    def __str__(self):
        return f'Answer {self.session_id} - Q{self.question_id}'
