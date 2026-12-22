import type { ReactNode, RefObject } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Box, ChevronDown, Expand, Film, Palette, PanelsTopLeft, Sparkles, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { withBase } from '../lib/asset'
import { CLEAR_ENTRANCE, MOTION_OK, SplitText, gsap, useGSAP } from '../lib/gsap'
import { useScrollReveal } from '../hooks/useScrollReveal'
import BeforeTheTurn from '../components/BeforeTheTurn'
import WorkflowShowcase from '../components/WorkflowShowcase'

const backgroundVideoUrl =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_115001_bcdaa3b4-03de-47e7-ad63-ae3e392c32d4.mp4'

const works = [
  {
    title: 'AIGC Works',
    label: 'Images / Videos',
    icon: Sparkles,
    to: '/works/aigc',
  },
  {
    title: 'Film & 3D',
    label: 'Cinema / Spatial',
    icon: Film,
    href: 'https://carltonshi0209.my.canva.site/',
  },
  {
    title: 'Product Design',
    label: 'Modeling / CGI',
    icon: PanelsTopLeft,
    to: '/works/product-design',
  },
  {
    title: 'VFX Assets',
    label: 'Assets / Reel',
    icon: Box,
    to: '/works/vfx-assets',
  },
  {
    title: 'AI Visual Design',
    label: 'Art Direction',
    icon: Palette,
    to: '/works/ai-visual-design',
  },
]

type GalleryImage = {
  src: string
  full: string
  title: string
}

// Grid tiles load the -sm.webp copy; the viewer loads the full-resolution WebP (or the original JPG).
const galleryImage = (path: string, title: string): GalleryImage => {
  const base = path.replace(/\.(png|jpg)$/, '')
  return { src: withBase(`${base}-sm.webp`), full: withBase(path.endsWith('.png') ? `${base}.webp` : path), title }
}

const exhibitionSections = [
  { id: 'videos', label: 'Videos' },
  { id: 'aigc-gallery', label: 'AI image gallery' },
  { id: 'workflows', label: 'ComfyUI workflows' },
  { id: 'narrative-triptychs', label: 'Narrative Triptychs' },
  { id: 'wes-anderson', label: 'Wes Anderson Style' },
]

const narrativeTriptychs: GalleryImage[] = [
  galleryImage('images/aigc/absurd-comedy-triptych.png', 'Absurd Comedy'),
  galleryImage('images/aigc/american-football-optical-pressure-triptych.jpg', 'American Football: Optical Pressure'),
  galleryImage('images/aigc/anthro-harbor-theater-triptych.jpg', 'Anthro Harbor Theater'),
  galleryImage('images/aigc/apartment-family-table-triptych.jpg', 'Apartment Family Table'),
  galleryImage('images/aigc/army-fisheye-first-person-triptych.png', 'Army: Fisheye First Person'),
  galleryImage('images/aigc/bagua-sea-platform-triptych.jpg', 'Bagua Sea Platform'),
  galleryImage('images/aigc/blue-sea-large-ship-triptych.png', 'Blue Sea, Large Ship'),
  galleryImage('images/aigc/cabaret-aftermath-triptych.png', 'Cabaret Aftermath'),
  galleryImage('images/aigc/courthouse-witness-triptych.png', 'Courthouse Witness'),
  galleryImage('images/aigc/dumpling-shop-triptych.png', 'Dumpling Shop'),
  galleryImage('images/aigc/eastern-palace-triptych.png', 'Eastern Palace'),
  galleryImage('images/aigc/go-shadow-ink-triptych.png', 'Go: Shadow & Ink'),
  galleryImage('images/aigc/green-girl-wide-aperture-triptych.png', 'Green Girl: Wide Aperture'),
  galleryImage('images/aigc/green-water-memory-triptych.png', 'Green Water Memory'),
  galleryImage('images/aigc/hotel-pink-ritual-triptych.jpg', 'Hotel Pink Ritual'),
  galleryImage('images/aigc/industrial-ensemble-ledger-triptych.png', 'Industrial Ensemble Ledger'),
  galleryImage('images/aigc/journey-west-original-epic-triptych.png', 'Journey West: Original Epic'),
  galleryImage('images/aigc/laundromat-note-triptych.jpg', 'Laundromat Note'),
  galleryImage('images/aigc/mexico-rodeo-family-rope-triptych.jpg', 'Mexico Rodeo: Family Rope'),
  galleryImage('images/aigc/monastic-observatory-window-triptych.jpg', 'Monastic Observatory Window'),
  galleryImage('images/aigc/rain-courtyard-ledger-triptych.jpg', 'Rain Courtyard Ledger'),
  galleryImage('images/aigc/scifi-ice-ring-mine-city-triptych.jpg', 'Sci-Fi Ice Ring Mine City'),
  galleryImage('images/aigc/scifi-underwater-football-triptych.jpg', 'Sci-Fi Underwater Football'),
  galleryImage('images/aigc/seventies-tv-dance-marathon-triptych.jpg', 'Seventies TV Dance Marathon'),
  galleryImage('images/aigc/train-window-departure-triptych.jpg', 'Train Window Departure'),
  galleryImage('images/aigc/tropical-court-greenhouse-triptych.jpg', 'Tropical Court Greenhouse'),
  galleryImage('images/aigc/venice-palace-triptych.jpg', 'Venice Palace'),
]

