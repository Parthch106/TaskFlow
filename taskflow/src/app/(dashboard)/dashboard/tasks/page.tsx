import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import dynamic from 'next/dynamic'
import DashboardLoading from '../loading'

const TaskList = dynamic(() => import('@/components/dashboard/TaskList').then(mod => mod.TaskList), {
  loading: () => <DashboardLoading />
})

export default async function TasksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, team_id')
    .eq('id', user.id)
    .single()

  const { data: tasks } = await supabase
    .from('tasks')
    .select('*, project:projects(id, name), assignee:profiles!tasks_assignee_id_fkey(id,full_name,avatar_url)')
    .order('created_at', { ascending: false })

  const { data: projects } = await supabase
    .from('projects')
    .select('id, name')
    .order('name')

  return <TaskList initialTasks={tasks || []} userProfile={profile} projects={projects || []} />
}
