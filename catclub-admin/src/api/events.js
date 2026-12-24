import { apiDelete, apiGet, apiPatch, apiPost } from './http'

export const eventsApi = {
  list(params = {}) {
    return apiGet('/events', { params })
  },
  get(id) {
    return apiGet(`/events/${id}`)
  },
  create(payload) {
    return apiPost('/events', payload)
  },
  update(id, patch) {
    return apiPatch(`/events/${id}`, patch)
  },
  delete(id) {
    return apiDelete(`/events/${id}`)
  },
}
