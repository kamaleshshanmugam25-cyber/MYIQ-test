from django.urls import path
from certificates.views import ResultReportPDFView
from .views import ResultDetailView, ResultListView

urlpatterns = [
    path('', ResultListView.as_view(), name='result-list'),
    path('<uuid:pk>/', ResultDetailView.as_view(), name='result-detail'),
    path('<uuid:pk>/report/', ResultReportPDFView.as_view(), name='result-report-pdf'),
]
