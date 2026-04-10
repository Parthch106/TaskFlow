-- 1. EXTENSIONS & CLEANUP
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Crucial: Drop the ghost trigger from the internal auth schema before we reboot
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 2. TABLES
CREATE TABLE IF NOT EXISTS public.teams (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    name text NOT NULL,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email text NOT NULL,
    full_name text,
    avatar_url text,
    role text NOT NULL DEFAULT 'member' CHECK (role IN ('admin','manager','member')),
    team_id uuid REFERENCES public.teams(id),
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.projects (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    name text NOT NULL,
    description text,
    color text NOT NULL DEFAULT '#6366f1',
    status text NOT NULL DEFAULT 'active',
    owner_id uuid REFERENCES public.profiles(id) NOT NULL,
    team_id uuid REFERENCES public.teams(id),
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tasks (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    status text DEFAULT 'todo' CHECK (status IN ('todo','in_progress','review','done')),
    priority text DEFAULT 'medium' CHECK (priority IN ('low','medium','high','urgent')),
    assignee_id uuid REFERENCES public.profiles(id),
    team_id uuid REFERENCES public.teams(id),
    due_date date,
    tags text[] DEFAULT '{}',
    created_by uuid REFERENCES public.profiles(id) NOT NULL,
    completed_at timestamptz,
    created_at timestamptz DEFAULT now()
 );


-- 3. RECURSION-PROOF HELPER FUNCTIONS (SECURITY DEFINER)
-- We set the search_path specifically to avoid security issues
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (SELECT role FROM public.profiles WHERE id = auth.uid());
END;
$$;

CREATE OR REPLACE FUNCTION public.get_my_team()
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (SELECT team_id FROM public.profiles WHERE id = auth.uid());
END;
$$;

-- 4. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- 5. POLICIES

-- Profiles: Authenticated users can see profiles
CREATE POLICY "Profile Visibility" ON public.profiles FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Teams: Everyone can view teams they belong to, Admins view all
CREATE POLICY "Team Access" ON public.teams FOR SELECT
USING (get_my_role() = 'admin' OR id = get_my_team());

-- Projects: Role-based and Team-based access
CREATE POLICY "Project Access" ON public.projects FOR SELECT
USING (
  get_my_role() IN ('admin', 'manager') OR 
  team_id = get_my_team() OR
  owner_id = auth.uid()
);

-- Tasks: Role-based and Team-based access
CREATE POLICY "Task Access" ON public.tasks FOR SELECT
USING (
  get_my_role() IN ('admin', 'manager') OR 
  team_id = get_my_team() OR
  assignee_id = auth.uid()
);

-- 6. PERMISSIONS
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
