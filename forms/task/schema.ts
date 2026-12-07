import * as z from 'zod'

export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const

export const taskFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be 200 characters or fewer'),
  description: z.string().max(2000, 'Description must be 2000 characters or fewer').optional().or(z.literal('')),
  priority: z.enum(TASK_PRIORITIES),
  due_date: z.string().optional().or(z.literal('')),
})

export type TaskFormValues = z.infer<typeof taskFormSchema>

export const TASK_STATUSES = ['todo', 'in_progress', 'in_review', 'completed'] as const

/** The full "new task" page form: where the card goes, plus its details. */
export const newTaskFormSchema = taskFormSchema.extend({
  workspace_id: z.string().min(1, 'Please select a workspace'),
  list_id: z.string().min(1, 'Please select a list'),
  status: z.enum(TASK_STATUSES),
})

export type NewTaskFormValues = z.infer<typeof newTaskFormSchema>

/** Editing an existing task: the card details plus its status. */
export const editTaskFormSchema = taskFormSchema.extend({
  status: z.enum(TASK_STATUSES),
})

export type EditTaskFormValues = z.infer<typeof editTaskFormSchema>
