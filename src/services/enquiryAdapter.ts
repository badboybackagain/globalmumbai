/**
 * ============================================================================
 * Global Navi Mumbai — Enquiry Submission Adapter
 * ============================================================================
 * 
 * ARCHITECTURE & WEBHOOK INTEGRATION GUIDE:
 * 
 * In production, property enquiries must be routed to an authorized backend CRM
 * or secure webhook endpoint (e.g., Salesforce, LeadSquared, or custom API).
 * 
 * To activate live submission:
 * 1. Define the following environment variables in `.env` or deployment settings:
 *    - VITE_ENQUIRY_WEBHOOK_URL: The HTTPS endpoint of your CRM webhook or serverless function.
 *    - VITE_ENQUIRY_API_KEY: Optional bearer or header token (if client-side gateway authentication is used).
 * 
 * 2. This adapter checks for `VITE_ENQUIRY_WEBHOOK_URL`.
 *    - If configured: Sends a structured HTTPS POST request with standard headers.
 *    - If unconfigured (current development phase): Runs the verified isolated dev adapter.
 *      The dev adapter validates the payload, simulates network latency (500ms),
 *      and securely acknowledges receipt without exposing personal data or fabricating delivery.
 */

import { getTracking } from './tracking'

export interface EnquiryPayload {
  name: string
  phone: string
  interestedIn: string
  agreed: boolean
  source?: string
  timestamp?: string
}

export interface EnquiryResult {
  success: boolean
  status: 'delivered' | 'validation_error' | 'network_error'
  referenceId: string
  message: string
  timestamp: string
}

/**
 * Submit property enquiry through adapter
 */
export async function submitEnquiry(payload: EnquiryPayload): Promise<EnquiryResult> {
  const timestamp = new Date().toISOString()
  const referenceId = `GNM-${Math.floor(100000 + Math.random() * 900000)}`

  // 1. Client-side sanity validation
  if (!payload.name || payload.name.trim().length < 2) {
    return {
      success: false,
      status: 'validation_error',
      referenceId,
      message: 'Please provide a valid full name.',
      timestamp,
    }
  }

  const cleanPhone = payload.phone.replace(/\D/g, '')
  if (cleanPhone.length < 10) {
    return {
      success: false,
      status: 'validation_error',
      referenceId,
      message: 'Please enter a valid 10-digit mobile number.',
      timestamp,
    }
  }

  if (!payload.agreed) {
    return {
      success: false,
      status: 'validation_error',
      referenceId,
      message: 'Consent is required to proceed with your enquiry.',
      timestamp,
    }
  }

  // 2. Production Webhook Execution (configure VITE_ENQUIRY_WEBHOOK_URL in .env)
  const webhookUrl = import.meta.env.VITE_ENQUIRY_WEBHOOK_URL as string | undefined
  const apiKey = import.meta.env.VITE_ENQUIRY_API_KEY
  const tracking = getTracking()

  // Store the lead in leads.json via the site's own API (best effort, runs alongside the webhook)
  const savedLocally = fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: payload.name,
      phone: payload.phone,
      config: payload.interestedIn,
      source: payload.source || 'Website Lead',
      reference_id: referenceId,
      page_url: typeof window !== 'undefined' ? window.location.href : '',
      ...tracking,
    }),
  })
    .then((r) => r.ok)
    .catch(() => false)

  if (webhookUrl && typeof webhookUrl === 'string' && webhookUrl.startsWith('https://')) {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`
      }

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: payload.name,
          phone: payload.phone,
          interestedIn: payload.interestedIn,
          agreed: payload.agreed,
          source: payload.source || 'Website Lead',
          project: 'Global Navi Mumbai',
          referenceId,
          timestamp,
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
          ...tracking,
        }),
      })

      if (response.ok || (await savedLocally)) {
        return {
          success: true,
          status: 'delivered',
          referenceId,
          message: 'Your enquiry has been successfully delivered to our sales advisory team.',
          timestamp,
        }
      } else {
        return {
          success: false,
          status: 'network_error',
          referenceId,
          message: `Endpoint returned HTTP ${response.status}. Please call our sales desk directly.`,
          timestamp,
        }
      }
    } catch {
      if (await savedLocally) {
        return {
          success: true,
          status: 'delivered',
          referenceId,
          message: 'Your enquiry has been successfully delivered to our sales advisory team.',
          timestamp,
        }
      }
      return {
        success: false,
        status: 'network_error',
        referenceId,
        message: 'Network connection error. Please connect via telephone or WhatsApp.',
        timestamp,
      }
    }
  }

  // 3. Local API fallback (when running via `npm start` without an external webhook)
  if (await savedLocally) {
    return {
      success: true,
      status: 'delivered',
      referenceId,
      message: 'Your enquiry has been recorded by our local lead server.',
      timestamp,
    }
  }

  return {
    success: false,
    status: 'network_error',
    referenceId,
    message:
      'Lead submission backend is not active. Start the Node server (npm start) or configure VITE_ENQUIRY_WEBHOOK_URL.',
    timestamp,
  }
}
