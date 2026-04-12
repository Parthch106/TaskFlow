import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)
    
  if (error) return Response.json({ error: error.message }, { status: 500 })
  
  return Response.json({ data })
}

export async function PATCH(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  const { id, is_read, mark_all } = await request.json()
  
  if (mark_all) {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false)
      
    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json({ success: true })
  }
  
  if (!id) return Response.json({ error: 'Notification ID required' }, { status: 400 })
  
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: is_read ?? true })
    .eq('id', id)
    .eq('user_id', user.id)
    
  if (error) return Response.json({ error: error.message }, { status: 500 })
  
  return Response.json({ success: true })
}
