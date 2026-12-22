import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RenderRows, RenderViewer, type Render } from '../components/RenderGallery'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { withBase } from '../lib/asset'

// Four VFX assets, one for each area an asset review covers, and the showreel that cuts all of their shots together.
// Every shot is 1920 x 1080 at 24 fps; the clips here are 1280 x 720 copies.

type Asset = {
  id: string
  area: string
  name: string
  summary: string
  // What reviewers look for in this kind of asset; the showreel's section cards say the same.
  focus: string
  facts: { label: string, value: string }[]
  rows: Render[][]
}

const vfxImage = (file: string) => withBase(`images/vfx/${file}.webp`)
const vfxVideo = (file: string) => withBase(`videos/vfx/${file}.mp4`)
const still = (asset: string, caption: string, alt: string): Render => ({ src: vfxImage(`${asset}-hero`), width: 1920, height: 1080, caption, alt })
const clip = (shot: string, caption: string, alt: string): Render => ({ src: vfxImage(`${shot}-poster`), video: vfxVideo(shot), width: 1280, height: 720, caption, alt })

const assets: Asset[] = [
  {
    id: 'hard-surface',
    area: 'Hard surface',
    name: 'Turbofan Engine',
    summary: 'A twin-spool, high-bypass turbofan on its transport stand, with one quadrant cut away and the section faces painted red. The modules come apart in the order the engine is assembled.',
    focus: 'Bevel transitions, interpenetration control, assembly logic, engineered wear and seams',
    facts: [
      { label: 'Modeled', value: '115 parts plus 3,323 instances of 63 repeated parts; every part watertight, no non-manifold edges' },
      { label: 'Assembly', value: 'Fan, fan frame and gearbox, 9-stage compressor, combustor, HP and LP turbines, exhaust, harnesses, stand' },
      { label: 'Detail', value: 'Four rows of variable stator vanes with levers, unison rings and actuators; 15 fuel nozzles on a manifold' },
    ],
    rows: [
      [still('turbofan', 'Orbit / the quarter cutaway on its transport stand', 'A turbofan engine on a yellow transport stand, one quadrant cut away to show the fan, compressor, combustor and turbines, the section faces painted red.')],
      [
        clip('turbofan-orbit', 'Orbit / fan, compressor, combustor and turbines in the cutaway', 'The camera circles the cutaway turbofan on its stand in a dark hangar.'),
        clip('turbofan-macro', 'Macro / along the core: compressor rows, section cut, turbines', 'A close pass along the engine core, past rows of compressor blades and the red section cut.'),
      ],
      [
        clip('turbofan-intro', 'Opening / the fan spins in the hangar; push-in to the intake', 'The camera pushes in toward the spinning fan at the front of the engine.'),
        clip('turbofan-explode', 'Exploded / modules separate in assembly order', 'The engine modules slide apart along the engine axis, one after another.'),
        clip('turbofan-clay', 'Clay and wire / form and edge flow without materials', 'The turbofan in plain grey clay with its wireframe, circling on the stand.'),
      ],
    ],
  },
  {
    id: 'creature',
    area: 'Creature',
    name: 'Red-Eyed Tree Frog',
    summary: 'A red-eyed tree frog built from one skeleton chart that drives both the mesh and the rig. On a wet leaf it breathes, turns its head, blinks its third eyelid and re-grips.',
    focus: 'Muscle and bone flow, SSS zoning, loop topology ready for rigging',
    facts: [
      { label: 'Anatomy', value: 'Proportioned from published measurements of the species: 49 mm snout–vent, femur ≈ 0.35 and tibiofibula ≈ 0.33 of that' },
      { label: 'Topology', value: 'All quads; extra loops at every joint, concentric loops around the eyes, a mouth line ready for a crease' },
      { label: 'Skin and rig', value: 'Random-walk SSS scaled by a per-vertex zone map; bones weighted by edge loop; breathing shape key' },
    ],
    rows: [
      [still('frog', 'Beauty / macro on a wet leaf', 'A green red-eyed tree frog with blue-and-cream striped flanks and orange toes, crouched on a wet leaf against a dark green background.')],
      [
        clip('frog-beauty', 'Beauty / breathing, head turn, membrane blink, re-grip', 'The frog breathes, turns its head, blinks and shifts its grip on the leaf.'),
        clip('frog-trans', 'Backlit / light through the toe pads, webbing and eyelids', 'The frog in silhouette against a warm backlight, light glowing through its toes and eyelids.'),
      ],
      [
        clip('frog-rig', 'Rig / X-ray bone proxies drive the limbs and head', 'A translucent frog with its bone proxies visible inside, moving its limbs and head.'),
        clip('frog-topo', 'Topology / subdivided mesh, control cage, highlighted edge loops', 'A grey frog model turning to show its quad wireframe and highlighted joint loops.'),
        clip('frog-zones', 'SSS zones / the weight map that scales scattering', 'The frog colored by its scattering weights, turning on a dark background.'),
      ],
    ],
  },
  {
    id: 'destruction',
    area: 'Destructible environment',
    name: 'Layered Wall',
    summary: 'An exterior wall built solid from brick to plasterboard, with the steel, insulation and services inside. It is pre-fractured for simulation and struck by a wrecking ball.',
    focus: 'Rebar, pipes and layers inside, demolishable, ready to feed FX simulations',
    facts: [
      { label: 'Layers', value: 'Brick 102.5, cavity 50, PIR board 60, reinforced concrete 200, services 50, plasterboard 12.5 mm' },
      { label: 'Simulation', value: 'Bullet rigid bodies: 335 dynamic, 360 passive, 2,011 breakable constraints; kinematic wrecking ball' },
      { label: 'For FX', value: 'Voronoi pieces shrink toward the impact; a rest-position attribute keeps textures on the pieces; Alembic cache' },
    ],
    rows: [
      [still('wall', 'Impact / the wrecking ball breaks through beside the window', 'A wrecking ball smashing through a brick wall beside a window, brick, insulation and concrete breaking away in a cloud of dust.')],
      [
        clip('wall-hero', 'Hero / the stepped cut end shows every layer', 'The wall seen from outside, its stepped end showing the brick, insulation, concrete and rebar.'),
        clip('wall-layers', 'Layers / labeled breakdown from brick to plasterboard', 'The wall layers slide apart and each one gets a label.'),
        clip('wall-fracture', 'Pre-fracture / every rigid piece in its own color', 'The wall layers with every fracture piece drawn in a different flat color.'),
      ],
      [
        clip('wall-impact', 'Impact / rigid bodies and breakable constraints, dust and chips', 'A wrecking ball swings through the wall and chunks of it fall away in dust.'),
        clip('wall-interior', 'Interior / the same simulation from inside the room', 'From inside, the ball bursts through the wall beside the window.'),
        clip('wall-aftermath', 'Aftermath / bent rebar, spalled concrete, torn foil', 'The camera pushes into the hole, past bent rebar and broken concrete.'),
      ],
    ],
  },
  {
    id: 'hero-prop',
    area: 'Hero prop',
    name: 'Micrometer Sextant',
    summary: 'A marine sextant with a micrometer drum, built to real optical geometry. One reading value drives the index arm, drum and worm, so the arc, drum and worm always agree.',
    focus: 'Proportion, edge interpenetration, reflection flaws',
    facts: [
      { label: 'Geometry', value: '174 mm arc radius; mirrors parallel at zero, and the index arm turns v/2 for an altitude of v' },
      { label: 'Fit', value: '57 watertight parts checked pair by pair for intersections; the worm clears the rack by 0.12–0.20 mm' },
      { label: 'Surfaces', value: 'Worn bronze lacquer, oxidized brass, anisotropic silver scale, silvering lifting from the mirror edges' },
    ],
    rows: [
      [still('sextant', 'Reveal / on the chart table', 'A brass-and-bronze marine sextant with its telescope and mirrors, standing on a chart table in warm light.')],
      [
        clip('sextant-macro', 'Micrometer drum / the worm rolls tooth by tooth, 38°00′ to 38°40′', 'Close-up of the micrometer drum turning as its scale counts up.'),
        clip('sextant-shades', 'Index shades / grey, green, red and blue flip into the light path', 'Colored glass shades flip up one by one in front of the index mirror.'),
      ],
      [
        clip('sextant-reveal', 'Reveal / lacquered bronze, polished brass, aged silvering', 'The camera moves in on the sextant on the chart table.'),
        clip('sextant-explode', 'Exploded / the assembly comes apart', 'The sextant parts rise apart above the chart table.'),
        clip('sextant-breakdown', 'Parts / each part in its own color', 'The sextant turning, each part in a different pastel color.'),
      ],
    ],
  },
]

