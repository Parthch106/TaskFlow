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
  
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  try {
    const { description, skills } = await request.json()
    
    const prompt = `Suggest a project based on this description: "${description || 'Any'}" and these skills: "${skills || 'Any'}".
    Return ONLY a JSON object with:
    - name: A tactical project name
    - description: A concise strategic briefing
    - tech_stack: A JSON array of technologies
    - color: A HEX color code that fits a mission theme (e.g. #6366f1, #10b981)
    - modules: A JSON array of 3 initial tasks/modules (name, description, estimated_hours)
    
    ONLY OUTPUT RAW JSON.`

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a technical project architect. You provide structured mission targets.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
    })

    const text = response.choices[0].message.content || ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    const suggestion = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text)
    
    return Response.json(suggestion)
  } catch(error: any) {
    console.error('AI Suggestion Error:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
