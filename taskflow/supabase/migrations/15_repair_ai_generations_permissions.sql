-- Grant permissions on ai_generations table
GRANT ALL ON TABLE public.ai_generations TO authenticated;
GRANT ALL ON TABLE public.ai_generations TO service_role;

-- Ensure sequences if any are also granted (though using UUIDs here)
-- GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;

-- Re-verify RLS
ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;

-- Drop existing if needed and recreate
DROP POLICY IF EXISTS "Users can create their own AI generations" ON public.ai_generations;
CREATE POLICY "Users can create their own AI generations"
    ON public.ai_generations FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own AI generations" ON public.ai_generations;
CREATE POLICY "Users can view their own AI generations"
    ON public.ai_generations FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own AI generations" ON public.ai_generations;
CREATE POLICY "Users can delete their own AI generations"
    ON public.ai_generations FOR DELETE
    USING (auth.uid() = user_id);

-- Refresh schema cache
NOTIFY pgrst, 'reload-schema';
