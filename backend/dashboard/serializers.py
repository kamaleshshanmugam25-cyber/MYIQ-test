from rest_framework import serializers
from .models import FAQ, WebsiteSettings


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = ('id', 'question', 'answer', 'display_order', 'is_active')


class WebsiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteSettings
        fields = (
            'id',
            'brand_name',
            'tagline',
            'logo',
            'hero_headline',
            'hero_description',
            'support_email',
            'certificate_is_paid',
            'certificate_price_usd',
            'certificate_price_inr',
            'terms_text',
            'privacy_text',
            'refund_policy_text',
            'disclaimer_text',
            'updated_at',
        )
