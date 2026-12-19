from django.test import SimpleTestCase
from django.urls import reverse


class HealthCheckTests(SimpleTestCase):
    def test_health_endpoint_returns_200(self):
        response = self.client.get(reverse('api-health'))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['service'], 'MYIQ Backend API')
        self.assertEqual(data['status'], 'ok')
        self.assertIn('database', data)
