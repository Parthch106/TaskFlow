import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  const body = await request.json()
  const { is_read } = body
  
  if (is_read === undefined) {
    return Response.json({ error: 'is_read field is required' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('feedback')
    .update({ 
      is_read, 
      read_at: is_read ? new Date().toISOString() : null 
    })
    .eq('id', id)
    .eq('recipient_id', user.id) // Only recipient can mark as read
    .select()
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  
  return Response.json({ data })
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  // Only admin can delete feedback
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
    
  if (!profile || profile.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { error } = await supabase
    .from('feedback')
    .delete()
    .eq('id', id)

  if (error) return Response.json({ error: error.message }, { status: 500 })
  
  return new Response(null, { status: 204 })
}
