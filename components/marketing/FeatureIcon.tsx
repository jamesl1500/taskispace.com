import { Bell, Bot, HandHeart, SquareKanban, MessagesSquare, Trophy } from 'lucide-react'
import type { Feature } from '@/lib/marketing/content'

const ICONS = {
  nudge: HandHeart,
  jarvis: Bot,
  board: SquareKanban,
  timeline: Trophy,
  chat: MessagesSquare,
  bell: Bell,
} as const

export default function FeatureIcon({ icon, className }: { icon: Feature['icon']; className?: string }) {
  const Icon = ICONS[icon]
  return <Icon aria-hidden className={className} />
}
