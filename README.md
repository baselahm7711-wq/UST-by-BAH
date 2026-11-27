# UST by BAH – University Management System

A monorepo starter for UST Marib, Yemen:
- `apps/api`: NestJS + Prisma + PostgreSQL API, JWT authentication, server-side RBAC and audit logging.
- `apps/admin`: Next.js admin portal (Arabic RTL / English LTR starter).
- `apps/mobile`: Flutter Android/iOS starter.
- `infra`: Docker Compose PostgreSQL.

## Important data policy
No real students, doctors, or courses are seeded. The initial academic year is `2023–2024`; semester dates remain `NULL` until configured by an administrator.

## Prerequisites
Node.js 20+, npm 10+, Docker Desktop, Flutter stable, PostgreSQL (or Docker).

## Quick start (API + database)
1. Copy `apps/api/.env.example` to `apps/api/.env` and set a long `JWT_ACCESS_SECRET`.
2. From repository root:
   ```bash
   docker compose -f infra/docker-compose.yml up -d
   cd apps/api
   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   npm run seed:bootstrap
   npm run start:dev
   ```
3. API: `http://localhost:4000/api`; health: `GET /api/health`.

The bootstrap seed creates only a single owner account from environment variables; it creates the academic year and structure with no people/courses.
Set `OWNER_EMAIL` and `OWNER_PASSWORD` in `.env` before running it.

## Admin portal
```bash
cd apps/admin
npm install
cp .env.example .env.local
npm run dev
```
Open `http://localhost:3000`. Configure `NEXT_PUBLIC_API_URL=http://localhost:4000/api`.

## Flutter
```bash
cd apps/mobile
flutter pub get
flutter run
```
Set API base URL in `lib/config.dart` for emulator/device networking.

## Security and production checklist
- Replace all secrets; use HTTPS and secure secret storage.
- Configure CORS to exact deployed origins.
- Add refresh-token rotation, MFA, password reset and email verification before public deployment.
- Configure backups, monitoring, rate limits, WAF, and database access restrictions.
- Review local legal/privacy requirements and university data governance.
- Run migrations as a deployment step; do not use `prisma db push` in production.
- Restrict owner bootstrap credentials and rotate immediately after first login.

## Initial academic structure
Faculty: Medicine and Health Sciences.
Departments: Human Medicine, Pharmacy, Medical Laboratories, Nursing, Dentistry, Health Sciences.
Five levels per department, each with semester 1 and 2. Semester start/end dates are intentionally empty.


## Current implementation status (starter MVP)
Implemented in source:
- PostgreSQL schema for users, roles, permissions, academic hierarchy, doctors, students, courses, sections, enrollments, lectures, attendance, and audit events.
- JWT login; bcrypt password hashing; server-side global authentication guard; permission checks on user and academic endpoints.
- Super Admin bootstrap; initial faculty + six departments + five levels + two semesters per level for academic year 2023–2024.
- User list/create endpoints; academic faculty/department/year/level/semester list/create endpoints; audit events on create/login.
- Admin sign-in shell and mobile sign-in shell.

Not yet implemented (must be completed before the system can be considered feature-complete):
- CRUD screens and API for doctor/student/course/section/timetable.
- Role/permission management UI and safe permission grant/revoke endpoints.
- Lecture workflow review/approval endpoints and attendance capture endpoints.
- Doctor completion calculations, reporting dashboards, Excel import/export.
- Audit-log search UI, automated tests, refresh-token rotation, password recovery, MFA, rate limiting.
- Full Arabic/English language switch and complete mobile workflows.

This is a real source-code foundation, not a finished production system. No build or integration test is claimed: package installation/build verification was not completed in this environment. Do not deploy with real student data until the remaining controls, tests, backups, and security review are completed.
