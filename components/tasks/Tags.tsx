'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { tagFormSchema, type TagFormValues } from '@/forms/common/schema'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, X, Tag } from 'lucide-react'
import { useTaskTags, useWorkspaceTags, useAddTaskTag, useRemoveTaskTag } from '@/hooks/queries/useTaskManagementQueries'

interface Tag {
  id: string
  name: string
  color: string
  workspace_id: string
  created_at: string
  task_tag_id?: string
  assigned_at?: string
}

interface TagsProps {
  taskId: string
  workspaceId: string
  canEdit: boolean
}

const TAG_COLORS = [
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Green', value: '#10B981' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Yellow', value: '#F59E0B' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Teal', value: '#14B8A6' }
]

export default function Tags({ taskId, workspaceId, canEdit }: TagsProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const EMPTY_TAG_FORM: TagFormValues = { mode: 'existing', tag_id: '', name: '', color: TAG_COLORS[0].value }
  const addForm = useForm<TagFormValues>({
    resolver: zodResolver(tagFormSchema),
    defaultValues: EMPTY_TAG_FORM,
  })
  const isCreateNewTag = addForm.watch('mode') === 'new'
  const newTagName = addForm.watch('name')
  const newTagColor = addForm.watch('color')

  // React Query hooks
  const { data: taskTags = [], isLoading: tagsLoading } = useTaskTags(taskId)
  const { data: workspaceTags = [], isLoading: workspaceTagsLoading } = useWorkspaceTags(workspaceId)
  const addTagMutation = useAddTaskTag()
  const removeTagMutation = useRemoveTaskTag()

  const loading = tagsLoading || workspaceTagsLoading

  const handleAddTag = async (values: TagFormValues) => {
    try {
      if (values.mode === 'new') {
        await addTagMutation.mutateAsync({ taskId, tagName: values.name, tagColor: values.color })
      } else {
        await addTagMutation.mutateAsync({ taskId, tagId: values.tag_id })
      }

      addForm.reset(EMPTY_TAG_FORM)
      setIsAddDialogOpen(false)
    } catch (error) {
      console.error('Failed to add tag:', error)
      addForm.setError('root', { message: 'Failed to add tag. Please try again.' })
    }
  }

  const handleRemoveTag = async (tag: Tag) => {
    if (!tag.task_tag_id) {
      console.error('No task_tag_id found for tag:', tag)
      return
    }

    try {
      await removeTagMutation.mutateAsync(tag.task_tag_id)
    } catch (error) {
      console.error('Failed to remove tag:', error)
      alert('Failed to remove tag. Please try again.')
    }
  }

  const availableTags = workspaceTags.filter(
    (workspaceTag: Tag) => {
      const isAlreadyAssigned = taskTags.some((taskTag: Tag) => 
        taskTag.id === workspaceTag.id || taskTag.name === workspaceTag.name
      )
      return !isAlreadyAssigned
    }
  )

  if (loading) {
    return (
      <div className="space-y-3" role="status" aria-label="Loading tags">
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="flex gap-2">
          <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
          <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium text-gray-900">Tags</h4>
          <p className="text-sm text-gray-500">
            {taskTags.length} tag{taskTags.length !== 1 ? 's' : ''}
          </p>
        </div>
        {canEdit && (
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => setIsAddDialogOpen(true)}
            disabled={addTagMutation.isPending}
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Tag
          </Button>
        )}
      </div>

      {/* Tags Display */}
      <div className="flex flex-wrap gap-2">
        {taskTags.length === 0 ? (
          <div className="text-center py-8 text-gray-500 w-full">
            <Tag className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No tags yet</p>
            {canEdit && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="mt-2"
                onClick={() => setIsAddDialogOpen(true)}
                disabled={addTagMutation.isPending}
              >
                Add the first tag
              </Button>
            )}
          </div>
        ) : (
          taskTags.map((tag: Tag) => (
            <Badge
              key={tag.task_tag_id || tag.id}
              className="flex items-center gap-1 pr-1"
              style={{ 
                backgroundColor: `${tag.color}20`, 
                color: tag.color,
                border: `1px solid ${tag.color}40`
              }}
            >
              <span>{tag.name}</span>
              {canEdit && (
                <button
                  type="button"
                  aria-label={`Remove tag ${tag.name}`}
                  onClick={() => handleRemoveTag(tag)}
                  disabled={removeTagMutation.isPending}
                  className="ml-1 hover:bg-black/10 rounded-full p-0.5 disabled:opacity-50"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </Badge>
          ))
        )}
      </div>

      {/* Add Tag Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Tag</DialogTitle>
          </DialogHeader>
          
          <Form {...addForm}>
            <form onSubmit={addForm.handleSubmit(handleAddTag)} noValidate className="space-y-4">
              {/* Toggle between existing and new tag */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={!isCreateNewTag ? 'default' : 'outline'}
                  onClick={() => addForm.setValue('mode', 'existing')}
                >
                  Use Existing Tag
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={isCreateNewTag ? 'default' : 'outline'}
                  onClick={() => addForm.setValue('mode', 'new')}
                >
                  Create New Tag
                </Button>
              </div>

              {isCreateNewTag ? (
                <>
                  <FormField
                    control={addForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tag Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter tag name..." maxLength={50} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={addForm.control}
                    name="color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tag Color</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {TAG_COLORS.map((color) => (
                              <SelectItem key={color.value} value={color.value}>
                                <div className="flex items-center gap-2">
                                  <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: color.value }} />
                                  {color.name}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {newTagName && (
                    <div>
                      <span className="text-sm font-medium">Preview</span>
                      <div className="mt-1">
                        <Badge
                          style={{
                            backgroundColor: `${newTagColor}20`,
                            color: newTagColor,
                            border: `1px solid ${newTagColor}40`,
                          }}
                        >
                          {newTagName}
                        </Badge>
                      </div>
                    </div>
                  )}
                </>
              ) : availableTags.length > 0 ? (
                <FormField
                  control={addForm.control}
                  name="tag_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Tag</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose a tag..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableTags.map((tag: Tag) => (
                            <SelectItem key={tag.id} value={tag.id}>
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: tag.color }} />
                                {tag.name}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <div className="text-center py-4 text-gray-500">
                  <p>No available tags.</p>
                  <p className="text-sm">Create a new tag</p>
                </div>
              )}

              {addForm.formState.errors.root && (
                <p role="alert" className="text-sm text-destructive">{addForm.formState.errors.root.message}</p>
              )}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddDialogOpen(false)
                    addForm.reset(EMPTY_TAG_FORM)
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={addTagMutation.isPending}>
                  {addTagMutation.isPending ? 'Adding...' : 'Add Tag'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}