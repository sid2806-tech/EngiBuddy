# EngiBuddy Security Architecture & Recovery Runbook

## 1. Security Controls Implemented
- **Authentication & Sessions (`src/lib/auth.ts`, `src/lib/session-user.ts`)**:
  - `scrypt` per-user salted password hashing with `crypto.timingSafeEqual` verification.
  - HMAC-SHA256 signed HTTP-only, `SameSite=Lax`, `Secure` (production) session cookies (`engibuddy_session`).
  - Fails closed in production if `ENGIBUDDY_SESSION_SECRET` (<32 chars) is missing; no hardcoded fallback secret.
  - Server-side session check validates both HMAC signature and live `user.role` against the database to immediately invalidate stale tokens after role changes.
- **Role-Based Access Control (RBAC) & Privilege Protection**:
  - `Admin` routes (`/api/admin`, `POST /api/syllabus`, `POST /api/internships`, `create_test`/`add_question` on `/api/exam-prep`, `Video Lectures` upload on `/api/materials`) require verified `user.role === "admin"` on the server and log `403` denials.
  - `PATCH /api/auth/me` strictly enforces `profileUpdateSchema.strict()` and explicitly rejects and logs attempts to modify `role`, `contributorPoints`, `subscriptionTier`, `subscriptionExpiresAt`, or `emailVerified`.
- **Supabase Row Level Security (RLS) & Private Storage (`supabase/schema.sql`)**:
  - RLS enabled on all 15 public tables (`profiles`, `materials`, `material_bookmarks`, `reports`, `syllabus_subjects`, `courses`, `course_progress`, `certificates`, `internships`, `internship_actions`, `mock_tests`, `test_attempts`, `community_posts`, `payments`, `advertisements`).
  - `trg_protect_profile_privileged_fields` trigger prevents non-service-role users from altering privileged profile columns directly in PostgreSQL.
  - `study-materials` Storage bucket is private (`public = false`) with per-user folder policies.
- **File Upload Security (`src/lib/file-security.ts`, `src/app/api/materials/**`)**:
  - Validates magic-byte signatures (`%PDF-`, PNG, JPEG, WEBP, Office OpenXML ZIP markers, MP4/MOV `ftyp`, WebM/MKV EBML, UTF-8 text) and ignores untrusted client-supplied MIME types.
  - Serves inline files with `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox`, and sanitized `Content-Disposition` filenames.
  - External video URLs require `https://` and reject private/loopback IP ranges (SSRF protection).
- **Payments & Rewards Integrity (`src/app/api/payments/**`, `src/app/api/rewards/redeem`)**:
  - Order amounts are calculated strictly on the server from database/constant pricing.
  - Razorpay HMAC-SHA256 signature verified with `crypto.timingSafeEqual`, plus production `razorpay.payments.fetch()` amount/status cross-check and strict order/payment replay idempotency.
- **AI Endpoint Protection (`src/app/api/ai/chat/route.ts`)**:
  - Requires authenticated session (`401` if unauthenticated), enforces per-minute and daily tier-based rate limits, validates attachments with magic bytes (5 MB limit), and isolates untrusted input using prompt boundary tags plus prompt-injection detection.
- **HTTP Headers, CSP, CORS & CSRF (`next.config.ts`, `src/middleware.ts`)**:
  - Security headers: `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and `Strict-Transport-Security` (production).
  - CSRF `Origin`/`Referer` validation and strict CORS origin allowlisting on `/api/*`.

## 2. Database Backup & Recovery Procedure
### Local Persistence Mode (`.data/db.json`)
- **Backup**: Run `node scripts/backup-local-db.mjs` (or call `createLocalDbBackup()` in `src/lib/store.ts`) to write a timestamped snapshot to `.data/backups/db-backup-<timestamp>.json`.
- **Restore**: Stop the server, copy the desired snapshot from `.data/backups/` over `.data/db.json`, and restart the server.

### Production Supabase PostgreSQL
- **Automated Backups**: Enable Supabase Point-in-Time Recovery (PITR) and daily automated backups in **Supabase Dashboard -> Database -> Backups**.
- **Logical Export (`pg_dump`)**:
  ```bash
  pg_dump "$SUPABASE_DB_URL" --format=custom --no-owner --no-acl -f "engibuddy-$(date +%F).dump"
  ```
- **Restore (`pg_restore`)**:
  ```bash
  pg_restore --clean --if-exists --no-owner --no-acl -d "$SUPABASE_DB_URL" engibuddy-YYYY-MM-DD.dump
  ```
- **Storage Bucket**: Sync or version-lock objects in the private `study-materials` bucket before major migrations.