const aigcImages: GalleryImage[] = [
  galleryImage('images/aigc/aigc-01.png', 'AIGC Study 01'),
  galleryImage('images/aigc/aigc-02.png', 'AIGC Study 02'),
  galleryImage('images/aigc/aigc-03.png', 'AIGC Study 03'),
  galleryImage('images/aigc/aigc-04.png', 'AIGC Study 04'),
  galleryImage('images/aigc/aigc-05.png', 'AIGC Study 05'),
  galleryImage('images/aigc/120232_00001_.png', 'AIGC Study 06'),
  galleryImage('images/aigc/121012_00001_.png', 'AIGC Study 07'),
  galleryImage('images/aigc/121243_00001_.png', 'AIGC Study 08'),
  galleryImage('images/aigc/121444_00001_.png', 'AIGC Study 09'),
  galleryImage('images/aigc/121829_00001_.png', 'AIGC Study 10'),
  galleryImage('images/aigc/122018_00001_.png', 'AIGC Study 11'),
  galleryImage('images/aigc/122114_00001_.png', 'AIGC Study 12'),
  galleryImage('images/aigc/122336_00001_.png', 'AIGC Study 13'),
  galleryImage('images/aigc/122449_00001_.png', 'AIGC Study 14'),
  galleryImage('images/aigc/122622_00001_.png', 'AIGC Study 15'),
]

const wesMedia: GalleryImage[] = [
  galleryImage('images/Wes/120426_00001_.png', 'Wes Anderson Collection 01'),
  galleryImage('images/Wes/131410_00001_.png', 'Wes Anderson Collection 02'),
  galleryImage('images/Wes/134124_00001_.png', 'Wes Anderson Collection 03'),
  galleryImage('images/Wes/134251_00001_.png', 'Wes Anderson Collection 04'),
  galleryImage('images/Wes/134648_00001_.png', 'Wes Anderson Collection 05'),
  galleryImage('images/Wes/140254_00001_.png', 'Wes Anderson Collection 06'),
  galleryImage('images/Wes/140924_00001_.png', 'Wes Anderson Collection 07'),
  galleryImage('images/Wes/141254_00001_.png', 'Wes Anderson Collection 08'),
]

// Poster frames are stills taken from each film, so a video shows a picture before it plays.
const poster = (name: string) => withBase(`images/posters/${name}.webp`)

const wesVideo = withBase('images/Wes/7月22日.mp4')
const wesPoster = poster('wes-film')
// The short films each get a full-width frame; the studies below share a two-column grid.
const featuredVideos = [
  { src: withBase('videos/Resonance.mp4'), poster: poster('resonance'), title: 'Resonance' },
  { src: withBase('videos/Above the water.mp4'), poster: poster('above-the-water'), title: 'Above the water' },
]