const shotCount = assets.reduce((count, asset) => count + asset.rows.flat().filter(render => render.video).length, 0)

// Stays set after the viewer closes, so the dialog keeps its shot while it animates out.
type Selection = { asset: number, index: number, open: boolean }

export default function VfxAssetsPage() {
  const [selected, setSelected] = useState<Selection | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'VFX Assets | Carlton Shi'
    return () => { document.title = previousTitle }
  }, [])

  const viewerAsset = selected ? assets[selected.asset] : null
  const viewer = viewerAsset && selected
    ? { title: `${viewerAsset.name} / ${viewerAsset.area}`, renders: viewerAsset.rows.flat(), index: selected.index }
    : null

  return (
    <main className="min-h-dvh bg-[#0b0b0b] px-4 pb-20 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[88rem]">
        <Link to="/works" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full text-sm text-white/75 hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" /> Back to works
        </Link>

        <header className="mb-12 mt-5 grid gap-6 border-b border-white/15 pb-8 sm:mt-8">
          <div>
            <h1 className="text-4xl font-normal leading-tight tracking-tight sm:text-6xl">VFX Assets</h1>
            <p className="mt-4 max-w-[56ch] text-[15px] leading-relaxed text-white/75 sm:text-base">
              Four assets, one for each area a VFX asset review covers: hard surface, creature, destructible environment and hero prop. Models, materials, rigs, simulation, lights and cameras are all generated by scripts. Select a still or clip to see it at full size.
            </p>
          </div>
          <nav aria-label="Asset areas">
            <ul className="flex flex-wrap gap-2">
              <li>
                <a href="#showreel" className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-4 text-sm text-white/85 hover:border-white/70 hover:text-white">Showreel</a>
              </li>
              {assets.map(asset => (
                <li key={asset.id}>
                  <a href={`#${asset.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-sm text-white/85 hover:border-white/70 hover:text-white">
                    {asset.area}
                    <span className="text-xs text-white/55">{asset.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        <section id="showreel" aria-labelledby="showreel-title" className="mb-20 scroll-mt-6 sm:mb-28">
          <div className="mb-6 lg:mb-8">
            <h2 id="showreel-title" className="text-3xl font-normal tracking-tight sm:text-5xl">Showreel</h2>
            <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-white/75">
              All {shotCount} shots in two minutes. Each section opens on a card naming what that area is reviewed on, and every shot is captioned in Chinese and English.
            </p>
          </div>
          <figure className="min-w-0">
            <video src={vfxVideo('showreel')} poster={vfxImage('showreel-poster')} width={1920} height={1080}
              controls playsInline preload="metadata" aria-label="VFX asset showreel: the turbofan engine, the tree frog, the layered wall and the sextant, shot by shot."
              className="block h-auto w-full rounded-xl bg-[#171717]" />
            <figcaption className="mt-2 text-xs leading-snug text-white/60 sm:text-[13px]">Showreel / 2:02, 1920 × 1080, 24 fps, no sound</figcaption>
          </figure>
        </section>

        {assets.map((asset, assetIndex) => (
          <section key={asset.id} id={asset.id} aria-labelledby={`${asset.id}-title`} className="mb-20 scroll-mt-6 sm:mb-28">
            <div className="mb-6 grid gap-5 lg:mb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-white/55">
                  <span className="tabular-nums">{String(assetIndex + 1).padStart(2, '0')}</span> / <span>{asset.area}</span>
                </p>
                <h2 id={`${asset.id}-title`} className="mt-3 text-3xl font-normal tracking-tight sm:text-5xl">{asset.name}</h2>
                <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-white/75">{asset.summary}</p>
                <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-white/60">
                  <span className="text-white/45">Reviewed on: </span>{asset.focus}
                </p>
              </div>
              <dl className="grid content-end gap-x-6 gap-y-4 text-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {asset.facts.map(fact => (
                  <div key={fact.label} className="border-t border-white/15 pt-3">
                    <dt className="text-xs text-white/55">{fact.label}</dt>
                    <dd className="mt-1 leading-snug text-white/85">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <RenderRows rows={asset.rows} label={asset.name} reducedMotion={reducedMotion}
              onSelect={index => setSelected({ asset: assetIndex, index, open: true })} />
          </section>
        ))}

        <aside aria-labelledby="vfx-note-title" className="mb-20 border-t border-white/15 pt-8 sm:mb-28">
          <p className="text-xs uppercase tracking-[0.14em] text-white/55">
            <span className="tabular-nums">01–{String(assets.length).padStart(2, '0')}</span> / How they were built
          </p>
          <h2 id="vfx-note-title" className="mt-3 text-2xl font-normal tracking-tight sm:text-4xl">Generated from scripts</h2>
          <div className="mt-3 grid gap-3 lg:grid-cols-2 lg:gap-12">
            <p className="max-w-[56ch] text-[15px] leading-relaxed text-white/75">
              These assets were built with AI assistance as scripts: change a parameter, run it again, and the asset regenerates. The turbofan and the sextant are parametric models in <a className="underline underline-offset-2 hover:text-white" href="https://github.com/wrong-nebula/sculta" target="_blank" rel="noopener noreferrer">Sculta</a>, checked part by part for closed, watertight solids. The frog’s cage and the wall’s construction are generated with Blender Python.
            </p>
            <p className="max-w-[56ch] text-[15px] leading-relaxed text-white/75">
              Beauty passes render in Blender Cycles with OIDN denoising. The rig, topology, SSS-zone and pre-fracture passes render in Workbench. The wall simulation is also exported as an Alembic cache, so another package can pick it up.
            </p>
          </div>
        </aside>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-sm text-white/70">
          <p>Products modeled to real dimensions have their own page.</p>
          <Link to="/works/product-design" className="inline-flex min-h-11 items-center gap-2 text-white hover:text-white/75">
            Product design <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </footer>
      </div>

      <RenderViewer open={selected?.open ?? false} selection={viewer} reducedMotion={reducedMotion}
        onClose={() => setSelected(current => current && { ...current, open: false })}
        onIndexChange={index => setSelected(current => current && { ...current, index })} />
    </main>
  )
}
