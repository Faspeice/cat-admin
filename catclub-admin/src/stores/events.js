import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import { eventsApi } from '@/api'

export const useEventsStore = defineStore('events', () => {
  const items = ref([])
  const current = ref(null)
  const total = ref(0)
  const loading = ref(false)
  const error = ref(null)
  const busyIds = ref(new Set())

  const filters = reactive({
    scope: 'all',
    q: '',
    page: 1,
    perPage: 8,
    sort: 'starts_at_asc',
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
      const data = await eventsApi.list(params)
      items.value = data.items
      total.value = data.total
    } catch (e) {
      error.value = e.response?.data?.message || e.message || 'Не удалось загрузить события'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function loadOne(id) {
    loading.value = true
    error.value = null
    try {
      current.value = await eventsApi.get(id)
      return current.value
    } catch (e) {
      current.value = null
      error.value = e.response?.data?.message || e.message || 'Событие не найдено'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function create(payload) {
    return eventsApi.create(payload)
  }

  async function update(event, payload) {
    setBusy(event.id, true)
    try {
      const updated = await eventsApi.update(event.id, payload)
      const i = items.value.findIndex((ev) => ev.id === event.id)
      if (i !== -1) items.value[i] = updated
      if (current.value?.id === event.id) current.value = updated
      return updated
    } finally {
      setBusy(event.id, false)
    }
  }

  async function remove(event) {
    setBusy(event.id, true)
    try {
      await eventsApi.delete(event.id)
      items.value = items.value.filter((ev) => ev.id !== event.id)
      total.value = Math.max(0, total.value - 1)
      if (current.value?.id === event.id) current.value = null
    } finally {
      setBusy(event.id, false)
    }
  }

  return { items, current, total, loading, error, busyIds, filters, load, loadOne, create, update, remove }
})
