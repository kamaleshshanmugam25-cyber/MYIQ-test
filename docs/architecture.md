# System Architecture

## Overview

MYIQ follows a decoupled client-server architecture:

- **Frontend (`frontend/`)**: Single Page Application built with React 19, Vite, React Router DOM, Tailwind CSS, Axios, Lucide React, and Recharts.
- **Backend (`backend/`)**: RESTful API built with Django and Django REST Framework, using JWT authentication (`djangorestframework-simplejwt`), CORS headers, ReportLab for PDF certificates, and Razorpay/Stripe for payments.
- **Database**: PostgreSQL 17 with normalized relational models and indexed foreign keys.

## Django Apps

- `accounts`: Custom User model, UserProfile, JWT auth, email/OTP verification.
- `questions`: Question categories, questions, options, bulk CSV import.
- `tests`: TestConfiguration, server-controlled TestSession, TestAnswer, timer enforcement.
- `results`: Scoring engine, TestResult, CategoryPerformance, non-clinical disclaimers.
- `payments`: Razorpay & Stripe integration, webhook verification, transaction logs.
- `certificates`: ReportLab PDF certificate & report generation with verification codes.
- `dashboard`: User dashboard, Admin analytics, FAQ, and WebsiteSettings.
