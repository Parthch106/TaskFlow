import { createClient } from '@/lib/supabase/server'
import { createProjectSchema } from '@/lib/validations'
import { NextResponse } from 'next/server'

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
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const validatedData = createProjectSchema.parse(body)

    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        ...validatedData,
        owner_id: user.id
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(project)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
