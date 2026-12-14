<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Spinner from '@/components/ui/Spinner.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Modal from '@/components/ui/Modal.vue'

const router = useRouter()
const store = usePostsStore()
const toast = useToast()

const modalOpen = ref(false)
const reason = ref('нарушение правил')
const selected = ref(null)

onMounted(() => store.load())
watch(() => ({ ...store.filters }), () => store.load())

function openRemove(post) {
  selected.value = post
  reason.value = 'нарушение правил'
  modalOpen.value = true
}

async function confirmRemove() {
  const post = selected.value
  if (!post) return
  const snapshot = { ...post }
  modalOpen.value = false
  try {
    await store.remove(post, reason.value || 'нарушение правил')
    toast.undoable('Пост удалён', async () => {
      await store.restore(snapshot)
      toast.success('Пост восстановлен')
    })
  } catch {
    toast.danger('Не удалось удалить пост')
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

function statusTone(s) {
  if (s === 'published') return 'success'
  if (s === 'removed') return 'danger'
  if (s === 'pending') return 'warning'
  return 'default'
}
</script>

<template>
  <div>
    <div class="toolbar">
      <select v-model="store.filters.status">
        <option value="pending">Только ожидающие</option>
        <option value="all">Все</option>
        <option value="published">Опубликованные</option>
        <option value="removed">Удалённые</option>
      </select>
      <input v-model="store.filters.q" placeholder="Поиск по заголовку…" class="toolbar__search" />
      <span v-if="store.loading" class="toolbar__loading"><Spinner /></span>
    </div>

    <p v-if="store.error" class="err">{{ store.error }}</p>

    <EmptyState
      v-if="!store.loading && store.items.length === 0"
      title="Очередь пуста"
      hint="Нет постов, требующих модерации"
    />

    <table v-else class="table">
      <thead>
        <tr>
          <th>Заголовок</th>
          <th>Автор</th>
          <th>Тема</th>
          <th>Статус</th>
          <th>Жалобы</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in store.items" :key="p.id">
          <td>
            <a href="#" @click.prevent="router.push(`/posts/${p.id}`)">{{ p.title }}</a>
          </td>
          <td>{{ p.author.nickname }}</td>
          <td>{{ p.topic }}</td>
          <td><Badge :tone="statusTone(p.status)">{{ p.status }}</Badge></td>
          <td>{{ p.reportsCount }}</td>
          <td class="table__actions">
            <Button
              v-if="p.status !== 'removed'"
              size="sm"
              variant="danger"
              :disabled="store.busyIds.has(p.id)"
              @click="openRemove(p)"
            >
              Удалить
            </Button>
            <Button
              v-else
              size="sm"
              variant="primary"
              :disabled="store.busyIds.has(p.id)"
              @click="restorePost(p)"
            >
              Восстановить
            </Button>
          </td>
        </tr>
      </tbody>
    </table>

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
.toolbar { display: flex; gap: 8px; align-items: center; margin-bottom: 16px; }
.toolbar select { width: auto; }
.toolbar__search { flex: 1; max-width: 320px; }
.toolbar__loading { margin-left: 8px; }
.err { color: var(--danger); }
.table { width: 100%; border-collapse: collapse; background: var(--surface); border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow-sm); }
.table th, .table td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); }
.table th { background: var(--surface-2); font-weight: 500; font-size: 13px; color: var(--text-muted); }
.table__actions { text-align: right; }
.reason { display: flex; flex-direction: column; gap: 6px; color: var(--text-muted); font-size: 13px; }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
</style>
