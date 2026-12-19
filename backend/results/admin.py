from django.contrib import admin
from .models import CategoryPerformance, TestResult


@admin.register(TestResult)
class TestResultAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'correct_answers', 'total_questions', 'percentage_score', 'is_premium_unlocked', 'created_at')
    list_filter = ('is_premium_unlocked',)


@admin.register(CategoryPerformance)
class CategoryPerformanceAdmin(admin.ModelAdmin):
    list_display = ('result', 'category', 'correct_answers', 'total_questions', 'percentage')
