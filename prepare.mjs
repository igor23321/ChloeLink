import { copyFileSync, readdirSync, renameSync } from 'node:fs'
renameSync('dist/app.html', 'dist/index.html')
for (const f of readdirSync('.')) if (/\.(png|webp|webmanifest)$/.test(f)) copyFileSync(f, 'dist/' + f)
