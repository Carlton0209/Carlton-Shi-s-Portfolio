import { Component, lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowUpRight, Box, Download, Expand } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import {
  conditions, details, finishes, geometryCheck, pipeline, plates, review, shots, tfFilm, tfImage, tfSource, trueForm,
  type PipelineId, type PlateId,
} from '../data/trueForm'
import { cgiStudies } from '../data/cgiStudies'
import './true-form.css'

const Configurator = lazy(() => import('../components/TrueFormConfigurator'))

/** The full render scrolls only when it is taller or wider than the dialog. Only then does it get a Tab stop, so
 *  keyboard users can scroll it, and a label that says so. */
function FullRender({ src, alt }: { src: string; alt: string }) {
  const box = useRef<HTMLDivElement | null>(null)
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const check = () => setScrolls(el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
    // Watching the image too catches the moment it loads and takes its real height.
    const observer = new ResizeObserver(check)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return (
    // -1 rather than no tabindex: if the box stops overflowing while it has focus (the window shrinks), it must stay
    // focusable, or focus drops to <body> and the dialog's focus trap cannot bring it back.
    <div ref={box} className="min-h-0 overflow-auto" tabIndex={scrolls ? 0 : -1} role={scrolls ? 'region' : undefined}
      aria-label={scrolls ? 'Full render; scroll to explore' : undefined}>
      <img src={src} alt={alt} className="mx-auto block h-auto max-w-full" />
    </div>
  )
}

function Zoomable({ src, full, alt, title, caption, width = 1600, height = 1000, className = '' }: {
  src: string; full?: string; alt: string; title: string; caption: string; width?: number; height?: number; className?: string
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={`tf-zoom ${className}`} aria-label={`Full view: ${title}`}>
          <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
          <span className="tf-enlarge"><Expand size={14} aria-hidden="true" />Full view</span>
        </button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[94dvh] w-[calc(100vw-24px)] max-w-[1600px] flex-col gap-3 overflow-hidden rounded-xl border-[#2a2b2e] bg-[#111214] p-5 text-[#ecebe7] sm:p-7">
        <DialogTitle className="pr-9 text-lg font-medium">{title}</DialogTitle>
        <DialogDescription className="text-sm text-[#9d9c97]">{caption}</DialogDescription>
        <FullRender src={full ?? src} alt={alt} />
      </DialogContent>
    </Dialog>
  )
}

function Section({ id, index, eyebrow, title, intro, children }: { id: string; index: string; eyebrow: string; title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="tf-section" aria-labelledby={`${id}-title`}>
      <p className="tf-eyebrow"><span>{index}</span>{eyebrow}</p>
      <div className="tf-heading"><h2 id={`${id}-title`}>{title}</h2><p className="tf-intro">{intro}</p></div>
      {children}
    </section>
  )
}

/** A row of toggle buttons with one Tab stop (the selected button); arrow keys move from the focused one. */
function useRovingKeys<T extends string>(ids: readonly T[], current: T, set: (id: T) => void) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const focused = refs.current.indexOf(event.target as HTMLButtonElement)
    const i = focused >= 0 ? focused : ids.indexOf(current)
    const n = ids.length
    const next = event.key === 'ArrowRight' ? (i + 1) % n : event.key === 'ArrowLeft' ? (i + n - 1) % n : event.key === 'Home' ? 0 : event.key === 'End' ? n - 1 : -1
    if (next < 0) return
    event.preventDefault()
    set(ids[next])
    // focus() alone would re-center the page; preventScroll plus a 'nearest' scroll moves only as far as needed and
    // respects the page's scroll-padding, so the button never ends up under the sticky contents bar.
    const button = refs.current[next]
    button?.focus({ preventScroll: true })
    button?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  const tabIndex = (id: T) => (id === current ? 0 : -1)
  return { refs, onKeyDown, tabIndex }
}

function FilmPlayer() {
  return (
    <div className="tf-film">
      <video controls playsInline preload="none" poster={tfImage('film-poster')} aria-describedby="shot-list">
        <source src={tfFilm} type="video/mp4" />
      </video>
      <ol id="shot-list" className="tf-shots" aria-label="Shot list">
        {shots.map(shot => (
          <li key={shot.id}>
            <img src={tfImage(`shot-${shot.id}`)} alt="" width={480} height={201} loading="lazy" decoding="async" />
            <div>
              <p className="tf-shot-meta"><span>{shot.time}</span>{shot.length} / {shot.lens}</p>
              <h3>{shot.title}</h3>
              <p>{shot.note}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function PipelineViewer() {
  const [step, setStep] = useState<PipelineId>('final')
  const [plate, setPlate] = useState<PlateId>('coast')
  const ids = pipeline.map(p => p.id)
  const roving = useRovingKeys<PipelineId>(ids, step, setStep)
  const current = pipeline.find(p => p.id === step)!
  const envStep = step === 'plate' || step === 'final'
  const image = step === 'plate' ? `plate-${plate}` : step === 'final' ? `final-${plate}` : `pass-${step}`
  const plateLabel = (plates.find(p => p.id === plate) ?? plates[0]).label

  return (
    <div className="tf-pipeline">
      <div className="tf-steps" role="group" aria-label="Pipeline stages; use arrow keys to move" onKeyDown={roving.onKeyDown}>
        {pipeline.map((p, i) => (
          <button key={p.id} ref={node => { roving.refs.current[i] = node }} type="button" tabIndex={roving.tabIndex(p.id)} aria-pressed={step === p.id} onClick={() => setStep(p.id)}>
            <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{p.label}
          </button>
        ))}
      </div>
      <figure className="tf-pipeline-stage">
        <Zoomable key={image} src={tfImage(image)} alt={`${current.title}${envStep ? `: ${plateLabel}` : ''}`} title={`${current.label}${envStep ? ` / ${plateLabel}` : ''}`} caption={current.text} />
        <figcaption>
          <div>
            <h3>{current.title}</h3>
            <p aria-live="polite">{current.text}</p>
          </div>
          {envStep && (
            <div className="tf-segment" role="group" aria-label="Generated location">
              {plates.map(p => <button key={p.id} type="button" aria-pressed={plate === p.id} onClick={() => setPlate(p.id)}>{p.label}</button>)}
            </div>
          )}
        </figcaption>
      </figure>
    </div>
  )
}

function ConditionViewer() {
  const ids = conditions.map(c => c.id)
  const [id, setId] = useState<(typeof ids)[number]>('dawn')
  const roving = useRovingKeys<(typeof ids)[number]>(ids, id, setId)
  const current = conditions.find(c => c.id === id)!
  return (
    <div className="tf-conditions">
      <figure>
        <Zoomable key={id} src={tfImage(`lookdev-${id}`)} alt={`The same car and camera on a dry lakebed: ${current.label.toLowerCase()}.`} title={current.label} caption={`${current.spec}. ${current.note}`} />
        <figcaption aria-live="polite"><strong>{current.spec}</strong>{current.note}</figcaption>
      </figure>
      <div className="tf-thumbs" role="group" aria-label="Lighting conditions; use arrow keys to switch" onKeyDown={roving.onKeyDown}>
        {conditions.map((c, i) => (
          <button key={c.id} ref={node => { roving.refs.current[i] = node }} type="button" tabIndex={roving.tabIndex(c.id)} aria-pressed={id === c.id} onClick={() => setId(c.id)}>
            <img src={tfImage(`lookdev-${c.id}-thumb`)} alt="" width={320} height={200} loading="lazy" decoding="async" />
            <span>{c.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Keeps a failed viewer (chunk load or WebGL start) from taking the whole page down. */
class ViewerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return <div className="tf-config-placeholder" role="status"><p className="tf-config-fallback">The 3D viewer could not start in this browser. The renders above show every finish.</p></div>
  }
}

function ConfiguratorSlot() {
  const [on, setOn] = useState(false)
  const region = useRef<HTMLDivElement | null>(null)
  // The load button disappears on click, so hand focus to the viewer region instead of <body>.
  useEffect(() => { if (on) region.current?.focus({ preventScroll: true }) }, [on])
  if (on) return (
    <div ref={region} tabIndex={-1} role="region" aria-label="3D configurator" className="tf-config-region">
      <ViewerBoundary><Suspense fallback={<div className="tf-config-placeholder" role="status">Loading viewer…</div>}><Configurator /></Suspense></ViewerBoundary>
    </div>
  )
  return (
    <div className="tf-config-placeholder">
      <img src={tfImage('finish-ember-red')} alt="" width={1200} height={750} loading="lazy" decoding="async" />
      <button type="button" className="tf-button" onClick={() => setOn(true)}><Box size={17} aria-hidden="true" />Load the 3D configurator</button>
      <p>About 1.6 MB with the viewer code. Runs in the browser with WebGL.</p>
    </div>
  )
}

export default function TrueFormCaseStudy() {
  useEffect(() => {
    const previousTitle = document.title
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previousDescription = meta?.content
    document.title = `${trueForm.name} | Automotive visualization | Carlton Shi`
    if (meta) meta.content = trueForm.description
    const hash = window.location.hash
    const section = hash ? document.getElementById(hash.slice(1)) : null
    let cancelled = false
    if (section) {
      section.scrollIntoView({ behavior: 'instant' })
      // Barlow can arrive after this first scroll and reflow the text above, which left the section under the sticky
      // contents bar on phones. Scroll again once the fonts are in (same pattern as the CGI case studies).
      void document.fonts.ready.then(() => {
        if (!cancelled && window.location.hash === hash) section.scrollIntoView({ behavior: 'instant' })
      })
    } else window.scrollTo({ top: 0, behavior: 'instant' })
    return () => {
      cancelled = true
      document.title = previousTitle
      if (meta && previousDescription !== undefined) meta.content = previousDescription
    }
  }, [])

  return (
    <main className="tf-page">
      <a href="#case-content" className="tf-skip">Skip to case study</a>
      <header className="tf-header tf-container">
        <Link to="/works/product-design" className="tf-back"><ArrowLeft size={16} aria-hidden="true" />Product Design</Link>
        <Link to="/" className="tf-owner">Carlton Shi</Link>
        <a className="tf-header-note" href={tfSource} download>Source files <Download size={14} aria-hidden="true" /></a>
      </header>

      <article id="case-content" className="tf-container">
        <section className="tf-hero" aria-labelledby="case-title">
          <div>
            <p className="tf-eyebrow">{trueForm.name} / Self-initiated study</p>
            <h1 id="case-title">{trueForm.title}</h1>
            <p className="tf-intro">{trueForm.description}</p>
            <a href="#film" className="tf-button">Watch the film <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
          <img src={tfImage('hero')} alt={trueForm.alt} width={1600} height={1000} {...{ fetchpriority: 'high' }} />
        </section>

        <dl className="tf-meta">
          <div><dt>Discipline</dt><dd>Automotive visualization / look development</dd></div>
          <div><dt>Tools</dt><dd>Blender 5.2 / Cycles / Python<br />ComfyUI / FLUX.1 Fill<br />three.js</dd></div>
          <div><dt>Deliverables</dt><dd>13 s film / 4 details / 4 conditions / 6 finishes / pass stack / configurator</dd></div>
          <div><dt>Project type</dt><dd>Independent / AI-assisted production</dd></div>
        </dl>

        <nav className="tf-toc" aria-label="On this page">
          {[['film', 'Film'], ['product', 'Product'], ['hybrid', '3D + AI'], ['lookdev', 'Look dev'], ['finishes', 'Finishes'], ['configurator', 'Configurator']].map(([id, label], i) => (
            <a key={id} href={`#${id}`}><span>0{i + 1}</span>{label}</a>
          ))}
        </nav>

        <Section id="film" index="01" eyebrow="Cinematic film" title="A reveal in four shots."
          intro="A 13-second keynote-style reveal at 2.39:1, rendered in Cycles. Each shot does one job: profile, signature, wheel, hero. The lights are animated, not just the camera.">
          <FilmPlayer />
        </Section>

        <Section id="product" index="02" eyebrow="Photorealistic product visualization" title="Detail is the product."
          intro="Close-ups test what a wide shot can hide: the lamp, the wheel, the shoulder line, the tail. One studio rig is used throughout. Light linking keeps the key lights on the car and off the floor.">
          <div className="tf-details">
            {details.map(d => (
              <figure key={d.id}>
                <Zoomable src={tfImage(`detail-${d.id}`)} alt={`${d.title}: studio close-up of the concept coupe.`} title={d.title} caption={d.caption} />
                <figcaption><strong>{d.title}</strong>{d.caption}</figcaption>
              </figure>
            ))}
          </div>
        </Section>

        <Section id="hybrid" index="03" eyebrow="Hybrid 3D + AI workflow" title="The model paints the world, never the car."
          intro="Generative fill is fast at locations and unreliable at product geometry. This pipeline keeps the two apart: Cycles renders the car and its contact shadow, FLUX.1 Fill paints the location around it, and the original car pixels go back on top.">
          <PipelineViewer />
          <div className="tf-proof">
            <div><strong>{geometryCheck.changedPixels.toLocaleString('en-US')}</strong><span>of {geometryCheck.carPixels.toLocaleString('en-US')} fully covered car pixels differ from the Cycles render in each published composite (PNG masters, before WebP compression).</span></div>
            <div><strong>1</strong><span>render serves both locations. The light was set first; each prompt asks for a low sun behind the car, though on the wrong side (left, not right).</span></div>
            <div><strong>28</strong><span>steps per plate. FLUX.1 Fill, fp8, guidance 30, fixed seeds, run on a local ComfyUI. Graphs are in the source files.</span></div>
          </div>
          <div className="tf-review">
            <h3>What review caught</h3>
            {review.map(r => (
              <figure key={r.id}>
                {r.id === 'text' ? (
                  <div className="tf-before-after" role="img" aria-label={r.alt}>
                    <img src={tfImage(`${r.image}-before`)} alt="" width={r.width} height={r.height} loading="lazy" decoding="async" />
                    <img src={tfImage(`${r.image}-after`)} alt="" width={r.width} height={r.height} loading="lazy" decoding="async" />
                  </div>
                ) : (
                  <img src={tfImage(r.image)} alt={r.alt} width={r.width} height={r.height} loading="lazy" decoding="async" />
                )}
                <figcaption><strong>{r.title}</strong>{r.text}</figcaption>
              </figure>
            ))}
          </div>
        </Section>

        <Section id="lookdev" index="04" eyebrow="Environment & look development" title="Same car. Same camera. Four conditions."
          intro="A procedural dry lakebed and a physical sky model. Only the light, the weather, the ground and the exposure change between frames. It shows how the paint, glass and silhouette behave from dawn to blue hour.">
          <ConditionViewer />
        </Section>

        <Section id="finishes" index="05" eyebrow="Virtual material prototypes" title="Six finishes, one rig."
          intro="Four finishes are two-layer shaders: a metallic base with randomly tilted flakes under a smooth clear coat. Glacier White is a solid color under a clear coat, and Satin Graphite has neither flakes nor coat. Holding the camera and lights fixed makes them directly comparable.">
          <ul className="tf-finishes" aria-label="Paint finishes">
            {finishes.map(f => (
              <li key={f.id}>
                <Zoomable src={tfImage(`finish-${f.id}`)} alt={`The coupe in ${f.label}.`} title={f.label} caption={f.spec} width={1200} height={750} />
                <p><span className="tf-chip" style={{ background: f.hex }} aria-hidden="true" />{f.label}</p>
                <p className="tf-spec">{f.spec}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="configurator" index="06" eyebrow="Real-time configurator" title="Choose it, then turn it."
          intro="The same vehicle in a WebGL viewer, exported as a 1.3 MB Draco glTF with plain physical materials. The interior pedals, steering, door trim, engine, axles and floor mats are left out. The six paints carry their base color, metalness, roughness and coat values from the Blender presets.">
          <ConfiguratorSlot />
        </Section>

        <section className="tf-handoff" aria-labelledby="handoff-title">
          <div><p className="tf-eyebrow">Project handoff</p><h2 id="handoff-title">Open the source.</h2><p className="tf-intro">With the model downloaded from Khronos, the Blender build script reproduces every render and pass. The ComfyUI API graphs, prompts and seeds rebuild each plate, and the composite script runs the pixel check.</p></div>
          <a className="tf-button" href={tfSource} download><Download size={17} aria-hidden="true" />Download project files</a>
        </section>

        <div className="tf-scope">
          <p><strong>Scope & authorship</strong>Independent study, not a client commission. The vehicle model is a third-party asset; this work covers materials, lighting, cameras, animation, render passes, the AI plate pipeline and the web viewer. The Python build and composite scripts were written with AI assistance. Every car pixel in the stills, film and composites is a Cycles render, and only the location backgrounds are AI-generated. The configurator is a real-time WebGL render, and the review crops show model output (the desert crop is the rejected composite, with the rendered car on top).</p>
          <p><strong>Not claimed</strong>Original vehicle design or modeling. Unreal Engine execution. Photogrammetry or scanned assets. The source mesh has surface limits, for example around the hood vent, and is not production CAD.</p>
          <p><strong>Model credit</strong>“Car Concept” by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, via Khronos glTF Sample Assets. <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept" target="_blank" rel="noopener noreferrer">Original model</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Adapted: textures replaced with procedural shaders, steering emblem removed, windshield lowered 8 mm; the web model also drops the pedals, steering, door trim, floor mats, engine and axles. No affiliation or endorsement implied.</p>
        </div>
      </article>

      <footer className="tf-footer tf-container">
        <Link to="/works/product-design"><ArrowLeft size={16} aria-hidden="true" />All product work</Link>
        <Link to={cgiStudies['form-light'].path}>Next / {cgiStudies['form-light'].name}<ArrowUpRight size={17} aria-hidden="true" /></Link>
      </footer>
    </main>
  )
}
