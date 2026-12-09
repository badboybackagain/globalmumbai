import { randomUUID, timingSafeEqual } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

// leads.json lives next to the project root and is git-ignored.
const LEADS_FILE = resolve(process.env.LEADS_FILE || 'leads.json')
const MAX_BODY = 10_000
const MAX_FIELD = 300
const ALLOWED_STATUSES = ['Pending', 'Contacted', 'Site Visit', 'Converted', 'Not Interested']

const FIELDS = [
  'name',
  'phone',
  'config',
  'source',
  'reference_id',
  'page_url',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'gclid',
]

let writeQueue = Promise.resolve()

async function readLeads() {
  if (!existsSync(LEADS_FILE)) return []
  const raw = await readFile(LEADS_FILE, 'utf8')
  return raw.trim() ? JSON.parse(raw) : []
}

// Serialised, atomic append so concurrent submissions never corrupt the file.
function appendLead(lead) {
  const job = writeQueue.then(async () => {
    const leads = await readLeads()
    leads.push(lead)
    const tmp = `${LEADS_FILE}.tmp`
    await writeFile(tmp, JSON.stringify(leads, null, 2))
    await rename(tmp, LEADS_FILE)
  })
  writeQueue = job.catch(() => undefined)
  return job
}

function updateLeadStatus(id, status) {
  let found = false
  const job = writeQueue.then(async () => {
    const leads = await readLeads()
    const target = leads.find((l) => l.id === id)
    if (!target) return
    target.status = status
    found = true
    const tmp = `${LEADS_FILE}.tmp`
    await writeFile(tmp, JSON.stringify(leads, null, 2))
    await rename(tmp, LEADS_FILE)
  })
  writeQueue = job.catch(() => undefined)
  return job.then(() => found)
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}

function readBody(req) {
  return new Promise((ok, fail) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BODY) {
        fail(new Error('too large'))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => ok(Buffer.concat(chunks).toString('utf8')))
    req.on('error', fail)
  })
}

function passwordOk(req) {
  const expected = process.env.SUBMISSIONS_PASSWORD
  if (!expected) return 'unset'
  const given = String(req.headers['x-submissions-password'] || '')
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b) ? 'ok' : 'bad'
}

/** Handles /api/leads. Returns true when the request was answered. */
export async function handleLeadsApi(req, res) {
  const path = (req.url || '').split('?')[0]
  if (path !== '/api/leads') return false

  try {
    if (req.method === 'POST') {
      const body = JSON.parse(await readBody(req))
      const lead = {
        id: randomUUID(),
        created_at: new Date().toISOString(),
        status: 'Pending',
      }
      for (const f of FIELDS) lead[f] = String(body?.[f] ?? '').slice(0, MAX_FIELD)
      if (lead.name.trim().length < 2 || lead.phone.replace(/\D/g, '').length < 10) {
        send(res, 400, { error: 'Invalid name or phone' })
        return true
      }
      await appendLead(lead)
      send(res, 201, { ok: true, id: lead.id })
      return true
    }

    if (req.method === 'GET') {
      const auth = passwordOk(req)
      if (auth === 'unset') {
        send(res, 503, { error: 'SUBMISSIONS_PASSWORD is not configured on the server' })
      } else if (auth === 'bad') {
        send(res, 401, { error: 'Unauthorized' })
      } else {
        send(res, 200, { leads: await readLeads() })
      }
      return true
    }

    if (req.method === 'PATCH') {
      const auth = passwordOk(req)
      if (auth === 'unset') {
        send(res, 503, { error: 'SUBMISSIONS_PASSWORD is not configured on the server' })
        return true
      }
      if (auth === 'bad') {
        send(res, 401, { error: 'Unauthorized' })
        return true
      }
      const body = JSON.parse(await readBody(req))
      const id = String(body?.id || '')
      const status = String(body?.status || '')
      if (!id || !ALLOWED_STATUSES.includes(status)) {
        send(res, 400, { error: 'Invalid lead id or status' })
        return true
      }
      const updated = await updateLeadStatus(id, status)
      if (!updated) {
        send(res, 404, { error: 'Lead not found' })
        return true
      }
      send(res, 200, { ok: true, id, status })
      return true
    }

    send(res, 405, { error: 'Method not allowed' })
  } catch {
    send(res, 500, { error: 'Server error' })
  }
  return true
}
