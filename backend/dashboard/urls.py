from django.urls import path
from .views import UserDashboardView, UserHistoryView

urlpatterns = [
    path('', UserDashboardView.as_view(), name='user-dashboard'),
    path('history/', UserHistoryView.as_view(), name='user-history'),
]
