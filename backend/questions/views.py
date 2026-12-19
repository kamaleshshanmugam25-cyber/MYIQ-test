from rest_framework import generics
from rest_framework.permissions import AllowAny
from .models import QuestionCategory
from .serializers import QuestionCategorySerializer


class CategoryListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = QuestionCategorySerializer
    queryset = QuestionCategory.objects.filter(is_active=True)
    pagination_class = None
