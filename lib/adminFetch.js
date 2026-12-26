// Client-side fetch for admin write calls. If the server says the session is
// gone (401), it tells the admin page to show the PIN screen again and throws,
// so the caller's error handling shows a message instead of failing silently.
export const ADMIN_LOGGED_OUT_EVENT = 'elw-admin-logged-out'

export async function adminFetch(url, options = {}) {
  const res = await fetch(url, { credentials: 'same-origin', ...options })
  if (res.status === 401) {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(ADMIN_LOGGED_OUT_EVENT))
    throw new Error('Your admin session has ended. Please enter the PIN again.')
  }
  return res
}
