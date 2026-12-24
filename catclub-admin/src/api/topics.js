import { apiDelete, apiGet, apiPatch, apiPost } from './http'

export const topicsApi = {
  list(params = {}) {
    return apiGet('/topics', { params })
  },
  create(payload) {
    return apiPost('/topics', payload)
  },
  update(id, patch) {
    return apiPatch(`/topics/${id}`, patch)
  },
  delete(id) {
    return apiDelete(`/topics/${id}`)
  },
}
