// Returns a sealed live query for the project shelf. The site subscribes with
// @neon/realtime/client against NEON_REALTIME_URL and re-POSTs here to renew.
import { realtime, shelfQuery } from '@/lib/neon/realtime'

export async function POST() {
  return Response.json(await realtime.seal({ query: shelfQuery() }))
}
