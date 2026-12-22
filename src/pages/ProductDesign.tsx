import { Fragment, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RenderRows, RenderViewer, type Render } from '../components/RenderGallery'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { cgiAsset, cgiStudies } from '../data/cgiStudies'
import { tfImage, trueForm, trueFormPath } from '../data/trueForm'
import { veliseAsset } from '../data/velise'
import { withBase } from '../lib/asset'

// Physical products only, grouped by what they are. Each product shows its most detailed renders;
// the full case study, where there is one, holds the process, films and source files.

type Product = {
  id: string
  category: string
  name: string
  summary: string
  href?: string
  facts: { label: string, value: string }[]
  rows: Render[][]
  credit?: boolean
  // Modeled as parametric Sculta scripts; shares the note on how it was built, shown after the last of them.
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

const products: Product[] = [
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
]

const scultaNumbers = products.flatMap((product, index) => product.sculta ? [String(index + 1).padStart(2, '0')] : [])
const scultaRange = `${scultaNumbers[0]}–${scultaNumbers[scultaNumbers.length - 1]}`
const lastScultaIndex = products.map(product => Boolean(product.sculta)).lastIndexOf(true)

// The note on how the Sculta props were built; the page shows it right after the last of them.
function ScultaNote() {
  return (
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
  )
}

// Stays set after the viewer closes, so the dialog keeps its image while it animates out.
type Selection = { product: number, index: number, open: boolean }

const flatRenders = (product: Product) => product.rows.flat()

export default function ProductDesignPage() {
  const [selected, setSelected] = useState<Selection | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Product Design | Carlton Shi'
    return () => { document.title = previousTitle }
  }, [])

  const viewerProduct = selected ? products[selected.product] : null
  const viewer = viewerProduct && selected
    ? { title: `${viewerProduct.name} / ${viewerProduct.category}`, renders: flatRenders(viewerProduct), index: selected.index }
    : null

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

        {products.map((product, productIndex) => (
          <Fragment key={product.id}>
            <section id={product.id} aria-labelledby={`${product.id}-title`} className="mb-20 scroll-mt-6 sm:mb-28">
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

              <RenderRows rows={product.rows} label={product.name} eager={productIndex === 0} reducedMotion={reducedMotion}
                onSelect={index => setSelected({ product: productIndex, index, open: true })} />

              {product.credit && (
                <p className="mt-5 max-w-[80ch] text-xs leading-relaxed text-white/55">
                  Vehicle geometry: “Car Concept” by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, via Khronos glTF Sample Assets (<a className="underline underline-offset-2 hover:text-white" href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept" target="_blank" rel="noopener noreferrer">original model</a>, <a className="underline underline-offset-2 hover:text-white" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>). Textures replaced with procedural shaders; the vehicle design and base mesh are not claimed.
                </p>
              )}
            </section>
            {productIndex === lastScultaIndex && <ScultaNote />}
          </Fragment>
        ))}

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-sm text-white/70">
          <p>Software and AI product work has its own page.</p>
          <Link to="/works/ai-product" className="inline-flex min-h-11 items-center gap-2 text-white hover:text-white/75">
            AI product work <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </footer>
      </div>

      <RenderViewer open={selected?.open ?? false} selection={viewer} reducedMotion={reducedMotion}
        onClose={() => setSelected(current => current && { ...current, open: false })}
        onIndexChange={index => setSelected(current => current && { ...current, index })} />
    </main>
  )
}
