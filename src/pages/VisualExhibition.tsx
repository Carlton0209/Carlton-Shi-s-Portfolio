import { useLayoutEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDownToLine, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import ExhibitionPosterViewer from '../components/ExhibitionPosterViewer'
import exhibitions from '../data/visualExhibitions.json'
import { withBase } from '../lib/asset'
import './visual-exhibition.css'

const archive = '/works/ai-visual-design'
const sections = [
  { id: 'posters', label: 'Posters', title: 'Key visual & poster system' },
  { id: 'motion', label: 'Motion', title: 'Exhibition trailer' },
  { id: 'social', label: 'Social campaign', title: 'Social media campaign' },
  { id: 'environment', label: 'Environment', title: 'Environmental branding' },
  { id: 'process', label: 'Process', title: 'Creative process' },
] as const
type Exhibition = (typeof exhibitions)[number]

function Chapter({ section, intro, children }: {
  section: (typeof sections)[number]
  intro: string
  children: ReactNode
}) {
  return (
    <section id={section.id} aria-labelledby={section.id + '-title'} className="ex-chapter">
      <header className="ex-section-head">
        <h2 id={section.id + '-title'}>{section.title}</h2>
        <p>{intro}</p>
      </header>
      {children}
    </section>
  )
}

function SocialSequence({ base, name, frames }: {
  base: string
  name: string
  frames: { file: string, label: string }[]
}) {
  const [index, setIndex] = useState(0)
  const frame = frames[index]
  return (
    <figure>
      <div className="ex-social-stage">
        <img src={base + frame.file + '-sm.webp'} alt={frame.label} loading="lazy" />
      </div>
      <figcaption>
        <h3>{name}</h3>
        <div className="ex-sequence-control">
          <button type="button" aria-label={'Previous ' + name + ' image'} onClick={() => setIndex((index - 1 + frames.length) % frames.length)}><ChevronLeft size={17} /></button>
          <span aria-live="polite" aria-atomic="true">{index + 1} / {frames.length}</span>
          <button type="button" aria-label={'Next ' + name + ' image'} onClick={() => setIndex((index + 1) % frames.length)}><ChevronRight size={17} /></button>
        </div>
      </figcaption>
    </figure>
  )
}

function ExhibitionCase({ project, next }: { project: Exhibition, next: Exhibition }) {
  const { hash } = useLocation()
  const root = withBase('images/ai-visual-design/' + project.slug)
  const base = root + '/'
  const kit = withBase('downloads/ai-visual-design/' + project.slug + '-exhibition-kit.zip')
  const posters = [
    { title: 'Key visual', note: project.subtitle, alt: project.alt, thumb: root + '-sm.webp', full: root + '.webp' },
    ...project.units.map(([title, subtitle, note], index) => ({
      title, note, alt: title + ' · ' + subtitle + '. ' + note, thumb: base + 'poster-' + (index + 1) + '-sm.webp', full: base + 'poster-' + (index + 1) + '.webp',
    })),
  ]

  useLayoutEffect(() => {
    const previous = document.title
    document.title = project.title + ' | AI Visual Design | Carlton Shi'
    return () => { document.title = previous }
  }, [project.title])

  useLayoutEffect(() => {
    const chapter = document.getElementById(hash.slice(1))
    if (chapter) chapter.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [hash, project.slug])

  return (
    <main className="ex-case">
      <div className="ex-wrap">
        <nav className="ex-top" aria-label="Portfolio">
          <Link to={archive}><ArrowLeft size={17} /> AI Visual Design</Link>
          <Link to="/">Carlton Shi</Link>
        </nav>
        <header className="ex-hero">
          <div className="ex-hero-copy">
            <h1>{project.title}</h1>
            <p className="ex-subtitle">{project.subtitle}</p>
            <p className="ex-concept">{project.concept}</p>
            <a href={kit} download className="ex-kit"><ArrowDownToLine size={17} /> Download exhibition kit <span>ZIP</span></a>
          </div>
          <figure className="ex-hero-image">
            <img src={base + 'entrance.webp'} alt={project.venueAlt} width="1536" height="1024" />
            <figcaption>{project.surface}<span>Concept rendering</span></figcaption>
          </figure>
        </header>
        <nav aria-label="Exhibition sections" className="ex-chapters-nav">
          {sections.map(section => <a key={section.id} href={'#' + section.id}>{section.label}</a>)}
        </nav>

        <Chapter section={sections[0]} intro={project.system}>
          <div className="ex-poster-grid">
            {posters.map(poster => (
              <figure key={poster.title}>
                <ExhibitionPosterViewer title={poster.title} description={poster.alt} image={poster.full}>
                  <button type="button" className="ex-poster-trigger" aria-label={`Enlarge ${poster.title} poster`}>
                    <img src={poster.thumb} width={420} height={630} loading="lazy" alt={poster.alt} />
                    <span><Expand size={15} /></span>
                  </button>
                </ExhibitionPosterViewer>
                <figcaption><h3>{poster.title}</h3><p>{poster.note}</p></figcaption>
              </figure>
            ))}
          </div>
        </Chapter>

        <Chapter section={sections[1]} intro={project.motion}>
          <video className="ex-trailer" aria-label={project.title + ' exhibition trailer'} controls playsInline preload="none" poster={base + 'trailer-cover.webp'} width={1280} height={720} src={base + 'trailer.mp4'} />
          <div className="ex-meta"><span>18 seconds · 16:9 · Synthesized score</span><a href={base + 'trailer.mp4'} download={project.slug + '-trailer.mp4'}>Download MP4 <ArrowDownToLine size={15} /></a></div>
        </Chapter>

        <Chapter section={sections[2]} intro={project.social}>
          <div className="ex-social">
            <SocialSequence base={base} name="Feed carousel" frames={['Exhibition cover', ...project.units.map(unit => unit[0])].map((label, i) => ({ file: 'feed-' + (i + 1), label: project.title + ' · ' + label }))} />
            <SocialSequence base={base} name="Countdown stories" frames={[3, 2, 1].map(days => ({ file: 'story-' + days, label: project.title + ' · ' + days + (days === 1 ? ' day' : ' days') + ' until opening' }))} />
            <figure>
              <div className="ex-social-stage">
                <video aria-label={project.title + ' vertical Reel'} controls playsInline preload="none" poster={base + 'reel-cover.webp'} src={base + 'reel.mp4'} width={720} height={1280} />
              </div>
              <figcaption><h3>Exhibition Reel</h3><p>9:16 · 18 seconds</p></figcaption>
            </figure>
            <figure>
              <div className="ex-social-stage"><img src={base + 'spotlight-sm.webp'} alt={project.units[3][0] + ' artwork spotlight'} loading="lazy" /></div>
              <figcaption><h3>Artwork spotlight</h3><p>1:1 · {project.units[3][0]}</p></figcaption>
            </figure>
          </div>
          <a className="ex-file" href={base + 'campaign-copy.txt'} download={project.slug + '-campaign-copy.txt'}>Download campaign captions <ArrowDownToLine size={16} /></a>
        </Chapter>

        <Chapter section={sections[3]} intro={project.space}>
          <div className="ex-environment">
            <figure className="ex-screen"><img src={base + 'display.jpg'} alt={project.title + ' directional entrance screen'} width={1920} height={1080} loading="lazy" /><figcaption><h3>Digital wayfinding</h3><p>Entrance screen · 16:9</p></figcaption></figure>
            <figure className="ex-ticket"><img src={base + 'ticket.jpg'} alt={project.title + ' concept admission ticket with a tear-off stub'} width={1500} height={550} loading="lazy" /><figcaption><h3>Admission ticket</h3><a href={base + 'ticket.jpg'} download={project.slug + '-ticket.jpg'}>Download ticket <ArrowDownToLine size={15} /></a></figcaption></figure>
            <figure className="ex-guide"><img src={base + 'guide-cover.webp'} alt={project.title + ' visitor guide cover'} loading="lazy" width={437} height={620} /><figcaption><h3>Visitor guide</h3><a href={base + 'guide.pdf'} download={project.slug + '-guide.pdf'}>Download A5 guide · 6 pages <ArrowDownToLine size={15} /></a></figcaption></figure>
          </div>
        </Chapter>

        <Chapter section={sections[4]} intro="From the first image plate to the final campaign files.">
          <div className="ex-process">
            <figure><img src={base + 'source-plate.webp'} alt={'Original ImageGen exploration plate for ' + project.title} width={1200} height={1200} loading="lazy" /><figcaption><h3>Image generation & selection</h3><p>{project.crop}</p></figcaption></figure>
            <div className="ex-process-details">
              <div><h3>Type & colour</h3><p>{project.type}</p>
                <ul className="ex-palette">{project.colors.map((color, i) => <li key={color}><span style={{ backgroundColor: color }} />{project.colorNames[i]}<small>{color.toUpperCase()}</small></li>)}</ul>
              </div>
              <figure><img src={base + 'sequence.webp'} width={1152} height={432} loading="lazy" alt="Six frames from the opening, four gallery chapters and closing title of the trailer" /><figcaption><h3>Motion edit</h3><p>Opening title, four gallery cues and a closing card. The vertical cut rearranges the picture and type for a phone screen.</p></figcaption></figure>
              <a className="ex-file" href={base + 'production-notes.txt'} download={project.slug + '-production-notes.txt'}>Download briefs & production notes <ArrowDownToLine size={16} /></a>
            </div>
          </div>
        </Chapter>
        <footer className="ex-footer">
          <Link to={archive}><ArrowLeft size={17} /> All exhibitions</Link>
          <Link to={archive + '/' + next.slug}>Next exhibition · {next.title} <ArrowRight size={18} /></Link>
        </footer>
      </div>
    </main>
  )
}

export default function VisualExhibition() {
  const { slug } = useParams()
  const index = exhibitions.findIndex(project => project.slug === slug)
  if (index === -1) return <Navigate to={archive} replace />
  return <ExhibitionCase key={slug} project={exhibitions[index]} next={exhibitions[(index + 1) % exhibitions.length]} />
}
