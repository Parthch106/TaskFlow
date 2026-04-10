-- MASTER SCHEMA - TaskFlow Platform
-- Consolidates Mission Infrastructure + Multi-Team RBAC

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. TEAMS TABLE
create table if not exists public.teams (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    created_at timestamptz default now()
);
alter table public.teams enable row level security;

-- 3. PROFILES TABLE (Linked to Auth.Users)
create table if not exists public.profiles (
    id uuid references auth.users(id) on delete cascade primary key,
    email text not null,
    full_name text,
    avatar_url text,
    role text not null default 'member' check (role in ('admin','manager','member')),
    team_id uuid references public.teams(id),
    created_at timestamptz default now()
);
alter table public.profiles enable row level security;

-- 4. PROJECTS TABLE
create table if not exists public.projects (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    description text,
    color text not null default '#6366f1',
    status text not null default 'active',
    owner_id uuid references public.profiles(id) not null,
    team_id uuid references public.teams(id),
    created_at timestamptz default now()
);
alter table public.projects enable row level security;

-- 5. TASKS TABLE
create table if not exists public.tasks (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade,
    title text not null,
    description text,
    status text default 'todo' check (status in ('todo','in_progress','review','done')),
    priority text default 'medium' check (priority in ('low','medium','high','urgent')),
    assignee_id uuid references public.profiles(id),
    team_id uuid references public.teams(id),
    due_date date,
    tags text[] default '{}',
    created_by uuid references public.profiles(id) not null,
    created_at timestamptz default now()
);
alter table public.tasks enable row level security;

-- 6. DEFAULT DATA
insert into public.teams (id, name) 
values ('00000000-0000-0000-0000-000000000000', 'General Operations')
on conflict (id) do nothing;

-- 7. RECURSION-SAFE HELPER FUNCTIONS (Security Definer)
create or replace function public.get_my_role()
returns text as $$
  select role from public.profiles where id = auth.uid();
$$ language sql security definer;

create or replace function public.get_my_team()
returns uuid as $$
  select team_id from public.profiles where id = auth.uid();
$$ language sql security definer;

-- 8. AUTOMATION: PROFILE CREATION TRIGGER
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role, team_id)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url',
    'member',
    '00000000-0000-0000-0000-000000000000'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 9. RLS POLICIES (Idempotent)

-- TEAMS
drop policy if exists "Admins and Managers can create teams" on public.teams;
create policy "Admins and Managers can create teams"
  on public.teams for insert
  with check (public.get_my_role() in ('admin', 'manager'));

drop policy if exists "Everyone can view teams" on public.teams;
create policy "Everyone can view teams"
  on public.teams for select
  using (auth.uid() is not null);

-- PROFILES
drop policy if exists "Profile Visibility" on public.profiles;
create policy "Profile Visibility"
  on public.profiles for select
  using (
    public.get_my_role() in ('admin', 'manager') or 
    team_id = public.get_my_team() or
    id = auth.uid()
  );

drop policy if exists "Self Update" on public.profiles;
create policy "Self Update"
  on public.profiles for update
  using (auth.uid() = id);

-- PROJECTS
drop policy if exists "Project Visibility" on public.projects;
create policy "Project Visibility"
  on public.projects for select
  using (
    public.get_my_role() in ('admin', 'manager') or 
    team_id = public.get_my_team()
  );

drop policy if exists "Project Creation" on public.projects;
create policy "Project Creation"
  on public.projects for insert
  with check (auth.uid() is not null);

drop policy if exists "Project Management" on public.projects;
create policy "Project Management"
  on public.projects for all
  using (
    public.get_my_role() in ('admin', 'manager') or 
    owner_id = auth.uid()
  );

-- TASKS
drop policy if exists "Task Visibility" on public.tasks;
create policy "Task Visibility"
  on public.tasks for select
  using (
    public.get_my_role() in ('admin', 'manager') or 
    team_id = public.get_my_team()
  );

drop policy if exists "Task Creation" on public.tasks;
create policy "Task Creation"
  on public.tasks for insert
  with check (auth.uid() is not null);

drop policy if exists "Task Management" on public.tasks;
create policy "Task Management"
  on public.tasks for all
  using (
    public.get_my_role() in ('admin', 'manager') or 
    created_by = auth.uid()
  );
