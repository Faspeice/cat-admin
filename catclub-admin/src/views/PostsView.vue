<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import { topicsApi } from '@/api'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Modal from '@/components/ui/Modal.vue'
import Pagination from '@/components/ui/Pagination.vue'
import Spinner from '@/components/ui/Spinner.vue'

const router = useRouter()
const store = usePostsStore()
const toast = useToast()

const topics = ref([])
const modalOpen = ref(false)
const reason = ref('Нарушение правил клуба')
const selected = ref(null)
let searchTimer = null

async function loadTopics() {
  try {
    const data = await topicsApi.list({ perPage: 50, page: 1, sort: 'title_asc' })
    topics.value = data.items
  } catch {
    topics.value = []
  }
}

onMounted(() => {
  loadTopics()
  store.load().catch(() => {})
})

watch(
  () => [store.filters.status, store.filters.sort, store.filters.topicId, store.filters.perPage],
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
    }, 320)
  },
)

watch(
  () => store.filters.page,
  () => store.load().catch(() => {}),
)

function openRemove(post) {
  selected.value = post
  reason.value = 'Нарушение правил клуба'
  modalOpen.value = true
}

async function confirmRemove() {
  const post = selected.value
  if (!post) return
  modalOpen.value = false
  try {
    await store.remove(post, reason.value || 'Нарушение правил клуба')
    toast.undoable('Пост скрыт из публичной ленты', async () => {
      await store.restore(post)
      toast.success('Пост восстановлен')
    })
  } catch {
    toast.danger('Не удалось скрыть пост')
  }
}

async function restorePost(post) {
  try {
    await store.restore(post)
    toast.success('Пост восстановлен')
  } catch {
    toast.danger('Не удалось восстановить пост')
  }
}

function statusTone(status) {
  if (status === 'published') return 'success'
  if (status === 'removed') return 'danger'
  return 'warning'
}

function statusLabel(status) {
  if (status === 'published') return 'Опубликован'
  if (status === 'removed') return 'Скрыт'
  return status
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
        <h1>Посты</h1>
        <p class="page-head__hint">Редактирование, скрытие и восстановление публикаций участников.</p>
      </div>
      <div class="page-actions">
        <Button variant="primary" @click="router.push('/posts/new')">+ Новый пост</Button>
      </div>
    </div>

    <div class="toolbar">
      <input
        v-model="store.filters.q"
        class="toolbar__search"
        type="search"
        placeholder="Поиск по заголовку, тексту или автору…"
      />
      <select v-model="store.filters.status" aria-label="Статус">
        <option value="all">Все статусы</option>
        <option value="published">Опубликованные</option>
        <option value="removed">Скрытые</option>
      </select>
      <select v-model="store.filters.topicId" aria-label="Тема">
        <option value="">Все темы</option>
        <option v-for="topic in topics" :key="topic.id" :value="String(topic.id)">{{ topic.title }}</option>
      </select>
      <select v-model="store.filters.sort" aria-label="Сортировка">
        <option value="created_at_desc">Сначала новые</option>
        <option value="created_at_asc">Сначала старые</option>
        <option value="updated_at_desc">Недавно изменённые</option>
        <option value="title_asc">Заголовок А–Я</option>
        <option value="title_desc">Заголовок Я–А</option>
        <option value="views_desc">Больше просмотров</option>
      </select>
      <select v-model.number="store.filters.perPage" aria-label="Постов на странице">
        <option :value="8">8 на странице</option>
        <option :value="12">12 на странице</option>
        <option :value="20">20 на странице</option>
      </select>
      <span v-if="store.loading" class="toolbar__spacer"><Spinner /></span>
    </div>

    <p v-if="store.error" class="alert">{{ store.error }}</p>

    <div v-if="!store.loading && store.items.length === 0" class="empty-state">
      <div class="empty-state__title">Посты не найдены</div>
      <div>Измените фильтры или создайте новую публикацию.</div>
    </div>

    <template v-else>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Публикация</th>
              <th>Автор</th>
              <th>Тема</th>
              <th>Статус</th>
              <th>Просмотры</th>
              <th>Дата</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="post in store.items" :key="post.id">
              <td>
                <a href="#" class="table__title" @click.prevent="router.push(`/posts/${post.id}`)">
                  {{ post.title }}
                </a>
                <div class="table__sub">{{ post.body.slice(0, 80) }}…</div>
              </td>
              <td>{{ post.author.nickname }}</td>
              <td>{{ post.topic || 'Без темы' }}</td>
              <td>
                <Badge :tone="statusTone(post.status)">{{ statusLabel(post.status) }}</Badge>
              </td>
              <td>{{ post.views }}</td>
              <td class="muted">{{ formatDate(post.createdAt) }}</td>
              <td class="table__actions">
                <div class="actions actions--right">
                  <Button size="sm" variant="default" @click="router.push(`/posts/${post.id}`)">Открыть</Button>
                  <Button
                    v-if="post.status !== 'removed'"
                    size="sm"
                    variant="danger"
                    :disabled="store.busyIds.has(post.id)"
                    @click="openRemove(post)"
                  >
                    Скрыть
                  </Button>
                  <Button
                    v-else
                    size="sm"
                    variant="primary"
                    :disabled="store.busyIds.has(post.id)"
                    @click="restorePost(post)"
                  >
                    Восстановить
                  </Button>
                </div>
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

    <Modal v-model:open="modalOpen" title="Скрыть пост" size="md">
      <p class="muted">Пост исчезнет из публичной ленты, но останется в панели и его можно будет восстановить.</p>
      <label class="field">
        Причина
        <textarea v-model="reason" rows="3" maxlength="500"></textarea>
      </label>
      <div class="form-actions">
        <Button variant="ghost" @click="modalOpen = false">Отмена</Button>
        <Button variant="danger" @click="confirmRemove">Скрыть пост</Button>
      </div>
    </Modal>
  </div>
</template>
