import { createClient } from '@/lib/supabase/server'
import { updateTaskSchema } from '@/lib/validations'

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  const { id } = await context.params
  
  const body = await request.json()
  const parsed = updateTaskSchema.safeParse(body)
  
  if (!parsed.success) {
    console.error('[TASK_PATCH_VALIDATION_ERROR]:', {
      body,
      errors: parsed.error.format()
    })
    return Response.json({ error: parsed.error.flatten() }, { status: 400 })
  }


  
  const updateData: any = { ...parsed.data }
  
  if ((parsed.data.status as string) === 'done') {
    updateData.completed_at = new Date().toISOString()
  } else if (parsed.data.status && (parsed.data.status as string) !== 'done') {
    updateData.completed_at = null
  }


  const { data, error } = await supabase.from('tasks')
    .update(updateData)
    .eq('id', id).select('*, assignee:profiles!tasks_assignee_id_fkey(id,full_name,avatar_url)').single()



    
  if (error) {
    if (error.code === 'PGRST116') {
      return Response.json({ error: 'Task not found or access denied (RLS)' }, { status: 403 })
    }
    console.error('[TASK_PATCH_ERROR]:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }

  
  return Response.json({ data })

}

export async function DELETE(_: Request, context: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await context.params
  
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  
  return new Response(null, { status: 204 })
}
