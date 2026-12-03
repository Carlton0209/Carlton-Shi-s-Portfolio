import { useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { aiProducts, alsoProducts, type AiProduct, type ProductLink } from '../data/aiProducts'

const isExternal = (href: string) => href.startsWith('https://')

function PillLink({ link }: { link: ProductLink }) {
  const className =
    'inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-sm text-white/85 transition-colors hover:border-white/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
  return isExternal(link.href) ? (
    <a className={className} href={link.href} target="_blank" rel="noopener noreferrer">
      {link.label}
      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
    </a>
  ) : (
    <Link className={className} to={link.href}>
      {link.label}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  )
}

function ProductMedia({ product }: { product: AiProduct }) {
  const [active, setActive] = useState(0)
  const current = product.shots[active]

  return (
    <div className="min-w-0 lg:sticky lg:top-8 lg:self-start">
      <figure>
        <img
          src={current.src}
          alt={current.caption}
          decoding="async"
          className="aspect-video w-full rounded-2xl border border-white/12 bg-[#171717] object-cover"
        />
        <figcaption className="mt-3 text-sm leading-relaxed text-white/60">{current.caption}</figcaption>
      </figure>

      {product.shots.length > 1 ? (
        <div role="group" aria-label={`${product.name} screenshots`} className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
          {product.shots.map((shot, index) => (
            <button
              key={shot.src}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={index === active}
              aria-label={`Show screenshot ${index + 1}: ${shot.caption}`}
              // Explicit radius: the theme's --radius is 9999px (pill buttons), which turned thumbnails into ovals.
              className="overflow-hidden rounded-[10px] border border-white/15 opacity-60 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-pressed:border-white aria-pressed:opacity-100"
            >
              <img src={shot.src} alt="" loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function ProductCase({ product, index }: { product: AiProduct; index: number }) {
  return (
    <article
      id={product.id}
      aria-labelledby={`${product.id}-title`}
      className="grid gap-8 border-t border-white/12 py-12 md:py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14"
    >
      <ProductMedia product={product} />

      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.2em] text-white/55">
          <span className="tabular-nums">{String(index + 1).padStart(2, '0')}</span> · {product.kicker}
        </p>
        <h2 id={`${product.id}-title`} className="mt-3 text-4xl font-normal leading-none tracking-tight md:text-5xl">
          {product.name}
        </h2>
        <p className="mt-5 max-w-[60ch] text-[15px] leading-relaxed text-white/80 md:text-base">{product.problem}</p>

        <h3 className="mt-9 text-xs uppercase tracking-[0.2em] text-white/55">Design decisions</h3>
        <ol className="mt-4 space-y-5">
          {product.decisions.map(decision => (
            <li key={decision.title} className="max-w-[62ch]">
              <p className="text-[15px] font-medium text-white">{decision.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-white/70">{decision.text}</p>
            </li>
          ))}
        </ol>

        <dl className="mt-9 space-y-4 border-t border-white/12 pt-6 text-sm leading-relaxed">
          <div>
            <dt className="text-white/55">Built with</dt>
            <dd className="mt-1 text-white/80">{product.builtWith}</dd>
          </div>
          <div>
            <dt className="text-white/55">My part</dt>
            <dd className="mt-1 max-w-[62ch] text-white/80">{product.role}</dd>
          </div>
          {product.notDone ? (
            <div>
              <dt className="text-white/55">Not done yet</dt>
              <dd className="mt-1 text-white/80">{product.notDone}</dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-7 flex flex-wrap gap-2">
          {product.links.map(link => <PillLink key={link.href} link={link} />)}
        </div>
      </div>
    </article>
  )
}

export default function AiProductDesignPage() {
  return (
    <main className="min-h-dvh bg-[#0b0b0b] px-4 pb-20 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[88rem]">
        <Link to="/works" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full text-sm text-white/75 hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" /> Back to works
        </Link>

        <header className="mb-4 mt-5 sm:mt-8 md:mb-8">
          <h1 className="text-4xl font-normal leading-tight tracking-tight sm:text-6xl">AI Product Design</h1>
          <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-white/75 md:text-[17px]">
            Interfaces where people direct an AI, check what it did and decide whether to trust it, designed and built in
            working code. Each project lists the decisions behind it, my part, and what isn’t finished.
          </p>
          <nav aria-label="Projects on this page" className="mt-6 flex flex-wrap gap-2">
            {aiProducts.map(product => (
              <a
                key={product.id}
                href={`#${product.id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-3.5 text-sm text-white/80 hover:border-white/70 hover:text-white"
              >
                {product.name}
              </a>
            ))}
          </nav>
        </header>

        {aiProducts.map((product, index) => <ProductCase key={product.id} product={product} index={index} />)}

        <section aria-labelledby="also-title" className="border-t border-white/12 pt-12 md:pt-16">
          <h2 id="also-title" className="text-xs uppercase tracking-[0.2em] text-white/55">Also</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-5">
            {alsoProducts.map(item => {
              const content = (
                <>
                  <span className="flex items-center justify-between gap-2 text-xl font-normal tracking-tight">
                    {item.name}
                    {isExternal(item.href)
                      ? <ArrowUpRight className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                      : <ArrowRight className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />}
                  </span>
                  <span className="mt-2 block text-sm leading-relaxed text-white/70">{item.text}</span>
                </>
              )
              const className =
                'block h-full rounded-2xl border border-white/15 bg-[#171717] p-5 transition-colors hover:border-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
              return (
                <li key={item.name}>
                  {isExternal(item.href)
                    ? <a className={className} href={item.href} target="_blank" rel="noopener noreferrer">{content}</a>
                    : <Link className={className} to={item.href}>{content}</Link>}
                </li>
              )
            })}
          </ul>

          <Link
            to="/resume/ai-product"
            className="mt-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-black transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Resume for AI product roles
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  )
}
