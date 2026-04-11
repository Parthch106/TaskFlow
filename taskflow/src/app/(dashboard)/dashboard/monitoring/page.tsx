import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import dynamic from 'next/dynamic'
import DashboardLoading from '../loading'

const MonitoringDashboard = dynamic(() => import('@/components/dashboard/MonitoringDashboard').then(mod => mod.MonitoringDashboard), {
  loading: () => <DashboardLoading />
})

export default async function MonitoringPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect('/login')

  // Check role - only admin and manager allowed
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, team_id')
    .eq('id', user.id)
    .single()

  if (!profile || (profile.role !== 'admin' && profile.role !== 'manager')) {
    redirect('/dashboard')
  }

  // Fetch all members (employees) - now global for all authenticated managers/admins
  let query = supabase.from('profiles').select('id, full_name, email, role, avatar_url, team:teams(name)')
  
  const { data: employees } = await query.eq('role', 'member')

  // Fetch all tasks with assignee info
  const { data: tasks } = await supabase
    .from('tasks')
    .select('id, status, assignee_id')

  return (
    <MonitoringDashboard 
      employees={employees || []} 
      tasks={tasks || []} 
      userRole={profile.role}
    />
  )
}
