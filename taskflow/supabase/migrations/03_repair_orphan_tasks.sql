-- 03_repair_orphan_tasks.sql
-- FIXING DATA VISIBILITY FOR EXISTING TASKS

-- Any task that is missing a team_id should inherit it from its parent project.
-- This ensures the team members can see tasks created by the Admin / AI Assistant.

UPDATE public.tasks t
SET team_id = p.team_id
FROM public.projects p
WHERE t.project_id = p.id
AND t.team_id IS NULL;

-- (Optional) If we want to assign orphan tasks to the project owner by default 
-- if they have no assignee, we could run the following:
-- UPDATE public.tasks t
-- SET assignee_id = p.owner_id
-- FROM public.projects p
-- WHERE t.project_id = p.id
-- AND t.assignee_id IS NULL;
