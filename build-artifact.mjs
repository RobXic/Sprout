// Bundles the artifact build into one HTML file (body content only; the host adds the document skeleton).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'

const dir = 'dist-artifact/assets/'
const files = readdirSync(dir)
const js = files
  .filter((f) => f.endsWith('.js'))
  .map((f) => readFileSync(dir + f, 'utf8'))
  .join('\n')
  .replace(/<\/script/gi, '<\\/script')
const css = files
  .filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync(dir + f, 'utf8'))
  .join('\n')
const favicon = encodeURIComponent(readFileSync('public/favicon.svg', 'utf8'))

const out = `<title>Sprout</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${favicon}">
<style>${css}</style>
<div id="root"></div>
<script type="module">${js}</script>
`
writeFileSync('sprout-app.html', out)
console.log('sprout-app.html', (out.length / 1024).toFixed(1) + ' KB')
