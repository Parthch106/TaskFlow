import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY || 're_placeholder')

export interface TaskAssignedEmailProps {
  to: string
  assigneeName: string
  taskTitle: string
  projectName: string
  taskUrl: string
}

export async function sendTaskAssignedEmail({
  to, assigneeName, taskTitle, projectName, taskUrl
}: TaskAssignedEmailProps) {
  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
      to,
      subject: `You've been assigned: ${taskTitle}`,
      html: `
        <h2>Hi ${assigneeName},</h2>
        <p>You've been assigned the task <strong>${taskTitle}</strong> in project <strong>${projectName}</strong></p>
        <a href="${taskUrl}">View task</a>
      `
    })
  } catch (error) {
    console.error('Failed to send email', error)
  }
}
