import { useEffect, useRef, useState } from "react"
import { ArrowDown } from "lucide-react"
import { Seal } from "@/components/Seal"
import { PRESENTER } from "@/lib/data"
import { scrollToId } from "@/lib/scroll"
import { cn, delay, prefersReducedMotion } from "@/lib/utils"

/** The title sentence, split where its emphasis changes. */
const SEGMENTS: { text: string; className?: string }[] = [
  { text: `${PRESENTER.name}ning`, className: "font-normal text-depth" },
  { text: " " },
  { text: `«${PRESENTER.subject}»`, className: "text-seal" },
  { text: " fanidan " },
  { text: "Yaponiya davlati", className: "text-depth" },
  { text: " uchun tayyorlagan animatsiyali taqdimoti" },
]
const TOTAL = SEGMENTS.reduce((n, s) => n + s.text.length, 0)
const START_MS = 1100
const CHAR_MS = 34

/**
 * Typewriter that restarts every time the cover comes back into view. Every
 * character is laid out from the first frame (untyped ones are transparent),
 * so the big type never reflows while it is being written.
 */
function useTypewriter<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) {
      setTyped(TOTAL)
      return
    }
    let timer = 0
    let tick = 0
    const run = () => {
      window.clearTimeout(timer)
      window.clearInterval(tick)
      setTyped(0)
      timer = window.setTimeout(() => {
        let n = 0
        tick = window.setInterval(() => {
          n += 1
          setTyped(n)
          if (n >= TOTAL) window.clearInterval(tick)
        }, CHAR_MS)
      }, START_MS)
    }
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && run(), { threshold: 0.6 })
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
      window.clearInterval(tick)
    }
  }, [])

  return { ref, typed, done: typed >= TOTAL }
}

/** An ensō brushed in one stroke, ink rings settling inside it, then the vermilion seal is pressed. */
function Enso({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={cn("overflow-visible", className)}>
      {[0, 1, 2].map((i) => (
        <circle key={i} className="cover-ripple" style={{ animationDelay: `${2 + i * 1.5}s` }} cx="100" cy="100" r="34" fill="none" stroke="var(--color-feather)" strokeWidth="0.8" />
      ))}
      <path
        className="cover-draw"
        d="M150 52 C120 22 62 26 40 70 C20 112 46 166 98 172 C150 178 182 132 170 88 C166 74 160 64 152 57"
        fill="none"
        stroke="var(--color-depth)"
        strokeWidth="7"
        strokeLinecap="round"
        pathLength={1}
      />
      <circle className="cover-draw [animation-delay:700ms]" cx="100" cy="100" r="44" fill="none" stroke="var(--color-dilute)" strokeWidth="1.4" pathLength={1} />
      <circle className="cover-drop" cx="100" cy="100" r="24" fill="var(--color-depth)" />
      <g className="cover-stamp">
        <rect x="150" y="150" width="34" height="34" rx="3" fill="var(--color-seal)" />
        <text x="167" y="174" textAnchor="middle" fontSize="22" fill="var(--color-paper)" fontFamily="var(--font-jp)">
          日
        </text>
      </g>
    </svg>
  )
}

export function Cover() {
  const { ref, typed, done } = useTypewriter<HTMLElement>()
  let left = typed

  return (
    <section ref={ref} id="muqova" data-stop aria-label="Muqova" className="relative isolate h-svh min-h-[680px] overflow-hidden bg-paper max-md:h-auto max-md:min-h-svh">
      <Enso className="pointer-events-none absolute top-1/2 right-[6%] -z-10 size-[min(52vh,26vw)] -translate-y-1/2 max-lg:hidden" />

      <div className="relative flex h-full flex-col px-[clamp(1.25rem,5vw,5rem)] pt-20 pb-10 lg:pt-14">
        <div className="flex items-center gap-4" data-rev>
          <Seal className="size-12 shrink-0" />
          <div>
            <p className="text-[clamp(1.05rem,1.8vw,1.7rem)] leading-tight font-medium tracking-[0.12em] text-depth uppercase">{PRESENTER.university}</p>
            <p className="mt-1 text-[clamp(1rem,1.5vw,1.4rem)] text-dilute">{PRESENTER.faculty}</p>
          </div>
        </div>

        <div className="my-auto flex w-full items-stretch gap-[clamp(1.25rem,3vw,3rem)] py-10 lg:max-w-[68%]">
          {/* The kanji hang beside the title like an inscription, as on the deck's first page */}
          <div className="hidden flex-col items-center gap-4 sm:flex" data-rev style={delay(150)}>
            <span className="jp text-[clamp(1.4rem,2vw,2rem)] leading-none tracking-[0.35em] text-ink [writing-mode:vertical-rl]">日本経済</span>
            <span className="w-px flex-1 bg-feather" />
          </div>

          <div>
            <p className="flex items-center gap-3 text-[clamp(1.05rem,1.6vw,1.5rem)] text-dilute" data-rev style={delay(250)}>
              <span aria-hidden="true" className="h-px w-10 bg-seal" />
              {PRESENTER.group} talabasi
            </p>

            <h1 className="mt-5 text-[clamp(2.1rem,4.1vw,4.5rem)] leading-[1.08] font-[250] tracking-[-0.025em] text-ink" aria-label={SEGMENTS.map((s) => s.text).join("")}>
              <span aria-hidden="true">
                {SEGMENTS.map((s, i) => {
                  const shown = Math.max(0, Math.min(s.text.length, left))
                  // The caret sits in the one segment that is still being written.
                  const caretHere = !done && left >= 0 && left < s.text.length
                  left -= s.text.length
                  return (
                    <span key={i} className={s.className}>
                      {s.text.slice(0, shown)}
                      {caretHere && <span className="cover-caret" />}
                      <span className="text-transparent">{s.text.slice(shown)}</span>
                    </span>
                  )
                })}
                {done && <span className="cover-caret cover-caret--idle" />}
              </span>
            </h1>
          </div>
        </div>

        <div className={cn("flex flex-wrap items-end justify-between gap-6 transition-opacity duration-1000", done ? "opacity-100" : "opacity-0")}>
          <p className="text-[clamp(1rem,1.4vw,1.3rem)] text-dilute">
            Farg‘ona · 2026 <span className="jp ml-2 text-feather">令和八年</span>
          </p>
          <button
            type="button"
            onClick={() => scrollToId("kirish")}
            className="group inline-flex h-14 items-center gap-4 rounded-full bg-depth pr-3 pl-7 text-paper transition-transform duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="label !tracking-[0.16em]">Taqdimotni boshlash</span>
            <span className="grid size-9 place-items-center rounded-full bg-seal">
              <ArrowDown className="size-4 motion-safe:animate-bounce" strokeWidth={1.6} />
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
