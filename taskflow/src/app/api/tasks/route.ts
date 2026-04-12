import { createClient } from '@/lib/supabase/server'
import { createTaskSchema } from '@/lib/validations'
import { createNotification } from '@/lib/notifications'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  const { searchParams } = new URL(request.url)
  const projectId = searchParams.get('project_id')
  
  let query = supabase.from('tasks')
    .select('*, assignee:profiles!tasks_assignee_id_fkey(id,full_name,avatar_url)')
    .order('created_at', { ascending: false })
    
  if (projectId) {
    query = query.eq('project_id', projectId)
  }
  
  const { data, error } = await query
  if (error) return Response.json({ error: error.message }, { status: 500 })
  
  return Response.json({ data })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  const body = await request.json()
  const parsed = createTaskSchema.safeParse(body)
  
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  
  const { data, error } = await supabase.from('tasks')
    .insert({ ...parsed.data, created_by: user.id })
    .select().single()
    
  if (error) return Response.json({ error: error.message }, { status: 500 })
  
  // Trigger notification if assigned to someone else
  if (data.assignee_id && data.assignee_id !== user.id) {
    await createNotification({
      userId: data.assignee_id,
      type: 'TASK_ASSIGNED',
      title: `Tactical Alert: Task Assigned`,
      description: `You have been assigned to: ${data.title}`,
      link: `/dashboard/tasks?id=${data.id}`
    })
  }
  
  return Response.json({ data }, { status: 201 })
}
