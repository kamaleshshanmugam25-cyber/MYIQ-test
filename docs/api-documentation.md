# API Documentation

Base URL: `/api/`

## Health & Site Config
- `GET /api/health/` — Service and database connectivity check.
- `GET /api/site-config/` — Public branding settings and active FAQs.

## Authentication (`accounts`)
- `POST /api/auth/register/` — Register user and issue JWT tokens.
- `POST /api/auth/login/` — Authenticate with email/password and issue JWT tokens.
- `POST /api/auth/refresh/` — Refresh access token.
- `POST /api/auth/logout/` — Logout endpoint.
- `POST /api/auth/forgot-password/` — Generate password reset token.
- `POST /api/auth/reset-password/` — Reset password using token.
- `POST /api/auth/verify-email/` — Verify email address token.
- `POST /api/auth/send-phone-otp/` & `POST /api/auth/verify-phone-otp/` — Optional phone OTP verification.
- `GET/PATCH/DELETE /api/auth/me/` — View, update, or delete authenticated user profile.

## Questions & Tests (`questions`, `tests`)
- `GET /api/questions/categories/` — List active cognitive categories.
- `POST /api/tests/start/` — Start a server-timed test session (never returns `is_correct`).
- `GET /api/tests/session/{id}/` — Resume/fetch session state and remaining server time.
- `POST /api/tests/session/{id}/answer/` — Auto-save answer or `marked_for_review`.
- `POST /api/tests/session/{id}/submit/` — Submit and evaluate test on the backend.

## Results, Certificates & Payments (`results`, `certificates`, `payments`)
- `GET /api/results/` — List authenticated user's results.
- `GET /api/results/{id}/` — Detailed result, category performance, and non-clinical disclaimer.
- `GET /api/results/{id}/report/` — Download ReportLab PDF report/certificate.
- `GET /api/certificates/verify/{code}/` — Public verification endpoint for certificate codes.
- `GET /api/payments/config/` — Public pricing and gateway availability.
- `POST /api/payments/create/` — Create Razorpay order or Stripe PaymentIntent.
- `POST /api/payments/verify/` — Server-side payment signature/intent verification.
- `POST /api/payments/webhook/` — Razorpay & Stripe webhook handler.

## User & Admin Dashboards (`dashboard`)
- `GET /api/dashboard/` & `GET /api/dashboard/history/` — User KPIs, certificates, and history.
- `GET /api/admin/dashboard/` — Admin KPIs and recent activity.
- `GET/PATCH /api/admin/users/` — Search and manage user status.
- `GET/POST/PUT/DELETE /api/admin/questions/` & `POST /api/admin/questions/import-csv/` — Question CRUD & CSV import.
- `GET/PATCH /api/admin/test-config/` — Configure test duration, question count, and guest access.
- `GET /api/admin/payments/` & `POST /api/admin/payments/{id}/refund/` — View transactions and issue refunds.
- `GET/PATCH /api/admin/settings/` & `GET/POST/PUT/DELETE /api/admin/faqs/` — Manage branding, pricing, and FAQs.
