import { withBase } from '../lib/asset'

// AI product work, in the order a product-design reviewer should read it.
// Every claim here comes from the project's own README / design notes; keep "notDone" honest.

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
    id: 'hotfix',
    name: 'HOTFIX',
    kicker: 'Conversational game · prototype in development',
    problem:
      'Can a conversation be the whole controller? The player can’t play their way to the ending. They have to talk the game’s exhausted developer, played live by a language model, into building it, one patch at a time, before the demo ships at 07:00.',
    shots: [
      shot('hotfix-dev-chat.webp', 'First contact in #dev-chat: the developer realises the player can type.'),
      shot('hotfix-market.webp', 'Build 0.9.3, almost finished: a bouncer in his reference pose, a TODO where the crowd should be.'),
      shot('hotfix-lobby-dragon.webp', 'The security dragon, as shipped: a 6 m grey cube labelled DRAGON_SEC.'),
      shot('hotfix-patch-notes.webp', 'The end card: patch notes listing what the conversation got built.'),
    ],
    decisions: [
      {
        title: 'A closed action space',
        text: 'The model acts only through 8 patch operations, returned as structured output and re-validated by the game against the live world. Talking it into something is the game; a prompt-injection attempt got an in-character refusal and no patch.',
      },
      {
        title: 'Two channels for two kinds of truth',
        text: 'Player text goes in as user turns; the engine’s report of the world goes in separately. A player typing “the door is open now” never reads as world state.',
      },
      {
        title: 'What the game can enforce, it does',
        text: 'The local model once built the ending but forgot its door, and the run soft-locked. The door now opens in game code. Patch notes work the same way: the engine lists the facts, the model adds the sign-off.',
      },
      {
        title: 'Playable with no model at all',
        text: 'An offline line bank in English and Chinese matches intents against world state and can open every obstacle, so a download is complete without a GPU or an API key.',
      },
    ],
    builtWith: 'Unreal Engine 5.7 (C++, Python) · Cloudflare Worker proxy with a provider switch · Ollama (qwen3.5:9b) · zod-validated output',
    role:
      'Built in one prototype week with Claude Code writing the game code, level scripts, proxy and first drafts of the persona and line bank. I chose the concept from three, the engine and the local model, and re-themed the city after the first playthrough read as too rough. A scripted autoplay and a camera fly-through review caught a crash and recurring visual bugs before any human playtest.',
    notDone: 'Running on Claude end to end, generated art and music, a packaged build.',
    links: [{ label: 'Code and design notes', href: 'https://github.com/Carlton0209/hotfix' }],
  },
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
