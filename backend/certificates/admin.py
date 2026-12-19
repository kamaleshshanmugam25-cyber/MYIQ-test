from django.contrib import admin
from .models import Certificate


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ('verification_code', 'recipient_name', 'user', 'issued_at')
    search_fields = ('verification_code', 'recipient_name', 'user__email')
