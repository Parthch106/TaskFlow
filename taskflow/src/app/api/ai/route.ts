import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'
import { aiPromptSchema } from '@/lib/validations'

// Initialize OpenAI to point to GitHub Models Inference
const client = new OpenAI({ 
  apiKey: process.env.GITHUB_TOKEN || '',
  baseURL: "https://models.inference.ai.azure.com"
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  const body = await request.json()
  const parsed = aiPromptSchema.safeParse(body)
  
  if (!parsed.success) return Response.json({ error: 'Invalid input' }, { status: 400 })
  
  const { prompt, context } = parsed.data
  
  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a project management assistant. When given a project goal, return a JSON array of task objects with fields: title, description, priority (low/medium/high/urgent), and estimated_hours. Avoid wrapping in json markdown blocks. ONLY OUTPUT RAW JSON ARRAY.'
        },
        {
          role: 'user',
          content: `Project: ${context?.projectName || 'Untitled'} Goal: ${prompt}`
        }
      ],
      temperature: 0.1,
      max_tokens: 1024,
    })

    const text = response.choices[0].message.content || ''
    
    // Robust parsing for common LLM outputs
    const jsonMatch = text.match(/\[[\s\S]*\]/)
    const tasks = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text)
    
    return Response.json({ tasks })
  } catch(error: any) {
    console.error('AI Error:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
