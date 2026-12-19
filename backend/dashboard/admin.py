from django.contrib import admin
from .models import FAQ, WebsiteSettings


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ('question', 'display_order', 'is_active')
    list_filter = ('is_active',)


@admin.register(WebsiteSettings)
class WebsiteSettingsAdmin(admin.ModelAdmin):
    list_display = ('brand_name', 'certificate_is_paid', 'certificate_price_usd', 'certificate_price_inr', 'updated_at')
