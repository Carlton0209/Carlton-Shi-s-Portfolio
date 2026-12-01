import { useLayoutEffect } from 'react'
import { ArrowLeft, ArrowUpRight, Expand } from 'lucide-react'
import { Link } from 'react-router-dom'
import ExhibitionPosterViewer from '../components/ExhibitionPosterViewer'
import exhibitions from '../data/visualExhibitions.json'
import { withBase } from '../lib/asset'

export default function AiVisualDesignPage() {
  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = 'AI Visual Design | Carlton Shi'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  return (
    <main className="min-h-dvh bg-[#f8f7f3] text-[#20201e]">
      <div className="mx-auto max-w-[1600px] px-5 pb-16 sm:px-8 lg:px-12">
        <nav aria-label="Portfolio" className="flex items-center justify-between border-b border-black/20 py-3 text-sm">
          <Link to="/works" className="inline-flex min-h-11 items-center gap-2 hover:underline">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to works
          </Link>
          <Link to="/" className="inline-flex min-h-11 items-center font-medium hover:underline">Carlton Shi</Link>
        </nav>

        <header className="grid items-end gap-5 py-9 sm:py-12 lg:grid-cols-[1fr_17rem] lg:gap-10 lg:py-16">
          <h1 className="text-balance text-[clamp(3.25rem,7.4vw,7.25rem)] font-medium leading-[0.98] tracking-[-0.065em]">
            AI Visual Design
          </h1>
          <p className="max-w-sm text-base leading-relaxed text-[#565651]">
            Four exhibition identities, from the first image to the posters, motion and spaces visitors encounter.
          </p>
        </header>

        <section aria-label="Exhibitions" className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {exhibitions.map(poster => {
            const asset = withBase(`images/ai-visual-design/${poster.slug}`)
            return (
              <article key={poster.slug} className="min-w-0">
                <div className="relative">
                  <Link to={`/works/ai-visual-design/${poster.slug}`} aria-label={`Explore ${poster.title} exhibition`} className="group block focus-visible:outline-offset-4">
                    <img
                      src={`${asset}-sm.webp`}
                      srcSet={`${asset}-sm.webp 512w, ${asset}.webp 1024w`}
                      sizes="(min-width: 1600px) 361px, (min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw"
                      width={1024} height={1536} alt={poster.alt}
                      className="block h-auto w-full bg-[#e6e5df]"
                    />
                    <span className="mt-4 flex items-center justify-between gap-2">
                      <span className="text-xl font-medium tracking-tight group-hover:underline">{poster.title}</span>
                      <ArrowUpRight size={20} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                  </Link>
                  <ExhibitionPosterViewer title={poster.title} description={poster.alt} image={`${asset}.webp`}>
                    <button type="button" aria-label={`Enlarge ${poster.title} poster`} className="absolute right-2 top-2 grid size-11 cursor-zoom-in place-items-center rounded-full bg-black/75 text-white hover:bg-black">
                      <Expand size={16} aria-hidden="true" />
                    </button>
                  </ExhibitionPosterViewer>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#565651]">{poster.subtitle}</p>
              </article>
            )
          })}
        </section>
      </div>
    </main>
  )
}
