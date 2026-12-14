import { apiGet, apiPost } from './http'

export const authApi = {
  login(payload) {
    return apiPost('/auth/login', payload)
  },
  me() {
    return apiGet('/auth/me')
  },
  logout() {
    return apiPost('/auth/logout')
  },
  refresh(refreshToken) {
    return apiPost('/auth/refresh', { refreshToken })
  },
}
