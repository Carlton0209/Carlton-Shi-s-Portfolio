import { useEffect, useRef, useState, type ComponentType } from 'react'
import { tfImage } from '../data/trueForm'
import { loraPoses, loraSummary as S, type LoraPose } from '../data/trueFormLora'
import { useRovingKeys } from '../hooks/useRovingKeys'

/** The page's own zoom button, passed in so this file does not import the page. */
type ZoomableProps = { src: string; full?: string; alt: string; title: string; caption: string; width?: number; height?: number; className?: string }

type PoseId = LoraPose['id']
type Mode = 'text' | 'depth'

/** Two decimals without float surprises (0.915 must read 0.92). */
const f2 = (x: number) => (Math.round(x * 100 + 1e-9) / 100).toFixed(2)
const f3 = (x: number) => x.toFixed(3)
const num = (i: number) => String(i + 1).padStart(2, '0')
const poseNo = (id: PoseId) => num(loraPoses.findIndex(p => p.id === id))
const LIGHT: Record<LoraPose['light'], string> = {
  studio: 'dark studio', noon: 'lakebed, noon', golden: 'lakebed, golden hour', overcast: 'lakebed, overcast',
}
const MODES: { id: Mode; label: string }[] = [
  { id: 'text', label: 'Text only' },
  { id: 'depth', label: 'Depth ControlNet' },
]
const POSE02 = loraPoses[1]
const POSE07 = loraPoses[6]
/** Poses where the depth pass helps the LoRA by less than 0.035 IoU. */
const CLOSE = loraPoses.filter(p => p.depth.lora.iou - p.depth.base.iou < 0.035).length

/** Poses worth a sentence of their own; every other pose gets only its camera and the nearest-render reference. */
const NOTES: Partial<Record<PoseId, string>> = {
  ev_00: 'A steep view from above. From text alone the camera comes out lower than asked. With the depth pass it is the LoRA’s weakest pose: both versions stay below 0.8 (0.77 with the LoRA, 0.71 without).',
  ev_04: 'The one pose where the LoRA, from text alone, beats simply reusing the nearest training render (0.76 vs 0.75).',
  ev_05: 'Without the LoRA, the model turns the depth pass into a sedan and sets it on desert sand instead of the salt lakebed. With the LoRA the outline holds, but the car inside is invented: a van-like tail, not the coupe.',
  ev_06: 'Even so, this is the LoRA’s worst text-only result. Without the LoRA, the model turns the depth pass into the front of a crossover.',
  ev_11: 'Without the LoRA, the model draws the car smaller than the depth pass and writes the trigger words under it as garbled text (“TRUEFRON COPPE”). The LoRA’s depth result has faint lettering there too.',
}

