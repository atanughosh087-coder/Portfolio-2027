import { createNeonAuth } from '@neon/auth/next/server'

/**
 * Neon Auth (Managed Better Auth) for site visitors and future members-only
 * features. Payload keeps its own login for the /admin editors; the two are
 * independent. NEON_AUTH_BASE_URL comes from `neon env pull`;
 * NEON_AUTH_COOKIE_SECRET is app config (32+ chars, generate with
 * `openssl rand -base64 32`).
 */
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
})

/** Returns the signed-in user or null. */
export async function currentUser() {
  const { data: session } = await auth.getSession()
  return session?.user ?? null
}
