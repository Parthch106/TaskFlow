import { z } from 'zod'

const taskBaseSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'review', 'done']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  project_id: z.string().regex(/^[0-9a-fA-F-]{36}$/, 'Invalid project ID').optional(),
  team_id: z.string().regex(/^[0-9a-fA-F-]{36}$/, 'Invalid team ID').optional(),
  assignee_id: z.string().regex(/^[0-9a-fA-F-]{36}$/, 'Invalid assignee ID').optional().or(z.literal('')),

  due_date: z.string().optional().or(z.literal('')),
  tags: z.array(z.string()).optional(),
})


export const createTaskSchema = taskBaseSchema.extend({
  status: taskBaseSchema.shape.status.default('todo'),
  priority: taskBaseSchema.shape.priority.default('medium'),
  tags: z.array(z.string()).default([]),
})

export const updateTaskSchema = taskBaseSchema.partial()

export const aiPromptSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  context: z.object({
    projectName: z.string().optional(),
  }).optional(),
})

const projectBaseSchema = z.object({

  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color hex'),
  status: z.enum(['active', 'archived', 'completed']),
  team_id: z.string().uuid('Invalid team ID').optional(),
  tech_stack: z.array(z.string()).optional(),
  repository_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
})

export const createProjectSchema = projectBaseSchema.extend({
  color: projectBaseSchema.shape.color.default('#6366f1'),
  status: projectBaseSchema.shape.status.default('active'),
  tech_stack: z.array(z.string()).default([]),
})

export const updateProjectSchema = projectBaseSchema.partial()

export const createFeedbackSchema = z.object({
  recipient_id: z.string().regex(/^[0-9a-fA-F-]{36}$/, 'Tactical Error: Invalid Target Agent UUID format'),
  project_id: z.string().regex(/^[0-9a-fA-F-]{36}$/).optional().nullable(),
  task_id: z.string().regex(/^[0-9a-fA-F-]{36}$/).optional().nullable(),

  feedback_type: z.enum(['WEEKLY', 'PROJECT', 'MID_TERM', 'FINAL', 'MANAGER_REVIEW', 'TASK']),
  task_status: z.enum(['todo', 'in_progress', 'review', 'done']).optional().nullable(),
  rating: z.number().min(1).max(5),
  comments: z.string().min(1, 'Operational findings are required'),
  strengths: z.string().optional().nullable(),
  areas_for_improvement: z.string().optional().nullable(),
})
