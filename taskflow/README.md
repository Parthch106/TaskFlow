# TaskFlow: Mission Control Dashboard

[![Live Demo](https://img.shields.io/badge/LIVE-DEMO-6366F1?style=for-the-badge&logo=vercel)](https://taskflow-three-plum.vercel.app)

TaskFlow is a premium, high-performance project management platform designed for architectural reasoning and tactical mission deployment. Built with **Next.js 16 (Turbopack)**, **Supabase**, and **GitHub Models AI**.

## 🚀 Deployment & Demo
- **Production URL**: [taskflow-three-plum.vercel.app](https://taskflow-three-plum.vercel.app)
- **Tech Stack**: Next.js 16, React 19, Tailwind CSS 4, Framer Motion, Supabase SSR, GitHub Models (GPT-4o).

## ✨ Key Features

### 1. Strategic AI Orchestration
Powered by **GitHub Models (GPT-4o)**, the AI Assistant analyzes high-level mission goals to generate:
- Tactical Operation Breakdowns.
- System Complexity & Risk Analysis.
- Markdown-formatted Strategic Intelligence Briefs.
- Automatic mission archival for historical tactical continuity.

### 2. Infinite Interactive Onboarding
A custom-built, spotlight-driven tour guide using **Framer Motion** and **Database Persistence**.
- Real-time highlighting of Mission Control features.
- Spotlight effects with glassmorphic tooltip styling.
- Verification-gated completion states.

### 3. Tactical Command Dashboard
- **Mission Identity**: High-fidelity profile management with personalized Operative metrics.
- **3D Card Rendering**: Smooth tilt interactions for strategic targets (Projects).
- **Notification Hub**: Real-time tactical signal updates.
- **Dynamic Breadcrumbs**: Automatic path resolution for stable navigation.

## 🛠️ Local Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Parthch106/Marketing-Project.git
   cd taskflow
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env.local` file in the root directory (see section below).

4. **Initialize Database**:
   Apply the migrations in the `supabase/migrations` folder to your Supabase instance.

5. **Start Dev Server**:
   ```bash
   npm run dev
   ```

## ⚙️ Environment Variables

Copy `.env.example` to `.env.local` and fill in the following:

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client-side Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase service role key (for migrations) |
| `GITHUB_TOKEN` | GitHub Personal Access Token (for AI Strategic Intelligence) |
| `RESEND_API_KEY` | Transactional Email API Key |

## 📐 Strategic Decisions

- **Centralized Auth Context**: We unified auth state into a `DashboardProvider` to prevent Supabase storage lock contention across simultaneous dashboard components.
- **Flattened Routing Architecture**: Moved from Route Groups to explicit paths to resolve intermittent Next.js 16 navigation 404s.
- **Service-Role Isolation**: Migrated database repair logic to migrations and service-role scripts to ensure RLS compliance while maintaining administrative flexibility.

---

*Designed and Architected by Antigravity.*
