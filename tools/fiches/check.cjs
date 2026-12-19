// node tools/fiches/check.cjs [niveau ou fichier relatif à Fiches de cours/_sources]
// Vérifie la structure et toutes les formules LaTeX des fiches, sans générer de PDF.
const { readFiche, listFiches } = require('./rendu.cjs')
let bad = 0
const files = listFiches(process.argv.slice(2))
for (const f of files) {
  const r = readFiche(f)
  if (r.errors.length) {
    bad++
    console.log('✗ ' + r.rel + '\n   ' + r.errors.join('\n   '))
  } else console.log('✓ ' + r.rel + ' — ' + r.title + (r.warnings.length ? '  (' + r.warnings.join(' ; ') + ')' : ''))
}
console.log('\n' + files.length + ' fiche(s), ' + bad + ' en erreur')
process.exit(bad ? 1 : 0)
