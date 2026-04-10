-- 06_backfill_task_assignee.sql
-- SEEDING ORPHAN TASKS WITH CHIEF ADMIN AGENT

-- Use the Admin ID from 01_master_seed
-- Admin: Chief Admin (11111111-1111-1111-1111-111111111111)

UPDATE public.tasks
SET assignee_id = '11111111-1111-1111-1111-111111111111'
WHERE assignee_id IS NULL;

-- Also set a default due date if it's currently NULL to clear the dashboard
UPDATE public.tasks
SET due_date = (CURRENT_DATE + INTERVAL '7 days')::date
WHERE due_date IS NULL;