function Method({ Zoomable }: { Zoomable: ComponentType<ZoomableProps> }) {
  return (
    <ol className="tf-lora-steps" aria-label="How the LoRA was trained and tested">
      <li>
        <Zoomable src={tfImage('lora-dataset-mosaic')} full={tfImage('lora-dataset-grid')} width={608} height={608}
          alt="All 80 training renders in a 10 by 8 grid: the red coupe from every side, from near ground level to high above, in the dark studio and on the lakebed."
          title="All 80 training views" caption="Cycles, 1024 px each. The camera orbits the car; height, lens and light change from view to view." />
        <p className="tf-shot-meta"><span>01</span>Dataset</p>
        <h3>80 views, one framing rule</h3>
        <p>Cycles renders at 1024 px. The camera circles the car at elevations from −2° to 48°, with 24 to 85 mm lenses, in the dark studio or on the lakebed at noon, at golden hour or under cloud. Distance and lens shift are solved so the car is always centered and its outline is 80% of the frame wide or tall, whichever is larger. Each view gets a caption and its Blender silhouette. Twelve more poses are held out of training for the test.</p>
      </li>
      <li>
        <figure className="tf-lora-prompt">
          <figcaption>A training caption, trigger words highlighted</figcaption>
          <p>photo of the <mark>trueform coupe</mark>, a low two-door concept coupe in glossy ember red paint, front three-quarter view of its left side, nose pointing left, slightly elevated camera, azimuth 26 degrees, elevation 14 degrees, 50mm lens, the whole car centered in the frame, on a dry white salt lakebed under a high midday sun …</p>
        </figure>
        <p className="tf-shot-meta"><span>02</span>Training</p>
        <h3>A rank-16 LoRA on a 12 GB laptop GPU</h3>
        <p>A LoRA is a small set of extra weights trained on top of a frozen model; its rank, here 16, sets how much it can learn. This one adds 153 MB across all 57 blocks of FLUX.1 Kontext [dev], run in fp8 as a plain text-to-image model. ComfyUI’s built-in trainer was patched at run time to fit in 12 GB and to checkpoint Flux correctly.</p>
      </li>
      <li>
        <Zoomable src={tfImage('lora-ev_04-depth')} width={512} height={512}
          alt="Depth pass of a held-out pose: the car in white and gray on black, nearer parts brighter."
          title="Depth pass, held-out pose 05" caption="Rendered in Blender from the held-out camera. Nearer surfaces are brighter." />
        <p className="tf-shot-meta"><span>03</span>Generation</p>
        <h3>Same prompt and seed, LoRA on and off</h3>
        <p>Each held-out pose is generated from its caption alone (“Text only”) with a fixed seed, once with the LoRA and once without. A second run (“Depth ControlNet”) adds the pose’s depth pass through a ControlNet, an add-on that steers the model with a guide image, at strength 0.6 for the first 60% of the steps. The depth pass suggests the outline; the model draws the rest.</p>
      </li>
      <li>
        <Zoomable src={tfImage('lora-measure')} width={640} height={640}
          alt="A generated side view of the car with the Blender outline in cyan. Magenta marks generated car outside the outline; yellow marks area inside it that the car leaves empty."
          title="How a result is scored" caption="Cyan: the Blender outline. Magenta: generated car outside it. Yellow: area inside it that the generated car leaves empty." />
        <p className="tf-shot-meta"><span>04</span>Measurement</p>
        <h3>Silhouettes against Blender</h3>
        <p>SAM3, prompted with “car”, cuts the car out of each image, and its silhouette is scored against the Blender one in two ways: IoU, the area the two share divided by the area they cover together (1 is a perfect match), and the outline gap, the mean distance between the two outlines in pixels at 1024. Cyan is the Blender outline, magenta is generated car outside it, yellow is area inside it that the car leaves empty.</p>
      </li>
    </ol>
  )
}

/** One image box. The silhouette overlay waits for its image, so a new outline never sits over the old picture. */
function Frame({ src, alt, outline }: { src: string; alt: string; outline?: string }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <div className="tf-lora-frame">
      <img src={src} alt={alt} width={512} height={512} loading="lazy" decoding="async" onLoad={() => setLoaded(true)} />
      {outline && loaded && (
        <svg viewBox="0 0 1024 1024" className="tf-lora-outline" aria-hidden="true" focusable="false">
          <path className="tf-lora-halo" d={outline} />
          <path d={outline} />
        </svg>
      )}
    </div>
  )
}

function Score({ iou, mbd }: { iou: number; mbd: number }) {
  return <p className="tf-lora-score"><span>IoU <strong>{f3(iou)}</strong></span><span>Outline gap <strong>{Math.round(mbd)} px</strong></span></p>
}

