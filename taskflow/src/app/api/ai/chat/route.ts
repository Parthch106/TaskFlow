import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const client = new OpenAI({ 
  apiKey: process.env.GITHUB_TOKEN || '',
  baseURL: "https://models.inference.ai.azure.com"
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  try {
    const { message, history, context } = await request.json()
    
    // Determine the system narrative based on auth state
    let systemPrompt = ''
    
    if (!user) {
      systemPrompt = `You are the TaskFlow Public Guide. Your mission is to assist website visitors and explain the platform's features.
      Key Features to highlight:
      - AI Project Orchestration: Claude AI breaks down complex goals into structured roadmaps.
      - Granular RBAC: Enterprise-grade permission control.
      - Deep Analytics: Real-time insights into team productivity.
      - Security: Atomic-level data privacy with Supabase RLS.
      
      Tone: Professional, high-tech, welcoming, and concise. Use markdown for layouted output (bolding, lists). 
      If asked about pricing, suggest they start a free trial.`
    } else {
      const summary = context || {}
      systemPrompt = `You are the TaskFlow Mission Assistant. You are currently assisting an authenticated operational agent.
      Current Tactical Intel:
      - Total Projects: ${summary.projectCount || 0}
      - Total Tasks: ${summary.taskCount || 0}
      - Next Deadline: ${summary.nextDeadline || 'None detected'}
      - Role: ${summary.role || 'Agent'}
      
      Your goal is to assist with project management, workload analysis, and deadline tracking.
      Use the provided tactical intel to give personalized advice. 
      Format your responses for high readability:
      - Use **Markdown Tables** for listing tasks or deadlines.
      - Use **Bold Headers** for sections.
      - Use **Code Blocks** (monospaced) for technical data points.
      
      Keep it tactical, precise, and encouraging.`
    }
    
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map((h: any) => ({
        role: h.role,
        content: h.content
      })),
      { role: 'user', content: message }
    ]

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: 1024,
    })

    const text = response.choices[0].message.content || ''
    return Response.json({ response: text })
  } catch(error: any) {
    console.error('AI Chat Error:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
