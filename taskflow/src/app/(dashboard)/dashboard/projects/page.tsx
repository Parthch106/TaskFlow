import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import dynamic from 'next/dynamic'
import DashboardLoading from '../loading'

const ProjectList = dynamic(() => import('@/components/dashboard/ProjectList').then(mod => mod.ProjectList), {
  loading: () => <DashboardLoading />
})

export default async function ProjectsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: profile },
    { data: projects }
  ] = await Promise.all([
    supabase.from('profiles').select('role').eq('id', user.id).single(),
    supabase.from('projects').select('*').order('created_at', { ascending: false })
  ])

  return <ProjectList initialProjects={projects || []} userRole={profile?.role || 'member'} />
}
