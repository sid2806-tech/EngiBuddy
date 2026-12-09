# EngiBuddy — Your Engineering Study Buddy

All-in-one learning platform for engineering students, initially focused on **Savitribai Phule Pune University (SPPU), Maharashtra**.

## Features Implemented

- **Landing Page (`/`)**: Modern responsive startup landing page with Light/Dark theme toggle.
- **Student Home Dashboard (`/dashboard`)**: Personalized greeting, branch & semester summary, study streak, 6 quick action cards, popular PYQs, recently viewed notes, upcoming exam windows, recommended courses, and internship preview.
- **Study Material Library (`/library`)**: Filter by SPPU Year (`FE, SE, TE, BE`), Branch (`Computer, IT, AIDS, ENTC, Mechanical, Civil, Electrical`), Semester (`1–8`), Unit, and Material Type (`Notes`, `Question Papers`, `Solved Papers`, `Practical Manuals`, `Lab Assignments`, `PPTs`, `Reference PDFs`). Includes inline PDF viewer modal, real PDF downloads with download counter, bookmarking, and material reporting.
- **+ Upload Material (`/upload`)**: Multipart file upload (PDF, DOCX, PPTX, images up to 15 MB) saved securely with `Pending Review` -> Admin Approval -> `Approved` workflow and `+25 Contributor Points`.
- **SPPU Syllabus Explorer (`/syllabus`)**: Filterable FE–BE subject & unit breakdown with important topics, PYQ mapping, downloadable syllabus PDFs (`/api/syllabus/[id]/pdf`), and clear `Sample` labels with official references (`unipune.ac.in`, `mysppu.in`).
- **EngiBuddy AI (`/ai-assistant`)**: Multi-mode engineering study assistant (Explain Simply, 6-Mark Exam Answer, Unit-Wise Notes, Generate MCQs, Explain Diagram, Revision Timetable, Summarize PDF) with chat history, PDF upload, copy button, and server-side Gemini/OpenAI integration (runs in clearly labeled Demo Mode when API keys are omitted).
- **Internship & Certification Hub (`/internship-hub`)**: 10 course categories, free HTML5 video player, lesson & project tracking, final assessment quiz, Razorpay certificate checkout (`₹99` / `₹149` / `₹199`), and public QR verification (`/certificates/[id]`) with print-to-PDF and LinkedIn sharing.
- **Internship Opportunities (`/internships`)**: Searchable listings (marked `Demo Listing` until verified postings are added) with Save & Apply actions.
- **Exam Preparation (`/exam-prep`)**: Timed MCQ mock tests, instant score + answer explanations, repeated question analysis, and leaderboard.
- **Student Utilities (`/utilities`)**: Working SGPA Calculator, CGPA Calculator, SPPU Percentage Calculator, 75% Attendance Calculator, Backlog Tracker, Study Planner, Exam Countdown, and Assignment Tracker.
- **Placement Preparation (`/placement`)**: Java, C++, Python, and JavaScript tracks, DSA checklist, aptitude & company prep, and live printable Resume Builder.
- **Student Community (`/community`)**: Branch & category filtered discussions, likes, saves, comments, and moderation reporting.
- **Freemium & Pricing (`/pricing`)**: Free vs Pro Monthly (`₹59/mo`) and Pro Yearly (`₹499/yr`) via Razorpay.
- **Authentication (`/auth`, `/profile`)**: Signup, Login, Forgot Password, Profile Editor, Google OAuth bridge (via Supabase), and role-based session cookies.
- **Admin Dashboard (`/admin`)**: RBAC-protected panel to approve/reject uploaded PDFs (auto-awarding +25 contributor points), manage students, courses, internships, mock tests, reports, ads, and revenue.

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Next.js API Routes + Zod validation + HMAC-SHA256 signed HTTP-only cookies
- **Database & Storage**: Supabase PostgreSQL + Supabase Storage (`supabase/schema.sql`) with built-in persistent local file store (`.data/`) for immediate zero-config local execution
- **AI**: Gemini API (`GEMINI_API_KEY`) or OpenAI API (`OPENAI_API_KEY`)
- **Payments**: Razorpay Orders & Server-Side Signature Verification

---

## Running Locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment (optional for local demo mode)**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in keys as needed:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (run `supabase/schema.sql` in Supabase SQL Editor first)
   - `GEMINI_API_KEY` or `OPENAI_API_KEY` (otherwise EngiBuddy AI runs in clearly labeled Demo Mode)
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` (required for live/test Razorpay checkout)

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

### Demo Accounts (Local Persistence Mode)
On `/auth`, you can use the **Fill Student** or **Fill Admin** quick buttons:
- **Student**: `aarav.patil@engibuddy.edu` / `Student@123`
- **Admin**: `admin@engibuddy.edu` / `Admin@123`

---

## Production Verification & Deployment (Vercel)

1. Build check:
   ```bash
   npm run build
   ```
2. Push to GitHub and import into **Vercel**, adding all variables from `.env.example` in Vercel Project Settings.
3. Ensure `supabase/schema.sql` is executed in your Supabase project and a private storage bucket named `study-materials` exists.
