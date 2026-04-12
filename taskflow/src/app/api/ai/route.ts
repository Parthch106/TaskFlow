import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'
import { aiPromptSchema } from '@/lib/validations'

export const dynamic = 'force-dynamic'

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
          content: `You are a strategic project management intelligence engine for "TaskFlow". 
          When given a project goal, return a JSON object with this exact structure:
          {
            "report": "A detailed markdown-formatted executive summary of the project strategy, including architecture suggestions and potential risks.",
            "metrics": {
              "complexity": "Low/Medium/High",
              "estimated_total_hours": number,
              "risk_level": "Safe/Moderate/Critical"
            },
            "tasks": [
              {
                "title": "Clear concise title",
                "description": "Tactical details",
                "priority": "low/medium/high/urgent",
                "estimated_hours": number,
                "upgrade_recommendation": "A specific technical suggestion or potential upgrade for this task (e.g., 'Use TanStack Query for caching' or 'Implement rate limiting here')."
              }
            ]
          }
          Ensure the report is professional and formatted with markdown headers but NO code blocks inside the JSON string. ONLY OUTPUT RAW JSON.`
        },
        {
          role: 'user',
          content: `Project: ${context?.projectName || 'Untitled'} Goal: ${prompt}`
        }
      ],
      temperature: 0.1,
      max_tokens: 2048,
    })

    const text = response.choices[0].message.content || ''
    
    // Robust parsing for common LLM outputs
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    const result = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text)
    
    return Response.json(result)
  } catch(error: any) {
    console.error('AI Error:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
