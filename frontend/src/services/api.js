import axios from 'axios'

// Where the Laravel API lives. Override with VITE_API_URL in frontend/.env.
// In production the app calls the API on its own origin: Vercel proxies
// /api and /sanctum to the Render API (see frontend/vercel.json), which keeps
// the session cookie first-party so Sanctum works without SameSite=None.
const configuredUrl = import.meta.env.VITE_API_URL
export const API_URL = configuredUrl ?? (import.meta.env.PROD ? '' : 'http://localhost:8001')

/**
 * Shared Axios instance for every API call.
 *
 * withCredentials  -> send/receive the HttpOnly session cookie.
 * withXSRFToken    -> read the XSRF-TOKEN cookie and send it as the
 *                     X-XSRF-TOKEN header (Laravel's CSRF protection).
 *
 * Note: the auth token is NEVER stored in JavaScript or localStorage —
 * the cookie is HttpOnly, so scripts (and XSS) cannot read it.
 */
const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
  withXSRFToken: true,
  headers: { Accept: 'application/json' },
})

/**
 * Laravel requires a CSRF cookie before any state-changing request
 * (login, register, POST/PUT/DELETE). Call this first.
 */
export async function ensureCsrfCookie() {
  await axios.get(`${API_URL}/sanctum/csrf-cookie`, { withCredentials: true })
}

export default api
