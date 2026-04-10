import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'

// Initialize OpenAI to point to GitHub Models Inference
const client = new OpenAI({ 
  apiKey: process.env.GITHUB_TOKEN || '',
  baseURL: "https://models.inference.ai.azure.com"
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  try {
    const { message, history } = await request.json()
    
    const messages = [
      {
        role: 'system',
        content: 'You are an intelligent project management assistant for TaskFlow. You help employers and employees manage projects, tasks, and productivity. Be concise, professional, and helpful. Use markdown for formatting.'
      },
      ...history.map((h: any) => ({
        role: h.role,
        content: h.content
      })),
      {
        role: 'user',
        content: message
      }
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
