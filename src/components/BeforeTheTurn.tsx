import { useState } from 'react'
import { ArrowLeft, ArrowRight, Expand } from 'lucide-react'
import { withBase } from '../lib/asset'

const frames = [
  { file: 'lane', title: 'The empty lane', alt: 'An orange towel on the tiled deck beside a quiet lane.' },
  { file: 'optics', title: 'The goggles', alt: 'Amber racing goggles cast a honey-colored reflection on wet tile.' },
  { file: 'focus', title: 'One breath', alt: 'Window light catches the swimmer’s mirrored lenses as she draws a breath.' },
  { file: 'launch', title: 'Off the block', alt: 'The swimmer dives left from the starting block, fingertips just above the water.' },
  { file: 'approach', title: 'The last stroke', alt: 'Seen from above, the swimmer reaches toward the black T at the end of the lane.' },
  { file: 'contact', title: 'Contact', alt: 'Both feet plant against the tiled wall as bubbles rise around her ankles.' },
  { file: 'glide', title: 'The glide', alt: 'After the turn, the swimmer glides to the right through shafts of underwater light.' },
  { file: 'recovery', title: 'At rest', alt: 'The swimmer rests at the edge, goggles pushed up and the orange towel beside her.' },
]

const frameUrl = (file: string, small = false) =>
  withBase(`images/before-the-turn/${file}${small ? '-sm' : ''}.webp`)

export default function BeforeTheTurn({ onExpand }: { onExpand: (url: string, alt: string) => void }) {
  const [index, setIndex] = useState(0)
  const frame = frames[index]
  const image = frameUrl(frame.file)
  const control = 'grid h-11 w-11 place-items-center rounded-full border border-white/30 hover:border-white disabled:opacity-30'

  return (
    <article aria-labelledby="before-the-turn-title" className="mb-16 overflow-hidden rounded-[26px] border border-white/15 bg-[#0c201f] md:rounded-[32px]">
      <header className="px-5 pb-5 pt-7 sm:px-8">
        <h3 id="before-the-turn-title" className="font-serif text-4xl tracking-tight text-[#fff4df] sm:text-5xl">Before the Turn</h3>
        <p className="mt-2 text-sm text-white/75">An independent AI swim eyewear campaign in eight stills.</p>
      </header>
      <button type="button" onClick={() => onExpand(image, frame.alt)} aria-label={`Enlarge ${frame.title}`}
        className="group relative block w-full bg-[#061110] focus-visible:outline-offset-[-4px]">
        <img src={image} alt={frame.alt} loading="lazy" decoding="async"
          className="mx-auto aspect-[3/2] max-h-[72svh] w-full object-contain" />
        <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-black/60 group-hover:bg-black/80">
          <Expand size={17} aria-hidden="true" />
        </span>
      </button>
      <div className="px-4 pb-5 sm:px-8 sm:pb-7">
        <div className="flex items-center justify-between gap-3 py-3">
          <p aria-live="polite" aria-atomic="true" className="text-sm text-white/90">
            <span className="mr-3 font-mono text-xs text-[#e7be7e]">{index + 1} / {frames.length}</span>{frame.title}
          </p>
          <div className="flex gap-2">
            <button type="button" className={control} disabled={index === 0} onClick={() => setIndex(index - 1)} aria-label="Previous still"><ArrowLeft size={17} /></button>
            <button type="button" className={control} disabled={index === frames.length - 1} onClick={() => setIndex(index + 1)} aria-label="Next still"><ArrowRight size={17} /></button>
          </div>
        </div>
        <div role="group" aria-label="Choose a still" className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {frames.map((shot, i) => (
            <button key={shot.file} type="button" onClick={() => setIndex(i)} aria-label={`Show still ${i + 1}: ${shot.title}`}
              aria-pressed={index === i} className="overflow-hidden rounded-md border-2 border-transparent opacity-75 hover:opacity-100 aria-pressed:border-[#e7be7e] aria-pressed:opacity-100">
              <img src={frameUrl(shot.file, true)} alt="" loading="lazy" className="aspect-[3/2] w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}
