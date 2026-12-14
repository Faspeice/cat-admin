<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Spinner from '@/components/ui/Spinner.vue'
import Modal from '@/components/ui/Modal.vue'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const store = usePostsStore()
const toast = useToast()

const editing = ref(false)
const saving = ref(false)
const draft = ref({ title: '', body: '', topic: '' })
const modalOpen = ref(false)
const reason = ref('нарушение правил')

const post = computed(() => store.current)

function fillDraft(value) {
  draft.value = {
    title: value?.title ?? '',
    body: value?.body ?? '',
    topic: value?.topic ?? '',
  }
}

async function load() {
  await store.loadOne(route.params.id)
  if (store.current) fillDraft(store.current)
}

onMounted(load)
watch(() => route.params.id, load)

async function save() {
  if (!post.value) return
  saving.value = true
  try {
    await store.update(post.value, draft.value)
    editing.value = false
    toast.success('Изменения сохранены')
  } catch {
    toast.danger('Не удалось сохранить')
  } finally {
    saving.value = false
  }
}

async function confirmRemove() {
  if (!post.value) return
  modalOpen.value = false
  try {
    await store.remove(post.value, reason.value || 'нарушение правил')
    toast.success('Пост удалён')
  } catch {
    toast.danger('Не удалось удалить пост')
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

function statusTone(s) {
  if (s === 'published') return 'success'
  if (s === 'removed') return 'danger'
  if (s === 'pending') return 'warning'
  return 'default'
}
</script>

<template>
  <div v-if="store.loading && !post" class="center"><Spinner /></div>
  <div v-else-if="!post" class="center">{{ store.error || 'Пост не найден' }}</div>
  <div v-else class="post">
    <header class="post__header">
      <button class="back" @click="router.push('/queue')">← Назад</button>
      <div class="post__title">
        <h1>{{ post.title }}</h1>
        <Badge :tone="statusTone(post.status)">{{ post.status }}</Badge>
      </div>
      <div class="post__actions">
        <Button v-if="!editing" variant="default" @click="editing = true">Редактировать</Button>
        <template v-else>
          <Button variant="ghost" @click="editing = false">Отмена</Button>
          <Button variant="primary" :disabled="saving" @click="save">Сохранить</Button>
        </template>
        <Button
          v-if="post.status !== 'removed'"
          variant="danger"
          :disabled="store.busyIds.has(post.id)"
          @click="modalOpen = true"
        >
          Удалить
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
    </header>

    <div class="post__meta">
      <div>Автор: <b>{{ post.author.nickname }}</b></div>
      <div>Тема: {{ post.topic }}</div>
      <div>Жалоб: {{ post.reportsCount }}</div>
      <div>Создан: {{ new Date(post.createdAt).toLocaleString() }}</div>
    </div>

    <img v-if="post.photoUrl" class="post__photo" :src="post.photoUrl" :alt="post.title" />

    <hr />

    <div v-if="!editing" class="post__body">{{ post.body }}</div>
    <div v-else class="post__edit">
      <label>Заголовок<input v-model="draft.title" /></label>
      <label>Тема<input v-model="draft.topic" /></label>
      <label>Текст<textarea v-model="draft.body" rows="8"></textarea></label>
    </div>

    <div v-if="post.removedReason" class="post__reason">
      Причина удаления: <b>{{ post.removedReason }}</b>
    </div>

    <Modal v-model:open="modalOpen" title="Удалить пост">
      <label class="reason">
        Причина
        <textarea v-model="reason" rows="3" />
      </label>
      <div class="modal-actions">
        <Button variant="ghost" @click="modalOpen = false">Отмена</Button>
        <Button variant="danger" @click="confirmRemove">Удалить</Button>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.center { text-align: center; padding: 40px; color: var(--text-muted); }
.post { max-width: 720px; }
.post__header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.post__title { flex: 1; display: flex; align-items: center; gap: 10px; }
.post__title h1 { margin: 0; font-size: 22px; }
.post__actions { display: flex; gap: 8px; flex-wrap: wrap; }
.post__meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; color: var(--text-muted); font-size: 13px; }
.post__photo { width: 100%; max-height: 360px; object-fit: cover; border-radius: var(--radius); margin-top: 16px; }
.post__body { white-space: pre-wrap; line-height: 1.6; }
.post__edit { display: flex; flex-direction: column; gap: 12px; }
.post__edit label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--text-muted); }
.post__edit textarea { resize: vertical; }
.post__reason { margin-top: 16px; padding: 10px 14px; background: #fde8e8; border-radius: var(--radius); color: var(--danger); }
.reason { display: flex; flex-direction: column; gap: 6px; color: var(--text-muted); font-size: 13px; }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
.back { background: transparent; border: none; cursor: pointer; color: var(--primary); font-size: 14px; }
</style>
