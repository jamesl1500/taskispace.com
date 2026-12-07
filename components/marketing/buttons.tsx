import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'dark' | 'signal'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit active:translate-y-px'

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-paper shadow-[0_12px_28px_-12px_rgba(16,24,40,0.6)] hover:-translate-y-0.5 hover:bg-ink-soft',
  dark: 'bg-ink text-paper hover:bg-ink-soft',
  secondary: 'border border-ink/15 bg-white/70 text-ink backdrop-blur hover:bg-white hover:border-ink/30',
  signal: 'bg-signal text-white shadow-[0_12px_28px_-10px_rgba(255,91,58,0.7)] hover:-translate-y-0.5 hover:bg-signal-deep',
  ghost: 'text-ink hover:bg-ink/5',
}

export function buttonClasses(variant: Variant = 'primary', className?: string) {
  return cn(base, variants[variant], className)
}
