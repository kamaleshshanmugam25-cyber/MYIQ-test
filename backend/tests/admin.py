from django.contrib import admin
from .models import TestAnswer, TestConfiguration, TestSession


@admin.register(TestConfiguration)
class TestConfigurationAdmin(admin.ModelAdmin):
    list_display = ('name', 'total_questions', 'duration_minutes', 'allow_guest_test', 'is_active')


@admin.register(TestSession)
class TestSessionAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'status', 'started_at', 'expires_at', 'submitted_at')
    list_filter = ('status',)
    search_fields = ('id', 'user__email')


@admin.register(TestAnswer)
class TestAnswerAdmin(admin.ModelAdmin):
    list_display = ('session', 'question', 'selected_option', 'marked_for_review', 'updated_at')
