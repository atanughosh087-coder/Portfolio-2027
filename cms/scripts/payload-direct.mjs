// Runs a Payload CLI command against the DIRECT (unpooled) Neon connection.
// Migrations need a session-level connection; the pooled URL goes through
// PgBouncer in transaction mode. Usage: node scripts/payload-direct.mjs migrate
import nextEnv from '@next/env'
import { spawnSync } from 'node:child_process'

nextEnv.loadEnvConfig(process.cwd())
if (!process.env.DATABASE_URL_UNPOOLED) {
  console.error('DATABASE_URL_UNPOOLED is not set. Run `neon env pull` first.')
  process.exit(1)
}
const env = { ...process.env, DATABASE_URL: process.env.DATABASE_URL_UNPOOLED, NODE_OPTIONS: '--no-deprecation' }
const r = spawnSync('npx', ['payload', ...process.argv.slice(2)], { stdio: 'inherit', env })
process.exit(r.status ?? 1)
