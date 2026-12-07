import * as z from 'zod'

export const conversationFormSchema = z
  .object({
    title: z.string().trim().max(100, 'Title must be 100 characters or fewer').optional().or(z.literal('')),
    description: z.string().trim().max(500, 'Description must be 500 characters or fewer').optional().or(z.literal('')),
    member_ids: z.array(z.string()).min(1, 'Add at least one other person to the conversation'),
  })
  .refine((v) => !!v.title || !!v.description, {
    message: 'Give the conversation a title or a description',
    path: ['title'],
  })

export type ConversationFormValues = z.infer<typeof conversationFormSchema>
