-- 08_unassign_tasks.sql
-- UNASSIGN TASKS SO MEMBERS CAN CLAIM THEM

BEGIN;

-- Remove the Chief Admin assignment so tasks return to 'Unassigned'
-- This allows any team member to see the 'Start Mission' button and claim it.
UPDATE public.tasks
SET assignee_id = NULL
WHERE assignee_id = '11111111-1111-1111-1111-111111111111'
  AND status = 'todo';

COMMIT;

-- Reload cache
NOTIFY pgrst, 'reload-schema';
