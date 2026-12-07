import * as z from 'zod'

export const invitationFormSchema = z.object({
  email: z.string().trim().min(1, 'Enter an email address').email('Enter a valid email address'),
  role: z.enum(['member', 'editor', 'admin']),
})
export type InvitationFormValues = z.infer<typeof invitationFormSchema>

/** A single block of text: comments, replies, posts, chat messages. */
export const messageFormSchema = (label = 'Message', max = 5000) =>
  z.object({
    content: z.string().trim().min(1, `${label} can't be empty`).max(max, `${label} must be ${max} characters or fewer`),
  })
export type MessageFormValues = z.infer<ReturnType<typeof messageFormSchema>>

export const subtaskFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be 200 characters or fewer'),
  description: z.string().max(1000, 'Description must be 1000 characters or fewer').optional().or(z.literal('')),
})
export type SubtaskFormValues = z.infer<typeof subtaskFormSchema>

export const COLLABORATOR_ROLES = ['owner', 'assignee', 'reviewer', 'observer'] as const

export const collaboratorFormSchema = z.object({
  user_id: z.string().trim().min(1, 'Enter a user ID or email'),
  role: z.enum(COLLABORATOR_ROLES),
})
export type CollaboratorFormValues = z.infer<typeof collaboratorFormSchema>

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Pick a valid color')

/** Add a tag to a task: either an existing workspace tag or a brand-new one. */
export const tagFormSchema = z
  .object({
    mode: z.enum(['existing', 'new']),
    tag_id: z.string(),
    name: z.string().trim().max(50, 'Tag name must be 50 characters or fewer'),
    color: hexColor,
  })
  .superRefine((v, ctx) => {
    if (v.mode === 'new' && !v.name) ctx.addIssue({ code: 'custom', path: ['name'], message: 'Enter a tag name' })
    if (v.mode === 'existing' && !v.tag_id) ctx.addIssue({ code: 'custom', path: ['tag_id'], message: 'Choose a tag' })
  })
export type TagFormValues = z.infer<typeof tagFormSchema>
