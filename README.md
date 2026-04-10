# 🛰️ TaskFlow: Tactical AI Orchestration Platform

**TaskFlow** is a next-generation project management and tactical orchestration engine designed for high-velocity teams. By fusing **Claude AI Intelligence** with a high-performance **3D Mission Control** interface, it transforms abstract project visions into granular, executable roadmaps.

![TaskFlow Header](https://raw.githubusercontent.com/shadcn-ui/ui/main/public/og.png) *<!-- Placeholder for actual project banner -->*

---

## 🚀 The Mission Control Experience

TaskFlow is more than a task manager; it's an operational command center.

### 🧠 **AI Project Orchestration**
Leverage advanced LLMs (Anthropic Claude & OpenAI) to handle the heavy lifting of project breakdown. Input a high-level vision, and TaskFlow generates a structured sequence of tasks, priorities, and technical roadmaps.

### 🎮 **Tactical 3D Interface**
A premium, glassmorphic "Mission Control" dashboard built with **Three.js** and **Framer Motion**. Features interactive 3D holographic backgrounds, mouse parallax effects, and smooth layout transitions for a state-of-the-art developer experience.

### 📋 **Granular Intel (Feedback System)**
A dual-tabbed evaluation grid allowing Managers and Admins to deploy structured feedback. Track professional growth with performance markers, ratings, and actionable improvement areas.

### 🛡️ **Atomic Security & RBAC**
Enterprise-grade security powered by **Supabase Row Level Security (RLS)**.
- **Admins**: Total operational oversight and team management.
- **Managers**: Project creation and personnel evaluation.
- **Members**: Mission execution and collaborative intel updates.

---

## 🛠️ The Tactical Stack

TaskFlow is built on the bleeding edge of the modern web ecosystem:

- **Framework**: [Next.js 16 (Turbopack)](https://nextjs.org/) using the new **Proxy Architecture**.
- **Rendering**: React 19 with Server/Client component orchestration.
- **Database & Auth**: [Supabase](https://supabase.com/) (PostgreSQL + GoTrue).
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) + [Radix UI](https://www.radix-ui.com/).
- **Visuals**: [Three.js](https://threejs.org/) + [@react-three/fiber](https://github.com/pmndrs/react-three-fiber) + [@react-three/drei](https://github.com/pmndrs/drei).
- **Motion**: [Framer Motion](https://www.framer.com/motion/).
- **Analytics**: [PostHog](https://posthog.com/).
- **Validation**: [Zod](https://zod.dev/) for type-safe tactical schemas.

---

## 🏗️ System Architecture

### **Proxy Pattern (Next.js 16)**
TaskFlow utilizes the latest Next.js 16 `proxy.ts` convention for its edge-level request boundary. This ensures secure session management and role-based redirects before requests ever hit the application layer.

### **Security Layer (Supabase RLS)**
Every table in the database is protected by granular SQL policies:
- `get_my_role()`: A recursive-proof PL/pgSQL function determines the user's role.
- `team_id` Isolation: Users can only see data belonging to their specific tactical unit.

### **Dynamic Branding**
Full support for **Dark/Light** modes using `next-themes` with tactical UI adjustments (glassmorphism intensity changes based on light levels).

---

## 📖 Database Schema

| Table | Purpose | Security Policy |
| :--- | :--- | :--- |
| `profiles` | Vital agent metadata and roles. | Self-update only. |
| `teams` | Strategic grouping of agents. | Admin/Member restricted. |
| `projects` | High-level tactical objectives. | Role-based (Admin/Manager). |
| `tasks` | Atomic executable units. | Team-isolation & Assignee logic. |
| `feedback` | Performance evaluation & intel. | Reviewer/Recipient only. |

---

## 🔧 Deployment & Initialization

### **1. Clone & Install**
```bash
git clone https://github.com/your-repo/taskflow.git
cd taskflow/taskflow
npm install
```

### **2. Tactical Configuration**
Create a `.env.local` file with your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ANTHROPIC_API_KEY=your-claude-key
OPENAI_API_KEY=your-openai-key
```

### **3. Database Migration**
Apply the tactical schemas in order:
1. `00_master_reboot.sql`
2. `02_rls_crud_policies.sql`
... through `09_feedback_schema.sql`

### **4. Boot System**
```bash
npm run dev
```

---

## 📁 Project Structure

```bash
taskflow/
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── (dashboard)     # Protected Tactical Grid
│   │   ├── (public)        # Hero & Auth portals
│   │   └── proxy.ts        # Edge Boundary (Next.js 16 convention)
│   ├── components/
│   │   ├── dashboard/      # Tactical UI Components
│   │   ├── public/         # 3D landing elements
│   │   └── ui/             # Core Design System
│   └── lib/                # Shared logic & Supabase Clients
├── supabase/
│   └── migrations/         # SQL Schemas & RLS Policies
└── scripts/                # Database seeding & Admin tools
```

---

## ⚖️ License
Proprietary Tactical Engine. Use only within authorized operational zones.
