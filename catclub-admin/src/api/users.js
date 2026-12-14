import { apiDelete, apiGet, apiPost } from './http'

export const usersApi = {
  list(params = {}) {
    return apiGet('/users', { params })
  },
  get(id) {
    return apiGet(`/users/${id}`)
  },
  ban(payload) {
    return apiPost(`/users/${payload.userId}/ban`, payload)
  },
  unban(userId) {
    return apiDelete(`/users/${userId}/ban`)
  },
}
