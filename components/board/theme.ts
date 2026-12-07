import { TaskPriority } from '@/types/tasks'

/** Each column gets one accent, cycling through the brand palette plus two supporting pastels. */
export interface ColumnAccent {
  /** Solid dot / count chip */
  dot: string
  /** Soft tinted header wash */
  wash: string
  /** Ring shown while a card is dragged over the column */
  ring: string
  /** Text colour that stays readable on the wash */
  text: string
}

export const COLUMN_ACCENTS: readonly ColumnAccent[] = [
  { dot: 'bg-signal', wash: 'from-signal/15 to-signal/0', ring: 'ring-signal/50', text: 'text-signal-deep' },
  { dot: 'bg-orbit', wash: 'from-orbit/15 to-orbit/0', ring: 'ring-orbit/50', text: 'text-orbit' },
  { dot: 'bg-mint', wash: 'from-mint/25 to-mint/0', ring: 'ring-mint/60', text: 'text-emerald-700' },
  { dot: 'bg-amber-400', wash: 'from-amber-300/30 to-amber-300/0', ring: 'ring-amber-400/60', text: 'text-amber-700' },
  { dot: 'bg-sky-400', wash: 'from-sky-300/30 to-sky-300/0', ring: 'ring-sky-400/60', text: 'text-sky-700' },
]

export function accentFor(index: number): ColumnAccent {
  return COLUMN_ACCENTS[index % COLUMN_ACCENTS.length]
}

export const PRIORITY_STYLES: Record<string, { bar: string; chip: string; label: string }> = {
  urgent: { bar: 'bg-red-600', chip: 'bg-red-100 text-red-800 ring-red-300/70', label: 'Urgent' },
  [TaskPriority.HIGH]: { bar: 'bg-signal', chip: 'bg-signal/10 text-signal-deep ring-signal/25', label: 'High' },
  [TaskPriority.MEDIUM]: { bar: 'bg-amber-400', chip: 'bg-amber-100 text-amber-800 ring-amber-300/60', label: 'Medium' },
  [TaskPriority.LOW]: { bar: 'bg-mint', chip: 'bg-mint/15 text-emerald-800 ring-mint/40', label: 'Low' },
}

export function priorityStyle(priority: string | undefined) {
  return PRIORITY_STYLES[priority ?? ''] ?? PRIORITY_STYLES[TaskPriority.LOW]
}
