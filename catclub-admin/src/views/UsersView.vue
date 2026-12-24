<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUsersStore } from '@/stores/users'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Modal from '@/components/ui/Modal.vue'
import Pagination from '@/components/ui/Pagination.vue'
import Spinner from '@/components/ui/Spinner.vue'

const router = useRouter()
const store = useUsersStore()
const toast = useToast()

const createOpen = ref(false)
const creating = ref(false)
const createError = ref('')
const form = reactive({ nickname: '', email: '', password: '', role: 'user' })
let searchTimer = null

onMounted(() => store.load().catch(() => {}))

watch(
  () => [store.filters.role, store.filters.status, store.filters.sort, store.filters.perPage],
  () => {
    store.filters.page = 1
    store.load().catch(() => {})
  },
)

watch(
  () => store.filters.q,
  () => {
    window.clearTimeout(searchTimer)
    searchTimer = window.setTimeout(() => {
      store.filters.page = 1
      store.load().catch(() => {})
    }, 300)
  },
)

watch(
  () => store.filters.page,
  () => store.load().catch(() => {}),
)

function openCreate() {
  Object.assign(form, { nickname: '', email: '', password: '', role: 'user' })
  createError.value = ''
  createOpen.value = true
}

async function createUser() {
  if (form.nickname.trim().length < 3) {
    createError.value = 'Логин должен быть не короче 3 символов'
    return
  }
  if (form.email.trim().length < 3) {
    createError.value = 'Укажите e-mail или телефон'
    return
  }
  if (form.password.length < 8) {
    createError.value = 'Пароль должен быть не короче 8 символов'
    return
  }
  creating.value = true
  createError.value = ''
  try {
    await store.create({
      nickname: form.nickname.trim(),
      email: form.email.trim(),
      password: form.password,
      role: form.role,
    })
    toast.success('Пользователь создан')
    createOpen.value = false
    store.filters.page = 1
    await store.load()
  } catch (e) {
    createError.value = e.response?.data?.message || 'Не удалось создать пользователя'
  } finally {
    creating.value = false
  }
}

function roleLabel(role) {
  if (role === 'admin') return 'Администратор'
  if (role === 'moderator') return 'Модератор'
  return 'Участник'
}

function roleTone(role) {
  if (role === 'admin') return 'danger'
  if (role === 'moderator') return 'warning'
  return 'default'
}

function statusTone(status) {
  return status === 'banned' ? 'danger' : 'success'
}

function statusLabel(status) {
  return status === 'banned' ? 'Заблокирован' : 'Активен'
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1>Пользователи</h1>
        <p class="page-head__hint">Роли, блокировки и учётные записи. Раздел доступен только администратору.</p>
      </div>
      <div class="page-actions">
        <Button variant="primary" @click="openCreate">+ Создать пользователя</Button>
      </div>
    </div>

    <div class="toolbar">
      <input v-model="store.filters.q" class="toolbar__search" type="search" placeholder="Поиск по логину или контакту…" />
      <select v-model="store.filters.role" aria-label="Роль">
        <option value="">Все роли</option>
        <option value="user">Участники</option>
        <option value="moderator">Модераторы</option>
        <option value="admin">Администраторы</option>
      </select>
      <select v-model="store.filters.status" aria-label="Статус">
        <option value="all">Все статусы</option>
        <option value="active">Активные</option>
        <option value="banned">Заблокированные</option>
      </select>
      <select v-model="store.filters.sort" aria-label="Сортировка">
        <option value="created_at_desc">Сначала новые</option>
        <option value="created_at_asc">Сначала старые</option>
        <option value="nick_asc">Логин А–Я</option>
        <option value="nick_desc">Логин Я–А</option>
        <option value="posts_desc">Больше постов</option>
      </select>
      <select v-model.number="store.filters.perPage" aria-label="Пользователей на странице">
        <option :value="8">8 на странице</option>
        <option :value="12">12 на странице</option>
        <option :value="20">20 на странице</option>
      </select>
      <span v-if="store.loading" class="toolbar__spacer"><Spinner /></span>
    </div>

    <p v-if="store.error" class="alert">{{ store.error }}</p>

    <div v-if="!store.loading && store.items.length === 0" class="empty-state">
      <div class="empty-state__title">Пользователи не найдены</div>
      <div>Измените фильтры поиска.</div>
    </div>

    <template v-else>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Пользователь</th>
              <th>Роль</th>
              <th>Статус</th>
              <th>Постов</th>
              <th>Регистрация</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in store.items" :key="user.id">
              <td>
                <a href="#" class="table__title" @click.prevent="router.push(`/users/${user.id}`)">
                  {{ user.nickname }}
                </a>
                <div class="table__sub">{{ user.email }}</div>
              </td>
              <td><Badge :tone="roleTone(user.role)">{{ roleLabel(user.role) }}</Badge></td>
              <td><Badge :tone="statusTone(user.status)">{{ statusLabel(user.status) }}</Badge></td>
              <td>{{ user.postsCount }}</td>
              <td class="muted">{{ formatDate(user.createdAt) }}</td>
              <td class="table__actions">
                <Button size="sm" variant="default" @click="router.push(`/users/${user.id}`)">Открыть</Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <Pagination
        :page="store.filters.page"
        :total="store.total"
        :per-page="store.filters.perPage"
        @update:page="store.filters.page = $event"
      />
    </template>

    <Modal v-model:open="createOpen" title="Новый пользователь" size="md">
      <div class="form-grid">
        <label class="field">
          Логин
          <input v-model="form.nickname" maxlength="30" placeholder="nickname" />
        </label>
        <label class="field">
          E-mail или телефон
          <input v-model="form.email" maxlength="120" placeholder="user@example.com" />
        </label>
        <label class="field">
          Пароль
          <input v-model="form.password" type="password" autocomplete="new-password" placeholder="Минимум 8 символов" />
        </label>
        <label class="field">
          Роль
          <select v-model="form.role">
            <option value="user">Участник</option>
            <option value="moderator">Модератор</option>
            <option value="admin">Администратор</option>
          </select>
        </label>
      </div>
      <p v-if="createError" class="alert" style="margin-top: 12px">{{ createError }}</p>
      <div class="form-actions">
        <Button variant="ghost" @click="createOpen = false">Отмена</Button>
        <Button variant="primary" :disabled="creating" @click="createUser">
          {{ creating ? 'Создаём…' : 'Создать' }}
        </Button>
      </div>
    </Modal>
  </div>
</template>
