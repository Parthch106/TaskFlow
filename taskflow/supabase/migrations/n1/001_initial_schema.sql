create extension if not exists "uuid-ossp";

-- profiles (extends auth.users)
create table public.profiles (
    id uuid references auth.users(id) on delete cascade primary key,
    email text not null,
    full_name text,
    avatar_url text,
    role text not null default 'member' check (role in ('admin','manager','member')),
    created_at timestamptz default now()
);
alter table public.profiles enable row level security;

-- projects
create table public.projects (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    description text,
    color text not null default '#6366f1',
    status text not null default 'active',
    owner_id uuid references public.profiles(id) not null,
    created_at timestamptz default now()
);
alter table public.projects enable row level security;

-- tasks (full CRUD module)
create table public.tasks (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade,
    title text not null,
    description text,
    status text default 'todo' check (status in ('todo','in_progress','review','done')),
    priority text default 'medium' check (priority in ('low','medium','high','urgent')),
    assignee_id uuid references public.profiles(id),
    due_date date,
    tags text[] default '{}',
    created_by uuid references public.profiles(id) not null,
    created_at timestamptz default now()
);
alter table public.tasks enable row level security;
