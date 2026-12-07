import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Tags from '@/components/tasks/Tags'
import * as queries from '@/hooks/queries/useTaskManagementQueries'

vi.mock('@/hooks/queries/useTaskManagementQueries', () => ({
  useTaskTags: vi.fn(),
  useWorkspaceTags: vi.fn(),
  useAddTaskTag: vi.fn(),
  useRemoveTaskTag: vi.fn(),
}))

const taskTags = [
  { id: 'tag-1', name: 'Bug', color: '#EF4444', workspace_id: 'ws-1', created_at: '', task_tag_id: 'tt-1' },
  { id: 'tag-2', name: 'Feature', color: '#10B981', workspace_id: 'ws-1', created_at: '', task_tag_id: 'tt-2' },
]
const workspaceTags = [
  ...taskTags.map(({ task_tag_id: _ignored, ...t }) => t),
  { id: 'tag-3', name: 'Docs', color: '#3B82F6', workspace_id: 'ws-1', created_at: '' },
]

function setup({
  tags = taskTags,
  loading = false,
  canEdit = true,
}: { tags?: typeof taskTags; loading?: boolean; canEdit?: boolean } = {}) {
  const add = vi.fn().mockResolvedValue({})
  const remove = vi.fn().mockResolvedValue({})
  vi.mocked(queries.useTaskTags).mockReturnValue({ data: tags, isLoading: loading } as never)
  vi.mocked(queries.useWorkspaceTags).mockReturnValue({ data: workspaceTags, isLoading: false } as never)
  vi.mocked(queries.useAddTaskTag).mockReturnValue({ mutateAsync: add, isPending: false } as never)
  vi.mocked(queries.useRemoveTaskTag).mockReturnValue({ mutateAsync: remove, isPending: false } as never)
  render(<Tags taskId="task-1" workspaceId="ws-1" canEdit={canEdit} />)
  return { add, remove, user: userEvent.setup() }
}

describe('Tags', () => {
  beforeEach(() => vi.clearAllMocks())

  it('announces a loading state', () => {
    setup({ loading: true })
    expect(screen.getByRole('status', { name: 'Loading tags' })).toBeInTheDocument()
  })

  it('renders task tags with their colors and a count', () => {
    setup()
    expect(screen.getByText('2 tags')).toBeInTheDocument()
    expect(screen.getByText('Bug').parentElement).toHaveStyle({ color: '#EF4444' })
  })

  it('shows an empty state', () => {
    setup({ tags: [] })
    expect(screen.getByText('No tags yet')).toBeInTheDocument()
    expect(screen.getByText('0 tags')).toBeInTheDocument()
  })

  it('hides editing controls for read-only users', () => {
    setup({ canEdit: false })
    expect(screen.queryByRole('button', { name: /add tag/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /remove tag/i })).not.toBeInTheDocument()
  })

  it('removes a tag by its task_tag_id', async () => {
    const { user, remove } = setup()
    await user.click(screen.getByRole('button', { name: 'Remove tag Bug' }))
    expect(remove).toHaveBeenCalledWith('tt-1')
  })

  it('opens the add dialog', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: /^add tag$/i }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('creates and assigns a brand new tag', async () => {
    const { user, add } = setup()
    await user.click(screen.getByRole('button', { name: /^add tag$/i }))
    await user.click(await screen.findByRole('button', { name: 'Create New Tag' }))
    await user.type(screen.getByPlaceholderText('Enter tag name...'), 'Urgent')
    await user.click(screen.getAllByRole('button', { name: 'Add Tag' }).at(-1)!)
    expect(add).toHaveBeenCalledWith({ taskId: 'task-1', tagName: 'Urgent', tagColor: '#3B82F6' })
  })

  it('does not submit a new tag without a name', async () => {
    const { user, add } = setup()
    await user.click(screen.getByRole('button', { name: /^add tag$/i }))
    await user.click(await screen.findByRole('button', { name: 'Create New Tag' }))
    await user.click(screen.getAllByRole('button', { name: 'Add Tag' }).at(-1)!)
    expect(await screen.findByText('Enter a tag name')).toBeInTheDocument()
    expect(add).not.toHaveBeenCalled()
  })
})
