import { apiDelete, apiGet, apiPatch, apiPost } from './http'

export const postsApi = {
  list(params = {}) {
    return apiGet('/posts', { params })
  },
  get(id) {
    return apiGet(`/posts/${id}`)
  },
  create(payload) {
    return apiPost('/posts', payload)
  },
  update(id, patch) {
    return apiPatch(`/posts/${id}`, patch)
  },
  remove(id, reason) {
    return apiPost(`/posts/${id}/remove`, { reason })
  },
  restore(id) {
    return apiPost(`/posts/${id}/restore`)
  },
  delete(id) {
    return apiDelete(`/posts/${id}`)
  },
}
