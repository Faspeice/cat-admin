import axios from 'axios'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  withCredentials: false,
})

let accessToken = null
export function setAccessToken(token) {
  accessToken = token
}
export function getAccessToken() {
  return accessToken
}

let unauthorizedHandler = null
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

let isRefreshing = false
let pendingQueue = []

function onRefreshed(token) {
  pendingQueue.forEach((cb) => cb(token))
  pendingQueue = []
}

function isAuthRequest(config) {
  const url = String(config?.url ?? '')
  return url.includes('/auth/login') || url.includes('/auth/refresh')
}

http.interceptors.request.use((cfg) => {
  if (accessToken && !cfg.headers.Authorization) {
    cfg.headers.Authorization = `Bearer ${accessToken}`
  }
  return cfg
})

http.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config
    if (!original) return Promise.reject(error)

    if (error.response?.status === 401 && !original._retry && !isAuthRequest(original)) {
      const refresh = localStorage.getItem('refresh_token')
      if (!refresh) {
        forceLogout()
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push((token) => {
            if (!token) {
              reject(error)
              return
            }
            original.headers.Authorization = `Bearer ${token}`
            resolve(http(original))
          })
        })
      }

      original._retry = true
      isRefreshing = true

      try {
        const { data } = await axios.post(
          import.meta.env.VITE_REFRESH_URL ?? `${import.meta.env.VITE_API_URL}/auth/refresh`,
          { refreshToken: refresh },
          { withCredentials: false },
        )
        setAccessToken(data.accessToken)
        if (data.refreshToken) {
          localStorage.setItem('refresh_token', data.refreshToken)
        }
        original.headers.Authorization = `Bearer ${data.accessToken}`
        onRefreshed(data.accessToken)
        return http(original)
      } catch (e) {
        onRefreshed(null)
        forceLogout()
        return Promise.reject(e)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  },
)

function forceLogout() {
  setAccessToken(null)
  localStorage.removeItem('refresh_token')
  unauthorizedHandler?.()
  const currentPath = window.location.pathname + window.location.search
  if (!currentPath.startsWith('/login')) {
    window.location.assign(`/login?next=${encodeURIComponent(currentPath)}`)
  }
}

export async function apiGet(url, cfg) {
  const { data } = await http.get(url, cfg)
  return data
}
export async function apiPost(url, body, cfg) {
  const { data } = await http.post(url, body, cfg)
  return data
}
export async function apiPatch(url, body, cfg) {
  const { data } = await http.patch(url, body, cfg)
  return data
}
export async function apiDelete(url, cfg) {
  const { data } = await http.delete(url, cfg)
  return data
}
