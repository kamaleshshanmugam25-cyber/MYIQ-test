---
name: myiq-dev-workflow
description: >-
  Local development, database seeding, API configuration, and build verification
  runbook for the MYIQ React (Vite) + Django REST Framework workspace.
---

# MYIQ Development Workflow

## 1. Backend (Django REST Framework)
- **Port**: `8000` (`http://127.0.0.1:8000/api`)
- **Health Check**: `GET /api/health/` returns `{"service": "MYIQ Backend API", "status": "ok", "database": "connected"}`.
- **CORS**: `CORS_ALLOW_ALL_ORIGINS = DEBUG` is enabled in `backend/config/settings.py` for local multi-host development.
- **Database Seeding**: Use `manage.py shell` to inspect or seed `QuestionCategory`, `Question`, `QuestionOption`, and `TestConfiguration` in `backend/db.sqlite3`.

## 2. Frontend (React + Vite + Tailwind CSS v4)
- **Port**: `5173` (`npm run dev` in `frontend/`)
- **Dynamic API URL**: `frontend/src/services/api.js` uses `VITE_API_BASE_URL` if set, otherwise automatically resolves `${window.location.protocol}//${window.location.hostname}:8000/api` so `localhost`, `127.0.0.1`, and LAN URLs all connect seamlessly.
- **Dashboard Inline Auth**: `/dashboard` renders an inline sign-in + guest assessment launcher when unauthenticated rather than redirecting away.

## 3. Verification Before Finishing
- Run `npm run build` inside `e:\Website\MY-IQ-TEST\frontend` and confirm exit code `0` with zero Vite/Rolldown errors.
- Confirm Django API endpoints respond cleanly (`GET /api/health/`).
