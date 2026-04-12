import { createClient } from '@/lib/supabase/server'
import { createProjectSchema } from '@/lib/validations'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: projects, error } = await supabase
      .from('projects')
      .select('*, owner:profiles(full_name, avatar_url)')
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json(projects)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Tactical Error: Authorization sequence missing.' }, { status: 401 })

    // DEFENSIVE: Ensure profile exists for the owner_id constraint
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      await supabase.from('profiles').insert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown Agent',
        role: 'admin' // Force elevated permissions for establishing first mission
      })
    }

    const body = await request.json()
    
    // Clean payload: Transform empty strings to null for strict DB columns
    const sanitizedBody = {
      ...body,
      team_id: body.team_id && body.team_id !== '' ? body.team_id : null,
      repository_url: body.repository_url && body.repository_url !== '' ? body.repository_url : null,
      start_date: body.start_date && body.start_date !== '' ? body.start_date : null,
      end_date: body.end_date && body.end_date !== '' ? body.end_date : null,
    }

    const validatedData = createProjectSchema.parse(sanitizedBody)

    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        ...validatedData,
        owner_id: user.id
      })
      .select()
      .single()

    if (error) {
      console.error('Project Insertion Error:', error)
      throw error
    }

    return NextResponse.json(project)
  } catch (error: any) {
    console.error('POST /api/projects failure:', error)
    return NextResponse.json({ error: error.message || 'Operational failure during mission establishment.' }, { status: 400 })
  }
}
