import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { cgiAsset, cgiStudies } from '../data/cgiStudies'
import { tfImage, trueForm, trueFormPath } from '../data/trueForm'
import { offHoursAsset } from '../data/offHours'
import { veliseAsset } from '../data/velise'
import { withBase } from '../lib/asset'

const categories = {
  studio: '3D & Packaging',
  campaigns: 'Brand & Campaign',
  ai: 'AI Products',
} as const

type Category = keyof typeof categories

type Project = {
  name: string
  category: Category
  image: string
  description: string
  href: string
}

const projects: Project[] = [
  {
    name: trueForm.name, category: 'studio', image: tfImage('hero'), href: trueFormPath,
    description: trueForm.cardDescription,
  },
  {
    name: cgiStudies.still.name, category: 'studio', image: cgiAsset('still', 'hero'), href: cgiStudies.still.path,
    description: 'Citrus soda packaging with modeled condensation and studio lighting.',
  },
  {
    name: cgiStudies['form-light'].name, category: 'studio', image: cgiAsset('form-light', 'hero'), href: cgiStudies['form-light'].path,
    description: 'An automotive lighting study in graphite, glass and reflection.',
  },
  {
    name: 'VELISE', category: 'studio', image: veliseAsset('pack-1600'), href: '/works/velise',
    description: 'A glass fragrance bottle, resin cap and foil-stamped carton in 3D.',
  },
  {
    name: 'OFF HOURS', category: 'campaigns', image: offHoursAsset('daypack-lifestyle-600'), href: '/works/off-hours',
    description: 'An outdoor daypack campaign with a responsive Figma design system.',
  },
  {
    name: 'DAYMARK', category: 'campaigns', image: withBase('images/daymark/email-overview.webp'), href: '/works/daymark-email',
    description: 'A coffee brand’s welcome series, from Figma layouts to HTML emails.',
  },
  {
    name: 'MatchDesk', category: 'ai', image: withBase('images/ai-product/matchdesk-worklist.webp'), href: 'https://carlton0209.github.io/matchdesk/',
    description: 'An invoice agent that posts clean matches and hands exceptions to a person with evidence and undo.',
  },
  {
    name: 'LINEAGE', category: 'ai', image: withBase('images/lineage-homepage.png'), href: 'https://lineage-puce.vercel.app/',
    description: 'A production ledger for tracking AI assets, prompts and delivery records.',
  },
  {
    name: 'RealLife AI', category: 'ai', image: withBase('images/reallife-ai-preview.jpg'), href: 'https://reallife-ai-eib5.vercel.app/',
    description: 'A portrait enhancement tool with side-by-side image comparison.',
  },
]

function ProjectCard({ project }: { project: Project }) {
  const external = project.href.startsWith('https://')
  const Icon = external ? ArrowUpRight : ArrowRight
  const className = 'group flex h-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#171717] text-white transition-colors hover:border-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
  const content = (
    <>
      <img src={project.image} alt="" loading="lazy" decoding="async" className="aspect-[8/5] w-full bg-[#222] object-cover" />
      <div className="flex flex-1 flex-col px-3.5 pb-5 pt-4 sm:px-5">
        <p className="text-xs text-white/65">{categories[project.category]}</p>
        <div className="mt-1.5 flex items-center justify-between gap-1">
          <h2 className="text-lg font-medium leading-tight tracking-tight sm:text-2xl">{project.name}</h2>
          <Icon className="h-4 w-4 shrink-0 text-white/75" aria-hidden="true" />
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-white/75 sm:text-sm">{project.description}</p>
      </div>
    </>
  )
  return external
    ? <a className={className} href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.name} website in a new tab`}>{content}</a>
    : <Link className={className} to={project.href} aria-label={`Explore the ${project.name} case study`}>{content}</Link>
}

export default function ProductDesignPage() {
  const [search, setSearch] = useSearchParams()
  const filter = search.get('category')
  const active = filter && Object.keys(categories).includes(filter) ? filter : 'all'
  const visible = active === 'all' ? projects : projects.filter(project => project.category === active)
  const filters = [['all', 'All projects'], ...Object.entries(categories)]

  function selectCategory(id: string) {
    const next = new URLSearchParams(search)
    if (id === 'all') next.delete('category')
    else next.set('category', id)
    setSearch(next)
  }

  return (
    <main className="min-h-dvh bg-[#0b0b0b] px-4 pb-16 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[88rem]">
        <Link to="/works" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full text-sm text-white/75 hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" /> Back to works
        </Link>
        <header className="mb-6 mt-5 sm:mb-8 sm:mt-8">
          <h1 className="text-4xl font-normal leading-tight tracking-tight sm:text-6xl">Product Design</h1>
          <div role="group" aria-label="Filter projects by category" className="mt-5 flex flex-wrap gap-2 sm:mt-7">
            {filters.map(([id, label]) => (
              <button key={id} type="button" onClick={() => selectCategory(id)} aria-pressed={id === active}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-3.5 text-sm text-white/80 hover:border-white/70 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-black">
                {label}
                <span className="text-xs tabular-nums opacity-70">{id === 'all' ? projects.length : projects.filter(project => project.category === id).length}</span>
              </button>
            ))}
          </div>
        </header>
        <p role="status" className="sr-only">{visible.length} projects shown</p>
        <ul aria-label="Product design projects" className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {visible.map(project => <li key={project.name} className="min-w-0"><ProjectCard project={project} /></li>)}
        </ul>
      </div>
    </main>
  )
}
