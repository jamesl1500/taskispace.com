import { Bot, Check, HandHeart } from 'lucide-react'

interface Card {
  title: string
  meta: string
  hot?: boolean
  tag?: string
}

const COLUMNS: readonly { name: string; tone: string; cards: readonly Card[] }[] = [
  {
    name: 'To do',
    tone: 'bg-ink/40',
    cards: [
      { title: 'Plan next sprint', meta: 'Fri', tag: 'Planning' },
      { title: 'Send invoice to Maya', meta: 'Tomorrow' },
    ],
  },
  {
    name: 'Doing',
    tone: 'bg-signal',
    cards: [
      { title: 'Record the demo walkthrough', meta: 'Due in 2h', hot: true, tag: 'Launch' },
      { title: 'Write launch post', meta: 'Thu', tag: 'Launch' },
    ],
  },
  {
    name: 'Done',
    tone: 'bg-mint',
    cards: [{ title: 'Outline case-study draft', meta: 'Today', tag: 'Content' }],
  },
]

/**
 * A pure-CSS rendition of the Kanban board used in the hero. It is decorative:
 * the surrounding copy carries the meaning, so it is hidden from assistive tech.
 */
export default function ProductMock() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-xl select-none">
      {/* Orbit decoration */}
      <div className="mk-orbit-spin pointer-events-none absolute -inset-10 rounded-full border border-dashed border-signal/40" />
      <div className="pointer-events-none absolute -right-3 top-8 h-5 w-5 rounded-full bg-mint shadow-[0_0_0_6px_rgba(45,212,167,0.25)]" />

      {/* Board */}
      <div className="relative rounded-3xl border border-ink/10 bg-white p-4 shadow-[0_24px_60px_-28px_rgba(16,24,40,0.30)] sm:p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Workspace · Launch week</p>
            <p className="font-display text-xl text-ink">Board</p>
          </div>
          <div className="flex -space-x-2">
            {['#5b4bff', '#ff5b3a', '#2dd4a7'].map((c, i) => (
              <span key={c} className="h-8 w-8 rounded-full border-2 border-white" style={{ background: c, zIndex: 3 - i }} />
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          {COLUMNS.map((col) => (
            <div key={col.name} className="rounded-2xl bg-paper-deep p-2 sm:p-2.5">
              <div className="mb-2 flex items-center gap-1.5 px-1">
                <span className={`h-2.5 w-2.5 rounded-full ${col.tone}`} />
                <span className="text-[11px] font-bold uppercase tracking-wide text-ink sm:text-xs">{col.name}</span>
                <span className="ml-auto text-[11px] font-semibold text-ink/50">{col.cards.length}</span>
              </div>
              <ul className="space-y-2">
                {col.cards.map((card) => {
                  const done = col.name === 'Done'
                  return (
                    <li
                      key={card.title}
                      className={`rounded-xl border-2 bg-white p-2 sm:p-2.5 ${
                        card.hot ? 'border-signal shadow-[0_24px_60px_-28px_rgba(16,24,40,0.30)]' : 'border-ink/15'
                      }`}
                    >
                      {card.tag && (
                        <span className="mb-1 inline-block rounded-full bg-orbit/10 px-1.5 py-0.5 text-[10px] font-semibold text-orbit">
                          {card.tag}
                        </span>
                      )}
                      <p className={`text-[11px] font-semibold leading-snug sm:text-xs ${done ? 'text-ink/45 line-through' : 'text-ink'}`}>
                        {card.title}
                      </p>
                      <p className={`mt-1.5 flex items-center gap-1 text-[10px] font-semibold ${card.hot ? 'text-signal-deep' : 'text-ink/50'}`}>
                        {done && <Check className="h-3 w-3 text-mint" strokeWidth={3} />}
                        {card.meta}
                      </p>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Nudge toast */}
      <div className="mk-float absolute -left-4 -top-6 flex max-w-[15rem] items-start gap-3 rounded-2xl border border-ink/10 bg-mint p-3 shadow-[0_24px_60px_-28px_rgba(16,24,40,0.30)] sm:-left-10">
        <HandHeart className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
        <p className="text-xs font-semibold leading-snug text-ink">
          Maya nudged you
          <span className="block font-medium">“Demo’s due in 2h 👀 you’ve got this”</span>
        </p>
      </div>

      {/* Jarvis bubble */}
      <div className="mk-float-delay absolute -bottom-8 -right-3 flex max-w-[16rem] items-start gap-3 rounded-2xl border border-ink/10 bg-orbit p-3 text-white shadow-[0_24px_60px_-28px_rgba(16,24,40,0.30)] sm:-right-8">
        <Bot className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="text-xs font-medium leading-snug">
          <span className="font-semibold">Jarvis:</span> I split “launch the site” into 6 cards. Add them to To do?
        </p>
      </div>
    </div>
  )
}
