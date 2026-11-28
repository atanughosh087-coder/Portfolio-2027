/**
 * Seeds the Projects collection from the site's static data
 * (../assets/js/data.js). Safe to re-run: existing slugs are updated.
 *   npm run seed
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import vm from 'vm'

const file = path.resolve(process.cwd(), '../assets/js/data.js')
const sandbox: { window: Record<string, unknown> } = { window: {} }
vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox)
type P = { slug: string; name: string; order: number; year?: string; industry: string; tags?: string[]; summary?: string;
  box: { bg: string; fg: string; accent: string; motif: string } }
const projects = sandbox.window.PROJECTS as P[]

const payload = await getPayload({ config })
for (const p of projects) {
  const data = { name: p.name, slug: p.slug, order: p.order, year: p.year, industry: p.industry,
    tags: (p.tags || []).map((tag) => ({ tag })), summary: p.summary,
    box: { ...p.box, motif: p.box.motif as 'sun' | 'rings' | 'stripes' | 'grid' | 'arch' | 'waves' } }
  const found = await payload.find({ collection: 'projects', where: { slug: { equals: p.slug } }, limit: 1 })
  if (found.docs[0]) await payload.update({ collection: 'projects', id: found.docs[0].id, data })
  else await payload.create({ collection: 'projects', data })
  payload.logger.info(`seeded ${p.slug}`)
}
process.exit(0)
