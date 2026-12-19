from django.conf import settings
from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """Health check endpoint verifying API and database status."""
    db_status = 'connected'
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
    except Exception as exc:
        db_status = f'error: {exc.__class__.__name__}'

    return Response(
        {
            'service': 'MYIQ Backend API',
            'status': 'ok',
            'database': db_status,
            'environment': 'development' if settings.DEBUG else 'production',
        }
    )
