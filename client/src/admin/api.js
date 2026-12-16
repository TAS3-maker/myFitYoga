let onSignedOut = () => {}
export const setSignedOutHandler = handler => { onSignedOut = handler }

export async function api(path, { method = 'GET', body } = {}) {
  const file = body instanceof Blob
  const response = await fetch(`/api/admin${path}`, {
    method,
    headers: body ? { 'Content-Type': file ? body.type : 'application/json' } : undefined,
    body: body && !file ? JSON.stringify(body) : body,
  })
  const result = await response.json().catch(() => ({}))
  if (response.status === 401 && path !== '/login') onSignedOut()
  if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.')
  return result
}

export const formatDate = value => value ? new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }) : ''
