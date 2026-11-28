// AI Gateway: drafts a one-line book summary for a project. Signed-in editors
// only (Neon Auth session required), because every call spends gateway credits.
import { neon } from '@neon/ai-sdk-provider'
import { generateText } from 'ai'
import { getPayload } from 'payload'
import config from '@payload-config'
import { currentUser } from '@/lib/neon/auth'

export async function POST(req: Request) {
  const user = await currentUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug } = (await req.json().catch(() => ({}))) as { slug?: string }
  if (!slug || typeof slug !== 'string') return Response.json({ error: 'slug required' }, { status: 400 })

  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, limit: 1 })
  const p = docs[0]
  if (!p) return Response.json({ error: 'Not found' }, { status: 404 })

  try {
    const { text } = await generateText({
      model: neon(process.env.AI_SUMMARY_MODEL || 'gpt-5-mini'),
      prompt: `Write one calm, specific sentence (max 22 words) for a portfolio book cover. Client: ${p.name}. Industry: ${p.industry}. Work: ${(p.tags || []).map((t) => t.tag).join(', ')}. No hype words.`,
    })
    return Response.json({ slug, summary: text.trim() })
  } catch (e) {
    const err = e as { statusCode?: number; message?: string; responseBody?: string }
    return Response.json({ error: 'AI Gateway request failed', status: err.statusCode, detail: err.responseBody || err.message }, { status: 502 })
  }
}
