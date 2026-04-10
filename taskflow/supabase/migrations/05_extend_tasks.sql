-- 05_extend_tasks.sql
-- ADDING COMPLETED_AT TO TASKS FOR HEATMAP

ALTER TABLE public.tasks 
ADD COLUMN IF NOT EXISTS completed_at timestamptz;
