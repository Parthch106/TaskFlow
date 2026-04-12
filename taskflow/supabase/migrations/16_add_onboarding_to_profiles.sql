-- Add has_completed_tour to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS has_completed_tour BOOLEAN DEFAULT FALSE;

-- Refresh schema cache
NOTIFY pgrst, 'reload-schema';
