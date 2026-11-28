// Proxies Better Auth client calls (sign-up, sign-in, session, sign-out…) to Neon Auth.
import { auth } from '@/lib/neon/auth'

export const { GET, POST, PUT, DELETE, PATCH } = auth.handler()
