'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { messageFormSchema, type MessageFormValues } from '@/forms/common/schema'

interface ChatComposerProps {
  placeholder?: string
  label?: string
  pending?: boolean
  /** Use a growing textarea (Shift+Enter for a new line) instead of a single-line input. */
  multiline?: boolean
  maxLength?: number
  /** Called with the trimmed message. Throw (or reject) to keep the text in the box. */
  onSend: (content: string) => void | Promise<void>
  className?: string
}

/** Message box for chats: react-hook-form + zod, Enter to send. */
export function ChatComposer({
  placeholder = 'Type a message...',
  label = 'Message',
  pending = false,
  multiline = false,
  maxLength = 4000,
  onSend,
  className,
}: ChatComposerProps) {
  const form = useForm<MessageFormValues>({
    resolver: zodResolver(messageFormSchema(label, maxLength)),
    defaultValues: { content: '' },
  })

  const busy = pending || form.formState.isSubmitting

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSend(values.content)
    } catch {
      return
    }
    form.reset({ content: '' })
  })

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate className={className ?? 'flex gap-2'}>
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                {multiline ? (
                  <Textarea
                    aria-label={label}
                    placeholder={placeholder}
                    rows={2}
                    className="min-h-[60px] resize-none"
                    disabled={busy}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        void submit()
                      }
                    }}
                    {...field}
                  />
                ) : (
                  <Input aria-label={label} placeholder={placeholder} autoComplete="off" disabled={busy} {...field} />
                )}
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={busy} aria-label="Send message" className="gap-2 self-start">
          <Send className="h-4 w-4" />
          {busy ? 'Sending...' : 'Send'}
        </Button>
      </form>
    </Form>
  )
}
