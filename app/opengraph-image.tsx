import { OG_SIZE, renderOgImage } from '@/lib/marketing/og'

export const alt = 'Kanbanflo: the Kanban board that nudges you to done'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function OpengraphImage() {
  return renderOgImage()
}
