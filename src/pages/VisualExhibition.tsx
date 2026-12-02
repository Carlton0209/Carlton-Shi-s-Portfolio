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
  { id: 'studies', label: 'Image studies' },
  { id: 'posters', label: 'Poster series' },
  { id: 'environment', label: 'Print & space' },
  { id: 'social', label: 'Social editions' },
  { id: 'process', label: 'Design notes' },
] as const
type Exhibition = (typeof exhibitions)[number]
type Section = (typeof sections)[number]

function Chapter({ section, intro, children }: { section: Section, intro?: string, children: ReactNode }) {
  return (
    <section id={section.id} aria-labelledby={section.id + '-title'} className="ex-chapter">
      <header className="ex-section-head">
        <h2 id={section.id + '-title'}>{section.label}</h2>
        {intro && <p>{intro}</p>}
      </header>
      {children}
    </section>
  )
}

function ImagePlate({ title, alt, full, preview = full, srcSet, sizes, width, height, eager, caption, className = '', action }: {
  title: string, alt: string, full: string, preview?: string, srcSet?: string, sizes?: string,
  width: number, height: number, eager?: boolean, caption?: string, className?: string, action?: ReactNode
}) {
  return (
    <figure className={'ex-plate ' + className}>
      <ExhibitionPosterViewer title={title} description={alt} image={full}>
        <button className="ex-zoom" aria-label={'Enlarge ' + title} type="button">
          <img src={preview} srcSet={srcSet} sizes={sizes} alt={alt} width={width} height={height}
            loading={eager ? 'eager' : 'lazy'} decoding="async" />
          <span className="ex-expand" aria-hidden="true"><Expand size={16} /></span>
        </button>
      </ExhibitionPosterViewer>
      <figcaption><h3>{title}</h3>{caption && <p>{caption}</p>}{action}</figcaption>
    </figure>
  )
}

