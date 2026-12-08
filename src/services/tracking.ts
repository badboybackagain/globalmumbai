// Captures ad-campaign parameters from the landing URL so they travel with the lead,
// even if the visitor browses around before submitting the form.
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'gclid'] as const
const STORE = 'kh_tracking'

export type Tracking = Partial<Record<(typeof KEYS)[number], string>>

export function captureTracking() {
  try {
    const params = new URLSearchParams(window.location.search)
    const found: Tracking = {}
    for (const k of KEYS) {
      const v = params.get(k)
      if (v) found[k] = v
    }
    // Only overwrite when this visit actually carries campaign data (last click wins).
    if (Object.keys(found).length) localStorage.setItem(STORE, JSON.stringify(found))
  } catch {
    // storage blocked: tracking is best-effort
  }
}

export function getTracking(): Tracking {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}')
  } catch {
    return {}
  }
}
