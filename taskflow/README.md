# TaskFlow

> Modern project management platform built with Next.js 14, Supabase, and Claude AI.

**Live demo:** https://taskflow-xyz.vercel.app

## Features
- Public marketing site (landing, pricing pages)
- Full auth: email/password + GitHub OAuth
- Dashboard with projects, tasks CRUD, team management
- AI task generation via Claude API
- Role-based access control (admin / manager / member)
- Real-time analytics with PostHog
- Email notifications via Resend
- SEO: sitemap, robots.txt, OpenGraph, JSON-LD
- Docker for local dev · Vitest unit tests · Playwright E2E

## Local Setup

```bash
git clone https://github.com/your-handle/taskflow
cd taskflow && npm install
cp .env.example .env.local # Fill in your keys
npm run dev
```

## Environment Variables

| Variable | Description |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Supabase public anonymous key |
| SUPABASE_SERVICE_ROLE_KEY | Supabase private service role key |
| ANTHROPIC_API_KEY | Claude AI API key |
| NEXT_PUBLIC_POSTHOG_KEY | PostHog project API key |
| NEXT_PUBLIC_POSTHOG_HOST | PostHog API Host URL (usually https://eu.i.posthog.com) |
| RESEND_API_KEY | Resend Email API Key |

## Architecture decisions
- App Router chosen for RSC + streaming support
- Supabase RLS enforced at DB level (not just API)
- ANTHROPIC_API_KEY never exposed to client
- PostHog runs client-side, server-side key never exposed

## Screenshots
*(Provide screenshots here)*
