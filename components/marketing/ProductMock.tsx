import { Bot, Check, HandHeart } from 'lucide-react'

/**
 * A pure-CSS rendition of the product used in the hero. It is decorative:
 * the surrounding copy carries the meaning, so it is hidden from assistive tech.
 */
export default function ProductMock() {
  const tasks = [
    { title: 'Outline case-study draft', meta: 'Today', done: true },
    { title: 'Record the demo walkthrough', meta: 'Due in 2h', done: false, hot: true },
    { title: 'Send invoice to Maya', meta: 'Tomorrow', done: false },
    { title: 'Plan next sprint with Jarvis', meta: 'Fri', done: false },
  ]

  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-lg select-none">
      {/* Orbit decoration */}
      <div className="mk-orbit-spin pointer-events-none absolute -inset-10 rounded-full border-2 border-dashed border-signal/40" />
      <div className="pointer-events-none absolute -right-3 top-8 h-5 w-5 rounded-full bg-mint shadow-[0_0_0_6px_rgba(45,212,167,0.25)]" />

      {/* Main card */}
      <div className="relative rounded-3xl border-2 border-ink bg-white p-5 shadow-[10px_10px_0_0_#101828]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Workspace · Launch week</p>
            <p className="font-display text-xl font-bold text-ink">Today</p>
          </div>
          <div className="flex -space-x-2">
            {['#5b4bff', '#ff5b3a', '#2dd4a7'].map((c, i) => (
              <span key={c} className="h-8 w-8 rounded-full border-2 border-white" style={{ background: c, zIndex: 3 - i }} />
            ))}
          </div>
        </div>

        <ul className="mt-4 space-y-2.5">
          {tasks.map((t) => (
            <li
              key={t.title}
              className={`flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 ${
                t.hot ? 'border-signal bg-signal/10' : 'border-ink/10 bg-paper'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                  t.done ? 'border-mint bg-mint' : 'border-ink/30 bg-white'
                }`}
              >
                {t.done && <Check className="h-3.5 w-3.5 text-ink" strokeWidth={3} />}
              </span>
              <span className={`flex-1 text-sm font-medium ${t.done ? 'text-ink/40 line-through' : 'text-ink'}`}>{t.title}</span>
              <span className={`text-xs font-semibold ${t.hot ? 'text-signal-deep' : 'text-ink/50'}`}>{t.meta}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Nudge toast */}
      <div className="mk-float absolute -left-4 -top-6 flex max-w-[15rem] items-start gap-3 rounded-2xl border-2 border-ink bg-mint p-3 shadow-[5px_5px_0_0_#101828] sm:-left-10">
        <HandHeart className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
        <p className="text-xs font-semibold leading-snug text-ink">
          Maya nudged you
          <span className="block font-medium">“Demo’s due in 2h 👀 you’ve got this”</span>
        </p>
      </div>

      {/* Jarvis bubble */}
      <div className="mk-float-delay absolute -bottom-8 -right-3 flex max-w-[16rem] items-start gap-3 rounded-2xl border-2 border-ink bg-orbit p-3 text-white shadow-[5px_5px_0_0_#101828] sm:-right-8">
        <Bot className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="text-xs font-medium leading-snug">
          <span className="font-semibold">Jarvis:</span> I split “launch the site” into 6 tasks. Add them to Launch week?
        </p>
      </div>
    </div>
  )
}
