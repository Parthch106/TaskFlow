-- Create table for AI generations history
CREATE TABLE IF NOT EXISTS public.ai_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    prompt TEXT NOT NULL,
    report TEXT,
    metrics JSONB,
    tasks JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT ai_generations_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own AI generations"
    ON public.ai_generations FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own AI generations"
    ON public.ai_generations FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own AI generations"
    ON public.ai_generations FOR DELETE
    USING (auth.uid() = user_id);

-- Refresh schema cache
NOTIFY pgrst, 'reload-schema';
