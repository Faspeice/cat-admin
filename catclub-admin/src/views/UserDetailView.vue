<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUsersStore } from '@/stores/users'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Spinner from '@/components/ui/Spinner.vue'
import Modal from '@/components/ui/Modal.vue'

const route = useRoute()
const router = useRouter()
const store = useUsersStore()
const auth = useAuthStore()
const toast = useToast()

const banOpen = ref(false)
const deleteOpen = ref(false)
const roleDraft = ref('user')
const banForm = ref({ reason: '', durationHours: 24 })
const savingRole = ref(false)

const user = computed(() => store.current)
const isSelf = computed(() => user.value?.id === auth.me?.id)
const canManage = computed(() => !!user.value && !isSelf.value && user.value.role !== 'admin')

async function load() {
  try {
    await store.loadOne(route.params.id)
    roleDraft.value = store.current?.role ?? 'user'
  } catch {
    /* store.error уже заполнен */
  }
}

onMounted(load)
watch(() => route.params.id, load)

async function saveRole() {
  if (!user.value || roleDraft.value === user.value.role) return
  savingRole.value = true
  try {
    await store.changeRole(user.value, roleDraft.value)
    toast.success('Роль изменена')
  } catch (e) {
    roleDraft.value = user.value.role
    toast.danger(e.response?.data?.message || 'Не удалось изменить роль')
  } finally {
    savingRole.value = false
  }
}

function openBan() {
  banForm.value = { reason: '', durationHours: 24 }
  banOpen.value = true
}

async function confirmBan() {
  if (!user.value) return
  if (banForm.value.reason.trim().length < 3) {
    toast.danger('Укажите причину блокировки')
    return
  }
  try {
    await store.ban({
      userId: user.value.id,
      reason: banForm.value.reason.trim(),
      durationHours: Number(banForm.value.durationHours) || 0,
    })
    banOpen.value = false
    toast.success('Пользователь заблокирован')
  } catch (e) {
    toast.danger(e.response?.data?.message || 'Не удалось заблокировать пользователя')
  }
}

async function unban() {
  if (!user.value) return
  try {
    await store.unban(user.value.id)
    toast.success('Пользователь разблокирован')
  } catch (e) {
    toast.danger(e.response?.data?.message || 'Не удалось разблокировать пользователя')
  }
}

