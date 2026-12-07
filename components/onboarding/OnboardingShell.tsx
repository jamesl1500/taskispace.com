import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'

export const ONBOARDING_STEPS = [
  { label: 'Your profile', hint: 'Tell us who you are', accent: 'bg-signal' },
  { label: 'Your workspace', hint: 'A home for your boards', accent: 'bg-orbit' },
  { label: 'Your first card', hint: 'Get something moving', accent: 'bg-mint' },
] as const

interface OnboardingShellProps {
  step: 1 | 2 | 3
  title: string
  description: string
  icon: ReactNode
  error?: string | null
  children: ReactNode
}

/** Shared frame for every onboarding stage: brand panel with a stepper, plus the form card. */
export function OnboardingShell({ step, title, description, icon, error, children }: OnboardingShellProps) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="relative flex flex-col justify-between gap-10 overflow-hidden bg-ink p-8 text-paper lg:w-[42%] lg:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border-[3px] border-signal/70" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-16 size-72 rounded-full bg-orbit/40 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-24 right-10 size-24 rounded-full bg-mint/30 blur-2xl" />

          <Logo inverted />

          <div className="relative">
            <p className="text-sm font-semibold uppercase tracking-widest text-mint">Step {step} of 3</p>
            <h2 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight lg:text-5xl">
              Let&apos;s get your board <span className="text-signal-deep">moving</span>.
            </h2>
            <ol className="mt-8 space-y-4" aria-label="Setup progress">
              {ONBOARDING_STEPS.map((s, i) => {
                const n = i + 1
                const done = n < step
                const current = n === step
                return (
                  <li key={s.label} className="flex items-center gap-4" aria-current={current ? 'step' : undefined}>
                    <span
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold transition',
                        done && 'border-mint bg-mint text-ink',
                        current && cn('border-ink text-ink shadow-[0_24px_60px_-28px_rgba(16,24,40,0.30)]', s.accent, s.accent === 'bg-orbit' && 'text-white'),
                        !done && !current && 'border-paper/30 text-paper/50'
                      )}
                    >
                      {done ? <Check className="size-5" aria-hidden="true" /> : n}
                    </span>
                    <span className={cn(!done && !current && 'opacity-50')}>
                      <span className="block font-semibold leading-tight">{s.label}</span>
                      <span className="block text-sm text-paper/65">{s.hint}</span>
                    </span>
                  </li>
                )
              })}
            </ol>
          </div>

          <p className="relative text-sm text-paper/60">It takes about a minute. You can change everything later.</p>
        </aside>

        <main id="main-content" className="flex flex-1 items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-xl">
            <div className="mb-6 flex gap-2" aria-hidden="true">
              {ONBOARDING_STEPS.map((s, i) => (
                <span key={s.label} className={cn('h-2 flex-1 rounded-full border border-ink/10', i + 1 <= step ? s.accent : 'bg-paper-deep')} />
              ))}
            </div>

            <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(16,24,40,0.30)] sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl border border-ink/10 bg-paper-deep text-orbit">{icon}</span>
                <h1 className="font-display text-2xl tracking-tight sm:text-3xl">{title}</h1>
              </div>
              <p className="mt-3 text-ink-soft">{description}</p>

              {error && (
                <Alert variant="destructive" className="mt-5">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="mt-6">{children}</div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
