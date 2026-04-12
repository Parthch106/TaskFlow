import { createClient } from '@/lib/supabase/server'
import { sendTaskAssignedEmail } from './email'

export type NotificationType = 'TASK_ASSIGNED' | 'TASK_UPDATED' | 'FEEDBACK_RECEIVED' | 'SYSTEM_UPDATE'

interface CreateNotificationParams {
  userId: string
  type: NotificationType
  title: string
  description: string
  link?: string
  metadata?: any
}

export async function createNotification({
  userId,
  type,
  title,
  description,
  link,
}: CreateNotificationParams) {
  const supabase = await createClient()

  // 1. Check user preferences
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('preferences, email, full_name')
    .eq('id', userId)
    .single()

  if (profileError || !profile) {
    console.error('[CREATE_NOTIFICATION_ERROR]: Failed to fetch profile', profileError)
    return
  }

  const prefs = profile.preferences?.notifications || {}
  
  // 2. Insert into database
  const { data: notification, error: insertError } = await supabase
    .from('notifications')
    .insert({
      user_id: userId,
      type,
      title,
      description,
      link,
    })
    .select()
    .single()

  if (insertError) {
    console.error('[CREATE_NOTIFICATION_ERROR]: Failed to insert', insertError)
    return
  }

  // 3. Optional: Send Email
  const shouldEmail = prefs.email && (
    (type === 'TASK_ASSIGNED' && prefs.task_assignments) ||
    (type === 'SYSTEM_UPDATE' && prefs.system_updates) ||
    (type === 'FEEDBACK_RECEIVED') // Add logic for other types as needed
  )

  if (shouldEmail && profile.email) {
    try {
      if (type === 'TASK_ASSIGNED') {
        await sendTaskAssignedEmail({
          to: profile.email,
          assigneeName: profile.full_name || 'Agent',
          taskTitle: title.replace("New Task Assigned: ", ""),
          projectName: 'Your Project', // We might want to pass this in metadata
          taskUrl: `${process.env.NEXT_PUBLIC_APP_URL || ''}${link || ''}`
        })
      } else {
        // Generic email or other types
        // For now just TASK_ASSIGNED is specialized
      }
    } catch (emailError) {
      console.error('[CREATE_NOTIFICATION_EMAIL_ERROR]:', emailError)
    }
  }

  return notification
}
