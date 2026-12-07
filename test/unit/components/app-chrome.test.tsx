import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import AppFooter from '@/components/layout/AppFooter'
import { OnboardingShell, ONBOARDING_STEPS } from '@/components/onboarding/OnboardingShell'

describe('AppFooter', () => {
  it('credits Foundry Frame with a link and offers the legal pages', () => {
    render(<AppFooter />)
    const credit = screen.getByRole('link', { name: 'Foundry Frame' })
    expect(credit).toHaveAttribute('href', 'https://www.foundryframe.com')
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms')
    expect(screen.getByText(/All rights reserved/)).toBeInTheDocument()
  })
})

describe('OnboardingShell', () => {
  it('shows the current step, marks earlier steps done, and renders the form and any error', () => {
    render(
      <OnboardingShell step={2} title="Create your first workspace" description="Pick a name" icon={<span>i</span>} error="Name taken">
        <form aria-label="workspace form" />
      </OnboardingShell>
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Create your first workspace' })).toBeInTheDocument()
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
    expect(screen.getByRole('form', { name: 'workspace form' })).toBeInTheDocument()
    expect(screen.getByText('Name taken')).toBeInTheDocument()

    const steps = screen.getAllByRole('listitem')
    expect(steps).toHaveLength(ONBOARDING_STEPS.length)
    expect(steps[1]).toHaveAttribute('aria-current', 'step')
    expect(steps[0]).not.toHaveAttribute('aria-current')
  })
})
