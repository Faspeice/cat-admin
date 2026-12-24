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
const showPassword = ref(false)
const submitting = ref(false)
const publicUrl = import.meta.env.VITE_PUBLIC_URL || 'http://localhost:8080/'

async function submit() {
  if (submitting.value) return
  submitting.value = true
  try {
    await auth.login(login.value.trim(), password.value)
    const next = typeof route.query.next === 'string' && route.query.next.startsWith('/')
      ? route.query.next
      : '/dashboard'
    await router.replace(next)
  } catch {
    /* текст ошибки уже сохранён в auth.error */
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <section class="login-brand">
      <div class="login-brand__badge">CatClub</div>
      <h1>Панель управления<br />клубом любителей кошек</h1>
      <p>
        Модерация постов, темы, календарь встреч и управление участниками —
        в одном рабочем пространстве.
      </p>
      <ul>
        <li>Редактирование и удаление постов</li>
        <li>Календарь событий клуба</li>
        <li>Блокировка пользователей</li>
        <li>Роли и права доступа</li>
      </ul>
      <div class="login-brand__foot">КэтКлуб · административная панель</div>
    </section>

    <section class="login-side">
      <form class="login" @submit.prevent="submit">
        <div class="login__eyebrow">Вход в систему</div>
        <h2>Добро пожаловать</h2>
        <p class="login__hint">Доступ открыт администраторам и модераторам клуба.</p>

        <label class="field">
          Логин или e-mail
          <input
            v-model="login"
            name="login"
            autocomplete="username"
            placeholder="admin"
            required
            autofocus
          />
        </label>

        <label class="field">
          Пароль
          <span class="password">
            <input
              v-model="password"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="Введите пароль"
              required
            />
            <button
              class="password__toggle"
              type="button"
              :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? 'Скрыть' : 'Показать' }}
            </button>
          </span>
        </label>

        <p v-if="auth.error" class="login__error" role="alert">{{ auth.error }}</p>

        <Button type="submit" variant="primary" :disabled="submitting" class="login__submit">
          {{ submitting ? 'Входим…' : 'Войти в панель' }}
        </Button>

        <a class="login__back" :href="publicUrl">← Вернуться на сайт клуба</a>
      </form>
    </section>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(380px, 1fr) minmax(440px, 0.85fr);
  background: var(--bg);
}
.login-brand {
  position: relative;
  padding: 64px 56px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #f8efe6;
  background:
    radial-gradient(circle at 20% 15%, rgba(196, 92, 38, 0.45), transparent 35%),
    linear-gradient(150deg, #2c2118 0%, #3a281a 55%, #241a12 100%);
  overflow: hidden;
}
.login-brand::after {
  content: '';
  position: absolute;
  right: -120px;
  bottom: -140px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  border: 1px solid rgba(248, 239, 230, 0.12);
  box-shadow: 0 0 0 50px rgba(248, 239, 230, 0.03), 0 0 0 100px rgba(248, 239, 230, 0.02);
}
.login-brand__badge {
  align-self: flex-start;
  padding: 7px 12px;
  border-radius: 999px;
  background: #c45c26;
  font-weight: 800;
  letter-spacing: 0.04em;
  font-size: 13px;
  margin-bottom: 26px;
}
.login-brand h1 {
  color: #f8efe6;
  font-size: 38px;
  line-height: 1.14;
  margin: 0 0 18px;
  max-width: 520px;
}
.login-brand p {
  color: #d7c6b5;
  font-size: 15px;
  max-width: 480px;
  margin: 0 0 24px;
}
.login-brand ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 10px;
  color: #e7dacd;
  font-size: 14px;
  position: relative;
  z-index: 1;
}
.login-brand li::before {
  content: '—';
  color: #f0a16d;
  margin-right: 8px;
}
.login-brand__foot {
  position: absolute;
  left: 56px;
  bottom: 36px;
  color: #a99380;
  font-size: 12px;
}
.login-side {
  display: grid;
  place-items: center;
  padding: 32px;
}
.login {
  width: min(380px, 100%);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.login__eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--primary);
}
.login h2 {
  font-size: 30px;
  margin: 0;
}
.login__hint {
  margin: -4px 0 6px;
  color: var(--text-muted);
  font-size: 13px;
}
.password {
  position: relative;
  display: block;
}
.password input {
  padding-right: 86px;
}
.password__toggle {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  border: 0;
  background: transparent;
  color: var(--primary);
  font-size: 12px;
  cursor: pointer;
  padding: 6px 8px;
}
.login__error {
  margin: 0;
  padding: 9px 11px;
  border-radius: 9px;
  background: #fde8e8;
  color: var(--danger);
  font-size: 13px;
}
.login__submit {
  width: 100%;
  height: 44px;
  margin-top: 4px;
}
.login__back {
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
  margin-top: 4px;
}
@media (max-width: 900px) {
  .login-page {
    grid-template-columns: 1fr;
  }
  .login-brand {
    padding: 32px 28px;
  }
  .login-brand h1 {
    font-size: 28px;
  }
  .login-brand p,
  .login-brand ul,
  .login-brand__foot {
    display: none;
  }
}
</style>