async function confirmDelete() {
  if (!user.value) return
  deleteOpen.value = false
  try {
    await store.deleteUser(user.value)
    toast.success('Пользователь удалён')
    router.push('/users')
  } catch (e) {
    toast.danger(e.response?.data?.message || 'Не удалось удалить пользователя')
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

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<template>
  <div>
    <div v-if="store.loading && !user" class="card empty-state"><Spinner /></div>
    <div v-else-if="store.error && !user" class="alert">{{ store.error }}</div>

    <div v-else-if="user">
      <div class="page-head">
        <div>
          <button class="back-link" type="button" @click="router.push('/users')">← К списку пользователей</button>
          <h1>{{ user.nickname }}</h1>
          <p class="page-head__hint">
            {{ user.email }} · регистрация {{ formatDate(user.createdAt) }}
          </p>
        </div>
        <div class="page-actions">
          <Badge :tone="user.status === 'banned' ? 'danger' : 'success'">
            {{ user.status === 'banned' ? 'Заблокирован' : 'Активен' }}
          </Badge>
          <Badge :tone="roleTone(user.role)">{{ roleLabel(user.role) }}</Badge>
        </div>
      </div>

      <div class="user-grid">
        <div class="card">
          <h2 class="section-title">Профиль</h2>
          <div class="profile-stats">
            <div class="profile-stat">
              <span>Постов</span>
              <b>{{ user.postsCount }}</b>
            </div>
            <div class="profile-stat">
              <span>Комментариев</span>
              <b>{{ user.commentsCount }}</b>
            </div>
            <div class="profile-stat">
              <span>Питомцев</span>
              <b>{{ user.petsCount }}</b>
            </div>
            <div class="profile-stat">
              <span>ID</span>
              <b>#{{ user.id }}</b>
            </div>
          </div>

          <div v-if="user.ban" class="ban-box">
            <b>Активная блокировка</b>
            <div>Причина: {{ user.ban.reason }}</div>
            <div>Выдана: {{ formatDate(user.ban.createdAt) }}</div>
            <div>До: {{ user.ban.expiresAt ? formatDate(user.ban.expiresAt) : 'бессрочно' }}</div>
          </div>

          <div v-else class="muted" style="margin-top: 14px">
            Блокировок нет. Пользователь может входить на сайт и в панель, если у него есть роль модератора.
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">Роль</h2>
          <label class="field">
            Роль в системе
            <select v-model="roleDraft" :disabled="isSelf || savingRole">
              <option value="user">Участник</option>
              <option value="moderator">Модератор</option>
              <option value="admin">Администратор</option>
            </select>
          </label>
          <p class="muted" style="font-size: 12px; margin-top: 8px">
            <template v-if="isSelf">Нельзя изменить собственную роль.</template>
            <template v-else>Администратор управляет пользователями и ролями; модератор — постами, темами и событиями.</template>
          </p>
          <div class="form-actions" style="justify-content: flex-start">
            <Button
              variant="primary"
              :disabled="isSelf || savingRole || roleDraft === user.role"
              @click="saveRole"
            >
              {{ savingRole ? 'Сохраняем…' : 'Сохранить роль' }}
            </Button>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top: 16px">
        <h2 class="section-title">Модерация</h2>
        <div class="user-actions">
          <Button v-if="user.status !== 'banned'" variant="danger" :disabled="!canManage" @click="openBan">
            Заблокировать
          </Button>
          <Button v-else variant="primary" @click="unban">Разблокировать</Button>
          <Button variant="ghost" :disabled="!canManage" @click="deleteOpen = true">Удалить пользователя</Button>
        </div>
        <p v-if="isSelf" class="muted" style="font-size: 12px; margin-top: 10px">
          Собственную учётную запись нельзя заблокировать или удалить.
        </p>
        <p v-else-if="user.role === 'admin'" class="muted" style="font-size: 12px; margin-top: 10px">
          Других администраторов нельзя блокировать и удалять.
        </p>
      </div>

      <Modal v-model:open="banOpen" title="Заблокировать пользователя">
        <p class="muted">
          Пользователь не сможет войти на сайт и в панель. Активная сессия будет завершена.
        </p>
        <div class="form-grid form-grid--full">
          <label class="field">
            Причина
            <textarea v-model="banForm.reason" rows="3" maxlength="500" placeholder="Например, нарушение правил клуба"></textarea>
          </label>
          <label class="field">
            Срок (часов, 0 — бессрочно)
            <input v-model.number="banForm.durationHours" type="number" min="0" max="8760" />
          </label>
        </div>
        <div class="form-actions">
          <Button variant="ghost" @click="banOpen = false">Отмена</Button>
          <Button variant="danger" @click="confirmBan">Заблокировать</Button>
        </div>
      </Modal>

      <Modal v-model:open="deleteOpen" title="Удалить пользователя?">
        <p class="muted">
          Учётная запись «{{ user.nickname }}» и связанные с ней посты, комментарии и питомцы будут удалены.
          Действие нельзя отменить.
        </p>
        <div class="form-actions">
          <Button variant="ghost" @click="deleteOpen = false">Отмена</Button>
          <Button variant="danger" @click="confirmDelete">Удалить</Button>
        </div>
      </Modal>
    </div>
  </div>
</template>

<style scoped>
.back-link {
  border: 0;
  background: transparent;
  color: var(--primary);
  cursor: pointer;
  padding: 0;
  margin-bottom: 6px;
  font-size: 13px;
}
.user-grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 16px;
}
.profile-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.profile-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--surface-2);
}
.profile-stat span {
  font-size: 11px;
  color: var(--text-muted);
}
.profile-stat b {
  font-size: 20px;
}
.ban-box {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 10px;
  background: #fde8e8;
  color: var(--danger);
  font-size: 13px;
  display: grid;
  gap: 3px;
}
.user-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
@media (max-width: 900px) {
  .user-grid {
    grid-template-columns: 1fr;
  }
  .profile-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