function Viewer() {
  const ids = loraPoses.map(p => p.id)
  const [id, setIdState] = useState<PoseId>('ev_01')
  const [mode, setModeState] = useState<Mode>('text')
  const [outline, setOutline] = useState(true)
  // Nothing beyond the first view is fetched until someone uses the viewer.
  const [used, setUsed] = useState(false)
  const setId = (next: PoseId) => { setUsed(true); setIdState(next) }
  const setMode = (next: Mode) => { setUsed(true); setModeState(next) }
  const roving = useRovingKeys<PoseId>(ids, id, setId)
  const pose = loraPoses.find(p => p.id === id)!
  const n = poseNo(id)
  const scores = pose[mode]
  const modeLabel = MODES.find(m => m.id === mode)!.label

  // Warm the other mode's images for this pose, so switching modes does not flash an empty box.
  useEffect(() => {
    if (!used) return
    const other: Mode = mode === 'text' ? 'depth' : 'text'
    for (const name of [`lora-${id}-${other}-lora`, `lora-${id}-${other}-base`]) new Image().src = tfImage(name)
  }, [id, mode, used])

  return (
    <div className="tf-lora-viewer">
      <div className="tf-lora-toolbar">
        <h3>Twelve poses the LoRA never saw</h3>
        <div className="tf-lora-controls">
          <div className="tf-segment" role="group" aria-label="Generation mode">
            {MODES.map(m => <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</button>)}
          </div>
          <button type="button" className="tf-lora-toggle" aria-pressed={outline} onClick={() => setOutline(v => !v)}>
            <span aria-hidden="true" />Blender outline
          </button>
        </div>
      </div>

      <div className="tf-lora-poses" role="group" aria-label="Held-out poses; use arrow keys to switch" onKeyDown={roving.onKeyDown}>
        {loraPoses.map((p, i) => (
          <button key={p.id} ref={node => { roving.refs.current[i] = node }} type="button" tabIndex={roving.tabIndex(p.id)} aria-pressed={id === p.id}
            aria-label={`Pose ${num(i)}: azimuth ${p.az}°, elevation ${p.el}°, ${p.lens} mm, ${LIGHT[p.light]}`} onClick={() => setId(p.id)}>
            <img src={tfImage(`lora-${p.id}-thumb`)} alt="" width={160} height={160} loading="lazy" decoding="async" />
            <span aria-hidden="true">{num(i)}</span>
          </button>
        ))}
      </div>

      <p className="tf-lora-note" aria-live="polite" aria-atomic="true">
        <strong>Pose {n}: azimuth {pose.az}°, elevation {pose.el}°, {pose.lens} mm, {LIGHT[pose.light]}.</strong>
        {' '}The nearest training view is {pose.nearestDeg}° away; reusing its render would score {f3(pose.nearestRenderIou)}.
        {NOTES[id] && <> {NOTES[id]}</>}
      </p>

      {/* Both inputs share one grid cell and the hidden one keeps its space, so the stage below never jumps. */}
      <div className="tf-lora-input">
        <div data-on={mode === 'text'} aria-hidden={mode !== 'text'}>
          <p className="tf-lora-label">Input <span>the caption, used as the prompt</span></p>
          <p className="tf-lora-caption">{pose.caption}</p>
        </div>
        <div data-on={mode === 'depth'} aria-hidden={mode !== 'depth'} className="tf-lora-input-depth">
          <img key={id} src={tfImage(`lora-${id}-depth`)} alt={`Depth pass of pose ${n}, the ControlNet input.`} width={512} height={512} loading="lazy" decoding="async" />
          <div>
            <p className="tf-lora-label">Input <span>the caption plus this depth pass</span></p>
            <p className="tf-lora-caption-note">Rendered in Blender from the held-out camera. It suggests the outline; the model still draws the car.</p>
          </div>
        </div>
      </div>

      <div className="tf-lora-stage">
        <figure>
          <figcaption className="tf-lora-label">Cycles render <span>target</span></figcaption>
          <Frame key={`render-${id}`} src={tfImage(`lora-${id}-render`)} alt={`Cycles render of pose ${n}, the target.`} />
        </figure>
        <figure>
          <figcaption className="tf-lora-label">With LoRA <span className="tf-lora-tag">generated</span></figcaption>
          <Frame key={`${mode}-lora-${id}`} src={tfImage(`lora-${id}-${mode}-lora`)} outline={outline ? pose.outline : undefined}
            alt={`${modeLabel}, with the LoRA: generated image of pose ${n}. IoU ${f3(scores.lora.iou)} against the Blender silhouette.`} />
          <Score {...scores.lora} />
        </figure>
        <figure>
          <figcaption className="tf-lora-label">Without LoRA <span className="tf-lora-tag">generated</span></figcaption>
          <Frame key={`${mode}-base-${id}`} src={tfImage(`lora-${id}-${mode}-base`)} outline={outline ? pose.outline : undefined}
            alt={`${modeLabel}, without the LoRA: generated image of pose ${n}. IoU ${f3(scores.base.iou)} against the Blender silhouette.`} />
          <Score {...scores.base} />
        </figure>
      </div>
      <p className="tf-lora-axis">IoU: how much the generated car overlaps the Blender silhouette, where 1 is identical. Outline gap: the mean distance between the two outlines, in pixels at 1024. The cyan line is the Blender outline.</p>
    </div>
  )
}

