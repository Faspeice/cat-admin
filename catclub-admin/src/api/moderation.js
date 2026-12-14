import { apiGet } from './http'

export const moderationApi = {
  audit(params = {}) {
    return apiGet('/moderation/audit', { params })
  },
}
