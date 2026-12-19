// Shared by check.cjs and build.mjs: reads a source fiche, renders its LaTeX with the KaTeX copy
// shipped in dist/engine/katex, and reports the problems found.
const fs = require('node:fs'),
  path = require('node:path')
const root = path.resolve(__dirname, '../..')
const sources = path.join(root, 'Fiches de cours', '_sources')
const katex = require(path.join(root, 'dist/engine/katex/katex.min.js'))
const niveaux = JSON.parse(fs.readFileSync(path.join(__dirname, 'niveaux.json'), 'utf8'))
const VOID = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'col', 'wbr', 'source'])

const decode = s =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')

function renderMath(html, errors) {
  const tex = (src, display) => {
    try {
      return katex.renderToString(decode(src), {
        displayMode: display,
        throwOnError: true,
        strict: 'ignore',
        trust: false,
        output: 'html'
      })
    } catch (e) {
      errors.push('LaTeX : ' + String(e.message).split('\n')[0] + ' — dans « ' + src.trim().slice(0, 90) + ' »')
      return '<code style="color:#f0f">' + src + '</code>'
    }
  }
  let out = html.replace(/\\\$/g, '\u0000')
  out = out.replace(/\$\$([\s\S]+?)\$\$/g, (m, t) => tex(t, true))
  out = out.replace(/\$([^$]+?)\$/g, (m, t) => tex(t, false))
  if (out.includes('$'))
    errors.push('Signe $ isolé : une formule n’est pas fermée (écrire \\$ pour un dollar littéral).')
  return out.replace(/\u0000/g, '$')
}

function checkTags(html, errors) {
  const stack = []
  const body = html.replace(/\$\$[\s\S]+?\$\$|\$[^$]+?\$/g, 'MATH').replace(/<!--[\s\S]*?-->/g, '')
  for (const m of body.matchAll(/<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g)) {
    const [, close, raw, self] = m,
      tag = raw.toLowerCase()
    if (VOID.has(tag) || self) continue
    if (!close) {
      stack.push(tag)
      continue
    }
    const top = stack.pop()
    if (top !== tag) {
      errors.push('Balise mal fermée : </' + tag + '> alors que <' + (top || '?') + '> est ouverte.')
      return
    }
  }
  if (stack.length) errors.push('Balises non fermées : <' + stack.join('>, <') + '>')
}

// Numbered course sections: <h2>3. Conjugué</h2> → { 3: 'Conjugué' } (course part only, before the exercises).
function sections(html) {
  const out = {},
    cours = html.split('class="exercices"')[0]
  for (const m of cours.matchAll(/<h2[^>]*>\s*(\d+)\.\s*([\s\S]*?)<\/h2>/g))
    out[m[1]] = m[2]
      .replace(/<[^>]+>/g, '')
      .replace(/\$([^$]*)\$/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
  return out
}
const ficheTitle = file => {
  const m = fs.readFileSync(file, 'utf8').match(/<h1[^>]*>([\s\S]*?)<\/h1>/)
  return m
    ? m[1]
        .replace(/<[^>]+>/g, '')
        .replace(/\$([^$]*)\$/g, '$1')
        .replace(/\s+/g, ' ')
        .trim()
    : path.basename(file, '.html')
}
// Hint boxes (<div class="indice">, one right before each corrigé): every <li data-sec="N"> names a numbered
// section of the course, of this sheet or of the sheet named by data-fiche (same level).
function checkHints(html, file, errors) {
  const ex = (html.match(/class="exercice"/g) || []).length,
    hints = (html.match(/class="indice"/g) || []).length
  if (hints !== ex)
    errors.push(
      'Chaque corrigé doit être précédé de son encadré <div class="indice"> : ' +
        ex +
        ' exercices, ' +
        hints +
        ' encadrés indice'
    )
  const order = (html.split('class="corriges"')[1] || '').match(/class="(indice|corrige)"/g) || []
  if (hints && order.some((c, i) => c !== (i % 2 ? 'class="corrige"' : 'class="indice"')))
    errors.push('Ordre attendu dans les corrigés : indice 1, corrigé 1, indice 2, corrigé 2…')
  const own = sections(html)
  for (const m of html.matchAll(/<li\b([^>]*)>/g)) {
    const sec = m[1].match(/data-sec="([^"]*)"/),
      other = m[1].match(/data-fiche="([^"]*)"/)
    if (!sec && !other) continue
    if (!sec) {
      errors.push('data-fiche sans data-sec : ' + m[0])
      continue
    }
    let list = own
    if (other) {
      const target = path.join(path.dirname(file), other[1] + '.html')
      if (!fs.existsSync(target)) {
        errors.push('data-fiche="' + other[1] + '" : fiche introuvable dans ce niveau')
        continue
      }
      list = sections(fs.readFileSync(target, 'utf8'))
    }
    if (!list[sec[1]])
      errors.push(
        'data-sec="' +
          sec[1] +
          '"' +
          (other ? ' (fiche ' + other[1] + ')' : '') +
          ' : pas de partie « ' +
          sec[1] +
          '. … » dans le cours'
      )
  }
}
// PDF: numbered sections get an anchor, each referenced hint a link to it (or the name of the other sheet).
function linkHints(body, file) {
  body = body.replace(/<h2>(\s*(\d+)\.)/g, '<h2 id="sec-$2">$1')
  return body.replace(/<li\b([^>]*\bdata-sec="(\d+)"[^>]*)>([\s\S]*?)<\/li>/g, (m, attrs, n, inner) => {
    const other = attrs.match(/data-fiche="([^"]*)"/)
    if (!other) return '<li' + attrs + '>' + inner + ' <a class="voir" href="#sec-' + n + '">cours § ' + n + '</a></li>'
    const target = path.join(path.dirname(file), other[1] + '.html')
    return (
      '<li' +
      attrs +
      '>' +
      inner +
      ' <span class="voir">fiche « ' +
      (fs.existsSync(target) ? ficheTitle(target) : other[1]) +
      ' », § ' +
      n +
      '</span></li>'
    )
  })
}

