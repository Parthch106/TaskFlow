import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  try {
    const { count, error } = await supabase
      .from('feedback')
      .select('*', { count: 'exact', head: true })
      .eq('recipient_id', user.id)
      .eq('is_read', false)

    if (error) {
      if (error.code === '42501') {
        return Response.json({ 
          error: 'Security Permission Required', 
          details: 'Please run the Tactical Grant SQL script in Supabase Dashboard.' 
        }, { status: 503 })
      }
      return Response.json({ error: error.message }, { status: 500 })
    }
    
    return Response.json({ unread_count: count || 0 })
  } catch (err: any) {
    console.error('[FEEDBACK_UNREAD_ERROR]:', err)
    return Response.json({ error: 'Signal Interrupted' }, { status: 500 })
  }
}
