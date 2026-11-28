/**
 * Neon Function "projects": a public, read-only JSON API for the book shelf,
 * running next to the database. The static site can call it directly instead
 * of the Payload server (same shape as window.PROJECTS in assets/js/data.js).
 *   GET /            -> all projects, front of the shelf first
 *   GET /:slug       -> one project
 * DATABASE_URL (pooled) is injected by Neon on deploy.
 */
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { Pool } from 'pg'
import { attachDatabasePool } from '@neon/functions'

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
attachDatabasePool(pool)

const SELECT = `
  SELECT p.slug, p.name, p."order"::int AS "order", p.year, p.industry, p.summary,
         json_build_object('bg', p.box_bg, 'fg', p.box_fg, 'accent', p.box_accent, 'motif', p.box_motif) AS box,
         COALESCE((SELECT json_agg(t.tag ORDER BY t._order) FROM projects_tags t WHERE t._parent_id = p.id), '[]') AS tags
  FROM projects p`

const app = new Hono()
app.use('*', cors({ origin: '*', allowMethods: ['GET'] }))
app.get('/', async (c) => {
  const { rows } = await pool.query(`${SELECT} ORDER BY p."order", p.id`)
  c.header('Cache-Control', 'public, max-age=60')
  return c.json({ projects: rows })
})
app.get('/:slug', async (c) => {
  const { rows } = await pool.query(`${SELECT} WHERE p.slug = $1`, [c.req.param('slug')])
  return rows[0] ? c.json(rows[0]) : c.json({ error: 'Not found' }, 404)
})

export default app
