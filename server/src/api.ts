const BASE_URL = 'http://localhost:5000'

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem('refreshToken')
  if (!refreshToken) return null

  try {
    const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    })

    if (!res.ok) return null

    const data = await res.json()
    localStorage.setItem('accessToken', data.accessToken)
    return data.accessToken
  } catch {
    return null
  }
}

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  let accessToken = localStorage.getItem('accessToken')

  const buildHeaders = (token: string | null) => ({
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  })

  let res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: buildHeaders(accessToken)
  })

  // if access token expired/invalid, try refreshing once and retry
  if (res.status === 401 || res.status === 403) {
    const newToken = await refreshAccessToken()

    if (!newToken) {
      // refresh failed too - fully log out
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      window.location.href = '/login'
      throw new Error('Session expired')
    }

    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: buildHeaders(newToken)
    })
  }

  return res
}