# ERToc Learning Portal

A Next.js application for the ERToc Study Library and Learning Portal.

## Product scope

- Study Library: publications, revisions, chapters and structured content blocks.
- Learning management: courses, releases, modules, lessons, activities and assessments.
- Learner experience: catalogue, reading, lesson navigation and progress.
- Future facilitator support: learning groups and enrolments.
- Content governance: draft, review, approval and publication states.

All visible sample content is fictional demonstration material and is not approved Church teaching.

## Technology

- Next.js App Router and React
- TypeScript
- PostgreSQL via the server-only `pg` driver
- SQL migration files in `db/migrations`
- Vercel deployment from GitHub

## Local development

Requirements: Node.js 20.9 or later and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

The front-end demonstration works without database credentials. Database API routes return a safe configuration response until the database environment variables are supplied.

## Database setup

1. Create the Azure PostgreSQL application database (for example `ertoc_lms`).
2. Create a restricted application login (for example `ertoc_app`); do not use the server administrator login from the application.
3. Review and apply `db/migrations/001_initial_schema.sql` using a controlled migration process.
4. Configure the server-side variables shown in `.env.example`.

Never commit `.env.local`, passwords, connection strings, tokens or other secrets.

## API

- `GET /api/health` — application/database readiness (does not expose credentials or host details).
- `GET /api/publications` — published Study Library catalogue.
- `GET /api/courses` — published course catalogue.

The API currently provides read-only public catalogue access. Write endpoints and authoring controls are deliberately withheld until authentication, role-based authorization, CSRF protections where applicable, audit logging and review workflows are implemented.

## Security status

This is a development foundation, not production-ready for real learner accounts or Church content. Authentication, account recovery, server-side authorization, rate limiting, audit trails, private learner progress and assessment submission are not yet enabled. Do not enter personal learner data.

Database credentials are accessed only in server-side code through `lib/db.ts`. Do not prefix secrets with `NEXT_PUBLIC_`.

## Deployment

The Vercel project is connected to this GitHub repository and creates preview deployments from the development branch. The intended production branch is `main`; merge the draft pull request only after the learner experience, security baseline and release checks have been reviewed. A successful preview deployment is not a production release.

Set environment variables in Vercel only after the backend and secure Azure network path have been configured. The current Azure firewall has no allowed client IPs, so the Vercel API will not be able to connect yet.