const X0 = 0.3
const X1 = 1
const W = 480
const ROW = 26
const TOP = 30
const LEFT = 34
const RIGHT = 14
const H = TOP + loraPoses.length * ROW + 34
const x = (v: number) => LEFT + ((v - X0) / (X1 - X0)) * (W - LEFT - RIGHT)

function Panel({ mode }: { mode: Mode }) {
  const title = mode === 'text' ? 'Text only' : 'Depth ControlNet'
  const m = S[mode]
  return (
    <figure className="tf-lora-panel">
      <figcaption><strong>{title}</strong> mean {f2(m.lora)} with the LoRA, {f2(m.base)} without</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: silhouette IoU per held-out pose. With the LoRA ${f3(m.lora)} on average, without ${f3(m.base)}; higher with the LoRA on ${m.wins} of 12 poses.`}>
        {[0.4, 0.6, 0.8, 1].map(t => (
          <g key={t} className="tf-lora-grid">
            <line x1={x(t)} x2={x(t)} y1={TOP - 8} y2={H - 26} />
            <text x={x(t)} y={H - 10} textAnchor="middle">{t.toFixed(1)}</text>
          </g>
        ))}
        <line className="tf-lora-wrong" x1={x(S.reference.wrongPose)} x2={x(S.reference.wrongPose)} y1={TOP - 8} y2={H - 26} />
        <text className="tf-lora-wrong-label" x={x(S.reference.wrongPose) + 4} y={TOP - 12}>wrong pose</text>
        {loraPoses.map((p, i) => {
          const y = TOP + i * ROW + ROW / 2
          const s = p[mode]
          return (
            <g key={p.id}>
              <title>{`Pose ${num(i)}: with LoRA ${f3(s.lora.iou)}, without ${f3(s.base.iou)}, nearest training render ${f3(p.nearestRenderIou)}`}</title>
              <text className="tf-lora-rowlabel" x={LEFT - 10} y={y + 4} textAnchor="end">{num(i)}</text>
              <line className="tf-lora-link" x1={x(s.base.iou)} x2={x(s.lora.iou)} y1={y} y2={y} />
              <line className="tf-lora-near" x1={x(p.nearestRenderIou)} x2={x(p.nearestRenderIou)} y1={y - 7} y2={y + 7} />
              <circle className="tf-lora-dot-base" cx={x(s.base.iou)} cy={y} r={5} />
              <circle className="tf-lora-dot-lora" cx={x(s.lora.iou)} cy={y} r={5.5} />
            </g>
          )
        })}
      </svg>
    </figure>
  )
}

/** The table's box gets a Tab stop only while it actually scrolls (the page's FullRender pattern). `check` is also
 *  called when the disclosure opens, because a ResizeObserver only reports on the next rendered frame. */
function useScrolls<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)
  const [scrolls, setScrolls] = useState(false)
  const check = () => {
    const el = ref.current
    if (el) setScrolls(el.scrollWidth > el.clientWidth + 1)
  }
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => setScrolls(el.scrollWidth > el.clientWidth + 1))
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return { ref, scrolls, check }
}

function Chart() {
  const table = useScrolls<HTMLDivElement>()
  return (
    <div className="tf-lora-chart">
      <div className="tf-lora-chart-head">
        <h3>Every held-out pose</h3>
        <ul className="tf-lora-legend" aria-label="Legend">
          <li><span className="tf-lora-key-lora" aria-hidden="true" />With LoRA</li>
          <li><span className="tf-lora-key-base" aria-hidden="true" />Without LoRA</li>
          <li><span className="tf-lora-key-near" aria-hidden="true" />Nearest training render</li>
          <li><span className="tf-lora-key-wrong" aria-hidden="true" />Wrong-pose training render (same framing), mean {f2(S.reference.wrongPose)}</li>
        </ul>
      </div>
      <div className="tf-lora-panels">
        <Panel mode="text" />
        <Panel mode="depth" />
      </div>
      <p className="tf-lora-axis">Silhouette IoU against the Blender silhouette: 512 px generations, one seed per pose (the same for both versions), SAM3 segmentation. SAM3 on the Cycles renders themselves scores {f2(S.reference.segmenter)}, the ceiling.</p>
      <details className="tf-lora-table" onToggle={table.check}>
        <summary>Numbers per pose</summary>
        <div ref={table.ref} className="tf-lora-table-scroll" tabIndex={table.scrolls ? 0 : -1} role={table.scrolls ? 'region' : undefined}
          aria-label={table.scrolls ? 'Numbers per pose; scroll sideways for more' : undefined}>
          <table>
            <thead>
              <tr><th scope="col">Pose</th><th scope="col">Camera</th><th scope="col">Text, with LoRA</th><th scope="col">Text, without</th><th scope="col">Depth, with LoRA</th><th scope="col">Depth, without</th><th scope="col">Nearest render</th></tr>
            </thead>
            <tbody>
              {loraPoses.map((p, i) => (
                <tr key={p.id}>
                  <th scope="row">{num(i)}</th>
                  <td>{p.az}° / {p.el}° / {p.lens} mm</td>
                  <td>{f3(p.text.lora.iou)}</td><td>{f3(p.text.base.iou)}</td>
                  <td>{f3(p.depth.lora.iou)}</td><td>{f3(p.depth.base.iou)}</td>
                  <td>{f3(p.nearestRenderIou)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><th scope="row">Mean</th><td /><td>{f3(S.text.lora)}</td><td>{f3(S.text.base)}</td><td>{f3(S.depth.lora)}</td><td>{f3(S.depth.base)}</td><td>{f3(S.reference.nearestRender)}</td></tr>
            </tfoot>
          </table>
        </div>
      </details>
    </div>
  )
}

const REVIEW = [
  {
    id: 'resolution', title: 'Trained at 512 px, mostly lost at 1024 px',
    images: [
      { src: 'lora-review-res-512', label: '512 px', alt: 'Pose 02 at 512 px with the LoRA: a shallow front three-quarter view, close to a side profile, mostly inside the Blender outline.' },
      { src: 'lora-review-res-1024', label: '1024 px', alt: 'Pose 02 at 1024 px with the LoRA: a flat side profile with a rear wing, sitting low inside the outline.' },
    ],
    text: `At its training resolution the LoRA draws pose 02 as a shallow front three-quarter view, flatter and lower than asked (IoU ${f2(POSE02.text.lora.iou)}). At 1024 px the same prompt gives a flat side profile with a rear wing (${f2(POSE02.text1024.lora.iou)}), and across the 12 poses the gain over the base model shrinks from +${f2(S.text.lora - S.text.base)} to +${f2(S.text1024.lora - S.text1024.base)} IoU. Train at the size you will generate at.`,
  },
  {
    id: 'recall', title: 'Close to a training view is not enough',
    images: [
      { src: 'lora-review-recall-text-lora', label: `Text, with LoRA ${f2(POSE07.text.lora.iou)}`, alt: 'Pose 07 from text with the LoRA: a side view from above, not the rear three-quarter view the caption asks for.' },
      { src: 'lora-review-recall-depth-lora', label: `Depth, with LoRA ${f2(POSE07.depth.lora.iou)}`, alt: 'Pose 07 with the depth pass and the LoRA: the rear three-quarter view from above, on the outline.' },
      { src: 'lora-review-recall-depth-base', label: `Depth, without LoRA ${f2(POSE07.depth.base.iou)}`, alt: 'Pose 07 with the depth pass and no LoRA: the front of a crossover on desert sand, off the outline.' },
    ],
    text: `Pose 07 sits ${POSE07.nearestDeg}° from a training view, yet text alone gave the LoRA’s worst result. Six of its training poses, generated the same way, score no better than the new ones (${f2(S.seen.lora)} vs ${f2(S.text.lora)}), so it does not recall its training renders; it learned a general sense of the car and its views. With the depth pass the LoRA lands on the outline; without the LoRA, the model turns the same pass into the front of a crossover.`,
  },
  {
    id: 'segmenter', title: 'The first segmenter flattered the LoRA',
    images: [
      { src: 'lora-review-seg-birefnet', label: 'BiRefNet', alt: 'BiRefNet mask of a generated image: the floor reflection under the car is counted as car, in magenta.' },
      { src: 'lora-review-seg-sam3', label: 'SAM3', alt: 'SAM3 mask of the same image: the car only, close to the Blender outline.' },
    ],
    text: `BiRefNet counted the mirror reflection on the studio floor as car, mostly in images without the LoRA. That made the LoRA look better than it is: its lead with the depth pass read +0.11 IoU instead of +${f2(S.depth.lora - S.depth.base)}. SAM3, prompted with “car”, leaves the reflection out and gives every generated-image score in this section. BiRefNet’s summary scores are in the source files too.`,
  },
]

function Review() {
  return (
    <div className="tf-review tf-lora-review">
      <h3>What review caught</h3>
      {REVIEW.map(r => (
        <figure key={r.id}>
          <div className={`tf-lora-review-images tf-lora-review-${r.images.length}`}>
            {r.images.map(im => (
              <div key={im.src}>
                <img src={tfImage(im.src)} alt={im.alt} width={480} height={480} loading="lazy" decoding="async" />
                <span>{im.label}</span>
              </div>
            ))}
          </div>
          <figcaption><strong>{r.title}</strong>{r.text}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export default function LoraStudy({ Zoomable }: { Zoomable: ComponentType<ZoomableProps> }) {
  return (
    <>
      <Method Zoomable={Zoomable} />
      <Viewer />
      <div className="tf-proof">
        <div><strong>{f2(S.text.lora)}<small> vs {f2(S.text.base)}</small></strong><span>Mean silhouette IoU from text alone, with and without the LoRA, over {S.n} held-out poses at 512 px. For scale: reusing the nearest training render scores {f2(S.reference.nearestRender)}, and a training render from the wrong pose, which shares only the framing, scores {f2(S.reference.wrongPose)}.</span></div>
        <div><strong>{f2(S.depth.lora)}<small> vs {f2(S.depth.base)}</small></strong><span>With each pose’s depth pass as ControlNet input. The LoRA scores higher on all {S.depth.wins} poses, but by less than 0.035 on {CLOSE} of them; most of the gain comes from poses 06, 07 and 12, which the base model misreads.</span></div>
        <div><strong>2 h 21 min</strong><span>1,500 steps at 512 px on a 12 GB RTX 4080 Laptop GPU, with ComfyUI’s built-in trainer.</span></div>
      </div>
      <p className="tf-lora-takeaway">
        From text alone, the LoRA learns the framing and roughly the view, but not the shape. Most of its gain is framing: once each generated silhouette is moved and scaled onto the Blender one’s bounding box, the base model scores {f2(S.text.baseAligned)} and the LoRA {f2(S.text.loraAligned)}, still short of the {f2(S.reference.nearestRender)} that simply reusing the nearest training render gets. Given the depth pass, the LoRA keeps the model on the car’s silhouette: the outline gap falls from {Math.round(S.depth.baseMbd)} to {Math.round(S.depth.loraMbd)} px, about 1% of the frame. The score sees only the outline; inside it the LoRA still invents wheels, lamps and, on pose 06, a van-like tail. The 3D pass carries the shape; the LoRA carries the look.
      </p>
      <Chart />
      <Review />
    </>
  )
}
