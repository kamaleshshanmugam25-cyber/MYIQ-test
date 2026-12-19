from rest_framework import serializers
from .models import CategoryPerformance, TestResult


class CategoryPerformanceSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = CategoryPerformance
        fields = ('category', 'category_name', 'total_questions', 'correct_answers', 'percentage')


class TestResultSerializer(serializers.ModelSerializer):
    category_performances = CategoryPerformanceSerializer(many=True, read_only=True)
    disclaimer = serializers.SerializerMethodField()
    has_certificate = serializers.SerializerMethodField()
    certificate_code = serializers.SerializerMethodField()

    class Meta:
        model = TestResult
        fields = (
            'id',
            'session',
            'total_questions',
            'correct_answers',
            'incorrect_answers',
            'unanswered_questions',
            'raw_score',
            'percentage_score',
            'completion_time_seconds',
            'experimental_iq_estimate',
            'summary',
            'strengths',
            'improvement_areas',
            'is_premium_unlocked',
            'category_performances',
            'disclaimer',
            'has_certificate',
            'certificate_code',
            'created_at',
        )

    def get_disclaimer(self, obj):
        return (
            'Non-clinical cognitive assessment result. Raw percentage scores and '
            'experimental estimates are unvalidated and not an official clinical IQ qualification.'
        )

    def get_has_certificate(self, obj):
        return hasattr(obj, 'certificate')

    def get_certificate_code(self, obj):
        return obj.certificate.verification_code if hasattr(obj, 'certificate') else None
