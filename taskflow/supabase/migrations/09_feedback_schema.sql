-- Feedback Schema Migration

CREATE TABLE IF NOT EXISTS public.feedback (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    reviewer_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    recipient_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
    task_id uuid REFERENCES public.tasks(id) ON DELETE SET NULL,
    
    feedback_type text NOT NULL CHECK (feedback_type IN ('WEEKLY', 'PROJECT', 'MID_TERM', 'FINAL', 'MANAGER_REVIEW', 'TASK')),
    task_status text CHECK (task_status IN ('todo', 'in_progress', 'review', 'done')),
    rating integer CHECK (rating >= 1 AND rating <= 5),
    
    comments text NOT NULL,
    strengths text,
    areas_for_improvement text,
    
    is_read boolean DEFAULT false,
    read_at timestamptz,
    
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view feedback they received or gave
CREATE POLICY "Feedback Visibility" ON public.feedback FOR SELECT
USING (
  auth.uid() = reviewer_id OR 
  auth.uid() = recipient_id OR 
  public.get_my_role() = 'admin'
);

-- Policy: Admins and Managers can insert feedback
CREATE POLICY "Feedback Insertion" ON public.feedback FOR INSERT
WITH CHECK (
  (public.get_my_role() IN ('admin', 'manager')) AND
  auth.uid() = reviewer_id
);

-- Policy: Users can update their 'received' feedback to mark it as read
CREATE POLICY "Feedback Update Read Status" ON public.feedback FOR UPDATE
USING (
  auth.uid() = recipient_id
)
WITH CHECK (
  auth.uid() = recipient_id
);

-- Policy: Admins can delete feedback
CREATE POLICY "Feedback Deletion" ON public.feedback FOR DELETE
USING (
  public.get_my_role() = 'admin'
);

-- Tactical Permissions & Performance
GRANT ALL ON TABLE public.feedback TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.profiles TO postgres, anon, authenticated, service_role;
CREATE INDEX IF NOT EXISTS idx_feedback_reviewer ON public.feedback(reviewer_id);

CREATE INDEX IF NOT EXISTS idx_feedback_recipient ON public.feedback(recipient_id);

-- Reload Schema Cache
NOTIFY pgrst, 'reload-schema';

