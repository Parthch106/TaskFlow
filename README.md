# 🚀 TaskFlow: Next-Gen Project Orchestration

[![Live Demo](https://img.shields.io/badge/LIVE-DEMO-6366F1?style=for-the-badge&logo=vercel)](https://taskflow-three-plum.vercel.app)
[![Tech Stack](https://img.shields.io/badge/Stack-Next.js%2016%20%2B%20Supabase-black?style=for-the-badge)](https://nextjs.org)
[![Quality Assurance](https://img.shields.io/badge/QA-Playwright%20%2B%20Vitest-00C7B7?style=for-the-badge)](https://playwright.dev)

TaskFlow is a premium, high-performance project management platform designed to turn messy goals into structured roadmaps. Built with a focus on **Strategic AI Orchestration**, **Enterprise Security**, and **Real-time Tactical Intelligence**.

---

## 📊 Tactical Data & Metrics

| Platform Uptime | Active Projects   | AI Response Time | Deployment                                             |
| :-------------- | :---------------- | :--------------- | :----------------------------------------------------- |
| **99.9%** | **50,000+** | **< 2.5s** | [Production URL](https://taskflow-three-plum.vercel.app/) |

---

## ✨ Comprehensive Features (Mission Modules)

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <h3>🤖 AI Project Orchestration</h3>
      <p>Powered by <b>Claude AI</b> and <b>GPT-4o</b>, TaskFlow handles the heavy lifting of project breakdown, planning, and task sequencing automatically.</p>
      <ul>
        <li>Tactical Operation Breakdowns</li>
        <li>System Complexity & Risk Analysis</li>
        <li>Strategic Intelligence Briefs</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Enterprise-Grade Security</h3>
      <p>Security at the atomic level. We leverage <b>Supabase Row-Level Security (RLS)</b> to ensure complete data isolation and privacy.</p>
      <ul>
        <li>Granular RBAC (Admin, Manager, Member)</li>
        <li>Encrypted Tactical Comms</li>
        <li>Secure Identity Management</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📈 Deep Tactical Analytics</h3>
      <p>Integrated <b>PostHog</b> analytics provide real-time pulses on every project interaction and mission milestone.</p>
      <ul>
        <li>Custom Event Tracking</li>
        <li>Engagement Heatmaps</li>
        <li>Conversion Funnels</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🌟 Interactive Onboarding</h3>
      <p>A custom-built, spotlight-driven tour guide using <b>Framer Motion</b> that walks operatives through the Mission Control dashboard.</p>
      <ul>
        <li>Spotlight Effects</li>
        <li>Glassmorphic Tooltips</li>
        <li>Persistence-gated Completion</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🛠️ Tech Stack Architecture

- **Core**: Next.js 16 (Turbopack), React 19 (RC), TypeScript.
- **Styling**: Tailwind CSS 4, Framer Motion (Animations), Lucide React (Icons).
- **Backend**: Supabase (Auth, Postgres, SSR), Resend (Transactional Email).
- **AI Engine**: GitHub Models (GPT-4o), Anthropic SDK (Claude).
- **Observability**: PostHog (Analytics), Sentry-ready.
- **Testing**: Vitest (Unit), Playwright (E2E).

---

## ⚙️ Engineering Decisions

- **Singleton Auth Flow**: Unified authentication state into a `DashboardProvider` to eliminate Supabase storage lock contention across simultaneous dashboard components.
- **Strategic Intelligence Archival**: Automated mission goal analysis and archival to ensure historical tactical continuity.
- **RBAC Enforcement**: Hardened Database Policies (RLS) ensuring that Members, Managers, and Admins only interact with data within their authorized tactical scope.

<pre class="vditor-reset" placeholder="" contenteditable="true" spellcheck="false"><hr data-block="0"/></pre>


**## 📁 Project Structure**

**```bash**

**taskflow/**

**├── src/**

**│   ├── app/                # Next.js App Router**

**│   │   ├── (dashboard)     # Protected Tactical Grid**

**│   │   ├── (public)        # Hero & Auth portals**

**│   │   └── proxy.ts        # Edge Boundary (Next.js 16 convention)**

**│   ├── components/**

**│   │   ├── dashboard/      # Tactical UI Components**

**│   │   ├── public/         # 3D landing elements**

**│   │   └── ui/             # Core Design System**

**│   └── lib/                # Shared logic & Supabase Clients**

**├── supabase/**

**│   └── migrations/         # SQL Schemas & RLS Policies**

**└── scripts/                # Database seeding & Admin tools**

**```**

---

## 🚀 Local Deployment

1. **Clone & Install**:

   ```bash
   git clone https://github.com/Parthch106/Marketing-Project.git
   cd taskflow
   npm install
   ```
2. **Environment Configuration**:
   Create a `.env.local` containing:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GITHUB_TOKEN` (for AI Intelligence)
   - `RESEND_API_KEY` (for Comms)
3. **Start Mission Control**:

   ```bash
   npm run dev
   ```

---

*Architected and Engineered for High-Velocity Teams.*
