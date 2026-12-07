/**
 * NewTaskForm.tsx
 *
 * This component renders a form for creating a new task.
 * It includes fields for task title, description, due date, priority, workspace, and list selection.
 * The form uses Shadcn UI components for styling and layout.
 *
 * @module components/tasks/NewTaskForm
 */
'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { newTaskFormSchema, type NewTaskFormValues } from '@/forms/task/schema'

export const NewTaskForm: React.FC = () => {
  const router = useRouter()
  const [error, setError] = useState('')
  const [workspaces, setWorkspaces] = useState<Array<{ id: string; name: string }>>([])
  const [lists, setLists] = useState<Array<{ id: string; name: string }>>([])
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true)
  const [isLoadingLists, setIsLoadingLists] = useState(false)

  const form = useForm<NewTaskFormValues>({
    resolver: zodResolver(newTaskFormSchema),
    defaultValues: {
      workspace_id: '',
      list_id: '',
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      due_date: '',
    },
  })
  const workspaceId = form.watch('workspace_id')
  const isSubmitting = form.formState.isSubmitting

  // Load workspaces on mount
  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        const response = await fetch('/api/workspaces')
        if (!response.ok) throw new Error('Failed to fetch workspaces')
        const data = await response.json()
        setWorkspaces(data || [])
      } catch (err) {
        console.error('Error fetching workspaces:', err)
        toast.error('Failed to load workspaces')
      } finally {
        setIsLoadingWorkspaces(false)
      }
    }
    fetchWorkspaces()
  }, [])

  // Load lists when workspace changes
  useEffect(() => {
    if (!workspaceId) {
      setLists([])
      return
    }

    const fetchLists = async () => {
      setIsLoadingLists(true)
      try {
        const response = await fetch(`/api/lists?workspace_id=${workspaceId}`)
        if (!response.ok) throw new Error('Failed to fetch lists')
        const data = await response.json()
        setLists(data || [])
      } catch (err) {
        console.error('Error fetching lists:', err)
        toast.error('Failed to load lists')
      } finally {
        setIsLoadingLists(false)
      }
    }
    fetchLists()
  }, [workspaceId])

  const onSubmit = async (values: NewTaskFormValues) => {
    setError('')

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: values.title.trim(),
          description: values.description?.trim() || undefined,
          status: values.status,
          priority: values.priority,
          workspace_id: values.workspace_id,
          list_id: values.list_id,
          due_date: values.due_date || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.upgrade) {
          // Subscription limit reached
          setError(`${data.error} (${data.current}/${data.limit})`)
          toast.error(data.error, {
            action: {
              label: 'Upgrade',
              onClick: () => router.push('/pricing'),
            },
          })
          return
        }
        throw new Error(data.error || 'Failed to create task')
      }

      toast.success('Task created successfully!', {
        icon: <CheckCircle2 className="w-4 h-4" />,
      })

      router.push(`/tasks/${data.id}`)
    } catch (err) {
      console.error('Error creating task:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create task'
      setError(errorMessage)
      toast.error(errorMessage)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Task Details</CardTitle>
        <CardDescription>Fill in the details below to create a new task</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <FormField
              control={form.control}
              name="workspace_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Workspace</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value)
                      form.setValue('list_id', '')
                    }}
                    disabled={isLoadingWorkspaces || isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a workspace" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {isLoadingWorkspaces ? (
                        <SelectItem value="loading" disabled>Loading workspaces...</SelectItem>
                      ) : workspaces.length === 0 ? (
                        <SelectItem value="none" disabled>No workspaces available</SelectItem>
                      ) : (
                        workspaces.map((workspace) => (
                          <SelectItem key={workspace.id} value={workspace.id}>
                            {workspace.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="list_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>List</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={!workspaceId || isLoadingLists || isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a list" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {isLoadingLists ? (
                        <SelectItem value="loading" disabled>Loading lists...</SelectItem>
                      ) : lists.length === 0 ? (
                        <SelectItem value="none" disabled>
                          {workspaceId ? 'No lists in this workspace' : 'Select a workspace first'}
                        </SelectItem>
                      ) : (
                        lists.map((list) => (
                          <SelectItem key={list.id} value={list.id}>
                            {list.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {workspaceId && lists.length === 0 && !isLoadingLists && (
                    <p className="text-sm text-muted-foreground">No lists found. Create a list in this workspace first.</p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter task title" maxLength={200} disabled={isSubmitting} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter task description (optional)" rows={4} className="resize-none" disabled={isSubmitting} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="todo">To Do</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="in_review">In Review</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="due_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due date</FormLabel>
                    <FormControl>
                      <Input type="date" disabled={isSubmitting} min={new Date().toISOString().split('T')[0]} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex items-center justify-end gap-4 border-t pt-4">
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Task'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
