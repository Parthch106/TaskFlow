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
    return Response.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  
  const { data, error } = await supabase.from('tasks')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('id', id).select().single()
    
  if (error) return Response.json({ error: error.message }, { status: 500 })
  
  return Response.json({ data })
}

export async function DELETE(_: Request, context: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await context.params
  
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  
  return new Response(null, { status: 204 })
}
