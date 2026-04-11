-- Add preferences column to profiles with default tactical settings
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS preferences JSONB DEFAULT '{
  "notifications": {
    "email": true,
    "browser": true,
    "slack": false,
    "task_assignments": true,
    "weekly_intel": true,
    "system_updates": true
  },
  "display": {
    "theme": "system",
    "density": "relaxed",
    "reduced_motion": false,
    "high_contrast": false
  }
}'::JSONB;

-- Refresh PostgREST cache
NOTIFY pgrst, 'reload-schema';
