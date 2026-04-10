-- 07_final_tactical_fix.sql
-- UNIFIED MIGRATION FOR MISSION CONTROL
-- Run this in your Supabase SQL Editor to resolve all 403 / PGRST errors.

BEGIN;

-- 1. ADD MISSING COLUMN FOR HEATMAP & TIMELINE
ALTER TABLE public.tasks 
ADD COLUMN IF NOT EXISTS completed_at timestamptz;

-- 2. UPDATE SECURITY POLICY TO ALLOW CLAIMING MISSIONS
DROP POLICY IF EXISTS "Task Update" ON public.tasks;
CREATE POLICY "Task Update" ON public.tasks 
FOR UPDATE USING (
  get_my_role() IN ('admin', 'manager') OR 
  created_by = auth.uid() OR 
  assignee_id = auth.uid() OR
  (assignee_id IS NULL AND team_id = get_my_team())
);

-- 3. BACKFILL ORPHAN TASKS WITH CHIEF ADMIN AGENT
-- Admin ID from the master seed: 11111111-1111-1111-1111-111111111111
UPDATE public.tasks
SET assignee_id = '11111111-1111-1111-1111-111111111111'
WHERE assignee_id IS NULL;

-- 4. SET DEFAULT DUE DATES FOR DASHBOARD VISIBILITY
UPDATE public.tasks
SET due_date = (CURRENT_DATE + INTERVAL '7 days')::date
WHERE due_date IS NULL;

COMMIT;

-- 5. RELOAD CACHE SO APIs RECOGNIZE THE CHANGES IMMEDIATELY
NOTIFY pgrst, 'reload-schema';
