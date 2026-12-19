from django.db import models


class FAQ(models.Model):
    question = models.CharField(max_length=300)
    answer = models.TextField()
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'FAQ'
        verbose_name_plural = 'FAQs'
        ordering = ['display_order', 'id']

    def __str__(self):
        return self.question[:80]


class WebsiteSettings(models.Model):
    brand_name = models.CharField(max_length=80, default='MYIQ')
    tagline = models.CharField(
        max_length=200,
        default='International Cognitive Assessment Platform',
    )
    logo = models.ImageField(upload_to='branding/', null=True, blank=True)
    hero_headline = models.CharField(
        max_length=200,
        default='Discover Your Cognitive Potential.',
    )
    hero_description = models.TextField(
        default=(
            'Challenge your logical, numerical, spatial, and pattern recognition skills '
            'with a structured 31-question timed assessment.'
        )
    )
    support_email = models.EmailField(default='support@myiq-platform.example')
    certificate_is_paid = models.BooleanField(default=False)
    certificate_price_usd = models.DecimalField(max_digits=8, decimal_places=2, default=9.99)
    certificate_price_inr = models.DecimalField(max_digits=8, decimal_places=2, default=499.00)
    terms_text = models.TextField(blank=True)
    privacy_text = models.TextField(blank=True)
    refund_policy_text = models.TextField(blank=True)
    disclaimer_text = models.TextField(
        default=(
            'Results provided by this platform are non-clinical cognitive performance '
            'estimates for personal insight and educational purposes only.'
        )
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Website Settings'
        verbose_name_plural = 'Website Settings'

    def __str__(self):
        return f'Settings ({self.brand_name})'
