import { apiGet } from './http'

export const statsApi = {
  get() {
    return apiGet('/stats')
  },
}
