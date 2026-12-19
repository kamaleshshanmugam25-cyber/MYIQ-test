from django.contrib.auth import get_user_model
from django.core.management import call_command
from rest_framework.test import APITestCase

User = get_user_model()


class PlatformIntegrationTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed_iq_data')

    def test_auth_register_login_and_me(self):
        reg_resp = self.client.post(
            '/api/auth/register/',
            {
                'full_name': 'Alice Tester',
                'email': 'alice@example.com',
                'phone_number': '+15551234567',
                'password': 'StrongPassword123!',
                'confirm_password': 'StrongPassword123!',
            },
            format='json',
        )
        self.assertEqual(reg_resp.status_code, 201)
        token = reg_resp.data['tokens']['access']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        me_resp = self.client.get('/api/auth/me/')
        self.assertEqual(me_resp.status_code, 200)
        self.assertEqual(me_resp.data['email'], 'alice@example.com')

    def test_full_test_flow_and_pdf_report(self):
        start_resp = self.client.post('/api/tests/start/')
        self.assertEqual(start_resp.status_code, 201)
        data = start_resp.data
        self.assertEqual(data['total_questions'], 31)
        guest_token = data['guest_token']
        session_id = data['session_id']

        # Security check: ensure is_correct is NEVER exposed
        first_q = data['questions'][0]
        for opt in first_q['options']:
            self.assertNotIn('is_correct', opt)

        # Save an answer
        ans_resp = self.client.post(
            f'/api/tests/session/{session_id}/answer/',
            {
                'question_id': first_q['id'],
                'selected_option_id': first_q['options'][0]['id'],
                'marked_for_review': True,
            },
            format='json',
            HTTP_X_GUEST_TOKEN=guest_token,
        )
        self.assertEqual(ans_resp.status_code, 200)
        self.assertTrue(ans_resp.data['marked_for_review'])

        # Submit
        sub_resp = self.client.post(
            f'/api/tests/session/{session_id}/submit/',
            {},
            format='json',
            HTTP_X_GUEST_TOKEN=guest_token,
        )
        self.assertEqual(sub_resp.status_code, 200)
        result_id = sub_resp.data['result_id']

        # Duplicate submit returns same result_id
        dup_resp = self.client.post(
            f'/api/tests/session/{session_id}/submit/',
            {},
            format='json',
            HTTP_X_GUEST_TOKEN=guest_token,
        )
        self.assertEqual(dup_resp.status_code, 200)
        self.assertTrue(dup_resp.data['already_submitted'])
        self.assertEqual(dup_resp.data['result_id'], result_id)

        # Fetch result
        res_resp = self.client.get(
            f'/api/results/{result_id}/',
            HTTP_X_GUEST_TOKEN=guest_token,
        )
        self.assertEqual(res_resp.status_code, 200)
        self.assertIn('disclaimer', res_resp.data)

        # Fetch PDF report
        pdf_resp = self.client.get(
            f'/api/results/{result_id}/report/',
            HTTP_X_GUEST_TOKEN=guest_token,
        )
        self.assertEqual(pdf_resp.status_code, 200)
        self.assertEqual(pdf_resp['Content-Type'], 'application/pdf')
        self.assertTrue(pdf_resp.content.startswith(b'%PDF'))

    def test_admin_permissions(self):
        regular = User.objects.create_user(email='user@example.com', full_name='User', password='Password123!')
        self.client.force_authenticate(user=regular)
        resp_forbidden = self.client.get('/api/admin/dashboard/')
        self.assertEqual(resp_forbidden.status_code, 403)

        admin = User.objects.create_superuser(email='admin@example.com', full_name='Admin', password='Password123!')
        self.client.force_authenticate(user=admin)
        resp_ok = self.client.get('/api/admin/dashboard/')
        self.assertEqual(resp_ok.status_code, 200)
        self.assertIn('total_users', resp_ok.data)