const videoWorks = [
  { src: withBase('videos/music.mp4'), poster: poster('music'), title: 'MV Demo' },
  { src: withBase('videos/Black woman.mp4'), poster: poster('black-woman'), title: 'Mood Fluctuation Test' },
  { src: withBase('videos/春を盗む風_1_prob4.mp4'), poster: poster('music-mv'), title: 'Music MV' },
  { src: withBase('videos/8月3日.mp4'), poster: poster('micro-expressions'), title: 'Micro-expressions' },
]

function FadingBackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const fadingOutRef = useRef(false)

  const fadeTo = useCallback((targetOpacity: number, duration = 500) => {
    const video = videoRef.current
    if (!video) return

    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current)
    }

    const startOpacity = Number.parseFloat(video.style.opacity || '0')
    const startTime = performance.now()

    const animate = (time: number) => {
      const progress = Math.min((time - startTime) / duration, 1)
      const opacity = startOpacity + (targetOpacity - startOpacity) * progress
      video.style.opacity = String(opacity)

      if (progress < 1) {
        animationFrameRef.current = window.requestAnimationFrame(animate)
      } else {
        animationFrameRef.current = null
      }
    }

    animationFrameRef.current = window.requestAnimationFrame(animate)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined

    const handleLoaded = () => {
      fadingOutRef.current = false
      void video.play().catch(() => undefined)
      fadeTo(1)
    }

    const handleTimeUpdate = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return

      const timeRemaining = video.duration - video.currentTime
      if (timeRemaining <= 0.55 && !fadingOutRef.current) {
        fadingOutRef.current = true
        fadeTo(0)
      }
    }

    const handleEnded = () => {
      video.style.opacity = '0'

      window.setTimeout(() => {
        video.currentTime = 0
        fadingOutRef.current = false
        void video.play().catch(() => undefined)
        fadeTo(1)
      }, 100)
    }

    video.addEventListener('loadeddata', handleLoaded)
    video.addEventListener('timeupdate', handleTimeUpdate)
    video.addEventListener('ended', handleEnded)

    return () => {
      video.removeEventListener('loadeddata', handleLoaded)
      video.removeEventListener('timeupdate', handleTimeUpdate)
      video.removeEventListener('ended', handleEnded)

      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [fadeTo])

  return (
    <video
      ref={videoRef}
      muted
      autoPlay
      playsInline
      preload="auto"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover object-center"
      src={backgroundVideoUrl}
      style={{ opacity: 0 }}
    />
  )
}

function useWorksHubMotion(rootRef: RefObject<HTMLElement>) {
  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        const title = q('[data-works-title]')[0]
        const cards = q('.works-glass-card')
        gsap.set(cards, { transition: 'none' })

        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
        if (title) {
          const split = SplitText.create(title, { type: 'words,chars', wordsClass: 'hero-word', mask: 'words' })
          tl.from(split.chars, { yPercent: 118, duration: 1.15, stagger: 0.03, onComplete: () => split.revert() })
        }
        tl.from(q('[data-works-intro]'), { autoAlpha: 0, y: 16, duration: 1, clearProps: CLEAR_ENTRANCE }, 0.3).from(
          cards,
          {
            autoAlpha: 0,
            y: 72,
            rotationX: -14,
            transformPerspective: 1000,
            transformOrigin: '50% 0%',
            duration: 1.4,
            stagger: 0.09,
            ease: 'power4.out',
            clearProps: CLEAR_ENTRANCE,
          },
          0.35,
        )
      })
    },
    { scope: rootRef },
  )
}

