import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import { topicsApi } from '@/api'

export const useTopicsStore = defineStore('topics', () => {
  const items = ref([])
  const total = ref(0)
  const loading = ref(false)
  const error = ref(null)
  const busyIds = ref(new Set())

  const filters = reactive({
    q: '',
    page: 1,
    perPage: 8,
    sort: 'posts_desc',
  })

  function setBusy(id, busy) {
    const next = new Set(busyIds.value)
    busy ? next.add(id) : next.delete(id)
    busyIds.value = next
  }

  async function load() {
    loading.value = true
    error.value = null
    try {
      const params = { ...filters }
      if (!params.q) delete params.q
      const data = await topicsApi.list(params)
      items.value = data.items
      total.value = data.total
    } catch (e) {
      error.value = e.response?.data?.message || e.message || 'Не удалось загрузить темы'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function create(payload) {
    return topicsApi.create(payload)
  }

  async function update(topic, payload) {
    setBusy(topic.id, true)
    try {
      const updated = await topicsApi.update(topic.id, payload)
      const i = items.value.findIndex((t) => t.id === topic.id)
      if (i !== -1) items.value[i] = updated
      return updated
    } finally {
      setBusy(topic.id, false)
    }
  }

  async function remove(topic) {
    setBusy(topic.id, true)
    try {
      await topicsApi.delete(topic.id)
      items.value = items.value.filter((t) => t.id !== topic.id)
      total.value = Math.max(0, total.value - 1)
    } finally {
      setBusy(topic.id, false)
    }
  }

  return { items, total, loading, error, busyIds, filters, load, create, update, remove }
})
