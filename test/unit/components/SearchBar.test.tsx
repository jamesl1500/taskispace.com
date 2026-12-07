import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchBar } from '@/components/search/SearchBar'

// Suggestions are available straight away, so the popover opens on the first letter,
// which is the moment the input used to lose focus.
vi.mock('@/hooks/useSearch', () => ({
  useSearch: () => ({
    results: [],
    loading: false,
    search: vi.fn(),
    clear: vi.fn(),
    suggestions: [{ id: 's1', type: 'task', title: 'Plan the launch', url: '/tasks/s1' }],
    getSuggestions: vi.fn(),
    recentSearches: [],
  }),
}))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

describe('SearchBar', () => {
  it('keeps focus in the input while typing, even as the results popover opens', async () => {
    const user = userEvent.setup()
    render(<SearchBar />)
    const input = screen.getByPlaceholderText(/search workspaces/i)

    await user.click(input)
    await user.keyboard('launch')

    expect(input).toHaveValue('launch')
    expect(input).toHaveFocus()
    expect(await screen.findByText('Plan the launch')).toBeInTheDocument()
  })

  it('does not close or clear the query when the input itself is clicked', async () => {
    const user = userEvent.setup()
    render(<SearchBar />)
    const input = screen.getByPlaceholderText(/search workspaces/i)

    await user.type(input, 'ab')
    await user.click(input)

    expect(input).toHaveValue('ab')
    expect(input).toHaveFocus()
  })
})
