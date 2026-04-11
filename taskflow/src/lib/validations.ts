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
  team_id: z.preprocess(
    (val) => {
      if (typeof val !== 'string' || val === '' || val === 'null' || val === 'undefined') return null;
      // Basic UUID regex check to avoid breaking the uuid() refinement
      const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(val);
      return isUuid ? val : null;
    },
    z.string().uuid('Invalid team ID').optional().nullable()
  ),
  tech_stack: z.preprocess(
    (val) => (typeof val === 'string' ? val.split(',').map((s) => s.trim()).filter(Boolean) : val),
    z.array(z.string())
  ).optional().default([]),
  repository_url: z.preprocess(
    (val) => (val === '' ? null : val),
    z.string().url('Invalid URL').optional().nullable()
  ),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
})

export const createProjectSchema = projectBaseSchema.extend({
  color: projectBaseSchema.shape.color.default('#6366f1'),
  status: projectBaseSchema.shape.status.default('active'),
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
