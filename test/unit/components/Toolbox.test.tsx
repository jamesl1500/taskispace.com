import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Toolbox, { TOOLBOX_ITEMS } from '@/components/layout/Toolbox'

describe('Toolbox', () => {
  it('starts closed and toggles open/closed', async () => {
    const user = userEvent.setup()
    render(<Toolbox />)
    const toggle = screen.getByRole('button', { name: /toolbox/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(screen.getByRole('button', { name: /close/i })).toHaveAttribute('aria-expanded', 'true')
  })

  it('links every tool to a real destination', () => {
    render(<Toolbox />)
    for (const item of TOOLBOX_ITEMS) {
      const link = screen.getByRole('link', { name: new RegExp(item.label, 'i'), hidden: true })
      expect(link).toHaveAttribute('href', item.href)
    }
  })

  it('closes with Escape', async () => {
    const user = userEvent.setup()
    render(<Toolbox />)
    await user.click(screen.getByRole('button', { name: /toolbox/i }))
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: /toolbox/i })).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes when clicking outside', async () => {
    const user = userEvent.setup()
    render(<><Toolbox /><p>outside</p></>)
    await user.click(screen.getByRole('button', { name: /toolbox/i }))
    await user.click(screen.getByText('outside'))
    expect(screen.getByRole('button', { name: /toolbox/i })).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes after choosing a tool', async () => {
    const user = userEvent.setup()
    render(<Toolbox />)
    await user.click(screen.getByRole('button', { name: /toolbox/i }))
    await user.click(screen.getByRole('link', { name: /create task/i }))
    expect(screen.getByRole('button', { name: /toolbox/i })).toHaveAttribute('aria-expanded', 'false')
  })
})
