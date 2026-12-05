// Copies _shared/lib and _shared/public/assets into every Persian template listed in templates.json.
// Run after editing anything in _shared:  node scripts/sync-shared.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const { templates } = JSON.parse(fs.readFileSync(path.join(root, 'templates.json'), 'utf8'))
for (const t of templates.filter((x) => x.shared)) {
  const dir = path.join(root, t.id)
  fs.cpSync(path.join(root, '_shared/lib'), path.join(dir, 'lib'), { recursive: true })
  fs.cpSync(path.join(root, '_shared/public/assets'), path.join(dir, 'public/assets'), { recursive: true })
  console.log('synced', t.id)
}
