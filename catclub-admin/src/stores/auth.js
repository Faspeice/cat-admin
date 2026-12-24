import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authApi } from '@/api'
import { setAccessToken, setUnauthorizedHandler } from '@/api/http'

export const useAuthStore = defineStore('auth', () => {
  const me = ref(null)
  const loading = ref(false)
  const error = ref(null)
  let restorePromise = null

  const isAuthenticated = computed(() => !!me.value)
  const role = computed(() => me.value?.role ?? null)
  const roleLabel = computed(() => {
    if (role.value === 'admin') return 'Администратор'
    if (role.value === 'moderator') return 'Модератор'
    return ''
  })
  const canAccess = (roles) => !roles || roles.includes(role.value)

  setUnauthorizedHandler(() => {
    me.value = null
    error.value = null
  })

  async function login(loginVal, password) {
    loading.value = true
    error.value = null
    try {
      const tokens = await authApi.login({ login: loginVal, password })
      setAccessToken(tokens.accessToken)
      localStorage.setItem('refresh_token', tokens.refreshToken)
      me.value = tokens.user ?? (await authApi.me())
    } catch (e) {
      error.value = e.response?.data?.message || e.message || 'Ошибка входа'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function restore() {
    const refresh = localStorage.getItem('refresh_token')
    if (!refresh) return
    if (restorePromise) return restorePromise

    restorePromise = (async () => {
      try {
        const tokens = await authApi.refresh(refresh)
        setAccessToken(tokens.accessToken)
        if (tokens.refreshToken) localStorage.setItem('refresh_token', tokens.refreshToken)
        me.value = tokens.user ?? (await authApi.me())
      } catch {
        reset()
      } finally {
        restorePromise = null
      }
    })()

    return restorePromise
  }

  async function logout() {
    const refresh = localStorage.getItem('refresh_token')
    try {
      await authApi.logout(refresh)
    } catch {
      /* сессию всё равно очищаем на клиенте */
    }
    reset()
  }

  function reset() {
    me.value = null
    error.value = null
    setAccessToken(null)
    localStorage.removeItem('refresh_token')
  }

  return {
    me,
    loading,
    error,
    isAuthenticated,
    role,
    roleLabel,
    canAccess,
    login,
    restore,
    logout,
    reset,
  }
})
