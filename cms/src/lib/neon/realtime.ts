import { createRealtime, rawSql } from '@neon/realtime/server'

/** Database name taken from DATABASE_URL (e.g. "neondb"). */
const db = new URL(process.env.DATABASE_URL!).pathname.slice(1)

export const realtime = createRealtime({ secret: process.env.NEON_REALTIME_SECRET!, db })

export type LiveProject = { id: number; name: string; slug: string; order: string; industry: string; year: string | null }

/**
 * The shelf as a live query. Projects are public content, so the query has no
 * user parameter. Read-only and deterministic, as Realtime requires.
 */
export const shelfQuery = () =>
  rawSql<LiveProject>(
    'SELECT id, name, slug, "order", industry, year FROM projects ORDER BY "order", id',
  )
