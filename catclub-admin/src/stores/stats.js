import { defineStore } from 'pinia'
import { ref } from 'vue'
import { statsApi } from '@/api'

export const useStatsStore = defineStore('stats', () => {
  const data = ref(null)
  const loading = ref(false)
  const error = ref(null)

  async function load() {
    loading.value = true
    error.value = null
    try {
      data.value = await statsApi.get()
      return data.value
    } catch (e) {
      error.value = e.response?.data?.message || e.message || 'Не удалось загрузить статистику'
      throw e
    } finally {
      loading.value = false
    }
  }

  return { data, loading, error, load }
})
