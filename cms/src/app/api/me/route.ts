// Protected: who is signed in with Neon Auth.
import { currentUser } from '@/lib/neon/auth'

export async function GET() {
  const user = await currentUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  return Response.json({ id: user.id, email: user.email, name: user.name })
}
