import { copyFileSync, readdirSync, renameSync, writeFileSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { init } from './model.mjs'

const s = init()
const assets = new Set([
  'icon.png',
  'icon-192.png',
  'manifest.webmanifest',
  ...s.items.flatMap((x) => [x.cover, ...(x.gallery || [])]),
  ...Object.values(s.people).map((p) => p.avatar),
])
for (const file of assets) copyFileSync(file, 'dist/' + file)
renameSync('dist/app.html', 'dist/index.html')
const html = readFileSync('dist/index.html', 'utf8').replace(
  '</body>',
  `<script>
 if ('serviceWorker' in navigator) {
   window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
 }
</script></body>`,
)
writeFileSync('dist/index.html', html)
const files = readdirSync('dist')
  .filter((f) => !f.startsWith('.'))
  .sort()
const digest = createHash('sha256')
for (const file of files) digest.update(file).update(readFileSync('dist/' + file))
const template = readFileSync('offline.js', 'utf8')
const rev = digest.update(template).digest('hex').slice(0, 12)
writeFileSync(
  'dist/sw.js',
  `const revision = '${rev}'\nconst assets = ${JSON.stringify(files)}\n` + template,
)
