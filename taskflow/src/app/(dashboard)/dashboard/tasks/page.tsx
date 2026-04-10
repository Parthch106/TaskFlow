import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TaskList } from '@/components/dashboard/TaskList'

export default async function TasksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: tasks } = await supabase
    .from('tasks')
    .select('*, project:projects(name), assignee:profiles(full_name)')
    .order('created_at', { ascending: false })

  return <TaskList initialTasks={tasks || []} />
}
