import * as z from 'zod'
import { newPasswordFormSchema } from '@/forms/auth/schema'

export const settingsProfileSchema = z.object({
  display_name: z.string().trim().max(255, 'Name must be 255 characters or fewer').optional().or(z.literal('')),
  user_name: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be 30 characters or fewer')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Use only letters, numbers, hyphens and underscores'),
  bio: z.string().max(500, 'Bio must be 500 characters or fewer').optional().or(z.literal('')),
})
export type SettingsProfileValues = z.infer<typeof settingsProfileSchema>

export const settingsEmailSchema = z.object({
  email: z.string().trim().min(1, 'Enter your new email address').email('Enter a valid email address'),
})
export type SettingsEmailValues = z.infer<typeof settingsEmailSchema>

/** Same strength rules as signup and password reset. */
export const settingsPasswordSchema = newPasswordFormSchema
export type SettingsPasswordValues = z.infer<typeof settingsPasswordSchema>
