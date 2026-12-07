'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { workspaceFormSchema, type WorkspaceFormValues } from '@/forms/workspace/schema'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Loader2, AlertCircle, CheckCircle2, Briefcase } from 'lucide-react'
import Link from 'next/link'

const PRESET_COLORS = [
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Yellow', value: '#eab308' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Teal', value: '#14b8a6' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Slate', value: '#64748b' },
  { name: 'Gray', value: '#6b7280' },
]

export default function CreateWorkspacePage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  
  const form = useForm<WorkspaceFormValues>({
    resolver: zodResolver(workspaceFormSchema),
    defaultValues: { name: '', description: '', color: '#3b82f6' },
  })
  const color = form.watch('color')
  const name = form.watch('name')
  const description = form.watch('description') ?? ''

  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const isSubmitting = form.formState.isSubmitting

  const onSubmit = async (values: WorkspaceFormValues) => {
    setError(null)
    setSuccess(false)

    if (!user) {
      setError('You must be logged in to create a workspace')
      return
    }

    try {
      const response = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, owner_id: user.id }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to create workspace')
      }

      const newWorkspace = await response.json()
      setSuccess(true)
      setTimeout(() => router.push(`/workspaces/${newWorkspace.id}`), 1200)
    } catch (err) {
      console.error('Error creating workspace:', err)
      setError(err instanceof Error ? err.message : 'Failed to create workspace')
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-white"></div>
      </div>
    )
  }

  if (!user) {
    router.push('/auth/login')
    return null
  }

  return (
    <div className="py-10">
      <div className="mx-auto w-full max-w-2xl px-5 sm:px-8">
        {/* Header */}
        <div className="mb-6">
          <Link href="/workspaces">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Workspaces
            </Button>
          </Link>
        </div>

        {/* Main Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div 
                className="h-12 w-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: color }}
              >
                <Briefcase className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle>Create New Workspace</CardTitle>
                <CardDescription>
                  Set up a workspace to organize your projects and tasks
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workspace name <span className="text-red-600">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Marketing Team, Personal Projects, Q1 2027" maxLength={100} disabled={isSubmitting} {...field} />
                    </FormControl>
                    <FormDescription>{name.length}/100 characters</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe the purpose of this workspace..." rows={4} maxLength={500} disabled={isSubmitting} {...field} />
                    </FormControl>
                    <FormDescription>{description.length}/500 characters</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Workspace color</FormLabel>
                    <div role="radiogroup" aria-label="Workspace color" className="grid grid-cols-6 gap-3">
                      {PRESET_COLORS.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          role="radio"
                          aria-checked={field.value === preset.value}
                          aria-label={preset.name}
                          className={`relative h-12 rounded-lg transition-all ${
                            field.value === preset.value ? 'scale-110 ring-2 ring-ink ring-offset-2' : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: preset.value }}
                          onClick={() => field.onChange(preset.value)}
                          disabled={isSubmitting}
                        >
                          {field.value === preset.value && (
                            <CheckCircle2 className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-white" />
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        aria-label="Pick a custom color"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        disabled={isSubmitting}
                        className="h-12 w-24 cursor-pointer p-1"
                      />
                      <Input
                        type="text"
                        aria-label="Color hex value"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        disabled={isSubmitting}
                        placeholder="#3b82f6"
                        maxLength={7}
                        className="font-mono"
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Error Alert */}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Success Alert */}
              {success && (
                <Alert className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <AlertDescription className="text-green-600 dark:text-green-400">
                    Workspace created successfully! Redirecting...
                  </AlertDescription>
                </Alert>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting || !name.trim()}
                  className="flex-1"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Briefcase className="h-4 w-4 mr-2" />
                      Create Workspace
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/workspaces')}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </div>
            </form>
            </Form>
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card className="mt-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-0">
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              💡 Workspace Tips
            </h3>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>• Use descriptive names to easily identify your workspaces</li>
              <li>• Choose colors to visually organize different projects</li>
              <li>• You can create lists within workspaces to organize tasks</li>
              <li>• Invite team members to collaborate on workspace tasks</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