export function WorksPage() {
  const rootRef = useRef<HTMLElement>(null)
  useWorksHubMotion(rootRef)

  return (
    <main ref={rootRef} className="relative min-h-screen overflow-hidden bg-black text-white">
      <FadingBackgroundVideo />
      <div className="absolute inset-0 bg-black/45" aria-hidden="true" />

      <Link
        to="/"
        aria-label="Back to home"
        className="fixed-safe-top-left liquid-glass fixed z-30 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-white/82 transition-colors hover:text-white active:scale-95"
      >
        <ArrowLeft className="relative z-10 h-4 w-4" strokeWidth={1.7} />
        <span className="relative z-10 hidden sm:inline">Back home</span>
      </Link>

      <section className="relative z-10 flex min-h-dvh flex-col justify-center px-5 pb-10 pt-24 sm:px-8 md:py-24">
        <div className="mx-auto mb-8 w-full max-w-6xl md:mb-12">
          <h1 data-works-title className="text-4xl font-normal leading-[1.02] tracking-[-0.025em] md:text-6xl">Selected work</h1>
          <p data-works-intro className="mt-4 max-w-2xl text-sm leading-[1.6] text-white/62 md:text-[17px]">
            Explore generative images and video, film and 3D, product design, VFX assets, and AI art direction.
          </p>
        </div>

        <div className="mx-auto grid w-full min-w-0 max-w-6xl gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {works.map((work, index) => {
            const Icon = work.icon
            // Five cards: on wide screens three across the top and two wider ones below, so every title stays on one
            // line; on two columns the odd last card spans both.
            const span = `${index < 3 ? 'xl:col-span-2' : 'xl:col-span-3'} ${index === works.length - 1 && works.length % 2 === 1 ? 'sm:col-span-2' : ''}`
            const cardContent = (
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  <div className="mb-3 flex items-center justify-between md:mb-8">
                    <span className="rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/60">
                      {work.label}
                    </span>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white/80 backdrop-blur-md transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </span>
                  </div>

                  <h2 className="mt-5 text-3xl font-normal leading-none tracking-tight text-white md:mt-8 md:text-[40px]">
                    {work.title}
                  </h2>
                </div>

                <div className="inline-flex items-center gap-2 text-sm font-medium text-white/82">
                  View work
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
                </div>
              </div>
            )

            const className =
              `works-glass-card group block min-h-[220px] min-w-0 rounded-[24px] p-5 md:rounded-[28px] md:p-6 xl:min-h-[240px] ${span}`

            return work.href ? (
              <a
                key={work.title}
                href={work.href}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
              >
                {cardContent}
              </a>
            ) : (
              <Link
                key={work.title}
                to={work.to ?? '/works'}
                className={className}
              >
                {cardContent}
              </Link>
            )
          })}
        </div>
      </section>
    </main>
  )
}

