import { OG_SIZE, renderOgImage } from '@/lib/marketing/og'

export const alt = 'TaskiSpace: get things done with people who’ll nudge you'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function OpengraphImage() {
  return renderOgImage()
}
