import { apiPost } from './http'

export const uploadsApi = {
  upload(file) {
    const form = new FormData()
    form.append('file', file)
    return apiPost('/uploads', form)
  },
}
