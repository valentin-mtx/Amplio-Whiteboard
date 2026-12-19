// Banque d'exercices de l'application : lit les fiches HTML de « Fiches de cours/_sources »
// et écrit dist/exercises.json (énoncés, outils et corrigés, LaTeX entre $…$ conservé), ainsi que
// dist/courses.json (parties numérotées du cours de chaque fiche, en HTML, pour les renvois des outils).
// Usage, à la racine : node tools/fiches/exercices.cjs          (--check : code 1 si les JSON ne sont plus à jour, rien n'est écrit)
const fs = require('node:fs'),
  path = require('node:path')
const root = path.join(__dirname, '..', '..'),
  sources = path.join(root, 'Fiches de cours', '_sources')
const levels = JSON.parse(fs.readFileSync(path.join(__dirname, 'niveaux.json'), 'utf8'))
const entities = {
  '&lt;': '<',
  '&gt;': '>',
  '&amp;': '&',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
  '&rsquo;': '’',
  '&laquo;': '«',
  '&raquo;': '»',
  '&hellip;': '…',
  '&eacute;': 'é',
  '&egrave;': 'è',
  '&agrave;': 'à',
  '&ccedil;': 'ç',
  '&ecirc;': 'ê',
  '&ocirc;': 'ô',
  '&icirc;': 'î',
  '&ugrave;': 'ù',
  '&deg;': '°',
  '&times;': '×',
  '&minus;': '−'
}
const decode = s =>
  s.replace(
    /&[a-z#0-9]+;/gi,
    m =>
      entities[m] ??
      (m.startsWith('&#') ? String.fromCodePoint(m[2] === 'x' ? parseInt(m.slice(3), 16) : parseInt(m.slice(2))) : m)
  )
// Blocks <div class="name">…</div>, nested divs included.
function blocks(html, name) {
  const out = [],
    open = new RegExp('<div class="' + name + '"[^>]*>', 'g')
  while (open.exec(html)) {
    let depth = 1,
      i = open.lastIndex
    const tag = /<\/?div\b[^>]*>/g
    tag.lastIndex = i
    let t
    while (depth && (t = tag.exec(html))) depth += t[0][1] === '/' ? -1 : 1
    out.push(html.slice(open.lastIndex, t ? t.index : html.length))
    open.lastIndex = t ? tag.lastIndex : html.length
  }
  return out
}
// HTML → plain text with line breaks; math between $…$ or $$…$$ is kept as LaTeX.
function plain(html) {
  let fig = /<(svg|img|canvas)\b/i.test(html)
  let s = html.replace(/<svg[\s\S]*?<\/svg>/gi, '').replace(/<img[^>]*>/gi, '')
  s = s.replace(/<tr[^>]*>/gi, '\n').replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, ' | ')
  s = s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|table|h\d|ul|ol)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
  s = s.replace(/<[^>]+>/g, '')
  s = decode(s)
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return { text: s, fig }
}
// Course part of a sheet, cut at each numbered <h2>: [{n, title, html}]. Only the sheet's own markup is kept.
function courseParts(html) {
  const cours = html
    .split(/<section class="exercices"/)[0]
    .replace(/<h1>[\s\S]*?<\/h1>/, '')
    .replace(/\s(on\w+|style)="[^"]*"/gi, '')
  const heads = [...cours.matchAll(/<h2[^>]*>\s*(\d+)\.\s*([\s\S]*?)<\/h2>/g)]
  return heads.map((m, i) => ({
    n: +m[1],
    title: decode(m[2].replace(/<[^>]+>/g, ''))
      .replace(/\s+/g, ' ')
      .trim(),
    html: cours.slice(m.index + m[0].length, i + 1 < heads.length ? heads[i + 1].index : cours.length).trim()
  }))
}
// Hint box before a corrigé: one entry per bullet, {t: text with $…$, s: section number, f: other sheet}.
function hintList(body) {
  return [...body.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)]
    .map(([, attrs, inner]) => {
      const s = attrs.match(/data-sec="(\d+)"/),
        f = attrs.match(/data-fiche="([^"]+)"/)
      return { t: plain(inner).text, ...(s ? { s: +s[1] } : {}), ...(f ? { f: f[1] } : {}) }
    })
    .filter(h => h.t)
}
const bank = [],
  courses = {}
for (const [dir, meta] of Object.entries(levels)) {
  if (meta.exercices === false) continue
  const folder = path.join(sources, dir)
  if (!fs.existsSync(folder)) continue
  for (const file of fs
    .readdirSync(folder)
    .filter(f => f.endsWith('.html'))
    .sort()) {
    const html = fs.readFileSync(path.join(folder, file), 'utf8')
    const sheet = decode((html.match(/<h1>([\s\S]*?)<\/h1>/) || [0, ''])[1].replace(/<[^>]+>/g, '')).trim()
    const ex = blocks(html, 'exercice'),
      sol = blocks(html, 'corrige'),
      tips = blocks(html, 'indice'),
      key = dir + '/' + file.replace(/\.html$/, '')
    courses[key] = { title: sheet, parts: courseParts(html) }
    ex.forEach((body, i) => {
      const head = (body.match(/<h3>([\s\S]*?)<\/h3>/) || [0, ''])[1]
      const title = decode(head.replace(/<[^>]+>/g, ''))
        .replace(/^Exercice\s*\d+\s*[·:.-]?\s*/i, '')
        .trim()
      const statement = plain(body.replace(/<h3>[\s\S]*?<\/h3>/, ''))
      const answer = sol[i] ? plain(sol[i].replace(/<h3>[\s\S]*?<\/h3>/, '')).text : ''
      const hints = tips[i] ? hintList(tips[i]) : []
      bank.push({
        lv: dir,
        sheet,
        file: file.replace(/\.html$/, ''),
        n: i + 1,
        title,
        text: statement.text,
        sol: answer,
        ...(hints.length ? { hints } : {}),
        ...(statement.fig ? { fig: 1 } : {})
      })
    })
  }
}
// Each hint keeps the title of the course part it points to, for its link on the board.
for (const e of bank)
  for (const h of e.hints || []) {
    const part = h.s && courses[e.lv + '/' + (h.f || e.file)]?.parts.find(p => p.n === h.s)
    if (part) h.st = part.title
    else {
      delete h.s
      delete h.f
    }
  }
const out = { 'exercises.json': JSON.stringify(bank), 'courses.json': JSON.stringify(courses) }
if (process.argv.includes('--check')) {
  const stale = Object.keys(out).filter(f => {
    try {
      return fs.readFileSync(path.join(root, 'dist', f), 'utf8') !== out[f]
    } catch {
      return true
    }
  })
  if (stale.length) {
    console.error('dist/' + stale.join(', dist/') + ' pas à jour : lancer node tools/fiches/exercices.cjs')
    process.exit(1)
  }
  console.log('Banque à jour · ' + bank.length + ' exercices')
} else {
  for (const f in out) fs.writeFileSync(path.join(root, 'dist', f), out[f])
  const ko = f => Math.round(fs.statSync(path.join(root, 'dist', f)).size / 1024) + ' Ko'
  console.log(
    bank.length +
      ' exercices (' +
      bank.filter(e => e.hints).length +
      ' avec outils) → dist/exercises.json (' +
      ko('exercises.json') +
      '), cours → dist/courses.json (' +
      ko('courses.json') +
      ')'
  )
}
