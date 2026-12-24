<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import { useToast } from '@/composables/useToast'
import { topicsApi, uploadsApi } from '@/api'
import { mediaUrl } from '@/utils/media'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Spinner from '@/components/ui/Spinner.vue'
import Modal from '@/components/ui/Modal.vue'

const route = useRoute()
const router = useRouter()
const store = usePostsStore()
const toast = useToast()

const topics = ref([])
const editing = ref(false)
const saving = ref(false)
const uploading = ref(false)
const localError = ref('')
const removeModal = ref(false)
const deleteModal = ref(false)
const reason = ref('Нарушение правил клуба')
const draft = ref({ title: '', body: '', topicId: null, photoUrl: '' })
const fileInput = ref(null)

const isCreate = computed(() => route.name === 'post-create')
const post = computed(() => store.current)

function fillDraft(value) {
  draft.value = {
    title: value?.title ?? '',
    body: value?.body ?? '',
    topicId: value?.topicId ?? null,
    photoUrl: value?.photoUrl ?? '',
  }
}

async function loadTopics() {
  try {
    const data = await topicsApi.list({ perPage: 50, page: 1, sort: 'title_asc' })
    topics.value = data.items
  } catch {
    topics.value = []
  }
}

async function load() {
  localError.value = ''
  if (isCreate.value) {
    fillDraft(null)
    editing.value = true
    return
  }
  try {
    await store.loadOne(route.params.id)
    fillDraft(store.current)
    editing.value = false
  } catch {
    /* store.error уже заполнен */
  }
}

onMounted(() => {
  loadTopics()
  load()
})
watch(() => route.fullPath, load)

function startEdit() {
  fillDraft(post.value)
  localError.value = ''
  editing.value = true
}

function cancelEdit() {
  if (isCreate.value) {
    router.push('/posts')
    return
  }
  fillDraft(post.value)
  editing.value = false
  localError.value = ''
}

function validate() {
  if (draft.value.title.trim().length < 3) return 'Заголовок должен быть не короче 3 символов'
  if (!draft.value.body.trim()) return 'Введите текст поста'
  return ''
}

async function save() {
  const error = validate()
  if (error) {
    localError.value = error
    return
  }
  saving.value = true
  localError.value = ''
  const payload = {
    title: draft.value.title.trim(),
    body: draft.value.body.trim(),
    topicId: draft.value.topicId || null,
    photoUrl: draft.value.photoUrl.trim(),
  }
  try {
    if (isCreate.value) {
      const created = await store.create(payload)
      toast.success('Пост создан')
      await router.replace(`/posts/${created.id}`)
    } else {
      await store.update(post.value, payload)
      editing.value = false
      toast.success('Пост сохранён')
    }
  } catch (e) {
    localError.value = e.response?.data?.message || 'Не удалось сохранить пост'
    toast.danger(localError.value)
  } finally {
    saving.value = false
  }
}

async function onFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    toast.danger('Файл больше 5 МБ')
    event.target.value = ''
    return
  }
  uploading.value = true
  try {
    const result = await uploadsApi.upload(file)
    draft.value.photoUrl = result.url
    toast.success('Изображение загружено')
  } catch (e) {
    toast.danger(e.response?.data?.message || 'Не удалось загрузить изображение')
  } finally {
    uploading.value = false
    event.target.value = ''
  }
}

function clearPhoto() {
  draft.value.photoUrl = ''
  if (fileInput.value) fileInput.value.value = ''
}

async function confirmRemove() {
  if (!post.value) return
  removeModal.value = false
  try {
    await store.remove(post.value, reason.value || 'Нарушение правил клуба')
    toast.success('Пост скрыт из публичной ленты')
  } catch {
    toast.danger('Не удалось скрыть пост')
  }
}

async function restorePost() {
  if (!post.value) return
  try {
    await store.restore(post.value)
    toast.success('Пост восстановлен')
  } catch {
    toast.danger('Не удалось восстановить пост')
  }
}

