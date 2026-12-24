import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import { usersApi } from '@/api'

export const useUsersStore = defineStore('users', () => {
  const items = ref([])
  const current = ref(null)
  const total = ref(0)
  const loading = ref(false)
  const error = ref(null)
  const busyIds = ref(new Set())
  const filters = reactive({
    role: '',
    status: 'all',
    q: '',
    page: 1,
    perPage: 8,
    sort: 'created_at_desc',
  })

  function setBusy(id, busy) {
    const next = new Set(busyIds.value)
    busy ? next.add(id) : next.delete(id)
    busyIds.value = next
  }

  function patch(id, part) {
    const i = items.value.findIndex((u) => u.id === id)
    if (i !== -1) items.value[i] = { ...items.value[i], ...part }
    if (current.value?.id === id) current.value = { ...current.value, ...part }
  }

  async function load() {
    loading.value = true
    error.value = null
    try {
      const params = { ...filters }
      if (!params.q) delete params.q
      if (!params.role) delete params.role
      const data = await usersApi.list(params)
      items.value = data.items
      total.value = data.total
    } catch (e) {
      error.value = e.response?.data?.message || e.message || 'Не удалось загрузить пользователей'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function loadOne(id) {
    loading.value = true
    error.value = null
    try {
      current.value = await usersApi.get(id)
      return current.value
    } catch (e) {
      current.value = null
      error.value = e.response?.data?.message || e.message || 'Пользователь не найден'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function create(payload) {
    return usersApi.create(payload)
  }

  async function changeRole(user, role) {
    setBusy(user.id, true)
    error.value = null
    try {
      const updated = await usersApi.changeRole(user.id, role)
      patch(user.id, updated)
      return updated
    } catch (e) {
      error.value = e.response?.data?.message || e.message || 'Не удалось изменить роль'
      throw e
    } finally {
      setBusy(user.id, false)
    }
  }

  async function ban(payload) {
    const user = items.value.find((u) => u.id === payload.userId)
    const snapshot = user ? { ...user } : null
    if (user) {
      patch(user.id, {
        status: 'banned',
        ban: {
          reason: payload.reason,
          expiresAt: payload.durationHours
            ? new Date(Date.now() + payload.durationHours * 3600_000).toISOString()
            : null,
          createdAt: new Date().toISOString(),
        },
      })
    }
    error.value = null
    try {
      const updated = await usersApi.ban(payload)
      patch(payload.userId, updated)
      return updated
    } catch (e) {
      if (snapshot) patch(snapshot.id, snapshot)
      error.value = e.response?.data?.message || e.message || 'Не удалось забанить пользователя'
      throw e
    }
  }

  async function unban(userId) {
    const user = items.value.find((u) => u.id === userId)
    const snapshot = user ? { ...user } : null
    if (user) patch(user.id, { status: 'active', ban: null })
    error.value = null
    try {
      const updated = await usersApi.unban(userId)
      patch(userId, updated)
      return updated
    } catch (e) {
      if (snapshot) patch(snapshot.id, snapshot)
      error.value = e.response?.data?.message || e.message || 'Не удалось разбанить пользователя'
      throw e
    }
  }

  async function deleteUser(user) {
    const id = typeof user === 'object' ? user.id : user
    setBusy(id, true)
    try {
      await usersApi.delete(id)
      items.value = items.value.filter((u) => u.id !== id)
      total.value = Math.max(0, total.value - 1)
      if (current.value?.id === id) current.value = null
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
    create,
    changeRole,
    ban,
    unban,
    deleteUser,
    patch,
  }
})