function ExhibitionChrome({
  title,
  action,
  snap = true,
  children,
}: {
  title: string
  action?: ReactNode
  snap?: boolean
  children: ReactNode
}) {
  const [showScrollHint, setShowScrollHint] = useState(true)
  const scrollerRef = useRef<HTMLDivElement>(null)
  useScrollReveal(scrollerRef)

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <FadingBackgroundVideo />
      <div className="absolute inset-0 bg-black/38" aria-hidden="true" />

      <Link
        to="/works"
        aria-label="Back to works"
        className="fixed-safe-top-left liquid-glass fixed z-30 inline-flex min-h-11 items-center rounded-full px-4 text-sm text-white/82 transition-colors hover:text-white active:scale-95"
      >
        <span className="relative z-10 hidden sm:inline">Back to works</span>
        <ArrowLeft className="relative z-10 h-4 w-4 sm:hidden" strokeWidth={1.7} aria-hidden="true" />
      </Link>
      {action}

      <h1 className="sr-only">{title}</h1>
      <div
        className={`fixed-safe-bottom-center liquid-glass pointer-events-none fixed z-30 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2.5 text-white/82 transition-all duration-300 md:px-5 ${
          showScrollHint ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
        aria-label="Scroll down to view more works"
      >
        <span className="relative z-10 whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.2em] md:text-xs">
          Scroll for more works
        </span>
        <ChevronDown className="relative z-10 h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
      </div>
      <div
        ref={scrollerRef}
        className={`relative z-10 h-dvh overflow-y-auto scroll-smooth ${snap ? 'lg:snap-y lg:snap-mandatory' : ''}`}
        onScroll={event => setShowScrollHint(event.currentTarget.scrollTop < 48)}
      >
        {children}
      </div>
    </main>
  )
}

export function AigcExhibitionPage() {
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null)

  // The browser's own fragment scroll can run before React has rendered the target, so deep links such as
  // #workflow-lessonforge are scrolled here, and again once the web fonts have settled the layout.
  useEffect(() => {
    let cancelled = false
    const hash = window.location.hash
    const target = document.getElementById(hash.slice(1))
    if (!target) return undefined
    target.scrollIntoView({ behavior: 'instant' })
    void document.fonts.ready.then(() => {
      if (!cancelled && window.location.hash === hash) target.scrollIntoView({ behavior: 'instant' })
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!selectedImage) return undefined

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedImage(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedImage])

  return (
    <>
      <ExhibitionChrome
        title="AIGC Works"
        snap={false}
        action={
          <>
            <a href="#aigc-sections" className="liquid-glass fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-30 inline-flex min-h-11 -translate-x-1/2 items-center rounded-full px-4 text-sm">
              <span className="relative z-10">Sections</span>
            </a>
            <a aria-label="View more works on Canva"
              href="https://canva.link/05ejtqofermnth7"
              target="_blank"
              rel="noopener noreferrer"
              className="fixed-safe-top-right liquid-glass fixed z-30 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-white/82 transition-colors hover:text-white active:scale-95"
            >
              <span className="relative z-10 hidden sm:inline">View more works</span>
              <ArrowUpRight className="relative z-10 h-4 w-4" strokeWidth={1.7} />
            </a>
          </>
        }
      >
        <section className="mx-auto w-full max-w-6xl px-5 pb-24 pt-24 md:pt-28" aria-label="AIGC Works collections">
          <nav id="aigc-sections" data-reveal aria-labelledby="aigc-sections-title" className="mb-14 scroll-mt-24 md:mb-20">
            <h2 id="aigc-sections-title" className="mb-6 text-4xl font-normal tracking-tight md:text-6xl">AIGC Works</h2>
            <div className="flex flex-wrap gap-2">
              {exhibitionSections.map(section => (
                <a key={section.id} href={`#${section.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-black/60 px-4 text-sm text-white/90 hover:border-white hover:bg-black/80">
                  {section.label}<ChevronDown size={14} aria-hidden="true" />
                </a>
              ))}
            </div>
          </nav>

          <section id="videos" className="mb-24 scroll-mt-24 md:mb-32" aria-labelledby="videos-title">
            <h2 id="videos-title" data-reveal className="text-balance text-3xl font-normal tracking-tight md:text-5xl">
              Videos
            </h2>
            <div className="mt-6 space-y-5 md:mt-8">
              {featuredVideos.map(video => (
                <div
                  key={video.src}
                  data-reveal
                  className="exhibition-glass-frame overflow-hidden rounded-[26px] p-2 md:rounded-[36px] md:p-3"
                >
                  <video
                    src={video.src}
                    poster={video.poster}
                    controls
                    playsInline
                    preload="none"
                    className="aspect-video w-full rounded-[20px] bg-black object-contain md:rounded-[28px]"
                    aria-label={`${video.title} video`}
                  >
                    Your browser does not support the video tag.
                  </video>
                  <p className="px-3 pb-2 pt-4 text-sm uppercase tracking-[0.18em] text-white/62 md:px-4">
                    {video.title}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              {videoWorks.map(video => (
                <div
                  key={video.src}
                  data-reveal
                  className="exhibition-glass-frame overflow-hidden rounded-[26px] p-2 md:rounded-[30px] md:p-3"
                >
                  <video
                    src={video.src}
                    poster={video.poster}
                    controls
                    playsInline
                    preload="none"
                    className="aspect-video w-full rounded-[20px] bg-black object-contain md:rounded-[22px]"
                    aria-label={`${video.title} video`}
                  >
                    Your browser does not support the video tag.
                  </video>
                  <p className="px-3 pb-2 pt-4 text-sm uppercase tracking-[0.18em] text-white/62">
                    {video.title}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section id="aigc-gallery" className="mb-24 scroll-mt-24 md:mb-32" aria-labelledby="image-gallery-title">
            <h2 id="image-gallery-title" data-reveal className="mb-6 text-3xl font-normal tracking-tight md:mb-8 md:text-5xl">AI image gallery</h2>
            <BeforeTheTurn onExpand={(url, title) => setSelectedImage({ src: url, full: url, title })} />

            <h3 id="selected-experiments-title" data-reveal className="mb-5 scroll-mt-24 text-xl font-normal tracking-tight md:text-2xl">Selected experiments</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
              {aigcImages.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  data-reveal
                  className={`exhibition-glass-frame group relative overflow-hidden rounded-[26px] p-2 text-left md:rounded-[32px] md:p-3 ${
                    index === 0 ? 'md:col-span-2' : ''
                  }`}
                  aria-label={`View ${image.title} full size`}
                >
                  <div
                    className={`relative overflow-hidden rounded-[20px] md:rounded-[24px] ${index === 0 ? 'aspect-[21/7]' : 'aspect-video'}`}
                  >
                    <img
                      src={image.src}
                      alt={image.title}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/5 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-4 right-4 md:bottom-5 md:right-5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-black/25 text-white/80 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                        <Expand className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <WorkflowShowcase />

          <section id="narrative-triptychs" className="scroll-mt-24" aria-labelledby="narrative-triptychs-title">
            <div data-reveal className="mb-6 md:mb-8">
              <p className="text-xs uppercase tracking-[0.24em] text-white/48">New collection · 27 works</p>
              <h2 id="narrative-triptychs-title" className="mt-3 text-3xl font-normal tracking-tight md:text-5xl">
                Narrative Triptychs
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
              {narrativeTriptychs.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  data-reveal
                  className="exhibition-glass-frame group relative overflow-hidden rounded-[26px] p-2 text-left md:rounded-[30px] md:p-3"
                  aria-label={`View ${image.title} full size`}
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-black/30 md:rounded-[22px]">
                    <img
                      src={image.src}
                      alt={image.title}
                      loading={index < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" aria-hidden="true" />
                    <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                      <span className="text-sm leading-tight text-white/90">{image.title}</span>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 bg-black/25 text-white/80 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                        <Expand className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section id="wes-anderson" className="pt-24 md:pt-32" aria-labelledby="wes-anderson-title">
            <div data-reveal className="mb-6 text-center md:mb-8">
              <p className="text-[10px] uppercase tracking-[0.34em] text-[#f7d6c4]/70 md:text-xs">New collection</p>
              <h2
                id="wes-anderson-title"
                className="mt-3 font-serif text-4xl font-normal tracking-[0.04em] text-[#fff3df] md:text-6xl"
              >
                Skill: Wes Anderson Style
              </h2>
            </div>

            <div data-reveal className="exhibition-glass-frame mb-5 overflow-hidden rounded-[26px] p-2 md:rounded-[36px] md:p-3">
              <video
                src={wesVideo}
                poster={wesPoster}
                controls
                playsInline
                preload="none"
                className="max-h-[78vh] w-full rounded-[20px] bg-black object-contain md:rounded-[28px]"
                aria-label="Wes Anderson style video showcase"
              >
                Your browser does not support the video tag.
              </video>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
              {wesMedia.map(media => (
                <button
                  key={media.src}
                  type="button"
                  onClick={() => setSelectedImage(media)}
                  data-reveal
                  className="exhibition-glass-frame group relative overflow-hidden rounded-[26px] p-2 text-left md:rounded-[36px] md:p-3"
                  aria-label={`View ${media.title} full size`}
                >
                  <div className="relative aspect-[137/100] overflow-hidden rounded-[20px] md:rounded-[28px]">
                    <img
                      src={media.src}
                      alt={media.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <div className="absolute bottom-4 right-4 md:bottom-5 md:right-5">
                      <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/25 text-white/80 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                        <Expand className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </section>
      </ExhibitionChrome>

      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-xl md:p-10"
          role="dialog"
          aria-modal="true"
          aria-label={selectedImage.title}
          onClick={() => setSelectedImage(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="fixed-safe-top-right liquid-glass absolute z-10 grid h-11 w-11 place-items-center rounded-full text-white/82 transition-colors hover:text-white active:scale-95"
            aria-label="Close image viewer"
          >
            <X className="relative z-10 h-5 w-5" strokeWidth={1.7} />
          </button>
          <figure className="max-w-7xl" onClick={event => event.stopPropagation()}>
            <img src={selectedImage.full} alt={selectedImage.title} className="max-h-[84vh] max-w-full rounded-2xl object-contain shadow-2xl" />
          </figure>
        </div>
      )}
    </>
  )
}
