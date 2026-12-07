'use client'

import type React from 'react'
import { MoreHorizontal, Plus, Settings2, Sparkles, Users } from 'lucide-react'
import { List } from '@/types/lists'
import { Task, TaskStatus } from '@/types/tasks'
import { cn } from '@/lib/utils'
import { accentFor } from './theme'
import { TaskCard } from './TaskCard'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface BoardColumnProps {
  list: List
  index: number
  tasks: Task[]
  memberCount: number
  isDragOver: boolean
  onDragOver: (e: React.DragEvent, listId: string) => void
  onDragLeave: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent, listId: string) => void
  onAddTask: (listId: string) => void
  onManage: (listId: string) => void
  onOpenTask: (task: Task) => void
  onEditTask: (task: Task) => void
  onDeleteTask: (task: Task) => void
  onTaskDragStart: (e: React.DragEvent, task: Task) => void
  onTaskDragEnd: (e: React.DragEvent) => void
}

export function BoardColumn({
  list,
  index,
  tasks,
  memberCount,
  isDragOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onAddTask,
  onManage,
  onOpenTask,
  onEditTask,
  onDeleteTask,
  onTaskDragStart,
  onTaskDragEnd,
}: BoardColumnProps) {
  const accent = accentFor(index)
  const done = tasks.filter((t) => t.status === TaskStatus.COMPLETED).length
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0

  return (
    <section
      aria-label={`${list.name} list`}
      className={cn(
        'flex h-full w-[19rem] shrink-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white/70 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_12px_32px_-16px_rgba(16,24,40,0.18)] backdrop-blur',
        'transition-shadow duration-200',
        isDragOver && cn('ring-2', accent.ring)
      )}
    >
      {/* Header */}
      <header className={cn('bg-gradient-to-b px-4 pb-3 pt-4', accent.wash)}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', accent.dot)} />
            <h3 className="truncate font-serif text-lg font-semibold tracking-tight text-ink">{list.name}</h3>
            <span className="rounded-full bg-ink/5 px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-soft">{tasks.length}</span>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Options for ${list.name}`}
                className="flex size-7 items-center justify-center rounded-md text-ink-soft transition hover:bg-ink/5 hover:text-ink"
              >
                <MoreHorizontal className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onManage(list.id)}>
                <Settings2 className="mr-2 size-4" />
                Manage list
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Completed">
            <div className={cn('h-full rounded-full transition-all duration-500', accent.dot)} style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-soft">{pct}% done</span>
          {memberCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-soft" title={`${memberCount} members`}>
              <Users className="size-3" aria-hidden="true" />
              {memberCount}
            </span>
          )}
        </div>
      </header>

      {/* Cards */}
      <div
        className="flex-1 space-y-2.5 overflow-y-auto px-3 pb-3 pt-1"
        onDragOver={(e) => onDragOver(e, list.id)}
        onDragLeave={onDragLeave}
        onDrop={(e) => onDrop(e, list.id)}
      >
        {tasks.length === 0 ? (
          <button
            type="button"
            onClick={() => onAddTask(list.id)}
            className={cn(
              'flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-ink/15 px-4 py-10 text-center transition',
              'hover:border-ink/30 hover:bg-white',
              isDragOver && 'border-ink/30 bg-white'
            )}
          >
            <span className={cn('flex size-9 items-center justify-center rounded-full text-white', accent.dot)}>
              <Sparkles className="size-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-medium text-ink">{isDragOver ? 'Drop it here' : 'Nothing here yet'}</span>
            <span className="text-xs text-ink-soft">{isDragOver ? 'Release to move the card' : 'Add the first card'}</span>
          </button>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onOpen={onOpenTask}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onDragStart={onTaskDragStart}
              onDragEnd={onTaskDragEnd}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-ink/10 p-2">
        <button
          type="button"
          onClick={() => onAddTask(list.id)}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-ink/5 hover:text-ink"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add card
        </button>
      </div>
    </section>
  )
}
