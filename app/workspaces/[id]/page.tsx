'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  Plus, 
  AlertCircle,
  ArrowLeft,
  List as ListIcon,
  Mail,
} from 'lucide-react'
import Link from 'next/link'
import { Workspace } from '@/types/workspaces'
import { List, ListMember, CreateListData } from '@/types/lists'
import { Task, TaskStatus, TaskPriority, CreateTaskData, UpdateTaskData } from '@/types/tasks'
import TaskSidePanel from '@/components/tasks/TaskSidePanel'
import { WorkspaceInvitations } from '@/components/workspaces/WorkspaceInvitations'
import { BoardColumn } from '@/components/board/BoardColumn'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function WorkspaceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user, loading } = useAuth()

  // Core State
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [lists, setLists] = useState<List[]>([])
  const [tasks, setTasks] = useState<{ [listId: string]: Task[] }>({})
  const [listMembers, setListMembers] = useState<{ [listId: string]: ListMember[] }>({})
  
  // Loading & Error States
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Dialog States
  const [isCreateListDialogOpen, setIsCreateListDialogOpen] = useState(false)
  const [isCreateTaskDialogOpen, setIsCreateTaskDialogOpen] = useState(false)
  const [isEditTaskDialogOpen, setIsEditTaskDialogOpen] = useState(false)
  const [isTaskSidePanelOpen, setIsTaskSidePanelOpen] = useState(false)

  const [viewingTask, setViewingTask] = useState<Task | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  
  // Form States
  const [createListForm, setCreateListForm] = useState<CreateListData>({
    name: '',
    workspace_id: params.id as string,
    color: '',
    created_by: user?.id || ''
  })
  
  const [createTaskForm, setCreateTaskForm] = useState<CreateTaskData & { list_id: string }>({
    title: '',
    description: '',
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
    list_id: '',
    due_date: '',
    workspace_id: params.id as string
  })
  
  const [editTaskForm, setEditTaskForm] = useState<UpdateTaskData>({})

  const loadWorkspaceData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      // Load workspace details
      const workspaceResponse = await fetch(`/api/workspaces/${params.id}`)
      if (!workspaceResponse.ok) throw new Error('Failed to load workspace')
      const workspaceData = await workspaceResponse.json()
      setWorkspace(workspaceData)

      // Load lists for this workspace
      const listsResponse = await fetch(`/api/lists?workspace_id=${params.id}`)
      if (!listsResponse.ok) throw new Error('Failed to load lists')
      const listsData = await listsResponse.json()
      setLists(listsData)

      // If no lists exist, user must create one
      if (listsData.length === 0) {
        setIsCreateListDialogOpen(true)
      } else {
        // Load tasks and members for each list
        await Promise.all(listsData.map(async (list: List) => {
          await loadListTasks(list.id)
          await loadListMembers(list.id)
        }))
      }
    } catch (error) {
      console.error('Error loading workspace data:', error)
      setError(error instanceof Error ? error.message : 'Failed to load workspace')
    } finally {
      setIsLoading(false)
    }
  }, [params.id])

  // Load workspace data and lists
  useEffect(() => {
    if (user && params.id) {
      loadWorkspaceData()
    }
  }, [user, params.id, loadWorkspaceData])

  const loadListTasks = async (listId: string) => {
    try {
      const response = await fetch(`/api/tasks?list_id=${listId}`)
      if (!response.ok) throw new Error('Failed to load tasks')
      const tasksData = await response.json()
      setTasks(prev => ({ ...prev, [listId]: tasksData }))
    } catch (error) {
      console.error(`Error loading tasks for list ${listId}:`, error)
    }
  }

  const loadListMembers = async (listId: string) => {
    try {
      const response = await fetch(`/api/lists/${listId}/members`)
      if (!response.ok) throw new Error('Failed to load list members')
      const membersData = await response.json()
    console.log('Members data:', membersData)
      setListMembers(prev => ({ ...prev, [listId]: membersData }))
    } catch (error) {
      console.error(`Error loading members for list ${listId}:`, error)
    }
  }

  const handleCreateList = async () => {
    if (!createListForm.name.trim()) return

    try {
      const response = await fetch('/api/lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createListForm)
      })

      if (!response.ok) throw new Error('Failed to create list')
      
      const newList = await response.json()
      setLists(prev => [...prev, newList])
      setIsCreateListDialogOpen(false)
      setCreateListForm({ 
        name: '', 
        workspace_id: params.id as string,
        color: '',
        created_by: user?.id || ''
      })
      
      // Initialize empty tasks and members for new list
      setTasks(prev => ({ ...prev, [newList.id]: [] }))
      setListMembers(prev => ({ ...prev, [newList.id]: [] }))
    } catch (error) {
      console.error('Error creating list:', error)
      setError(error instanceof Error ? error.message : 'Failed to create list')
    }
  }

  const handleCreateTask = async () => {
    if (!createTaskForm.title.trim() || !createTaskForm.list_id) return

    try {
      // Ensure workspace_id and list_id are included in the request
      const taskData = {
        ...createTaskForm,
        workspace_id: params.id as string,
        list_id: createTaskForm.list_id
      }

      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      })

      if (!response.ok) throw new Error('Failed to create task')
      
      const newTask = await response.json()
      setTasks(prev => ({
        ...prev,
        [createTaskForm.list_id]: [...(prev[createTaskForm.list_id] || []), newTask]
      }))
      setIsCreateTaskDialogOpen(false)
      setCreateTaskForm({
        title: '',
        description: '',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        list_id: '',
        due_date: '',
        workspace_id: params.id as string
      })
    } catch (error) {
      console.error('Error creating task:', error)
      setError(error instanceof Error ? error.message : 'Failed to create task')
    }
  }

  const handleUpdateTask = async () => {
    if (!editingTask) return

    try {
      const response = await fetch(`/api/tasks/${editingTask.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editTaskForm)
      })

      if (!response.ok) throw new Error('Failed to update task')
      
      const updatedTask = await response.json()
      setTasks(prev => ({
        ...prev,
        [editingTask.list_id]: prev[editingTask.list_id].map(task => 
          task.id === editingTask.id ? updatedTask : task
        )
      }))
      setIsEditTaskDialogOpen(false)
      setEditingTask(null)
      setEditTaskForm({})
    } catch (error) {
      console.error('Error updating task:', error)
      setError(error instanceof Error ? error.message : 'Failed to update task')
    }
  }

  const handleDeleteTask = async (task: Task) => {
    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'DELETE'
      })

      if (!response.ok) throw new Error('Failed to delete task')
      
      setTasks(prev => ({
        ...prev,
        [task.list_id]: prev[task.list_id].filter(t => t.id !== task.id)
      }))
    } catch (error) {
      console.error('Error deleting task:', error)
      setError(error instanceof Error ? error.message : 'Failed to delete task')
    }
  }

  const handleTaskStatusChange = async (task: Task, newStatus: TaskStatus) => {
    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })

      if (!response.ok) throw new Error('Failed to update task status')
      
      const updatedTask = await response.json()
      setTasks(prev => ({
        ...prev,
        [task.list_id]: prev[task.list_id].map(t => 
          t.id === task.id ? updatedTask : t
        )
      }))
    } catch (error) {
      console.error('Error updating task status:', error)
      setError(error instanceof Error ? error.message : 'Failed to update task status')
    }
  }

  const openEditTaskDialog = (task: Task) => {
    setEditingTask(task)
    setEditTaskForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      assignee: task.assignee,
      due_date: task.due_date
    })
    setIsEditTaskDialogOpen(true)
  }

  const openCreateTaskDialog = (listId: string) => {
    setCreateTaskForm(prev => ({ ...prev, list_id: listId }))
    setIsCreateTaskDialogOpen(true)
  }

  // Drag and Drop Handlers
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)
  const [dragOverListId, setDragOverListId] = useState<string | null>(null)

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/html', e.currentTarget.innerHTML)
    // Add a semi-transparent effect
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = '0.5'
    }
  }

  const handleDragEnd = (e: React.DragEvent) => {
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = '1'
    }
    setDraggedTask(null)
    setDragOverListId(null)
  }

  const handleDragOver = (e: React.DragEvent, listId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverListId(listId)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear if we're leaving the list container, not just moving between children
    if (e.currentTarget === e.target) {
      setDragOverListId(null)
    }
  }

  const handleDrop = async (e: React.DragEvent, targetListId: string) => {
    e.preventDefault()
    setDragOverListId(null)

    if (!draggedTask || draggedTask.list_id === targetListId) {
      setDraggedTask(null)
      return
    }

    const sourceListId = draggedTask.list_id

    try {
      // Optimistically update UI
      setTasks(prev => {
        const newTasks = { ...prev }
        // Remove from source list
        newTasks[sourceListId] = prev[sourceListId].filter(t => t.id !== draggedTask.id)
        // Add to target list
        newTasks[targetListId] = [...(prev[targetListId] || []), { ...draggedTask, list_id: targetListId }]
        return newTasks
      })

      // Update on server
      const response = await fetch(`/api/tasks/${draggedTask.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ list_id: targetListId })
      })

      if (!response.ok) {
        // Revert on error
        setTasks(prev => {
          const newTasks = { ...prev }
          newTasks[targetListId] = prev[targetListId].filter(t => t.id !== draggedTask.id)
          newTasks[sourceListId] = [...prev[sourceListId], draggedTask]
          return newTasks
        })
        throw new Error('Failed to move task')
      }

      const updatedTask = await response.json()
      
      // Update with server response
      setTasks(prev => ({
        ...prev,
        [targetListId]: prev[targetListId].map(t => 
          t.id === updatedTask.id ? updatedTask : t
        )
      }))
    } catch (error) {
      console.error('Error moving task:', error)
      setError(error instanceof Error ? error.message : 'Failed to move task')
    } finally {
      setDraggedTask(null)
    }
  }

  const openViewTaskDialog = (task: Task) => {
    setViewingTask(task)
    setIsTaskSidePanelOpen(true)
  }

  const allCards = Object.values(tasks).flat()
  const totalCards = allCards.length
  const completionPct = totalCards ? Math.round((allCards.filter((c) => c.status === TaskStatus.COMPLETED).length / totalCards) * 100) : 0

  const closeTaskSidePanel = () => {
    setIsTaskSidePanelOpen(false)
    setViewingTask(null)
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-10 animate-spin rounded-full border border-ink/10 border-t-signal" role="status" aria-label="Loading" />
      </div>
    )
  }

  if (!user) {
    router.push('/login')
    return null
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1800px] animate-pulse px-6 pt-8" aria-busy="true">
        <div className="h-3 w-24 rounded bg-ink/10" />
        <div className="mt-4 h-12 w-80 rounded-lg bg-ink/10" />
        <div className="mt-10 flex gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[28rem] w-[19rem] shrink-0 rounded-2xl border border-ink/10 bg-white/60" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-paper dark:bg-gray-950 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        <div className="container mx-auto p-6">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative isolate min-h-[calc(100vh-70px)] overflow-x-clip">
      {/* Soft colour washes, in the spirit of an airy, calm workspace */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px] overflow-hidden">
        <div className="absolute -left-24 -top-32 size-[28rem] rounded-full bg-orbit/20 blur-3xl" />
        <div className="absolute left-1/3 -top-24 size-[24rem] rounded-full bg-amber-200/50 blur-3xl" />
        <div className="absolute -right-20 -top-28 size-[26rem] rounded-full bg-signal/15 blur-3xl" />
        <div className="absolute right-1/4 top-24 size-72 rounded-full bg-mint/20 blur-3xl" />
      </div>
      <div className="flex flex-col">
        <div className="mx-auto w-full max-w-[1800px] px-6 pb-8 pt-8">
          {/* Header */}
          <header className="flex flex-wrap items-end justify-between gap-6">
            <div className="min-w-0">
              <Link href="/workspaces" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink">
                <ArrowLeft className="size-4" aria-hidden="true" />
                All workspaces
              </Link>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">Workspace</p>
              <h1 className="mt-1 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{workspace?.name}</h1>
              {workspace?.description && <p className="mt-2 max-w-xl text-ink-soft">{workspace.description}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {[
                { label: 'Lists', value: lists.length, tone: 'bg-signal' },
                { label: 'Cards', value: totalCards, tone: 'bg-orbit' },
                { label: 'Done', value: `${completionPct}%`, tone: 'bg-mint' },
              ].map((stat) => (
                <div key={stat.label} className="min-w-[5.5rem] rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 backdrop-blur">
                  <div className="flex items-center gap-1.5">
                    <span aria-hidden="true" className={`size-1.5 rounded-full ${stat.tone}`} />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">{stat.label}</span>
                  </div>
                  <p className="mt-0.5 font-serif text-2xl font-semibold tabular-nums leading-none text-ink">{stat.value}</p>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setIsCreateListDialogOpen(true)}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-paper shadow-[0_8px_20px_-8px_rgba(16,24,40,0.6)] transition hover:-translate-y-0.5 hover:bg-ink-soft"
              >
                <Plus className="size-4" aria-hidden="true" />
                New list
              </button>
            </div>
          </header>

          {/* Tabs */}
          <Tabs defaultValue="board" className="mt-8 w-full">
            <TabsList className="h-auto w-full justify-start gap-7 rounded-none border-0 border-b border-ink/10 bg-transparent p-0 backdrop-blur-none">
              {[
                { value: 'board', label: 'Board', icon: ListIcon },
                { value: 'invitations', label: 'Invitations', icon: Mail },
              ].map(({ value, label, icon: Icon }) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  className="-mb-px flex flex-none items-center gap-2 rounded-none border-0 border-b-2 border-transparent bg-transparent px-0.5 pb-3 pt-2 text-sm font-semibold text-ink-soft shadow-none transition-colors data-[state=active]:border-ink data-[state=active]:bg-transparent data-[state=active]:text-ink data-[state=active]:shadow-none"
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Board Tab */}
            <TabsContent value="board" className="mt-6">
              <div className={`transition-all duration-300 ${isTaskSidePanelOpen ? 'mr-96' : ''}`}>
                {lists.length === 0 ? (
                  <div className="mx-auto mt-6 max-w-md rounded-2xl border border-ink/10 bg-white/80 p-10 text-center shadow-[0_12px_32px_-16px_rgba(16,24,40,0.2)] backdrop-blur">
                    <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-orbit/10 text-orbit">
                      <ListIcon className="size-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-serif text-2xl font-semibold text-ink">Start your board</h3>
                    <p className="mt-2 text-ink-soft">Lists are the columns of your Kanban board. Create the first one and start adding cards.</p>
                    <button
                      type="button"
                      onClick={() => setIsCreateListDialogOpen(true)}
                      className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-paper transition hover:bg-ink-soft"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      Create first list
                    </button>
                  </div>
                ) : (
                  <div className="-mx-6 overflow-x-auto px-6 pb-4">
                    <div className="flex items-stretch gap-5" style={{ height: 'max(28rem, calc(100vh - 25rem))' }}>
                      {lists.map((list, index) => (
                        <BoardColumn
                          key={list.id}
                          list={list}
                          index={index}
                          tasks={tasks[list.id] || []}
                          memberCount={listMembers[list.id]?.length || 0}
                          isDragOver={dragOverListId === list.id}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onAddTask={openCreateTaskDialog}
                          onManage={(id) => router.push(`/lists/${id}`)}
                          onOpenTask={openViewTaskDialog}
                          onEditTask={openEditTaskDialog}
                          onDeleteTask={handleDeleteTask}
                          onTaskDragStart={handleDragStart}
                          onTaskDragEnd={handleDragEnd}
                        />
                      ))}
                      <button
                        type="button"
                        onClick={() => setIsCreateListDialogOpen(true)}
                        className="flex h-24 w-[19rem] shrink-0 items-center justify-center gap-2 rounded-2xl border border-dashed border-ink/15 text-sm font-semibold text-ink-soft transition hover:border-ink/30 hover:bg-white/70 hover:text-ink"
                      >
                        <Plus className="size-4" aria-hidden="true" />
                        Add another list
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Task Side Panel */}
              {viewingTask && (
                <TaskSidePanel
                  task={viewingTask}
                  isOpen={isTaskSidePanelOpen}
                  onClose={closeTaskSidePanel}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleTaskStatusChange}
                  isOwner={workspace?.owner_id === user?.id}
                  canEdit={workspace?.owner_id === user?.id || viewingTask.created_by === user?.id}
                  workspaceId={params.id as string}
                />
              )}
            </TabsContent>

            {/* Invitations Tab */}
            <TabsContent value="invitations" className="mt-6">
              <div className="max-w-4xl mx-auto px-6 py-6">
                <WorkspaceInvitations workspaceId={params.id as string} />
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Create List Dialog */}
        <Dialog open={isCreateListDialogOpen} onOpenChange={setIsCreateListDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New List</DialogTitle>
            <DialogDescription>
              Add a new list to organize your tasks.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="list-name">Name *</Label>
              <Input
                id="list-name"
                value={createListForm.name}
                onChange={(e) => setCreateListForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., To Do, In Progress, Done"
              />
            </div>
            <div>
              <Label htmlFor="list-color">Color</Label>
              <Input
                id="list-color"
                value={createListForm.color}
                type="color"
                onChange={(e) => setCreateListForm(prev => ({ ...prev, color: e.target.value }))}
                placeholder="Optional color for the list"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateListDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateList} disabled={!createListForm.name.trim()}>
              Create List
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Task Dialog */}
      <Dialog open={isCreateTaskDialogOpen} onOpenChange={setIsCreateTaskDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
            <DialogDescription>
              Add a new task to your list.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="task-title">Title *</Label>
              <Input
                id="task-title"
                value={createTaskForm.title}
                onChange={(e) => setCreateTaskForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Task title"
              />
            </div>
            <div>
              <Label htmlFor="task-description">Description</Label>
              <Textarea
                id="task-description"
                value={createTaskForm.description}
                onChange={(e) => setCreateTaskForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Task description"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="task-priority">Priority</Label>
              <Select
                value={createTaskForm.priority}
                onValueChange={(value) => setCreateTaskForm(prev => ({ ...prev, priority: value as TaskPriority }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={TaskPriority.LOW}>Low</SelectItem>
                  <SelectItem value={TaskPriority.MEDIUM}>Medium</SelectItem>
                  <SelectItem value={TaskPriority.HIGH}>High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="task-due-date">Due Date</Label>
              <Input
                id="task-due-date"
                type="date"
                value={createTaskForm.due_date}
                onChange={(e) => setCreateTaskForm(prev => ({ ...prev, due_date: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateTaskDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateTask} disabled={!createTaskForm.title.trim()}>
              Create Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog open={isEditTaskDialogOpen} onOpenChange={setIsEditTaskDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>
              Update task details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-task-title">Title *</Label>
              <Input
                id="edit-task-title"
                value={editTaskForm.title || ''}
                onChange={(e) => setEditTaskForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Task title"
              />
            </div>
            <div>
              <Label htmlFor="edit-task-description">Description</Label>
              <Textarea
                id="edit-task-description"
                value={editTaskForm.description || ''}
                onChange={(e) => setEditTaskForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Task description"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="edit-task-priority">Priority</Label>
              <Select
                value={editTaskForm.priority}
                onValueChange={(value) => setEditTaskForm(prev => ({ ...prev, priority: value as TaskPriority }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={TaskPriority.LOW}>Low</SelectItem>
                  <SelectItem value={TaskPriority.MEDIUM}>Medium</SelectItem>
                  <SelectItem value={TaskPriority.HIGH}>High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="edit-task-due-date">Due Date</Label>
              <Input
                id="edit-task-due-date"
                type="date"
                value={editTaskForm.due_date || ''}
                onChange={(e) => setEditTaskForm(prev => ({ ...prev, due_date: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditTaskDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateTask} disabled={!editTaskForm.title?.trim()}>
              Update Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  )
}