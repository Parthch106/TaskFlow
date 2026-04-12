import { createClient } from '@/lib/supabase/server'
import { createFeedbackSchema } from '@/lib/validations'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  try {
    const { data, error } = await supabase.from('feedback')
      .select(`
        *,
        reviewer:profiles!feedback_reviewer_id_fkey(id, full_name, role),
        recipient:profiles!feedback_recipient_id_fkey(id, full_name, role),
        task:tasks(id, title, status, priority, due_date),
        project:projects(id, name)
      `)
      .or(`reviewer_id.eq.${user.id},recipient_id.eq.${user.id}`)
      .order('created_at', { ascending: false })

    if (error) {
      // Specific handling for PGRST205 (Table Not Found)
      if (error.code === 'PGRST205') {
        return Response.json({ 
          error: 'Feedback database table missing.', 
          details: 'Please ensure migration 09_feedback_schema.sql has been run in Supabase.' 
        }, { status: 503 })
      }
      return Response.json({ error: error.message }, { status: 500 })
    }
    
    return Response.json({ data })
  } catch (err: any) {
    console.error('[FEEDBACK_GET_ERROR]:', err)
    return Response.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  const body = await request.json()
  
  // Preliminary role check
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
    
  if (!profile || !['admin', 'manager'].includes(profile.role)) {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const parsed = createFeedbackSchema.safeParse(body)
  
  if (!parsed.success) {
    return Response.json({ 
      error: 'Validation Failed', 
      details: {
        received_id: body.recipient_id,
        errors: parsed.error.flatten()
      }
    }, { status: 400 })
  }

  
  try {
    const { data, error } = await supabase.from('feedback')
      .insert({ ...parsed.data, reviewer_id: user.id })
      .select().single()
      
    if (error) {
      if (error.code === 'PGRST205') {
         return Response.json({ 
          error: 'Feedback database table missing.', 
          details: 'Please run the 09_feedback_schema.sql migration.' 
        }, { status: 503 })
      }
      return Response.json({ error: error.message }, { status: 500 })
    }
    
    return Response.json({ data }, { status: 201 })
  } catch (err: any) {
    console.error('[FEEDBACK_POST_ERROR]:', err)
    return Response.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
