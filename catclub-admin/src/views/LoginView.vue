<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Button from '@/components/ui/Button.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const login = ref('')
const password = ref('')
const submitting = ref(false)

async function submit() {
  submitting.value = true
  try {
    await auth.login(login.value, password.value)
    const next = typeof route.query.next === 'string' ? route.query.next : '/queue'
    await router.replace(next)
  } catch {
    // error already in auth.error
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <form class="login" @submit.prevent="submit">
      <h1>Модерация · Вход</h1>
      <p class="hint">Для моков подойдут любые логин и пароль.</p>
      <input v-model="login" placeholder="Логин" autocomplete="username" required />
      <input v-model="password" type="password" placeholder="Пароль" autocomplete="current-password" required />
      <p v-if="auth.error" class="err">{{ auth.error }}</p>
      <Button type="submit" variant="primary" :disabled="submitting">
        {{ submitting ? 'Входим…' : 'Войти' }}
      </Button>
    </form>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}
.login {
  width: min(360px, 100%);
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--surface);
  padding: 24px;
  border-radius: 12px;
  box-shadow: var(--shadow-sm);
}
.hint,
.err {
  margin: 0;
  font-size: 13px;
}
.hint { color: var(--text-muted); }
.err { color: var(--danger); }
</style>
