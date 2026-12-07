'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { messageFormSchema, type MessageFormValues } from '@/forms/common/schema'

interface MessageFormProps {
  /** Accessible name for the text box. */
  label: string
  placeholder?: string
  initialValue?: string
  submitLabel: string
  pendingLabel?: string
  pending?: boolean
  rows?: number
  maxLength?: number
  /** Called with the trimmed text. Return a promise to keep the form busy until it settles. */
  onSubmit: (content: string) => void | Promise<void>
  onCancel?: () => void
  /** Submit on Enter (Shift+Enter inserts a new line). */
  submitOnEnter?: boolean
  /** Clear the box after a successful submit. Default true. */
  resetOnSubmit?: boolean
  autoFocus?: boolean
  className?: string
}

/** One text box with react-hook-form + zod validation, shared by comments, replies, posts and chat. */
export function MessageForm({
  label,
  placeholder,
  initialValue = '',
  submitLabel,
  pendingLabel,
  pending = false,
  rows = 3,
  maxLength = 5000,
  onSubmit,
  onCancel,
  submitOnEnter = false,
  resetOnSubmit = true,
  autoFocus = false,
  className,
}: MessageFormProps) {
  const form = useForm<MessageFormValues>({
    resolver: zodResolver(messageFormSchema(label, maxLength)),
    defaultValues: { content: initialValue },
  })

  useEffect(() => {
    form.reset({ content: initialValue })
  }, [initialValue, form])

  const busy = pending || form.formState.isSubmitting

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values.content)
    } catch {
      // Keep what they typed so they can retry; the caller reports the error.
      return
    }
    if (resetOnSubmit) form.reset({ content: '' })
  })

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate className={className ?? 'space-y-2'}>
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea
                  aria-label={label}
                  placeholder={placeholder}
                  rows={rows}
                  autoFocus={autoFocus}
                  disabled={busy}
                  onKeyDown={(e) => {
                    if (submitOnEnter && e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      void submit()
                    }
                  }}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex items-center gap-2">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? (pendingLabel ?? submitLabel) : submitLabel}
          </Button>
          {onCancel && (
            <Button type="button" size="sm" variant="outline" onClick={onCancel} disabled={busy}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Form>
  )
}
