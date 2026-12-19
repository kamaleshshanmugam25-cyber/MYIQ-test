from rest_framework import serializers
from .models import Question, QuestionCategory, QuestionOption


class QuestionCategorySerializer(serializers.ModelSerializer):
    question_count = serializers.IntegerField(source='questions.count', read_only=True)

    class Meta:
        model = QuestionCategory
        fields = ('id', 'name', 'slug', 'description', 'is_active', 'display_order', 'question_count')


class PublicOptionSerializer(serializers.ModelSerializer):
    """Public option serializer: NEVER exposes is_correct."""

    class Meta:
        model = QuestionOption
        fields = ('id', 'option_text', 'display_order')


class PublicQuestionSerializer(serializers.ModelSerializer):
    """Public question serializer for active test sessions: NEVER exposes answers."""

    category_name = serializers.CharField(source='category.name', read_only=True)
    options = PublicOptionSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ('id', 'category', 'category_name', 'question_text', 'image', 'difficulty', 'options')


class AdminOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuestionOption
        fields = ('id', 'option_text', 'is_correct', 'display_order')


class AdminQuestionSerializer(serializers.ModelSerializer):
    options = AdminOptionSerializer(many=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Question
        fields = (
            'id',
            'category',
            'category_name',
            'question_text',
            'image',
            'difficulty',
            'explanation',
            'is_active',
            'options',
            'created_at',
            'updated_at',
        )

    def validate_options(self, options):
        if len(options) != 4:
            raise serializers.ValidationError('Each question must have exactly 4 options.')
        correct_count = sum(1 for opt in options if opt.get('is_correct'))
        if correct_count != 1:
            raise serializers.ValidationError('Exactly 1 option must be marked as correct.')
        return options

    def create(self, validated_data):
        options_data = validated_data.pop('options')
        question = Question.objects.create(**validated_data)
        for idx, opt in enumerate(options_data, start=1):
            QuestionOption.objects.create(
                question=question,
                option_text=opt['option_text'],
                is_correct=opt.get('is_correct', False),
                display_order=opt.get('display_order', idx),
            )
        return question

    def update(self, instance, validated_data):
        options_data = validated_data.pop('options', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if options_data is not None:
            instance.options.all().delete()
            for idx, opt in enumerate(options_data, start=1):
                QuestionOption.objects.create(
                    question=instance,
                    option_text=opt['option_text'],
                    is_correct=opt.get('is_correct', False),
                    display_order=opt.get('display_order', idx),
                )
        return instance
