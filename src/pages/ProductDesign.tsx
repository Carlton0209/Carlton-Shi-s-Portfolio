import { useCallback, useEffect, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../components/ui/dialog'
import { cgiAsset, cgiStudies } from '../data/cgiStudies'
import { tfImage, trueForm, trueFormPath } from '../data/trueForm'
import { veliseAsset } from '../data/velise'
import { withBase } from '../lib/asset'

// Physical products only, grouped by what they are. Each product shows its most detailed renders;
// the full case study, where there is one, holds the process, films and source files.

type Render = {
  src: string
  width: number
  height: number
  caption: string
  alt: string
  // A looping clip; src is its poster.
  video?: string
}

type Product = {
  id: string
  category: string
  name: string
  summary: string
  href?: string
  facts: { label: string, value: string }[]
  rows: Render[][]
  credit?: boolean
  // Modeled as parametric Sculta scripts; shares the closing note on how it was built.
  sculta?: boolean
}

const tf = (name: string, caption: string, alt: string): Render => ({ src: tfImage(name), width: 1600, height: 1000, caption, alt })
const vl = (name: string, caption: string, alt: string, width = 1200, height = 1500): Render => ({ src: veliseAsset(name), width, height, caption, alt })
const still = cgiStudies.still

const scultaImage = (file: string) => withBase(`images/sculta/${file}.webp`)
const scultaVideo = (file: string) => withBase(`videos/sculta/${file}.mp4`)
const sc = (file: string, width: number, height: number, caption: string, alt: string): Render => ({ src: scultaImage(file), width, height, caption, alt })
const scClip = (file: string, caption: string, alt: string): Render => ({ src: scultaImage(`${file}-poster`), video: scultaVideo(file), width: 960, height: 540, caption, alt })
const scHero = (asset: string, caption: string, alt: string) => sc(`${asset}-hero`, 2560, 1072, caption, alt)
const scViews = (asset: string, name: string) => sc(`${asset}-views`, 1024, 1024, 'Model / front, side, top and isometric views in Sculta', `Four views of the ${name} model: front, right side, top and isometric.`)
const scRealtime = (asset: string, caption: string, alt: string) => sc(`${asset}-realtime`, 1200, 1200, caption, alt)

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedMotionQuery).matches)
  useEffect(() => {
    const query = window.matchMedia(reducedMotionQuery)
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

const products: Product[] = [
  {
    id: 'automotive',
    category: 'Automotive',
    name: trueForm.name,
    summary: 'A concept coupe lit like a launch campaign. Paint, glass, rubber and lamp materials are built as procedural shaders and read in close-up.',
    href: trueFormPath,
    facts: [
      { label: 'Built here', value: 'Materials, lighting, cameras, film, real-time configurator' },
      { label: 'Paint', value: 'Metallic 0.50 / roughness 0.34 / clear coat 1.0 / flake 0.13' },
      { label: 'Geometry', value: 'Third-party model, adapted (credit below)' },
    ],
    rows: [
      [tf('hero', 'Studio hero / Ember Red paint over a glossy floor', trueForm.alt)],
      [
        tf('detail-headlight', 'Headlamp signature / 100 mm, f/4, bumper height', 'Close-up of the red coupe’s headlamp and the reflections across the front fender.'),
        tf('detail-wheel', 'Wheel and brake / machined rim face, dark inner barrel', 'Close-up of the multi-spoke wheel, brake and tire on the red coupe.'),
      ],
      [
        tf('detail-flank', 'Body line / one strip light draws the shoulder', 'Side view of the coupe at sill height, a long highlight running along the door.'),
        tf('detail-rear', 'Tail lamp / brake light bar lit, rim light on the deck', 'Rear deck of the coupe with the lit tail lamp bar.'),
      ],
    ],
    credit: true,
  },
  {
    id: 'beverage',
    category: 'Beverage packaging',
    name: still.name,
    summary: 'A citrus soda can modeled down to the rolled rim, the pull tab and the condensation on the lacquer.',
    href: still.path,
    facts: [
      { label: 'Modeled', value: 'Lathed can profile, rolled rim, pull tab, curved mesh lettering' },
      { label: 'Surface', value: 'Separate lacquer, bare aluminum and water shaders; seeded droplet placement' },
      { label: 'Light', value: 'Four area lights; clay pass from the hero camera' },
    ],
    rows: [
      [{ src: cgiAsset('still', 'hero'), width: 1440, height: 900, caption: 'Hero / pale lime lacquer, cold aluminum', alt: still.alt }],
      [
        { src: cgiAsset('still', 'detail'), width: 1200, height: 1200, caption: 'Detail / lid, lettering and modeled condensation', alt: still.detailAlt },
        { src: cgiAsset('still', 'clay'), width: 1440, height: 900, caption: 'Clay / the same geometry in a neutral material', alt: 'STILL clay render from the hero camera, showing the can, citrus and leaf geometry.' },
      ],
    ],
  },
  {
    id: 'fragrance',
    category: 'Fragrance & beauty',
    name: 'VELISE',
    summary: 'A 50 ml flacon, resin cap and foil-stamped carton, modeled to real dimensions so glass, resin and board behave as they would on set.',
    href: '/works/velise',
    facts: [
      { label: 'Modeled', value: 'Flacon with 1.4 cm base and 0.45 cm walls; Ø 3.4 cm cap; 7.4 × 13.6 × 5 cm carton' },
      { label: 'Glass', value: 'IOR 1.5, extra-flint tint, juice absorbing to amber over 4.2 cm' },
      { label: 'Finish', value: 'Clear-coated fig resin, brushed gold collar, hot-foil deboss on soft-touch board' },
    ],
    rows: [
      [vl('pack-1600', 'Pack shot / bottle and rigid carton on travertine', 'The VELISE bottle beside its fig carton with gold foil wordmark, on a travertine plinth.', 1600, 1067)],
      [
        vl('hero-1200', 'Beauty / amber juice, fig resin cap', 'VELISE eau de parfum: a heavy rectangular glass bottle of amber juice with a fig resin cap.'),
        vl('macro-1200', 'Glass and cap / thick shoulder, gold collar', 'Close-up of the fig resin cap, gold collar and the thick glass shoulder of the bottle.'),
        vl('carton-1200', 'Board / gold foil debossed into the carton', 'Raking-light close-up of the fig carton with the gold-foil VELISE wordmark debossed into the board.'),
        vl('clay-1200', 'Clay / form and light only, same camera', 'Clay render of the VELISE bottle from the hero camera, showing form and light only.'),
      ],
    ],
  },
  {
    id: 'horology',
    category: 'Horology',
    sculta: true,
    name: 'Pocket-Watch Movement',
    summary: 'A 26-part movement whose going train meshes at real center distances. The balance swings at 2.5 Hz and the escape wheel steps half a tooth every 0.2 s.',
    facts: [
      { label: 'Modeled', value: '26 parts in 104 × 104 × 38 mm; gear backlash 0.025–0.047 mm' },
      { label: 'Motion', value: 'Balance ±270° at 18,000 vph; 648 s loop with no visible seam' },
      { label: 'Game files', value: '39,926 / 19,960 / 7,976-triangle LODs; 4K/2K/1K baked PBR; 3 convex hulls' },
    ],
    rows: [
      [scHero('movement', 'Film / gilt bridges and ruby jewels at macro distance', 'Close-up of a gold pocket-watch movement: bridges set with red jewels over the gear train.')],
      [
        sc('movement-full', 2048, 1536, 'Full movement / mainplate, going train and balance', 'The complete pocket-watch movement on its round mainplate, engraved SCULTA No. 1926.'),
        scClip('movement-run', 'Running / balance swinging, escape wheel stepping every 0.2 s', 'Animation of the movement running: the balance wheel swings while the escape wheel and train step forward.'),
      ],
      [
        scViews('movement', 'pocket-watch movement'),
        scRealtime('movement', 'Real-time / the game file with baked textures, in EEVEE', 'The textured game version of the movement rendered in real time on a grey background.'),
      ],
    ],
  },
  {
    id: 'lighting',
    category: 'Lighting',
    sculta: true,
    name: 'Hurricane Lantern',
    summary: 'A kerosene storm lantern with a working bail, wick knob and flame. The bail swings ±140° and stops 1° short of the guard.',
    facts: [
      { label: 'Modeled', value: '13 parts in 181 × 169 × 376 mm; moving parts checked for clearance' },
      { label: 'Motion', value: 'Five clips: flame flicker loop, bail drop and raise, wick up and down' },
      { label: 'Game files', value: '56,726 / 28,362 / 11,342-triangle LODs; 4K/2K/1K baked PBR; 21 convex hulls' },
    ],
    rows: [
      [scHero('lantern', 'Film / the wick lit inside the glass globe and wire guard', 'A red hurricane lantern with its wick lit, the glass globe and wire guard glowing.')],
      [
        sc('lantern-full', 1536, 2048, 'Full / on wet boards in night fog', 'The lantern standing on wet wooden boards in fog, its light reflected in a puddle.'),
        scViews('lantern', 'hurricane lantern'),
        scRealtime('lantern', 'Real-time / chipped enamel baked into the texture atlas', 'The textured game version of the lantern, its red enamel chipped at the edges.'),
      ],
      [
        scClip('lantern-bail', 'Bail drop / falls back onto the guard and bounces twice', 'Animation of the lantern’s wire bail falling back onto the guard and bouncing.'),
        scClip('lantern-wick', 'Wick up / knob turns 150°, wick rises 3 mm, the flame grows', 'Animation of the wick knob turning and the lantern flame growing taller.'),
      ],
    ],
  },
  {
    id: 'industrial',
    category: 'Industrial equipment',
    sculta: true,
    name: 'DN150 Gate-Valve Skid',
    summary: 'A rising-stem gate valve on a pipe skid, with a pressure gauge that reacts as the valve opens. The open end is a standard DN150 raised-face flange, so the module joins other pipe runs.',
    facts: [
      { label: 'Modeled', value: '2.02 × 0.60 × 1.43 m; 24 parts plus 48 nuts and 24 studs as instances' },
      { label: 'Motion', value: 'Eight handwheel turns lift the stem 40 mm; the gauge dips, then holds 7.3 bar' },
      { label: 'Game files', value: '90,600 / 45,298 / 18,440-triangle LODs; 4K/2K/1K baked PBR; 30 convex hulls' },
    ],
    rows: [
      [scHero('valve', 'Film / rising-stem gate valve, gauge at 7.3 bar', 'A gate valve on a yellow pipe skid with a red handwheel and a pressure gauge, lit warm against a dark wall.')],
      [
        sc('valve-full', 2048, 1536, 'Full / the whole skid at three-quarter view', 'The gate-valve skid seen from above at three-quarter view, casting a long shadow across a stained floor.'),
        scViews('valve', 'gate-valve skid'),
        scRealtime('valve', 'Real-time / worn safety-yellow skid, baked textures in EEVEE', 'The textured game version of the valve skid: teal pipe, grey valve body and a worn yellow frame.'),
      ],
      [
        scClip('valve-open', 'Open / eight turns lift the stem; the gauge dips, then recovers', 'Animation of the handwheel turning, the threaded stem rising and the gauge needle dipping and recovering.'),
        scClip('valve-gauge', 'Gauge cock / closed, the needle bleeds to 0; reopened, it settles', 'Animation of the gauge cock lever closing and reopening while the needle falls to zero and returns.'),
      ],
    ],
  },
]

const scultaNumbers = products.flatMap((product, index) => product.sculta ? [String(index + 1).padStart(2, '0')] : [])
const scultaRange = `${scultaNumbers[0]}–${scultaNumbers[scultaNumbers.length - 1]}`

type Selection = { product: number, index: number }

const flatRenders = (product: Product) => product.rows.flat()

export default function ProductDesignPage() {
  const [selected, setSelected] = useState<Selection | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Product Design | Carlton Shi'
    return () => { document.title = previousTitle }
  }, [])

  const step = useCallback((delta: number) => {
    setSelected(current => {
      if (!current) return current
      const count = flatRenders(products[current.product]).length
      return { ...current, index: (current.index + delta + count) % count }
    })
  }, [])

  function handleViewerKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1) }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1) }
  }

  const viewerProduct = selected ? products[selected.product] : null
  const viewerRenders = viewerProduct ? flatRenders(viewerProduct) : []
  const viewerRender = selected ? viewerRenders[selected.index] : null

  return (
    <main className="min-h-dvh bg-[#0b0b0b] px-4 pb-20 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[88rem]">
        <Link to="/works" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full text-sm text-white/75 hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" /> Back to works
        </Link>

        <header className="mb-12 mt-5 grid gap-6 border-b border-white/15 pb-8 sm:mt-8">
          <div>
            <h1 className="text-4xl font-normal leading-tight tracking-tight sm:text-6xl">Product Design</h1>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-white/75 sm:text-base">
              Modeled products, grouped by category. Every image is a path-traced render of a 3D scene unless its caption says otherwise. Select an image or clip to see it at full size.
            </p>
          </div>
          <nav aria-label="Product categories">
            <ul className="flex flex-wrap gap-2">
              {products.map(product => (
                <li key={product.id}>
                  <a href={`#${product.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-sm text-white/85 hover:border-white/70 hover:text-white">
                    {product.category}
                    <span className="text-xs text-white/55">{product.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        {products.map((product, productIndex) => {
          let renderIndex = 0
          return (
            <section key={product.id} id={product.id} aria-labelledby={`${product.id}-title`} className="mb-20 scroll-mt-6 sm:mb-28">
              <div className="mb-6 grid gap-5 lg:mb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-white/55">
                    <span className="tabular-nums">{String(productIndex + 1).padStart(2, '0')}</span> / <span>{product.category}</span>
                  </p>
                  <h2 id={`${product.id}-title`} className="mt-3 text-3xl font-normal tracking-tight sm:text-5xl">{product.name}</h2>
                  <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-white/75">{product.summary}</p>
                  {product.href && (
                    <Link to={product.href} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-white hover:text-white/75" aria-label={`Open the full ${product.name} case study`}>
                      Full case study <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                </div>
                <dl className="grid content-end gap-x-6 gap-y-4 text-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                  {product.facts.map(fact => (
                    <div key={fact.label} className="border-t border-white/15 pt-3">
                      <dt className="text-xs text-white/55">{fact.label}</dt>
                      <dd className="mt-1 leading-snug text-white/85">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="grid gap-3 sm:gap-4">
                {product.rows.map((row, rowIndex) => {
                  // Column widths in proportion to each render's aspect ratio give every image in a row the same height, uncropped.
                  const cols = row.map(render => `${(render.width / render.height).toFixed(4)}fr`).join(' ')
                  const mobileCols = row.length > 2 ? 'grid-cols-2' : 'grid-cols-1'
                  return (
                    <div key={rowIndex} className={`grid gap-3 sm:gap-4 ${mobileCols} sm:[grid-template-columns:var(--cols)]`} style={{ '--cols': cols } as CSSProperties}>
                      {row.map(render => {
                        const index = renderIndex++
                        const eager = productIndex === 0 && rowIndex === 0
                        return (
                          <figure key={render.src} className="min-w-0">
                            <button type="button" onClick={() => setSelected({ product: productIndex, index })}
                              className="group relative block w-full overflow-hidden rounded-xl bg-[#171717] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                              aria-label={`Open full view: ${product.name}, ${render.caption}`}>
                              {render.video ? (
                                // The button's label names the clip; the video itself is decoration here.
                                <video src={render.video} poster={render.src} width={render.width} height={render.height}
                                  autoPlay={!reducedMotion} muted loop playsInline preload={reducedMotion ? 'none' : 'metadata'} aria-hidden="true"
                                  className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                              ) : (
                                <img src={render.src} alt={render.alt} width={render.width} height={render.height}
                                  loading={eager ? 'eager' : 'lazy'} decoding="async"
                                  className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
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

              {product.credit && (
                <p className="mt-5 max-w-[80ch] text-xs leading-relaxed text-white/55">
                  Vehicle geometry: “Car Concept” by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, via Khronos glTF Sample Assets (<a className="underline underline-offset-2 hover:text-white" href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept" target="_blank" rel="noopener noreferrer">original model</a>, <a className="underline underline-offset-2 hover:text-white" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>). Textures replaced with procedural shaders; the vehicle design and base mesh are not claimed.
                </p>
              )}
            </section>
          )
        })}

        {scultaNumbers.length > 0 && (
          <aside aria-labelledby="sculta-note-title" className="mb-20 grid gap-6 border-t border-white/15 pt-8 sm:mb-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-white/55">
                <span className="tabular-nums">{scultaRange}</span> / How they were built
              </p>
              <h2 id="sculta-note-title" className="mt-3 text-2xl font-normal tracking-tight sm:text-4xl">Built as code, shipped as game files</h2>
              <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-white/75">
                These three props were modeled with AI assistance as parametric scripts in <a className="underline underline-offset-2 hover:text-white" href="https://github.com/wrong-nebula/sculta" target="_blank" rel="noopener noreferrer">Sculta</a>, a code-based modeler: change a parameter and the model regenerates. Every part is a closed, watertight solid, and moving parts were checked for clearance against their neighbors.
              </p>
              <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-white/75">
                The film versions render in Blender Cycles. Each prop also ships as glTF game files with three LODs, baked PBR textures, animation clips and convex collision, checked in Godot 4.8.
              </p>
            </div>
            <figure className="min-w-0">
              <video src={scultaVideo('godot-preview')} poster={scultaImage('godot-preview-poster')} width={960} height={540}
                controls muted loop playsInline preload="metadata" aria-label="Screen recording of Godot 4.8 playing the animation clips of the valve, lantern and movement game files."
                className="block h-auto w-full rounded-xl bg-[#171717]" />
              <figcaption className="mt-2 text-xs leading-snug text-white/60 sm:text-[13px]">Godot 4.8 / the three game files playing their clips in engine</figcaption>
            </figure>
          </aside>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-sm text-white/70">
          <p>Software and AI product work has its own page.</p>
          <Link to="/works/ai-product" className="inline-flex min-h-11 items-center gap-2 text-white hover:text-white/75">
            AI product work <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </footer>
      </div>

      <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null) }}>
        <DialogContent onKeyDown={handleViewerKeys}
          className="flex max-h-[94dvh] w-[calc(100vw-24px)] max-w-[1500px] flex-col gap-3 overflow-hidden rounded-xl border-white/15 bg-[#111] p-4 text-white sm:p-6 [&>button]:text-white">
          {viewerProduct && viewerRender && selected && (
            <>
              <DialogTitle className="pr-9 text-base font-medium sm:text-lg">{viewerProduct.name} / {viewerProduct.category}</DialogTitle>
              <DialogDescription className="text-sm text-white/65">{viewerRender.caption}</DialogDescription>
              <div className="flex min-h-0 flex-1 items-center justify-center">
                {viewerRender.video ? (
                  <video key={viewerRender.video} src={viewerRender.video} poster={viewerRender.src} width={viewerRender.width} height={viewerRender.height}
                    controls autoPlay={!reducedMotion} muted loop playsInline aria-label={viewerRender.alt}
                    className="block h-auto max-h-[calc(94dvh-11rem)] w-auto max-w-full rounded-[6px] object-contain" />
                ) : (
                  <img src={viewerRender.src} alt={viewerRender.alt} width={viewerRender.width} height={viewerRender.height}
                    className="block h-auto max-h-[calc(94dvh-11rem)] w-auto max-w-full rounded-[6px] object-contain" />
                )}
              </div>
              <div className="flex items-center justify-between gap-3 text-sm text-white/70">
                <button type="button" onClick={() => step(-1)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/25 px-3.5 hover:border-white/70 hover:text-white">
                  <ChevronLeft size={16} aria-hidden="true" /> Previous
                </button>
                <span className="tabular-nums" aria-live="polite">{selected.index + 1} / {viewerRenders.length}</span>
                <button type="button" onClick={() => step(1)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/25 px-3.5 hover:border-white/70 hover:text-white">
                  Next <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  )
}