function SocialSequence({ base, name, frames }: {
  base: string, name: string, frames: { file: string, label: string }[]
}) {
  const [index, setIndex] = useState(0)
  const frame = frames[index]
  return (
    <figure className="ex-social-piece">
      <div className="ex-social-stage"><img src={base + frame.file + '-sm.webp'} alt={frame.label} loading="lazy" /></div>
      <figcaption>
        <h3>{name}</h3>
        <div className="ex-sequence-control">
          <button type="button" aria-label={'Previous ' + name + ' image'} onClick={() => setIndex((index + frames.length - 1) % frames.length)}><ChevronLeft size={17} /></button>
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
  const kitLink = <a href={kit} download className="ex-kit"><ArrowDownToLine size={16} aria-hidden="true" /> Exhibition kit <small>ZIP</small></a>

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
    <main className="ex-case" data-project={project.slug}>
      <header className="ex-cover">
        <div className="ex-wrap">
          <nav className="ex-top" aria-label="Portfolio">
            <Link to={archive}><ArrowLeft size={16} aria-hidden="true" /> AI Visual Design</Link>
            {kitLink}
          </nav>
          <div className="ex-masthead">
            <h1>{project.title}</h1>
            <p>{project.subtitle}</p>
          </div>
          <ImagePlate title={project.interior.title} alt={project.interior.alt} full={base + 'interior.webp'}
            preview={base + 'interior-sm.webp'} srcSet={base + 'interior-sm.webp 800w, ' + base + 'interior.webp 1600w'}
            sizes="(min-width: 1600px) 1480px, 94vw" width={1600} height={900} className="ex-cover-image" eager caption="Exhibition concept render" />
        </div>
      </header>
      <div className="ex-wrap">
        <nav aria-label="Exhibition sections" className="ex-chapters-nav">
          {sections.map(section => <a key={section.id} href={'#' + section.id}>{section.label}</a>)}
        </nav>
        <Chapter section={sections[0]} intro={project.concept}>
          <div className="ex-spread">
            {(['detail', 'publication'] as const).map(key => {
              const plate = project[key]
              return <ImagePlate key={key} title={plate.title} alt={plate.alt} caption={plate.caption}
                full={base + key + '.webp'} preview={base + key + '-sm.webp'}
                srcSet={base + key + '-sm.webp 640w, ' + base + key + '.webp ' + (key === 'detail' ? '960w' : '1440w')}
                sizes="(max-width: 700px) 92vw, 50vw" width={key === 'detail' ? 960 : 1440} height={key === 'detail' ? 1440 : 960}
                className={'ex-' + key} />
            })}
          </div>
        </Chapter>

        <Chapter section={sections[1]} intro={project.system}>
          <div className="ex-poster-system">
            <ImagePlate title="Key visual" alt={project.alt} caption={project.subtitle} full={root + '.webp'}
              preview={root + '-sm.webp'} srcSet={root + '-sm.webp 512w, ' + root + '.webp 1024w'}
              sizes="(max-width: 700px) 92vw, 40vw" width={1024} height={1536} className="ex-key" />
            <div className="ex-units">
              {project.units.map(([title, subtitle, note], i) => (
                <ImagePlate key={title} title={title} alt={title + ' · ' + subtitle + '. ' + note} caption={note}
                  full={base + 'poster-' + (i + 1) + '.webp'} preview={base + 'poster-' + (i + 1) + '-sm.webp'} width={420} height={630} />
              ))}
            </div>
          </div>
        </Chapter>

        <Chapter section={sections[2]} intro={project.space}>
          <div className="ex-space">
            <ImagePlate title={project.surface} alt={project.venueAlt} caption="Exterior concept render" full={base + 'entrance.webp'} width={1536} height={1024} />
            <ImagePlate title="Digital wayfinding" alt={project.title + ' directional sign for the entrance'} caption="Entrance screen · 16:9" full={base + 'display.jpg'} width={1920} height={1080} />
          </div>
          <div className="ex-paper">
            <ImagePlate title="Visitor guide" alt={project.title + ' visitor guide cover'} full={base + 'guide-cover.webp'} width={437} height={620}
              action={<a href={base + 'guide.pdf'} download={project.slug + '-guide.pdf'}>Download A5 guide · 6 pages <ArrowDownToLine size={15} /></a>} />
            <ImagePlate title="Admission ticket" alt={project.title + ' concept ticket with a tear-off stub'} full={base + 'ticket.jpg'} width={1500} height={550}
              action={<a href={base + 'ticket.jpg'} download={project.slug + '-ticket.jpg'}>Download ticket <ArrowDownToLine size={15} /></a>} />
          </div>
        </Chapter>

        <Chapter section={sections[3]} intro={project.social}>
          <div className="ex-social">
            <SocialSequence base={base} name="Feed carousel" frames={['Exhibition cover', ...project.units.map(unit => unit[0])].map((label, i) => ({ file: 'feed-' + (i + 1), label: project.title + ' · ' + label }))} />
            <SocialSequence base={base} name="Countdown stories" frames={[3, 2, 1].map(days => ({ file: 'story-' + days, label: days + (days === 1 ? ' day' : ' days') + ' until opening · ' + project.title }))} />
            <ImagePlate title="Artwork spotlight" alt={project.units[3][0] + ' square artwork spotlight'} caption={project.units[3][0] + ' · Square edition'}
              full={base + 'spotlight.jpg'} preview={base + 'spotlight-sm.webp'} width={480} height={480} />
          </div>
          <a className="ex-file" href={base + 'campaign-copy.txt'} download={project.slug + '-campaign-copy.txt'}>Campaign captions <ArrowDownToLine size={16} /></a>
        </Chapter>

        <Chapter section={sections[4]}>
          <div className="ex-process">
            <ImagePlate title="Source plate" alt={'Four original image studies for ' + project.title} full={base + 'source-plate.webp'} width={1200} height={1200} />
            <div className="ex-design-notes">
              <h3>Image selection</h3><p>{project.crop}</p>
              <h3>Typography & colour</h3><p>{project.type}</p>
              <ul className="ex-palette">{project.colors.map((color, i) => <li key={color}><span style={{ backgroundColor: color }} />{project.colorNames[i]}<small>{color.toUpperCase()}</small></li>)}</ul>
              <a className="ex-file" href={base + 'production-notes.txt'} download={project.slug + '-production-notes.txt'}>Briefs & production notes <ArrowDownToLine size={16} /></a>
            </div>
          </div>
        </Chapter>
        <footer className="ex-footer">
          <Link to={archive}><ArrowLeft size={16} /> All exhibitions</Link>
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
