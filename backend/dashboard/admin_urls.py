from django.urls import path
from .views import (
    AdminDashboardOverviewView,
    AdminFAQDetailView,
    AdminFAQListCreateView,
    AdminPaymentRefundView,
    AdminPaymentsListView,
    AdminQuestionCSVImportView,
    AdminQuestionDetailView,
    AdminQuestionListCreateView,
    AdminTestConfigView,
    AdminUserDetailView,
    AdminUsersListView,
    AdminWebsiteSettingsView,
)

urlpatterns = [
    path('dashboard/', AdminDashboardOverviewView.as_view(), name='admin-dashboard'),
    path('users/', AdminUsersListView.as_view(), name='admin-users'),
    path('users/<int:pk>/', AdminUserDetailView.as_view(), name='admin-user-detail'),
    path('questions/', AdminQuestionListCreateView.as_view(), name='admin-questions'),
    path('questions/import-csv/', AdminQuestionCSVImportView.as_view(), name='admin-questions-csv'),
    path('questions/<int:pk>/', AdminQuestionDetailView.as_view(), name='admin-question-detail'),
    path('test-config/', AdminTestConfigView.as_view(), name='admin-test-config'),
    path('payments/', AdminPaymentsListView.as_view(), name='admin-payments'),
    path('payments/<uuid:pk>/refund/', AdminPaymentRefundView.as_view(), name='admin-payment-refund'),
    path('settings/', AdminWebsiteSettingsView.as_view(), name='admin-settings'),
    path('faqs/', AdminFAQListCreateView.as_view(), name='admin-faqs'),
    path('faqs/<int:pk>/', AdminFAQDetailView.as_view(), name='admin-faq-detail'),
]
