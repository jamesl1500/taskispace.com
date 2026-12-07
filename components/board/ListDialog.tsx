'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { listFormSchema, type ListFormValues } from '@/forms/workspace/schema'

interface ListDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: ListFormValues) => Promise<void>
  mode?: 'create' | 'edit'
  /** Starting values when editing. */
  initialValues?: Partial<ListFormValues>
  /** Show a color picker (lists on the board get an accent color automatically). */
  withColor?: boolean
}

export function ListDialog({ open, onOpenChange, onSubmit, mode = 'create', initialValues, withColor = false }: ListDialogProps) {
  const form = useForm<ListFormValues>({
    resolver: zodResolver(listFormSchema),
    defaultValues: { name: '', color: '' },
  })

  useEffect(() => {
    if (open) form.reset({ name: '', color: '', ...initialValues })
  }, [open, initialValues, form])

  const editing = mode === 'edit'

  const submit = form.handleSubmit(async (values) => {
    await onSubmit(values)
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? 'Edit list' : 'Create new list'}</DialogTitle>
          <DialogDescription>
            {editing ? 'Update the list name.' : 'Add a list to organize your cards. Each list gets its own color automatically.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={submit} noValidate className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input autoFocus placeholder="e.g., To Do, In Progress, Done" maxLength={100} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {withColor && (
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color</FormLabel>
                    <FormControl>
                      <Input type="color" className="h-10 w-24 cursor-pointer p-1" {...field} value={field.value || '#5b4bff'} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (editing ? 'Saving…' : 'Creating…') : editing ? 'Save changes' : 'Create list'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