function readFiche(file) {
  const rel = path.relative(sources, file),
    niveau = rel.split(path.sep)[0],
    conf = niveaux[niveau]
  const errors = [],
    warnings = []
  if (!conf) errors.push('Dossier de niveau inconnu : ' + niveau + ' (voir tools/fiches/niveaux.json)')
  const html = fs.readFileSync(file, 'utf8')
  checkTags(html, errors)
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/g) || []
  if (h1.length !== 1) errors.push('Il faut exactement un <h1> (titre du chapitre), trouvé : ' + h1.length)
  const title = h1[0]
    ? h1[0]
        .replace(/<[^>]+>/g, '')
        .replace(/\$([^$]*)\$/g, '$1')
        .replace(/\s+/g, ' ')
        .trim()
    : path.basename(file, '.html')
  if (conf && conf.exercices !== false) {
    const ex = (html.match(/class="exercice"/g) || []).length,
      co = (html.match(/class="corrige"/g) || []).length
    if (ex < 3) errors.push('Il faut au moins 3 exercices (<div class="exercice">), trouvé : ' + ex)
    if (co !== ex)
      errors.push(
        'Chaque exercice doit avoir son corrigé (<div class="corrige">) : ' + ex + ' exercices, ' + co + ' corrigés'
      )
    if (!html.includes('class="exercices"')) errors.push('Section <section class="exercices"> absente')
    if (!html.includes('class="corriges"')) errors.push('Section <section class="corriges"> absente')
    checkHints(html, file, errors)
    const cours = html.split('class="exercices"')[0].replace(/<[^>]+>/g, '')
    if (cours.length < 2500) warnings.push('Partie cours courte (' + cours.length + ' caractères)')
  }
  if (/<script|<style|<link|<img|https?:\/\/(?!www\.w3\.org)/i.test(html))
    errors.push('Pas de <script>, <style>, <link>, <img> ni d’URL externe dans une fiche.')
  const body = linkHints(renderMath(html, errors), file)
  return { file, rel, niveau, conf, title, body, errors, warnings }
}

function listFiches(args) {
  const all = []
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) walk(p)
      else if (e.name.endsWith('.html')) all.push(p)
    }
  }
  const targets = args.length ? args.map(a => path.resolve(sources, a)) : [sources]
  for (const t of targets) {
    if (!fs.existsSync(t)) throw Error('Introuvable : ' + t)
    fs.statSync(t).isDirectory() ? walk(t) : all.push(t)
  }
  return all.sort()
}

module.exports = { root, sources, readFiche, listFiches, niveaux, sections }
