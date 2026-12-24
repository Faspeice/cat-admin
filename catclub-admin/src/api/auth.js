import { apiGet, apiPost } from './http'

export const authApi = {
  login(payload) {
    return apiPost('/auth/login', payload)
  },
  me() {
    return apiGet('/auth/me')
  },
  logout(refreshToken) {
    return apiPost('/auth/logout', { refreshToken })
  },
  refresh(refreshToken) {
    return apiPost('/auth/refresh', { refreshToken })
  },
}
