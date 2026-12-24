import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import { postsApi } from '@/api'

export const usePostsStore = defineStore('posts', () => {
  const items = ref([])
  const current = ref(null)
  const total = ref(0)
  const loading = ref(false)
  const error = ref(null)
  const busyIds = ref(new Set())

  const filters = reactive({
    status: 'all',
    q: '',
    page: 1,
    perPage: 8,
    sort: 'created_at_desc',
    topicId: '',
  })

  async function load() {
    loading.value = true
    error.value = null
    try {
      const params = { ...filters }
      if (!params.q) delete params.q
      if (!params.topicId) delete params.topicId
      const data = await postsApi.list(params)
      items.value = data.items
      total.value = data.total
    } catch (e) {
      error.value = e.response?.data?.message || e.message || 'Не удалось загрузить посты'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function loadOne(id) {
    loading.value = true
    error.value = null
    try {
      current.value = await postsApi.get(id)
      return current.value
    } catch (e) {
      current.value = null
      error.value = e.response?.data?.message || e.message || 'Пост не найден'
      throw e
    } finally {
      loading.value = false
    }
  }

  function setBusy(id, busy) {
    const next = new Set(busyIds.value)
    busy ? next.add(id) : next.delete(id)
    busyIds.value = next
  }

  function patch(id, part) {
    const i = items.value.findIndex((p) => p.id === id)
    if (i !== -1) items.value[i] = { ...items.value[i], ...part }
    if (current.value?.id === id) current.value = { ...current.value, ...part }
  }

  async function create(payload) {
    const created = await postsApi.create(payload)
    return created
  }

  async function update(postOrId, part) {
    const id = typeof postOrId === 'object' ? postOrId.id : postOrId
    const snapshot = items.value.find((p) => p.id === id)
    patch(id, part)
    setBusy(id, true)
    error.value = null
    try {
      const updated = await postsApi.update(id, part)
      patch(id, updated)
      return updated
    } catch (e) {
      if (snapshot) patch(id, snapshot)
      error.value = e.response?.data?.message || e.message || 'Не удалось сохранить пост'
      throw e
    } finally {
      setBusy(id, false)
    }
  }

  async function remove(post, reason) {
    const id = typeof post === 'object' ? post.id : post
    const snapshot = { ...(items.value.find((p) => p.id === id) ?? post) }
    patch(id, { status: 'removed', removedReason: reason })
    setBusy(id, true)
    error.value = null
    try {
      const updated = await postsApi.remove(id, reason)
      patch(id, updated)
      return updated
    } catch (e) {
      patch(id, snapshot)
      error.value = e.response?.data?.message || e.message || 'Не удалось удалить пост'
      throw e
    } finally {
      setBusy(id, false)
    }
  }

  async function restore(post) {
    const id = typeof post === 'object' ? post.id : post
    const snapshot = { ...(items.value.find((p) => p.id === id) ?? post) }
    patch(id, { status: 'published', removedReason: null })
    setBusy(id, true)
    error.value = null
    try {
      const updated = await postsApi.restore(id)
      patch(id, updated)
      return updated
    } catch (e) {
      patch(id, snapshot)
      error.value = e.response?.data?.message || e.message || 'Не удалось восстановить пост'
      throw e
    } finally {
      setBusy(id, false)
    }
  }

  async function deletePermanent(post) {
    const id = typeof post === 'object' ? post.id : post
    setBusy(id, true)
    error.value = null
    try {
      await postsApi.delete(id)
      items.value = items.value.filter((p) => p.id !== id)
      total.value = Math.max(0, total.value - 1)
      if (current.value?.id === id) current.value = null
    } catch (e) {
      error.value = e.response?.data?.message || e.message || 'Не удалось удалить пост'
      throw e
    } finally {
      setBusy(id, false)
    }
  }

  return {
    items,
    current,
    total,
    loading,
    error,
    busyIds,
    filters,
    load,
    loadOne,
    setBusy,
    patch,
    create,
    update,
    remove,
    restore,
    deletePermanent,
  }
})
