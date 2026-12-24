import { apiDelete, apiGet, apiPatch, apiPost } from './http'

export const usersApi = {
  list(params = {}) {
    return apiGet('/users', { params })
  },
  get(id) {
    return apiGet(`/users/${id}`)
  },
  create(payload) {
    return apiPost('/users', payload)
  },
  changeRole(id, role) {
    return apiPatch(`/users/${id}/role`, { role })
  },
  ban(payload) {
    return apiPost(`/users/${payload.userId}/ban`, {
      reason: payload.reason,
      durationHours: payload.durationHours ?? 0,
    })
  },
  unban(userId) {
    return apiDelete(`/users/${userId}/ban`)
  },
  delete(userId) {
    return apiDelete(`/users/${userId}`)
  },
}
