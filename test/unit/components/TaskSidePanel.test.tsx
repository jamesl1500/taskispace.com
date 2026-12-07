import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TaskSidePanel from '@/components/tasks/TaskSidePanel'
import { type Task, TaskStatus, TaskPriority } from '@/types/tasks'

const push = vi.hoisted(() => vi.fn())
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

vi.mock('@/components/tasks/Subtasks', () => ({ default: () => <div>Subtasks Component</div> }))
vi.mock('@/components/tasks/Comments', () => ({ default: () => <div>Comments Component</div> }))
vi.mock('@/components/tasks/Collaborators', () => ({ default: () => <div>Collaborators Component</div> }))
vi.mock('@/components/tasks/Tags', () => ({ default: () => <div>Tags Component</div> }))
vi.mock('@/components/tasks/Activity', () => ({ default: () => <div>Activity Component</div> }))
vi.mock('@/components/user/UserName', () => ({
  default: ({ userId }: { userId: string }) => <span>User {userId}</span>,
}))

const task: Task = {
  id: 'task1',
  list_id: 'list1',
  title: 'Test Task',
  description: 'Test Description',
  status: TaskStatus.TODO,
  priority: TaskPriority.HIGH,
  assignee: 'Sam Rivera',
  created_by: 'user1',
  due_date: '2030-12-31T12:00:00Z',
  created_at: '2030-01-01T00:00:00Z',
  updated_at: '2030-01-02T00:00:00Z',
}

function setup(overrides: Partial<React.ComponentProps<typeof TaskSidePanel>> = {}) {
  const props = {
    task,
    isOpen: true,
    onClose: vi.fn(),
    onDelete: vi.fn(),
    onStatusChange: vi.fn(),
    isOwner: true,
    canEdit: true,
    workspaceId: 'ws1',
    ...overrides,
  }
  return { props, user: userEvent.setup(), ...render(<TaskSidePanel {...props} />) }
}

describe('TaskSidePanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders nothing when closed', () => {
    const { container } = setup({ isOpen: false })
    expect(container).toBeEmptyDOMElement()
  })

  it('renders the task header and overview', () => {
    setup()
    expect(screen.getByRole('heading', { name: 'Test Task' })).toBeInTheDocument()
    expect(screen.getByText('Test Description')).toBeInTheDocument()
    expect(screen.getByText(/high priority/i)).toBeInTheDocument()
    expect(screen.getByText('Todo')).toBeInTheDocument()
    expect(screen.getByText(/^Due /)).toBeInTheDocument()
    expect(screen.getByText('Sam Rivera')).toBeInTheDocument()
    expect(screen.getByText('User user1')).toBeInTheDocument()
  })

  it.each([
    [TaskStatus.COMPLETED, 'Completed'],
    [TaskStatus.IN_PROGRESS, 'In Progress'],
    [TaskStatus.TODO, 'Todo'],
  ])('labels %s tasks as "%s"', (status, label) => {
    setup({ task: { ...task, status } })
    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it.each([
    ['Subtasks', 'Subtasks Component'],
    ['Comments', 'Comments Component'],
    ['Team', 'Collaborators Component'],
    ['Tags', 'Tags Component'],
    ['Activity', 'Activity Component'],
  ])('shows the %s tab content when selected', async (tabName, content) => {
    const { user } = setup()
    expect(screen.queryByText(content)).not.toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: new RegExp(tabName) }))
    expect(screen.getByText(content)).toBeInTheDocument()
  })

  it('closes via the X button', async () => {
    const { user, props } = setup()
    const closeButton = screen.getAllByRole('button').find((b) => b.className.includes('h-8 w-8'))!
    await user.click(closeButton)
    expect(props.onClose).toHaveBeenCalledTimes(1)
  })

  it('navigates to the edit page', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: /edit/i }))
    expect(push).toHaveBeenCalledWith('/tasks/edit?id=task1')
  })

  it('toggles completion', async () => {
    const { user, props } = setup()
    await user.click(screen.getByRole('button', { name: 'Mark Complete' }))
    expect(props.onStatusChange).toHaveBeenCalledWith(task, TaskStatus.COMPLETED)
  })

  it('offers "Mark Incomplete" for completed tasks', async () => {
    const done = { ...task, status: TaskStatus.COMPLETED }
    const { user, props } = setup({ task: done })
    await user.click(screen.getByRole('button', { name: 'Mark Incomplete' }))
    expect(props.onStatusChange).toHaveBeenCalledWith(done, TaskStatus.TODO)
  })

  it('deletes after confirmation and closes the panel', async () => {
    vi.stubGlobal('confirm', vi.fn(() => true))
    const { user, props } = setup()
    await user.click(screen.getByRole('button', { name: /delete/i }))
    expect(props.onDelete).toHaveBeenCalledWith(task)
    expect(props.onClose).toHaveBeenCalled()
  })

  it('does not delete when the confirmation is declined', async () => {
    vi.stubGlobal('confirm', vi.fn(() => false))
    const { user, props } = setup()
    await user.click(screen.getByRole('button', { name: /delete/i }))
    expect(props.onDelete).not.toHaveBeenCalled()
  })

  it('hides edit and status actions without edit permission', () => {
    setup({ canEdit: false, isOwner: true })
    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /mark/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument()
  })

  it('hides every action for read-only viewers', () => {
    setup({ canEdit: false, isOwner: false })
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument()
  })
})
