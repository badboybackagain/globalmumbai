import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Calendar, FileSpreadsheet, Filter, Lock, LogOut, RefreshCw, Search } from 'lucide-react'

type LeadStatus = 'Pending' | 'Contacted' | 'Site Visit' | 'Converted' | 'Not Interested'

const LEAD_STATUSES: LeadStatus[] = ['Pending', 'Contacted', 'Site Visit', 'Converted', 'Not Interested']

interface Lead {
  id: string
  created_at: string
  name: string
  phone: string
  config: string
  source: string
  reference_id: string
  page_url: string
  status?: LeadStatus
}

const AUTH_KEY = 'submissions_password'

const formatDate = (iso?: string) => {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

// Stop spreadsheet apps from executing cells that start with = + - @
const safeCell = (v: unknown) => {
  const s = String(v ?? '')
  return /^[=+\-@]/.test(s) ? `'${s}` : s
}

export const Submissions: React.FC = () => {
  const [password, setPassword] = useState(() => sessionStorage.getItem(AUTH_KEY) || '')
  const [input, setInput] = useState('')
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [configFilter, setConfigFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest')

  const logout = useCallback((message = '') => {
    sessionStorage.removeItem(AUTH_KEY)
    setPassword('')
    setLeads([])
    setError(message)
  }, [])

  const fetchLeads = useCallback(
    async (pw: string) => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/leads', { headers: { 'x-submissions-password': pw } })
        if (res.status === 401) return logout('Incorrect password.')
        if (res.status === 503) return logout('SUBMISSIONS_PASSWORD is not set on the server.')
        if (!res.ok) throw new Error()
        setLeads((await res.json()).leads || [])
        sessionStorage.setItem(AUTH_KEY, pw)
        setPassword(pw)
      } catch {
        setError('Could not load submissions from the server.')
      } finally {
        setLoading(false)
      }
    },
    [logout]
  )

  useEffect(() => {
    document.title = 'Submissions | Global Navi Mumbai'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    if (password) fetchLeads(password)
    return () => {
      meta.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const configs = useMemo(() => ['All', ...new Set(leads.map((l) => l.config).filter(Boolean))], [leads])

  const filtered = useMemo(() => {
    const term = search.toLowerCase()
    return leads
      .filter(
        (l) =>
          (!term || l.name?.toLowerCase().includes(term) || l.phone?.includes(term)) &&
          (configFilter === 'All' || l.config === configFilter)
      )
      .sort((a, b) => {
        const diff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        return sortBy === 'newest' ? diff : -diff
      })
  }, [leads, search, configFilter, sortBy])

  const updateStatus = async (id: string, nextStatus: LeadStatus) => {
    const prev = leads
    setLeads((curr) => curr.map((l) => (l.id === id ? { ...l, status: nextStatus } : l)))
    setError('')
    try {
      const res = await fetch('/api/leads', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-submissions-password': password,
        },
        body: JSON.stringify({ id, status: nextStatus }),
      })
      if (res.status === 401) return logout('Incorrect password.')
      if (!res.ok) throw new Error()
    } catch {
      setLeads(prev)
      setError('Could not update lead status on the server.')
    }
  }

  const exportCsv = () => {
    if (!filtered.length) return
    const headers = ['ID', 'Date & Time (IST)', 'Name', 'Phone', 'Interested In', 'Form', 'Status']
    const rows = filtered.map((l) => [
      l.id,
      formatDate(l.created_at),
      l.name,
      l.phone ? `\t${l.phone}` : '',
      l.config,
      l.source,
      l.status || 'Pending',
    ])
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${safeCell(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `global-navi-mumbai-submissions-${new Date().toISOString().replace(/[:.]/g, '-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!password) {
    return (
      <div className="sub-login">
        <form
          className="sub-login-card"
          onSubmit={(e) => {
            e.preventDefault()
            fetchLeads(input)
          }}
        >
          <div className="sub-lock">
            <Lock size={28} />
          </div>
          <h1>Secure Submissions</h1>
          <p>Access restricted. Please enter the password.</p>
          <input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Password"
            autoFocus
            required
          />
          {error && <span className="sub-error">{error}</span>}
          <button type="submit" disabled={loading}>
            {loading ? 'Checking…' : 'Unlock Dashboard'}
          </button>
        </form>
        <SubStyles />
      </div>
    )
  }

  const count = (re: RegExp) => leads.filter((l) => re.test(l.config)).length

  return (
    <div className="sub-page">
      <header className="sub-header">
        <div className="sub-brand">
          <strong>Global Navi Mumbai</strong>
          <span>Dashboard</span>
        </div>
        <div className="sub-actions">
          <button className="sub-icon-btn" onClick={() => fetchLeads(password)} disabled={loading} title="Refresh">
            <RefreshCw size={18} className={loading ? 'sub-spin' : ''} />
          </button>
          <button className="sub-exit" onClick={() => logout()}>
            <LogOut size={16} /> Exit
          </button>
        </div>
      </header>

      <main className="sub-main">
        {error && <div className="sub-banner">{error}</div>}

        <div className="sub-cards">
          <div className="sub-card">
            <span>Total Submissions</span>
            <strong>{loading ? '…' : leads.length}</strong>
          </div>
          <div className="sub-card sub-card-red">
            <span>1 BHK Enquiries</span>
            <strong>{loading ? '…' : count(/^1 BHK/i)}</strong>
          </div>
          <div className="sub-card sub-card-dark">
            <span>2 BHK Enquiries</span>
            <strong>{loading ? '…' : count(/^2 BHK/i)}</strong>
          </div>
        </div>

        <div className="sub-toolbar">
          <div className="sub-filters">
            <label className="sub-field sub-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search name or phone…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label className="sub-field">
              <select value={configFilter} onChange={(e) => setConfigFilter(e.target.value)}>
                {configs.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Interests' : c}
                  </option>
                ))}
              </select>
              <Filter size={16} />
            </label>
            <label className="sub-field">
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
              <Calendar size={16} />
            </label>
          </div>
          <button className="sub-export" onClick={exportCsv}>
            <FileSpreadsheet size={16} /> Export to CSV
          </button>
        </div>

        <div className="sub-table-wrap">
          <div className="sub-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Timestamp (IST)</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Interested In</th>
                  <th>Form</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="sub-empty">Loading submissions…</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="sub-empty">No matching submissions found.</td>
                  </tr>
                ) : (
                  filtered.map((l) => {
                    const st: LeadStatus = l.status || 'Pending'
                    const stClass = st.toLowerCase().replace(/\s+/g, '-')
                    return (
                      <tr key={l.id}>
                        <td className="nowrap">{formatDate(l.created_at)}</td>
                        <td className="sub-name">{l.name}</td>
                        <td className="mono">{l.phone}</td>
                        <td>
                          <span className="sub-pill">{l.config || '-'}</span>
                        </td>
                        <td className="nowrap">{l.source || '-'}</td>
                        <td>
                          <select
                            aria-label={`Status for ${l.name}`}
                            className={`sub-status sub-status-${stClass}`}
                            value={st}
                            onChange={(e) => updateStatus(l.id, e.target.value as LeadStatus)}
                          >
                            {LEAD_STATUSES.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="sub-table-foot">
            Showing {filtered.length} of {leads.length} leads
          </div>
        </div>
      </main>
      <SubStyles />
    </div>
  )
}

const SubStyles: React.FC = () => (
  <style>{`
    .sub-login { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; background: #1B342C; }
    .sub-login-card { width: 100%; max-width: 26rem; background: #FFFFFF; padding: 2.5rem 2rem; display: flex; flex-direction: column; gap: 0.9rem; text-align: center; }
    .sub-lock { align-self: center; padding: 0.9rem; border-radius: 999px; background: rgba(230, 44, 47, 0.1); color: #E62C2F; }
    .sub-login-card h1 { font-size: 1.7rem; color: #1B332C; }
    .sub-login-card p { color: #6B7C73; font-size: 0.9rem; }
    .sub-login-card input { padding: 0.85rem 1rem; border: 1px solid #D5DBD8; font: inherit; text-align: center; outline: none; }
    .sub-login-card input:focus { border-color: #E62C2F; }
    .sub-login-card button { padding: 0.9rem; border: 0; background: #E62C2F; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
    .sub-login-card button:disabled { opacity: 0.6; }
    .sub-error { color: #E62C2F; font-size: 0.85rem; }

    .sub-page { min-height: 100vh; background: #F5F4E9; color: #1B332C; display: flex; flex-direction: column; }
    .sub-header { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; padding: 1rem clamp(1rem, 4vw, 3rem); background: rgba(255,255,255,0.9); backdrop-filter: blur(8px); border-bottom: 1px solid rgba(27,51,44,0.08); }
    .sub-brand { display: flex; align-items: center; gap: 0.9rem; }
    .sub-brand strong { font-family: var(--font-heading); font-weight: 900; font-size: 1.3rem; }
    .sub-brand span { padding: 0.2rem 0.7rem; border-radius: 999px; background: rgba(230,44,47,0.1); color: #E62C2F; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
    .sub-actions { display: flex; align-items: center; gap: 0.6rem; }
    .sub-icon-btn { border: 0; background: transparent; padding: 0.6rem; border-radius: 999px; cursor: pointer; color: inherit; }
    .sub-icon-btn:hover { background: rgba(27,51,44,0.08); }
    .sub-exit { display: flex; align-items: center; gap: 0.5rem; padding: 0.55rem 1.1rem; border-radius: 999px; border: 1px solid rgba(27,51,44,0.15); background: transparent; font: inherit; font-weight: 600; cursor: pointer; color: inherit; }
    .sub-exit:hover { background: #1B332C; color: #fff; }
    .sub-spin { animation: sub-spin 1s linear infinite; }
    @keyframes sub-spin { to { transform: rotate(360deg); } }

    .sub-main { flex: 1; padding: 2rem clamp(1rem, 4vw, 3rem); display: flex; flex-direction: column; gap: 1.5rem; }
    .sub-banner { padding: 0.8rem 1rem; background: #FFF0EE; color: #C53421; border-left: 4px solid #E62C2F; font-size: 0.9rem; }
    .sub-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; }
    .sub-card { background: #fff; padding: 1.3rem 1.5rem; display: flex; flex-direction: column; border-left: 4px solid transparent; }
    .sub-card span { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: #6B7C73; font-weight: 700; }
    .sub-card strong { font-family: var(--font-heading); font-weight: 900; font-size: 2.6rem; line-height: 1.2; }
    .sub-card-red { border-left-color: #E62C2F; } .sub-card-red strong { color: #E62C2F; }
    .sub-card-dark { border-left-color: #1B332C; }

    .sub-toolbar { background: #fff; padding: 1rem; display: flex; flex-wrap: wrap; gap: 1rem; justify-content: space-between; align-items: center; }
    .sub-filters { display: flex; flex-wrap: wrap; gap: 0.75rem; flex: 1; }
    .sub-field { position: relative; display: flex; align-items: center; }
    .sub-field svg { position: absolute; color: #8E9E96; pointer-events: none; }
    .sub-field input, .sub-field select { appearance: none; padding: 0.7rem 2.4rem 0.7rem 1rem; border: 1px solid #E8E5D8; background: #FAF9F5; font: inherit; font-size: 0.9rem; outline: none; min-width: 10rem; }
    .sub-field select + svg { right: 0.8rem; }
    .sub-search { flex: 1; min-width: 14rem; }
    .sub-search svg { left: 0.8rem; }
    .sub-search input { width: 100%; padding-left: 2.4rem; }
    .sub-field input:focus, .sub-field select:focus { border-color: #E62C2F; background: #fff; }
    .sub-export { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.4rem; border: 0; background: #1B332C; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
    .sub-export:hover { background: #103323; }

    .sub-table-wrap { background: #fff; display: flex; flex-direction: column; }
    .sub-table-scroll { overflow-x: auto; }
    .sub-table-wrap table { width: 100%; border-collapse: collapse; text-align: left; font-size: 0.88rem; }
    .sub-table-wrap th { padding: 0.9rem 1.2rem; background: #FAF9F5; font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.08em; color: #6B7C73; border-bottom: 1px solid #E8E5D8; }
    .sub-table-wrap td { padding: 0.9rem 1.2rem; border-bottom: 1px solid #F0EEE3; color: #3D4F46; }
    .sub-table-wrap tbody tr:hover { background: #FAF9F5; }
    .nowrap { white-space: nowrap; }
    .mono { font-family: ui-monospace, Menlo, monospace; font-size: 0.8rem; }
    .sub-name { font-weight: 700; color: #1B332C; }
    .sub-pill { display: inline-block; padding: 0.15rem 0.7rem; border-radius: 999px; background: rgba(27,51,44,0.08); font-size: 0.78rem; font-weight: 700; white-space: nowrap; }
    .sub-status { padding: 0.35rem 0.65rem; border-radius: 999px; border: 1px solid #D5DBD8; font: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer; outline: none; }
    .sub-status-pending { background: #FFF6E5; color: #9A6700; border-color: #F3D497; }
    .sub-status-contacted { background: #EBF5FF; color: #1C3D86; border-color: #B8D8FA; }
    .sub-status-site-visit { background: #F1ECFF; color: #5B34B5; border-color: #D4C5FA; }
    .sub-status-converted { background: #E8F7EE; color: #17663A; border-color: #AEE3C4; }
    .sub-status-not-interested { background: #FBECEC; color: #B42318; border-color: #F2B8B5; }
    .sub-empty { text-align: center; padding: 4rem 1rem !important; color: #8E9E96 !important; }
    .sub-table-foot { padding: 0.9rem 1.2rem; border-top: 1px solid #E8E5D8; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: #6B7C73; font-weight: 700; }
  `}</style>
)
