<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useEventsStore } from '@/stores/events'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Modal from '@/components/ui/Modal.vue'
import Pagination from '@/components/ui/Pagination.vue'
import Spinner from '@/components/ui/Spinner.vue'

const store = useEventsStore()
const toast = useToast()

const formOpen = ref(false)
const deleteOpen = ref(false)
const editing = ref(null)
const deleting = ref(null)
const saving = ref(false)
const formError = ref('')
const form = reactive({ title: '', body: '', place: '', startsAt: '', endsAt: '' })
let searchTimer = null

function pad(value) {
  return String(value).padStart(2, '0')
}

function toLocalInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function toIso(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

onMounted(() => store.load().catch(() => {}))

watch(
  () => [store.filters.scope, store.filters.sort, store.filters.perPage],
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
  Object.assign(form, { title: '', body: '', place: '', startsAt: '', endsAt: '' })
  formError.value = ''
  formOpen.value = true
}

function openEdit(event) {
  editing.value = event
  Object.assign(form, {
    title: event.title,
    body: event.body ?? '',
    place: event.place ?? '',
    startsAt: toLocalInput(event.startsAt),
    endsAt: toLocalInput(event.endsAt),
  })
  formError.value = ''
  formOpen.value = true
}

async function save() {
  if (form.title.trim().length < 3) {
    formError.value = 'Название должно быть не короче 3 символов'
    return
  }
  const startsAt = toIso(form.startsAt)
  if (!startsAt) {
    formError.value = 'Укажите дату и время начала'
    return
  }
  const endsAt = toIso(form.endsAt)
  if (endsAt && new Date(endsAt) <= new Date(startsAt)) {
    formError.value = 'Окончание должно быть позже начала'
    return
  }

  saving.value = true
  formError.value = ''
  const payload = {
    title: form.title.trim(),
    body: form.body.trim(),
    place: form.place.trim(),
    startsAt,
    endsAt,
  }
  try {
    if (editing.value) {
      await store.update(editing.value, payload)
      toast.success('Событие обновлено')
    } else {
      await store.create(payload)
      toast.success('Событие создано')
    }
    formOpen.value = false
    await store.load()
  } catch (e) {
    formError.value = e.response?.data?.message || 'Не удалось сохранить событие'
  } finally {
    saving.value = false
  }
}

function openDelete(event) {
  deleting.value = event
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleting.value) return
  const event = deleting.value
  deleteOpen.value = false
  try {
    await store.remove(event)
    toast.success('Событие удалено')
  } catch (e) {
    toast.danger(e.response?.data?.message || 'Не удалось удалить событие')
  }
}

function statusTone(status) {
  if (status === 'upcoming') return 'success'
  if (status === 'ongoing') return 'warning'
  return 'default'
}

function statusLabel(status) {
  if (status === 'upcoming') return 'Скоро'
  if (status === 'ongoing') return 'Сейчас'
  return 'Прошло'
}

function formatDateTime(value) {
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
    <div class="page-head">
      <div>
        <h1>События</h1>
        <p class="page-head__hint">Встречи, выставки и конкурсы клуба. События сразу попадают в календарь сайта.</p>
      </div>
      <div class="page-actions">
        <Button variant="primary" @click="openCreate">+ Новое событие</Button>
      </div>
    </div>

    <div class="toolbar">
      <input v-model="store.filters.q" class="toolbar__search" type="search" placeholder="Поиск по названию, месту или описанию…" />
      <select v-model="store.filters.scope" aria-label="Период">
        <option value="all">Все события</option>
        <option value="upcoming">Предстоящие</option>
        <option value="past">Прошедшие</option>
      </select>
      <select v-model="store.filters.sort" aria-label="Сортировка">
        <option value="starts_at_asc">Сначала ближайшие</option>
        <option value="starts_at_desc">Сначала поздние</option>
        <option value="title_asc">Название А–Я</option>
        <option value="title_desc">Название Я–А</option>
        <option value="created_at_desc">Недавно созданные</option>
      </select>
      <select v-model.number="store.filters.perPage" aria-label="Событий на странице">
        <option :value="8">8 на странице</option>
        <option :value="12">12 на странице</option>
      </select>
      <span v-if="store.loading" class="toolbar__spacer"><Spinner /></span>
    </div>

    <p v-if="store.error" class="alert">{{ store.error }}</p>

    <div v-if="!store.loading && store.items.length === 0" class="empty-state">
      <div class="empty-state__title">Событий не найдено</div>
      <div>Создайте первое событие клуба.</div>
    </div>

    <template v-else>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Событие</th>
              <th>Место</th>
              <th>Начало</th>
              <th>Окончание</th>
              <th>Статус</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="event in store.items" :key="event.id">
              <td>
                <div class="table__title">{{ event.title }}</div>
                <div class="table__sub">{{ event.body.slice(0, 90) }}</div>
              </td>
              <td>{{ event.place || '—' }}</td>
              <td>{{ formatDateTime(event.startsAt) }}</td>
              <td>{{ event.endsAt ? formatDateTime(event.endsAt) : '—' }}</td>
              <td><Badge :tone="statusTone(event.status)">{{ statusLabel(event.status) }}</Badge></td>
              <td class="table__actions">
                <div class="actions actions--right">
                  <Button size="sm" variant="default" @click="openEdit(event)">Изменить</Button>
                  <Button
                    size="sm"
                    variant="danger"
                    :disabled="store.busyIds.has(event.id)"
                    @click="openDelete(event)"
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

    <Modal v-model:open="formOpen" :title="editing ? 'Изменить событие' : 'Новое событие'" size="lg">
      <div class="form-grid">
        <label class="field">
          Название
          <input v-model="form.title" maxlength="140" placeholder="Встреча клуба в парке" />
        </label>
        <label class="field">
          Место
          <input v-model="form.place" maxlength="200" placeholder="г. Омск, парк «Зелёный остров»" />
        </label>
        <label class="field">
          Начало
          <input v-model="form.startsAt" type="datetime-local" />
        </label>
        <label class="field">
          Окончание
          <input v-model="form.endsAt" type="datetime-local" />
        </label>
      </div>
      <label class="field" style="margin-top: 12px">
        Описание
        <textarea v-model="form.body" rows="4" maxlength="5000" placeholder="Что будет на встрече?"></textarea>
      </label>
      <p v-if="formError" class="alert" style="margin-top: 12px">{{ formError }}</p>
      <div class="form-actions">
        <Button variant="ghost" @click="formOpen = false">Отмена</Button>
        <Button variant="primary" :disabled="saving" @click="save">
          {{ saving ? 'Сохраняем…' : editing ? 'Сохранить' : 'Создать' }}
        </Button>
      </div>
    </Modal>

    <Modal v-model:open="deleteOpen" title="Удалить событие?">
      <p class="muted">Событие «{{ deleting?.title }}» будет удалено из базы и из календаря сайта.</p>
      <div class="form-actions">
        <Button variant="ghost" @click="deleteOpen = false">Отмена</Button>
        <Button variant="danger" @click="confirmDelete">Удалить</Button>
      </div>
    </Modal>
  </div>
</template>
