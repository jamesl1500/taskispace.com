'use client'

import type React from 'react'
import { Calendar, Edit, MoreVertical, Trash2, UserRound } from 'lucide-react'
import { Task, TaskStatus } from '@/types/tasks'
import { cn } from '@/lib/utils'
import { priorityStyle } from './theme'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface TaskCardProps {
  task: Task
  onOpen: (task: Task) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  onDragStart: (e: React.DragEvent, task: Task) => void
  onDragEnd: (e: React.DragEvent) => void
}

function dueState(due?: string, done?: boolean): 'overdue' | 'soon' | 'later' {
  if (!due || done) return 'later'
  const days = Math.ceil((new Date(due).getTime() - Date.now()) / 86_400_000)
  if (days < 0) return 'overdue'
  if (days <= 2) return 'soon'
  return 'later'
}

export function TaskCard({ task, onOpen, onEdit, onDelete, onDragStart, onDragEnd }: TaskCardProps) {
  const done = task.status === TaskStatus.COMPLETED
  const priority = priorityStyle(task.priority)
  const due = dueState(task.due_date, done)

  return (
    <article
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(task)}
      className={cn(
        'group relative cursor-grab overflow-hidden rounded-xl border border-ink/10 bg-white p-3.5 pl-4 shadow-[0_1px_2px_rgba(16,24,40,0.05)]',
        'transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-[0_8px_24px_-8px_rgba(16,24,40,0.18)] active:cursor-grabbing',
        done && 'bg-white/60'
      )}
    >
      <span aria-hidden="true" className={cn('absolute inset-y-0 left-0 w-1', priority.bar, done && 'opacity-40')} />

      <div className="flex items-start justify-between gap-2">
        <h4 className={cn('flex-1 text-sm font-medium leading-snug text-ink', done && 'text-ink-soft/70 line-through')}>
          {task.title}
        </h4>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label={`Actions for ${task.title}`}
              className="-mr-1 -mt-1 flex size-6 items-center justify-center rounded-md text-ink-soft opacity-0 transition hover:bg-paper-deep focus-visible:opacity-100 group-hover:opacity-100"
            >
              <MoreVertical className="size-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation()
                onEdit(task)
              }}
            >
              <Edit className="mr-2 size-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-red-600"
              onClick={(e) => {
                e.stopPropagation()
                onDelete(task)
              }}
            >
              <Trash2 className="mr-2 size-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {task.description && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">{task.description}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset', priority.chip)}>{priority.label}</span>
        {task.due_date && (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset',
              due === 'overdue' && 'bg-red-50 text-red-700 ring-red-200',
              due === 'soon' && 'bg-amber-50 text-amber-800 ring-amber-200',
              due === 'later' && 'bg-paper text-ink-soft ring-ink/10'
            )}
          >
            <Calendar className="size-3" aria-hidden="true" />
            {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
        {task.assignee && (
          <span className="ml-auto inline-flex size-6 items-center justify-center rounded-full bg-orbit/10 text-orbit ring-1 ring-inset ring-orbit/20" title="Assigned">
            <UserRound className="size-3.5" aria-hidden="true" />
          </span>
        )}
      </div>
    </article>
  )
}
