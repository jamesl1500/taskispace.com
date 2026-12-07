import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'dark'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit active:translate-y-px'

const variants: Record<Variant, string> = {
  primary: 'bg-signal text-ink shadow-[0_6px_0_0_#101828] hover:-translate-y-0.5 hover:shadow-[0_8px_0_0_#101828] active:shadow-[0_3px_0_0_#101828]',
  dark: 'bg-ink text-paper hover:bg-ink-soft',
  secondary: 'border-2 border-ink bg-transparent text-ink hover:bg-ink hover:text-paper',
  ghost: 'text-ink hover:bg-ink/5',
}

export function buttonClasses(variant: Variant = 'primary', className?: string) {
  return cn(base, variants[variant], className)
}
