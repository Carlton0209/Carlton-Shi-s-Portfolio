// Builds the AI product resume PDF from src/data/resumeAiProduct.json, the same data /resume/ai-product shows.
// Usage: npm run resume:pdf   (set BROWSER to a Chrome or Edge executable if neither default path exists)
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const data = JSON.parse(readFileSync(join(root, 'src/data/resumeAiProduct.json'), 'utf8'))
const portfolioPage = `${data.portfolio}works/ai-product`

const esc = text =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const bullets = items => `<ul>${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`

const projects = data.projects
  .map(
    project => `<div class="role">
  <div class="role-head"><span><b><a href="${esc(project.href)}">${esc(project.name)}</a></b> <span class="sub">— ${esc(project.label)}</span></span></div>
  ${bullets(project.bullets)}
</div>`,
  )
  .join('\n')

const experiences = data.experiences
  .map(
    role => `<div class="role">
  <div class="role-head"><span><b>${esc(role.role)}</b>, ${esc(role.company)} (${esc(role.location)})</span><span class="dates">${esc(role.dates)}</span></div>
  ${bullets(role.bullets)}
</div>`,
  )
  .join('\n')

const [masters, ...degrees] = data.education

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(data.name)} - Resume</title>
<style>
@page { size: Letter; margin: 0.36in 0.48in 0.32in 0.48in; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #fff; }
body { font-family: Calibri, Carlito, "Segoe UI", Arial, sans-serif; font-size: 9.2pt; line-height: 1.15; color: #111; }
a { color: inherit; text-decoration: none; }
h1 { font-size: 21pt; margin: 0; line-height: 1.05; font-weight: 700; }
.tagline { font-size: 8.6pt; font-weight: 700; letter-spacing: 0.18em; color: #444; margin: 3pt 0 2pt; text-transform: uppercase; }
.contact { font-size: 9.2pt; color: #222; }
.sep { margin: 0 4pt; color: #666; }
h2 { font-size: 9pt; font-weight: 700; letter-spacing: 0.2em; margin: 7pt 0 2.5pt; padding-bottom: 1.5pt; border-bottom: 0.8pt solid #333; text-transform: uppercase; }
p { margin: 0; }
.skills p { margin: 0 0 1.2pt; }
.role { margin-top: 3.5pt; break-inside: avoid; }
.role:first-of-type { margin-top: 0; }
.role-head { display: flex; justify-content: space-between; align-items: baseline; }
.dates { font-size: 9pt; color: #333; white-space: nowrap; padding-left: 10pt; }
.sub { font-style: italic; color: #444; }
.earlier { margin-top: 3.5pt; }
ul { margin: 1pt 0 0; padding-left: 13pt; }
li { margin: 0 0 0.8pt; padding-left: 1pt; }
</style>
</head>
<body>
<h1>${esc(data.name)}</h1>
<div class="tagline">${esc(data.headline)}</div>
<div class="contact">${esc(data.location)} · open to relocation anywhere<span class="sep">|</span>${esc(data.phone)}<span class="sep">|</span><a href="mailto:${esc(data.email)}">${esc(data.email)}</a><span class="sep">|</span><a href="${esc(data.linkedIn)}">LinkedIn</a><span class="sep">|</span><a href="${esc(portfolioPage)}">Portfolio: AI Product Design</a></div>

<h2>Profile</h2>
<p>${esc(data.summary)}</p>

<h2>Core Skills</h2>
<div class="skills">${data.skills.map(skill => `<p><b>${esc(skill.label)}:</b> ${esc(skill.value)}</p>`).join('')}</div>

<h2>${esc(data.projectsTitle)}</h2>
${projects}

<h2>Experience</h2>
${experiences}
<p class="earlier"><b>Earlier:</b> ${esc(data.earlier)}</p>

<h2>Education &amp; Credentials</h2>
<div class="role-head"><span><b>${esc(masters.degree)}</b> — ${esc(masters.school)}</span><span class="dates">${esc(masters.dates)}</span></div>
<p>${degrees.map(item => `<b>${esc(item.degree)}</b> — ${esc(item.school)}`).join('<span class="sep">|</span>')}</p>
<p><b>Selected Training:</b> ${esc(data.training)}</p>
</body>
</html>
`

const browser = [
  process.env.BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(path => path && existsSync(path))
if (!browser) throw new Error('No Chrome or Edge found; set BROWSER to its executable path.')

const workDir = mkdtempSync(join(tmpdir(), 'resume-pdf-'))
const htmlPath = join(workDir, 'resume.html')
writeFileSync(htmlPath, html)
const out = join(root, 'public', data.pdf)

execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--user-data-dir=${join(workDir, 'profile')}`,
  `--print-to-pdf=${out}`,
  pathToFileURL(htmlPath).href,
], { stdio: 'ignore' })

console.log(`Wrote ${out}\nHTML source: ${htmlPath}`)