async function confirmDelete() {
  if (!post.value) return
  deleteModal.value = false
  try {
    await store.deletePermanent(post.value)
    toast.success('Пост удалён безвозвратно')
    router.push('/posts')
  } catch (e) {
    toast.danger(e.response?.data?.message || 'Не удалось удалить пост')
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
    <div v-if="store.loading && !post && !isCreate" class="card empty-state"><Spinner /></div>
    <div v-else-if="store.error && !post && !isCreate" class="alert">{{ store.error }}</div>

    <div v-else>
      <div class="page-head">
        <div>
          <button class="back-link" type="button" @click="router.push('/posts')">← К списку постов</button>
          <h1>{{ isCreate ? 'Новый пост' : post?.title }}</h1>
          <p v-if="!isCreate && post" class="page-head__hint">
            Автор: {{ post.author.nickname }} · создан {{ formatDate(post.createdAt) }} · просмотров: {{ post.views }}
          </p>
        </div>
        <div v-if="!isCreate && post" class="page-actions">
          <Badge :tone="statusTone(post.status)">{{ statusLabel(post.status) }}</Badge>
          <Button v-if="!editing" variant="primary" @click="startEdit">Редактировать</Button>
          <Button
            v-if="post.status !== 'removed'"
            variant="danger"
            :disabled="store.busyIds.has(post.id)"
            @click="removeModal = true"
          >
            Скрыть
          </Button>
          <Button
            v-else
            variant="primary"
            :disabled="store.busyIds.has(post.id)"
            @click="restorePost"
          >
            Восстановить
          </Button>
        </div>
      </div>

      <div v-if="post?.removedReason" class="alert">
        Пост скрыт. Причина: {{ post.removedReason }}
      </div>

      <div v-if="editing" class="card">
        <form @submit.prevent="save">
          <div class="form-grid">
            <label class="field">
              Заголовок
              <input v-model="draft.title" maxlength="200" placeholder="О чём публикация?" required />
            </label>
            <label class="field">
              Тема
              <select v-model="draft.topicId">
                <option :value="null">Без темы</option>
                <option v-for="topic in topics" :key="topic.id" :value="topic.id">{{ topic.title }}</option>
              </select>
            </label>
          </div>

          <label class="field" style="margin-top: 12px">
            Текст поста
            <textarea v-model="draft.body" rows="10" maxlength="8000" placeholder="Текст публикации"></textarea>
          </label>

          <div class="form-grid" style="margin-top: 12px">
            <label class="field">
              Изображение (URL)
              <input v-model="draft.photoUrl" placeholder="/uploads/... или https://..." />
            </label>
            <label class="field">
              Загрузить файл (до 5 МБ)
              <input
                ref="fileInput"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                :disabled="uploading"
                @change="onFileChange"
              />
            </label>
          </div>

          <div v-if="draft.photoUrl" class="photo-preview">
            <img :src="mediaUrl(draft.photoUrl)" alt="Предпросмотр" />
            <Button size="sm" variant="ghost" @click="clearPhoto">Убрать изображение</Button>
          </div>

          <p v-if="localError" class="alert" style="margin-top: 14px">{{ localError }}</p>

          <div class="form-actions">
            <Button variant="ghost" type="button" @click="cancelEdit">Отмена</Button>
            <Button variant="primary" type="submit" :disabled="saving || uploading">
              {{ uploading ? 'Загружаем…' : saving ? 'Сохраняем…' : isCreate ? 'Создать пост' : 'Сохранить' }}
            </Button>
          </div>
        </form>
      </div>

      <div v-else-if="post" class="post-view">
        <div class="card">
          <div class="post-view__meta">
            <div><span class="muted">Тема:</span> {{ post.topic || 'Без темы' }}</div>
            <div><span class="muted">Статус:</span> {{ statusLabel(post.status) }}</div>
            <div><span class="muted">Обновлён:</span> {{ formatDate(post.updatedAt) }}</div>
            <div><span class="muted">Просмотры:</span> {{ post.views }}</div>
          </div>
          <img v-if="post.photoUrl" class="post-view__photo" :src="mediaUrl(post.photoUrl)" :alt="post.title" />
          <div class="post-view__body">{{ post.body }}</div>
        </div>

        <div class="danger-zone">
          <div>
            <b>Удаление безвозвратно</b>
            <p class="muted">Пост и его комментарии будут удалены из базы данных. Действие нельзя отменить.</p>
          </div>
          <Button variant="danger" @click="deleteModal = true">Удалить навсегда</Button>
        </div>
      </div>

      <Modal v-model:open="removeModal" title="Скрыть пост">
        <p class="muted">Публикация исчезнет из ленты, но останется в панели.</p>
        <label class="field">
          Причина
          <textarea v-model="reason" rows="3" maxlength="500"></textarea>
        </label>
        <div class="form-actions">
          <Button variant="ghost" @click="removeModal = false">Отмена</Button>
          <Button variant="danger" @click="confirmRemove">Скрыть</Button>
        </div>
      </Modal>

      <Modal v-model:open="deleteModal" title="Удалить пост навсегда?">
        <p class="muted">
          Действие нельзя отменить. Пост «{{ post?.title }}» будет удалён из базы вместе с комментариями.
        </p>
        <div class="form-actions">
          <Button variant="ghost" @click="deleteModal = false">Отмена</Button>
          <Button variant="danger" @click="confirmDelete">Удалить навсегда</Button>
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
.photo-preview {
  margin-top: 14px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.photo-preview img {
  max-width: 220px;
  max-height: 130px;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid var(--border);
}
.post-view__meta {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  font-size: 13px;
  margin-bottom: 16px;
}
.post-view__photo {
  width: 100%;
  max-height: 420px;
  object-fit: cover;
  border-radius: var(--radius);
  margin-bottom: 16px;
}
.post-view__body {
  white-space: pre-wrap;
  line-height: 1.65;
  font-size: 15px;
}
.danger-zone {
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 1px solid #f2c7c3;
  border-radius: var(--radius);
  background: #fff7f6;
}
@media (max-width: 700px) {
  .post-view__meta {
    grid-template-columns: 1fr 1fr;
  }
  .danger-zone {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
