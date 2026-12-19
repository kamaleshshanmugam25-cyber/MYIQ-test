---
name: myiq-assessment-engine
description: >-
  Architecture and conventions for MYIQ cognitive assessments, Diagram Aptitude SVGs,
  the 200-challenge Coding Logic Assessment, and out-of-200 IQ results reporting.
---

# MYIQ Assessment & Coding Engine

## 1. Cognitive & Diagram Assessments (`/test`)
- **Categories**: 6 active domains (`Numerical`, `Logical`, `Pattern`, `Abstract`, `Spatial`, `Verbal` Reasoning), each seeded with 30 active questions (`180` total) in Django.
- **Topic & Random Selection**: `POST /api/tests/start/` accepts optional `{ category_id }`. Omitting `category_id` starts a randomized mixed session across all domains.
- **Untimed Focus Mode**: `TestPage.jsx` runs untimed (`TestConfiguration.duration_minutes = 240`, `total_questions = 30`) with auto-save via `POST /api/tests/session/<id>/answer/`, keyboard shortcuts (`A–D` / `1–4`, `←`/`→`, `F`), and an on-demand Question Navigator modal.
- **Diagram Aptitude**: Questions containing `[diagram:<type>]` are parsed by `extractDiagram()` in `frontend/src/components/DiagramAptitude.jsx` and rendered as crisp `#111111` / `#FF5A1F` SVGs (`rotation-arrow`, `matrix-dots`, `cube-net`, `mirror-shape`, `shape-sides`, `analog-grid`).

## 2. Results & IQ Scale (`/results/:resultId`)
- `ResultsPage.jsx` computes and displays an **IQ Level out of 200** inside `CircularScore` with tier classification (`Developing`, `Average`, `High Average`, `Superior`, `Exceptional`) and a `0–200` spectrum bar.
- Supports PDF report download (`/api/results/<id>/report/`), domain `BarChart` + `RadarChart`, and filterable question-by-question review.

## 3. Coding Logic Assessment (`/coding` & `/coding/:problemId`)
- **Problem Bank**: `frontend/src/data/codingProblems.js` exports `CODING_PROBLEMS` (200 challenges: 70 Basic, 70 Intermediate, 60 Advanced).
- **2-Step Flow**: `/coding` lists challenges with level filters, search, and pagination; `/coding/:problemId` opens a split IDE with empty function stubs in JavaScript, Python, Java, and C++.
- **IDE Features**: `Tab` and `Enter` auto-indentation (`:` for Python, `{` for brace languages), live JS test execution, and Python `IndentationError` validation.
