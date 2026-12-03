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
    id: 'matchdesk',
    name: 'MatchDesk',
    kicker: 'AP invoice agent · prototype',
    problem:
      'Most supplier invoices agree with their purchase order and goods receipt and only need a click; the real work is the exceptions. MatchDesk lets an agent post the clean matches and hands every exception to a person with the evidence, a confidence signal, a drafted next step and a way back.',
    shots: [
      shot('matchdesk-worklist.webp', 'The worklist: 14 invoices posted by the agent, 10 waiting for a person, safety blocks first.'),
      shot('matchdesk-bank-block.webp', 'A changed bank account blocks the invoice at any setting; the agent drafts a phone-verification request instead of paying.'),
      shot('matchdesk-confirm-total.webp', 'A smudged scan: the agent asks a person to confirm the total, then re-runs every check with the confirmed value.'),
    ],
    decisions: [
      {
        title: 'The model reads; rules decide',
        text: 'Claude turns supplier documents into fields, each with a confidence and the text it was read from. Whether to pay comes from a deterministic engine, so the reasons on screen are exactly the logic that ran.',
      },
      {
        title: 'Confidence means one specific thing',
        text: 'It is the weakest field the agent read, minus three points for each variance it tolerated, and capped at 72% when the agent found the PO itself. Any field under 85% goes to a person, whatever the settings.',
      },
      {
        title: 'Every action has a way back',
        text: 'Agent postings can be undone until the payment run, a correction re-runs the agent, drafts are never sent on their own, and the settings preview shows how many invoices the agent would post before a change applies.',
      },
    ],
    builtWith: 'React · TypeScript · SAP UI5 Web Components · Claude structured outputs · Vitest · GitHub Pages',
    role: 'Designed and built it with Claude Code: the boundary between agent and clerk, the decision engine, the interface and the reading service.',
    notDone: 'Fictional data with no persistence or ERP connection. Not yet tested with AP staff, and the live reading service has not been run against the API.',
    links: [
      { label: 'Live demo', href: 'https://carlton0209.github.io/matchdesk/' },
      { label: 'Code', href: 'https://github.com/Carlton0209/matchdesk' },
    ],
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
  {
    id: 'clausewise',
    name: 'Clausewise',
    kicker: 'FAR assistant · RAG with evaluation',
    problem:
      'Contracting staff answer questions from the Federal Acquisition Regulation and check that solicitations cite current clauses. Clausewise answers with cited FAR sections, a confidence level and a review flag, and flags outdated clause dates in a document.',
    shots: [
      shot('clausewise-ask.webp', 'Every answer cites FAR text and passes seven checks before it is returned; a question about DFARS is flagged as out of scope.'),
      shot('clausewise-eval.webp', 'Chunking along the FAR’s own structure put a correct section in the top five for 30 of 36 questions, against 25 for fixed windows.'),
      shot('clausewise-clauses.webp', 'The clause-date checker, written in Python and C#, flags outdated and unknown clauses in a sample solicitation.'),
    ],
    decisions: [
      {
        title: 'Check answers before anyone reads them',
        text: 'Citations must come from the retrieved passages and exist in the eCFR, dollar figures in an answer must appear in the cited text, and questions outside FAR Chapter 1 are flagged. Each failed check lowers confidence and asks for review.',
      },
      {
        title: 'Measure retrieval, not just answers',
        text: 'A 41-question set with verified gold sections compares fixed-window and structure-aware chunking. Prefixing each chunk with its section path alone adds 0.055 recall@5.',
      },
      {
        title: 'Fall back to the sources',
        text: 'When the model is unavailable, it returns the closest FAR passages with citations, marked low confidence, instead of failing.',
      },
    ],
    builtWith: 'Python · C#/.NET · BM25 and Amazon Titan embeddings · Claude on Amazon Bedrock · AWS Lambda, S3, SAM · Power Automate connector',
    role: 'Designed and built it with Claude Code, including the evaluation set and the Python–C# parity tests.',
    notDone: 'Not deployed. The AWS paths (Bedrock generation, Titan embeddings, Lambda, S3) are code-complete and tested with fake clients; every result shown comes from the offline BM25 path.',
    links: [{ label: 'Code', href: 'https://github.com/Carlton0209/clausewise' }],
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
