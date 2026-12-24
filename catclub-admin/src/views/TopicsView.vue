<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useTopicsStore } from '@/stores/topics'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Modal from '@/components/ui/Modal.vue'
import Pagination from '@/components/ui/Pagination.vue'
import Spinner from '@/components/ui/Spinner.vue'

const store = useTopicsStore()
const toast = useToast()

const formOpen = ref(false)
const deleteOpen = ref(false)
const editing = ref(null)
const deleting = ref(null)
const saving = ref(false)
const formError = ref('')
const form = reactive({ title: '', slug: '' })
let searchTimer = null

onMounted(() => store.load().catch(() => {}))

watch(
  () => [store.filters.sort, store.filters.perPage],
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
  editing.value = null
  form.title = ''
  form.slug = ''
  formError.value = ''
  formOpen.value = true
}

function openEdit(topic) {
  editing.value = topic
  form.title = topic.title
  form.slug = topic.slug
  formError.value = ''
  formOpen.value = true
}

async function save() {
  if (form.title.trim().length < 2) {
    formError.value = 'Название должно быть не короче 2 символов'
    return
  }
  saving.value = true
  formError.value = ''
  try {
    if (editing.value) {
      await store.update(editing.value, {
        title: form.title.trim(),
        ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
      })
      toast.success('Тема обновлена')
    } else {
      await store.create({ title: form.title.trim() })
      toast.success('Тема создана')
    }
    formOpen.value = false
    await store.load()
  } catch (e) {
    formError.value = e.response?.data?.message || 'Не удалось сохранить тему'
  } finally {
    saving.value = false
  }
}

function openDelete(topic) {
  deleting.value = topic
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleting.value) return
  const topic = deleting.value
  deleteOpen.value = false
  try {
    await store.remove(topic)
    toast.success('Тема удалена')
  } catch (e) {
    toast.danger(e.response?.data?.message || 'Не удалось удалить тему')
  }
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
        <h1>Темы</h1>
        <p class="page-head__hint">Разделы форума, по которым участники публикуют истории и вопросы.</p>
      </div>
      <div class="page-actions">
        <Button variant="primary" @click="openCreate">+ Новая тема</Button>
      </div>
    </div>

    <div class="toolbar">
      <input v-model="store.filters.q" class="toolbar__search" type="search" placeholder="Поиск по названию…" />
      <select v-model="store.filters.sort" aria-label="Сортировка">
        <option value="posts_desc">Больше постов</option>
        <option value="title_asc">Название А–Я</option>
        <option value="title_desc">Название Я–А</option>
        <option value="created_desc">Сначала новые</option>
      </select>
      <select v-model.number="store.filters.perPage" aria-label="Тем на странице">
        <option :value="8">8 на странице</option>
        <option :value="12">12 на странице</option>
      </select>
      <span v-if="store.loading" class="toolbar__spacer"><Spinner /></span>
    </div>

    <p v-if="store.error" class="alert">{{ store.error }}</p>

    <div v-if="!store.loading && store.items.length === 0" class="empty-state">
      <div class="empty-state__title">Темы не найдены</div>
      <div>Создайте первый раздел форума.</div>
    </div>

    <template v-else>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Название</th>
              <th>Slug</th>
              <th>Постов</th>
              <th>Создана</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="topic in store.items" :key="topic.id">
              <td>
                <div class="table__title">{{ topic.title }}</div>
                <div class="table__sub">ID {{ topic.id }}</div>
              </td>
              <td><code>{{ topic.slug }}</code></td>
              <td>
                <Badge :tone="topic.postsCount > 0 ? 'default' : 'warning'">{{ topic.postsCount }}</Badge>
              </td>
              <td class="muted">{{ formatDate(topic.createdAt) }}</td>
              <td class="table__actions">
                <div class="actions actions--right">
                  <Button size="sm" variant="default" @click="openEdit(topic)">Изменить</Button>
                  <Button
                    size="sm"
                    variant="danger"
                    :disabled="store.busyIds.has(topic.id)"
                    :title="topic.postsCount > 0 ? 'Пока к теме привязаны посты, удалить её нельзя' : ''"
                    @click="openDelete(topic)"
                  >
                    Удалить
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

    <Modal v-model:open="formOpen" :title="editing ? 'Изменить тему' : 'Новая тема'" size="md">
      <div class="form-grid form-grid--full">
        <label class="field">
          Название
          <input v-model="form.title" maxlength="120" placeholder="Например, «Здоровье и уход»" />
        </label>
        <label class="field">
          Slug
          <input v-model="form.slug" maxlength="120" placeholder="health-and-care" />
        </label>
      </div>
      <p class="muted" style="font-size: 12px; margin-top: 8px">
        {{ editing ? 'Латинский идентификатор для ссылки. Можно оставить без изменений.' : 'Slug сформируется автоматически из названия.' }}
      </p>
      <p v-if="formError" class="alert" style="margin-top: 12px">{{ formError }}</p>
      <div class="form-actions">
        <Button variant="ghost" @click="formOpen = false">Отмена</Button>
        <Button variant="primary" :disabled="saving" @click="save">
          {{ saving ? 'Сохраняем…' : editing ? 'Сохранить' : 'Создать' }}
        </Button>
      </div>
    </Modal>

    <Modal v-model:open="deleteOpen" title="Удалить тему?">
      <p class="muted">
        Тема «{{ deleting?.title }}» будет удалена. Удаление возможно только у темы без постов.
      </p>
      <p v-if="deleting?.postsCount" class="alert">
        К теме привязано постов: {{ deleting.postsCount }}. Сначала перенесите или удалите их.
      </p>
      <div class="form-actions">
        <Button variant="ghost" @click="deleteOpen = false">Отмена</Button>
        <Button variant="danger" :disabled="deleting?.postsCount > 0" @click="confirmDelete">Удалить</Button>
      </div>
    </Modal>
  </div>
</template>
