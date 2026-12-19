import uuid
from django.conf import settings
from django.db import models
from results.models import TestResult


class Certificate(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    result = models.OneToOneField(
        TestResult,
        on_delete=models.CASCADE,
        related_name='certificate',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='certificates',
    )
    recipient_name = models.CharField(max_length=150)
    verification_code = models.CharField(max_length=32, unique=True, db_index=True)
    issued_at = models.DateTimeField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-issued_at']

    def __str__(self):
        return f'Certificate {self.verification_code} - {self.recipient_name}'
