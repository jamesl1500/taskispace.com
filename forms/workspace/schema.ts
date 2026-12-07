import * as z from 'zod'

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex color like #3b82f6')

export const workspaceFormSchema = z.object({
  name: z.string().trim().min(1, 'Workspace name is required').max(100, 'Name must be 100 characters or fewer'),
  description: z.string().max(500, 'Description must be 500 characters or fewer').optional().or(z.literal('')),
  color: hexColor,
})

export type WorkspaceFormValues = z.infer<typeof workspaceFormSchema>

export const listFormSchema = z.object({
  name: z.string().trim().min(1, 'List name is required').max(100, 'Name must be 100 characters or fewer'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Pick a valid color').optional().or(z.literal('')),
})

export type ListFormValues = z.infer<typeof listFormSchema>

export const addMemberFormSchema = z.object({
  email: z.string().trim().min(1, 'Enter an email address').email('Enter a valid email address'),
})

export type AddMemberFormValues = z.infer<typeof addMemberFormSchema>
