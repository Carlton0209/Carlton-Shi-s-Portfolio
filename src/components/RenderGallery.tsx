import { useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog'

// Render rows and the full-view dialog shared by the Product Design and VFX Assets pages.

export type Render = {
  src: string
  width: number
  height: number
  caption: string
  alt: string
  // A looping clip; src is its poster.
  video?: string
}

const mediaClass = 'block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100'

// A clip loads and plays only while it is near the viewport, so a page of clips downloads the ones in view.
// With reduced motion it stays on its poster; the full view has the controls.
function LoopVideo({ render, reducedMotion }: { render: Render, reducedMotion: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    if (!video || reducedMotion) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {})
      else video.pause()
    }, { rootMargin: '200px 0px' })
    observer.observe(video)
    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [reducedMotion])
  // The button around it names the clip; the video itself is decoration here.
  return (
    <video ref={ref} src={render.video} poster={render.src} width={render.width} height={render.height}
      muted loop playsInline preload="none" aria-hidden="true" className={mediaClass} />
  )
}

export function RenderRows({ rows, label, eager = false, reducedMotion, onSelect }: {
  rows: Render[][]
  // Names the set in each button's label, e.g. the product name.
  label: string
  // Load the first row's images right away, for the top of the page.
  eager?: boolean
  reducedMotion: boolean
  onSelect: (index: number) => void
}) {
  let renderIndex = 0
  return (
    <div className="grid gap-3 sm:gap-4">
      {rows.map((row, rowIndex) => {
        // Column widths in proportion to each render's aspect ratio give every image in a row the same height, uncropped.
        const cols = row.map(render => `${(render.width / render.height).toFixed(4)}fr`).join(' ')
        const mobileCols = row.length > 2 ? 'grid-cols-2' : 'grid-cols-1'
        return (
          <div key={rowIndex} className={`grid gap-3 sm:gap-4 ${mobileCols} sm:[grid-template-columns:var(--cols)]`} style={{ '--cols': cols } as CSSProperties}>
            {row.map(render => {
              const index = renderIndex++
              return (
                <figure key={render.src} className="min-w-0">
                  <button type="button" onClick={() => onSelect(index)}
                    className="group relative block w-full overflow-hidden rounded-xl bg-[#171717] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    aria-label={`Open full view: ${label}, ${render.caption}`}>
                    {render.video ? (
                      <LoopVideo render={render} reducedMotion={reducedMotion} />
                    ) : (
                      <img src={render.src} alt={render.alt} width={render.width} height={render.height}
                        loading={eager && rowIndex === 0 ? 'eager' : 'lazy'} decoding="async" className={mediaClass} />
                    )}
                    <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      <Expand size={13} aria-hidden="true" /> Full view
                    </span>
                  </button>
                  <figcaption className="mt-2 text-xs leading-snug text-white/60 sm:text-[13px]">{render.caption}</figcaption>
                </figure>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

export type ViewerSelection = { title: string, renders: Render[], index: number }

// Keep passing the last selection after closing, so the dialog shows its shot while it animates out.
export function RenderViewer({ open, selection, reducedMotion, onClose, onIndexChange }: {
  open: boolean
  selection: ViewerSelection | null
  reducedMotion: boolean
  onClose: () => void
  onIndexChange: (index: number) => void
}) {
  const render = selection ? selection.renders[selection.index] : null

  function step(delta: number) {
    if (!selection) return
    const count = selection.renders.length
    onIndexChange((selection.index + delta + count) % count)
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1) }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1) }
  }

  return (
    <Dialog open={open} onOpenChange={isOpen => { if (!isOpen) onClose() }}>
      <DialogContent onKeyDown={handleKeys}
        className="flex max-h-[94dvh] w-[calc(100vw-24px)] max-w-[1500px] flex-col gap-3 overflow-hidden rounded-xl border-white/15 bg-[#111] p-4 text-white sm:p-6 [&>button]:text-white">
        {selection && render && (
          <>
            <DialogTitle className="pr-9 text-base font-medium sm:text-lg">{selection.title}</DialogTitle>
            <DialogDescription className="text-sm text-white/65">{render.caption}</DialogDescription>
            <div className="flex min-h-0 flex-1 items-center justify-center">
              {render.video ? (
                <video key={render.video} src={render.video} poster={render.src} width={render.width} height={render.height}
                  controls autoPlay={!reducedMotion} muted loop playsInline aria-label={render.alt}
                  className="block h-auto max-h-[calc(94dvh-11rem)] w-auto max-w-full rounded-[6px] object-contain" />
              ) : (
                <img src={render.src} alt={render.alt} width={render.width} height={render.height}
                  className="block h-auto max-h-[calc(94dvh-11rem)] w-auto max-w-full rounded-[6px] object-contain" />
              )}
            </div>
            <div className="flex items-center justify-between gap-3 text-sm text-white/70">
              <button type="button" onClick={() => step(-1)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/25 px-3.5 hover:border-white/70 hover:text-white">
                <ChevronLeft size={16} aria-hidden="true" /> Previous
              </button>
              <span className="tabular-nums" aria-live="polite">{selection.index + 1} / {selection.renders.length}</span>
              <button type="button" onClick={() => step(1)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/25 px-3.5 hover:border-white/70 hover:text-white">
                Next <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
