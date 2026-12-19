from django.urls import path
from .views import SaveAnswerView, StartTestView, SubmitTestView, TestSessionDetailView

urlpatterns = [
    path('start/', StartTestView.as_view(), name='test-start'),
    path('session/<uuid:pk>/', TestSessionDetailView.as_view(), name='test-session-detail'),
    path('session/<uuid:pk>/answer/', SaveAnswerView.as_view(), name='test-session-answer'),
    path('session/<uuid:pk>/submit/', SubmitTestView.as_view(), name='test-session-submit'),
]
