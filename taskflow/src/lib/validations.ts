import { z } from 'zod'

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'review', 'done']).default('todo'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  project_id: z.string().uuid('Invalid project ID').optional(),
  team_id: z.string().uuid('Invalid team ID').optional(),
  assignee_id: z.string().uuid('Invalid assignee ID').optional(),
  due_date: z.string().optional(),
  tags: z.array(z.string()).default([]),
})

export const updateTaskSchema = createTaskSchema.partial()

export const aiPromptSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  context: z.object({
    projectName: z.string().optional(),
  }).optional(),
})

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color hex').default('#6366f1'),
  status: z.enum(['active', 'archived', 'completed']).default('active'),
  team_id: z.string().uuid('Invalid team ID').optional(),
})

export const updateProjectSchema = createProjectSchema.partial()
