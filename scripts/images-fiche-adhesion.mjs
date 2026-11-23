// Images de la fiche d'adhésion PDF (public/pdf/), en couleur et en noir et blanc (« -nb »).
//   node scripts/images-fiche-adhesion.mjs
// pdf-lib n'accepte pas le SVG : logos et icônes sont photographiés par Chrome (~/.claude/tools/browser).
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'

const pub = path.resolve('public')
const b64 = f => fs.readFileSync(path.join(pub, f)).toString('base64')
const logo = fs.readFileSync(path.join(pub, 'logo-pactes.svg'), 'utf8').replace(/<text\b[\s\S]*?<\/text>/, '')
const fonte = b64('fonts/poppins-latin-800.woff2')
const icone = (n, c) => 'data:image/svg+xml;base64,' + Buffer.from(fs.readFileSync(path.join(pub, `icons/ludo-${n}.svg`), 'utf8').replaceAll('#000', c)).toString('base64')
const mot = nb => [['P', '#12653C'], ['A', '#2762A1'], ['C', '#E75A19'], ['T', '#772D87'], ['E', '#AC1B59'], ['S', '#CD1A1E']]
  .map(([l, c]) => `<i style="color:${nb ? '#0f172a' : c}">${l}</i>`).join('')
const gris = nb => (nb ? 'filter:grayscale(1);' : '')

const cibles = nb => [
  ['logo-pactes', `<div style="width:400px;text-align:center;line-height:1"><img style="width:100%;display:block;${gris(nb)}" src="data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}"><div style="font:800 74px/1 P;margin-top:4px">${mot(nb)}</div></div>`, 400],
  ['logo-feuille', `<img style="display:block;width:220px;${gris(nb)}" src="data:image/svg+xml;base64,${b64('logo-feuille.svg')}">`, 220],
  ['icone-adherent', `<img style="display:block;width:120px" src="${icone('carte-adherent', nb ? '#0f172a' : '#1a5f7a')}">`, 120],
  ['icone-reglement', `<img style="display:block;width:120px" src="${icone('tirelire', nb ? '#0f172a' : '#1a5f7a')}">`, 120],
  ['icone-tarifs', `<img style="display:block;width:120px" src="${icone('cotisation', nb ? '#0f172a' : '#1a5f7a')}">`, 120],
]

const require = createRequire(path.join(os.homedir(), '.claude/tools/browser/package.json'))
const { chromium } = require('playwright-core')
const navigateur = await chromium.launch({ channel: 'chrome' })
for (const nb of [false, true]) {
  for (const [nom, html, largeur] of cibles(nb)) {
    const page = await navigateur.newPage({ viewport: { width: largeur, height: 500 }, deviceScaleFactor: 1 })
    await page.setContent(`<!doctype html><style>@font-face{font-family:P;font-weight:800;src:url(data:font/woff2;base64,${fonte})}html,body{margin:0;background:transparent}i{font-style:normal}</style><div id="c" style="display:inline-block">${html}</div>`, { waitUntil: 'load' })
    await page.evaluate(() => globalThis.document.fonts.ready)
    await page.locator('#c').screenshot({ path: path.join(pub, 'pdf', `${nom}${nb ? '-nb' : ''}.png`), omitBackground: true })
    await page.close()
  }
}
await navigateur.close()
