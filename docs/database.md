# Database Design (PostgreSQL 17)

The database schema will be implemented in Phase 3 across the Django apps and will include:

1. `User` & `UserProfile` (`accounts`)
2. `QuestionCategory`, `Question`, `QuestionOption` (`questions`)
3. `TestConfiguration`, `TestSession`, `TestAnswer` (`tests`)
4. `TestResult`, `CategoryPerformance` (`results`)
5. `Certificate` (`certificates`)
6. `Payment` (`payments`)
7. `FAQ`, `WebsiteSettings` (`dashboard`)

All models will include `created_at` and `updated_at` timestamps, proper foreign keys, indexes, and unique constraints.
