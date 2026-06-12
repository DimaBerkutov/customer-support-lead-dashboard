# Customer Support Lead Dashboard

A production-ready, AI-augmented dashboard built for customer support team leads. Provides real-time ticket management, AI-powered insights, live chat simulation, and analytics — all in a single, cohesive interface.

---

## Live Demo
Check out the live version of the dashboard: https://dimaberkutov.github.io/customer-support-lead-dashboard/

---

## Business Purpose

- **Unified ticket queue** — monitor, filter, and triage support tickets by priority, status, and category in real time
- **AI-driven insights** — per-ticket analysis powered by a server-side AI route that surfaces root causes, suggested responses, and escalation signals
- **Live chat simulation** — built-in chat window with realistic message simulation for training and demo scenarios
- **Analytics screen** — aggregated metrics on ticket volume, resolution time, and team performance
- **Settings management** — configurable thresholds, notification rules, and team preferences

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org/) (App Router, React 19) |
| Language | TypeScript 5 (strict mode) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com/) |
| State Management | [Zustand 5](https://zustand-demo.pmnd.rs/) |
| Backend / Database | [Supabase](https://supabase.com/) (PostgreSQL + Row Level Security) |
| Auth | Supabase Auth via `@supabase/ssr` middleware |
| Forms | React Hook Form + Zod |
| Icons | Lucide React |
| Seed / Scripts | `tsx` + `dotenv` |

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/DimaBerkutov/customer-support-lead-dashboard.git
cd customer-support-lead-dashboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
OPENAI_API_KEY=<your-openai-api-key>
```

> **Never commit `.env.local` or `.env` to version control.** Both are listed in `.gitignore`.

### 4. Apply the database schema

Run the SQL schema against your Supabase project via the SQL Editor or CLI:

```bash
# Via Supabase CLI
supabase db push --db-url postgresql://postgres:<password>@<host>:5432/postgres < supabase_schema.sql
```

Or paste the contents of `supabase_schema.sql` directly into the **Supabase SQL Editor**.

If you encounter permission issues, apply the fix script as well:

```bash
# Via the helper script (requires SUPABASE_SERVICE_ROLE_KEY in .env)
node scripts/apply_supabase_fix.mjs
```

### 5. Seed the database

Populate the database with realistic demo tickets and agents:

```bash
npx tsx seed.ts
```

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Database Schema

The schema lives in `supabase_schema.sql` and defines the following core tables:

### `tickets`

| Column | Type | Description |
|---|---|---|
| `id` | `uuid` | Primary key |
| `title` | `text` | Short ticket summary |
| `description` | `text` | Full issue description |
| `status` | `ticket_status` | `open` · `in_progress` · `resolved` · `closed` |
| `priority` | `ticket_priority` | `low` · `medium` · `high` · `critical` |
| `category` | `ticket_category` | `billing` · `technical` · `account` · `general` |
| `customer_name` | `text` | Submitting customer |
| `customer_email` | `text` | Contact email |
| `assigned_agent_id` | `uuid` | FK → `agents.id` |
| `created_at` | `timestamptz` | Auto-set on insert |
| `updated_at` | `timestamptz` | Auto-updated via trigger |
| `resolved_at` | `timestamptz` | Nullable, set on resolution |
| `ai_summary` | `text` | AI-generated ticket summary |
| `ai_suggested_response` | `text` | AI-generated reply draft |
| `ai_escalation_risk` | `numeric` | 0–1 escalation probability score |

### `agents`

| Column | Type | Description |
|---|---|---|
| `id` | `uuid` | Primary key |
| `name` | `text` | Full name |
| `email` | `text` | Unique work email |
| `avatar_url` | `text` | Profile picture URL |
| `is_active` | `boolean` | Active/inactive flag |

### `ticket_messages`

| Column | Type | Description |
|---|---|---|
| `id` | `uuid` | Primary key |
| `ticket_id` | `uuid` | FK → `tickets.id` |
| `sender_type` | `text` | `agent` or `customer` |
| `sender_name` | `text` | Display name |
| `content` | `text` | Message body |
| `created_at` | `timestamptz` | Auto-set on insert |

Row Level Security (RLS) is enabled on all tables. The `supabase_fix_permissions.sql` script grants the necessary privileges to the `anon` and `authenticated` roles.

---

## Project Structure

```
src/
├── app/
│   ├── api/ai/analyze/     # Server-side AI analysis route
│   ├── error.tsx           # Global error boundary
│   ├── layout.tsx          # Root layout with Navigation
│   ├── loading.tsx         # Root loading skeleton
│   └── page.tsx            # Main dashboard entry point
├── components/
│   ├── Navigation.tsx      # Top navigation bar
│   └── ui/                 # Reusable UI primitives (Button, Badge, Input)
├── constants/              # UI strings, simulation config, seed log
├── features/
│   └── tickets/
│       ├── components/     # TicketList, ChatWindow, AiInsights
│       └── screens/        # Analytics, Settings screens
├── store/
│   └── useTicketStore.ts   # Zustand global store
├── types/
│   └── index.ts            # Shared TypeScript interfaces
└── utils/
    ├── cn.ts               # Tailwind class merger utility
    └── supabase/           # Supabase client/server helpers
```

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx tsx seed.ts` | Seed database with demo data |
| `node scripts/apply_supabase_fix.mjs` | Apply RLS permission fixes |

---

## License

Private repository. All rights reserved.
