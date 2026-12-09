import { useEffect, useRef, useState, type ComponentType } from 'react'
import { Pause, Play } from 'lucide-react'
import { tfImage } from '../data/trueForm'
import { campaignFrames as F, campaignLoop, plateSources, type CampaignFrame } from '../data/trueFormCampaign'
import '../pages/true-form-campaign.css'

/** The page's own zoom button, passed in so this file does not import the page. */
type ZoomableProps = { src: string; full?: string; alt: string; title: string; caption: string; width?: number; height?: number; className?: string }

/** Column widths from true-form.css: the container is 100vw minus 32 / 48 / 96 px, capped at 1320 px; pairs split it with a 24 px gap. */
const FULL = '(max-width: 700px) calc(100vw - 32px), (max-width: 1000px) calc(100vw - 48px), min(1320px, calc(100vw - 96px))'
const HALF = '(max-width: 700px) calc(100vw - 32px), (max-width: 1000px) calc(50vw - 36px), min(648px, calc(50vw - 60px))'

function Caption({ frame }: { frame: Pick<CampaignFrame, 'title' | 'lens' | 'note'> }) {
  return (
    <figcaption>
      <strong>{frame.title}</strong>
      <span className="tf-campaign-lens">{frame.lens}</span>
      <span className="tf-campaign-note">{frame.note}</span>
    </figcaption>
  )
}

function Plate({ frame, sizes = FULL }: { frame: CampaignFrame; sizes?: string }) {
  const { src, srcSet } = plateSources(frame.id)
  return (
    <figure className="tf-campaign-plate">
      <img src={src} srcSet={srcSet} sizes={sizes} width={2560} height={1440} alt={frame.alt} loading="lazy" decoding="async" />
      <Caption frame={frame} />
    </figure>
  )
}

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Muted loop that plays only while it is on screen. It never starts by itself under reduced motion, and the button
 *  pauses it at any time (it runs longer than five seconds, so it needs one). */
function Loop() {
  const video = useRef<HTMLVideoElement | null>(null)
  const [paused, setPaused] = useState(prefersReducedMotion)
  const [onScreen, setOnScreen] = useState(false)

  // The preference can change while the page is open; switching Reduce Motion on stops the loop (Play still works).
  useEffect(() => {
    if (typeof window === 'undefined') return
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => { if (query.matches) setPaused(true) }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const el = video.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: .25 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = video.current
    if (!el) return
    // Only a blocked autoplay (NotAllowedError) flips the button to Play. Scrolling past before the video has loaded
    // also rejects play() (AbortError, interrupted by pause()), and that must not stop the loop for good.
    if (onScreen && !paused) el.play().catch((error: unknown) => { if (error instanceof DOMException && error.name === 'NotAllowedError') setPaused(true) })
    else el.pause()
  }, [onScreen, paused])

  return (
    <figure className="tf-campaign-plate tf-campaign-loop">
      <div className="tf-campaign-video">
        <video ref={video} muted loop playsInline preload="none" poster={campaignLoop.poster} width={1920} height={1080} aria-label={campaignLoop.label}>
          <source src={campaignLoop.src} type="video/mp4" />
        </video>
        <button type="button" className="tf-campaign-toggle" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play the loop' : 'Pause the loop'}>
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          <span aria-hidden="true">{paused ? 'Play' : 'Pause'}</span>
        </button>
      </div>
      <Caption frame={campaignLoop} />
    </figure>
  )
}

export default function TrueFormCampaign({ Zoomable }: { Zoomable: ComponentType<ZoomableProps> }) {
  return (
    <div className="tf-campaign">
      <Plate frame={F.profile} />
      <Plate frame={F.signature} />
      <p className="tf-campaign-statement">The car never moves. The light does.</p>
      <Loop />
      <div className="tf-campaign-pair">
        {[F.mirror, F.lamp].map(frame => (
          <figure key={frame.id} className="tf-campaign-plate">
            <Zoomable src={tfImage(`campaign-${frame.id}`)} width={1280} height={1600} alt={frame.alt} title={frame.title} caption={`${frame.lens}. ${frame.note}`} />
            <Caption frame={frame} />
          </figure>
        ))}
      </div>
      <Plate frame={F.threeQuarter} />
      <Plate frame={F.spot} />
      <div className="tf-campaign-pair">
        <Plate frame={F.rear} sizes={HALF} />
        <Plate frame={F.silhouette} sizes={HALF} />
      </div>
    </div>
  )
}
