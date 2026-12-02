import { withBase } from '../lib/asset'

// AI product work, in the order a product-design reviewer should read it.
// Every claim here comes from the project's own README or live site; keep "notDone" honest.

export type ProductShot = { src: string; caption: string }
export type ProductLink = { label: string; href: string }
export type ProductDecision = { title: string; text: string }

export type AiProduct = {
  id: string
  name: string
  kicker: string
  problem: string
  shots: ProductShot[]
  decisions: ProductDecision[]
  builtWith: string
  role: string
  notDone?: string
  links: ProductLink[]
}

const shot = (file: string, caption: string): ProductShot => ({ src: withBase(`images/ai-product/${file}`), caption })

export const aiProducts: AiProduct[] = [
  {
    id: 'lineage',
    name: 'LINEAGE',
    kicker: 'AI provenance · MVP',
    problem:
      'Teams delivering AI-assisted media need to show clients what was generated, with which tools, from which sources. LINEAGE records the production as it happens and turns it into a delivery record a buyer can read.',
    shots: [{ src: withBase('images/lineage-homepage.png'), caption: 'The LINEAGE homepage.' }],
    decisions: [
      {
        title: 'Record during production, not after',
        text: 'Prompts, tools, source assets, model usage, output hashes and operator history are captured as the work happens, instead of reconstructed at delivery.',
      },
      {
        title: 'One record, two readers',
        text: 'Each delivery carries a plain-language AI-usage summary for the buyer and an Ed25519-signed, C2PA-superset manifest for anyone who needs to verify it.',
      },
    ],
    builtWith: 'FastAPI ledger · Next.js dashboard · browser extension · six-stage verification pipeline · offline Docker Compose deploy',
    role: 'Designed and built the product; also led market research, five user personas, the brand system and a 14-slide investor deck.',
    links: [{ label: 'Live site', href: 'https://lineage-puce.vercel.app/' }],
  },
  {
    id: 'nhisa',
    name: 'NHISA website',
    kicker: 'Shipped site · Newhouse International Student Association',
    problem:
      'The association needed one home for career resources and community for Newhouse international students and alumni, kept running by student officers who hand it over from year to year.',
    shots: [shot('nhisa-home.webp', 'The homepage hero; the campus turns from autumn to winter as you scroll.')],
    decisions: [
      {
        title: 'A library you search, not a page of links',
        text: '67 resources in 10 categories, each kept once and placed by id, with three common starting points before the full, filterable list.',
      },
      {
        title: 'Visitors’ photos go through people first',
        text: 'Uploads need consent and an invisible bot check, wait in a private bucket, and appear only after an officer approves them. If the backend is unreachable, the wall stays up and says uploads are paused.',
      },
      {
        title: 'Ten languages, reviewed before they’re announced',
        text: 'AI drafted the translations; a script flags missing keys and broken placeholders, and each language waits for a native speaker before it is announced.',
      },
    ],
    builtWith: 'React · TypeScript · Vite · Supabase · Cloudflare Turnstile · GitHub Pages',
    role: 'Designed and built the site from the association’s brief.',
    links: [
      { label: 'Live site', href: 'https://carlton0209.github.io/NHISA/' },
      { label: 'Code', href: 'https://github.com/Carlton0209/NHISA' },
    ],
  },
]

export const alsoProducts: { name: string; text: string; href: string }[] = [
  {
    name: 'RealLife AI',
    text: 'Identity-preserving portrait enhancement on a custom two-stage LoRA, with a before/after comparison front end.',
    href: 'https://reallife-ai-eib5.vercel.app/',
  },
  {
    name: 'lessonforge',
    text: 'A ComfyUI and Python lesson pipeline with automated QC: takes that fail on length, black or frozen frames, or lip sync are re-rendered.',
    href: '/works/aigc',
  },
]
