import * as z from 'zod'

export const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be 30 characters or fewer')
  .regex(/^[a-z0-9_]+$/, 'Use only lowercase letters, numbers and underscores')

export const profileSetupSchema = z.object({
  username: usernameSchema,
  display_name: z.string().trim().max(255, 'Display name must be 255 characters or fewer').optional().or(z.literal('')),
  bio: z.string().max(500, 'Bio must be 500 characters or fewer').optional().or(z.literal('')),
})

export type ProfileSetupValues = z.infer<typeof profileSetupSchema>

export const onboardingWorkspaceSchema = z.object({
  name: z.string().trim().min(1, 'Give your workspace a name').max(255, 'Name must be 255 characters or fewer'),
  description: z.string().max(500, 'Description must be 500 characters or fewer').optional().or(z.literal('')),
})

export type OnboardingWorkspaceValues = z.infer<typeof onboardingWorkspaceSchema>

export const onboardingTaskSchema = z.object({
  title: z.string().trim().min(1, 'Give your first card a title').max(255, 'Title must be 255 characters or fewer'),
  description: z.string().max(1000, 'Description must be 1000 characters or fewer').optional().or(z.literal('')),
})

export type OnboardingTaskValues = z.infer<typeof onboardingTaskSchema>
