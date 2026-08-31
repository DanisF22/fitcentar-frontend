export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api'

export async function apiRequest(path, options = {}) {
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  }

  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body)
  }

  const response = await fetch(`${API_URL}${path}`, config)
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.greska || `Greška HTTP ${response.status}`)
  }

  return data
}

