# MYIQ — Online Cognitive & IQ Assessment Platform

A full-stack, production-ready online IQ and cognitive assessment platform built with **React (Vite + Tailwind CSS)**, **Django REST Framework**, and **PostgreSQL 17**.

## Project Structure

```text
my-iq-platform/
├── frontend/          # React.js + Vite + Tailwind CSS + Recharts + Lucide
├── backend/           # Django + DRF + SimpleJWT + ReportLab + Razorpay/Stripe
├── docs/              # Architecture, Database, and API documentation
└── README.md
```

## Quick Start (Development)

### 1. Backend (Django)

```powershell
cd backend
.\venv\Scripts\activate
copy .env.example .env
# Edit .env with your PostgreSQL 17 credentials
python manage.py migrate
python manage.py runserver
```

### 2. Frontend (React + Vite)

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

## Documentation

- [Architecture](docs/architecture.md)
- [Database Design](docs/database.md)
- [API Documentation](docs/api-documentation.md)
