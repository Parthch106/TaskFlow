-- 04_extend_projects.sql
-- ADDING TECH STACK AND REPO URL TO PROJECTS

ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS tech_stack text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS repository_url text,
ADD COLUMN IF NOT EXISTS start_date date,
ADD COLUMN IF NOT EXISTS end_date date;
