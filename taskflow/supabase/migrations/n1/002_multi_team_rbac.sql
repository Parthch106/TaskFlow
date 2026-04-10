-- 1. Create Teams Table
create table public.teams (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    created_at timestamptz default now()
);
alter table public.teams enable row level security;

-- 2. Update existing tables
alter table public.profiles add column team_id uuid references public.teams(id);
alter table public.projects add column team_id uuid references public.teams(id);
alter table public.tasks add column team_id uuid references public.teams(id);

-- 3. Create Default Team
insert into public.teams (id, name) 
values ('00000000-0000-0000-0000-000000000000', 'General Operations');

-- 4. Automation: Profile Creation Trigger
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
    '00000000-0000-0000-0000-000000000000' -- Default Team
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for profile creation
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. RLS POLICIES

-- TEAMS
create policy "Admins and Managers can create teams"
  on public.teams for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'manager')
    )
  );

create policy "Everyone can view teams"
  on public.teams for select
  using (auth.uid() is not null);

-- PROFILES
create policy "Users can view peers in their team or all if manager/admin"
  on public.profiles for select
  using (
    role in ('admin', 'manager') or 
    team_id = (select team_id from public.profiles where id = auth.uid())
  );

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- PROJECTS
create policy "Project Visibility"
  on public.projects for select
  using (
    (select role from public.profiles where id = auth.uid()) in ('admin', 'manager') or 
    team_id = (select team_id from public.profiles where id = auth.uid())
  );

create policy "Project Creation"
  on public.projects for insert
  with check (auth.uid() is not null);

create policy "Project Management"
  on public.projects for all
  using (
    (select role from public.profiles where id = auth.uid()) in ('admin', 'manager') or 
    owner_id = auth.uid()
  );

-- TASKS
create policy "Task Visibility"
  on public.tasks for select
  using (
    (select role from public.profiles where id = auth.uid()) in ('admin', 'manager') or 
    team_id = (select team_id from public.profiles where id = auth.uid())
  );

create policy "Task Creation"
  on public.tasks for insert
  with check (auth.uid() is not null);

create policy "Task Management"
  on public.tasks for all
  using (
    (select role from public.profiles where id = auth.uid()) in ('admin', 'manager') or 
    created_by = auth.uid()
  );
