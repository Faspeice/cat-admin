<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStatsStore } from '@/stores/stats'
import { useAuthStore } from '@/stores/auth'
import ChartPanel from '@/components/ui/ChartPanel.vue'
import Spinner from '@/components/ui/Spinner.vue'
import Button from '@/components/ui/Button.vue'

const statsStore = useStatsStore()
const auth = useAuthStore()
const router = useRouter()

const stats = computed(() => statsStore.data)
const counts = computed(() => stats.value?.counts ?? {})

const monthNames = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

function monthLabel(value) {
  const [year, month] = String(value).split('-')
  return `${monthNames[Number(month) - 1] ?? month} ${String(year).slice(2)}`
}

function dayLabel(value) {
  const [, month, day] = String(value).split('-')
  return `${day}.${month}`
}

const postLabels = computed(() => (stats.value?.postsByMonth ?? []).map((r) => monthLabel(r.month)))
const postData = computed(() => (stats.value?.postsByMonth ?? []).map((r) => r.count))
const eventLabels = computed(() => (stats.value?.eventsByMonth ?? []).map((r) => monthLabel(r.month)))
const eventData = computed(() => (stats.value?.eventsByMonth ?? []).map((r) => r.count))
const viewLabels = computed(() => (stats.value?.viewsByDay ?? []).map((r) => dayLabel(r.day)))
const viewData = computed(() => (stats.value?.viewsByDay ?? []).map((r) => r.count))

const roleLabels = computed(() => ['Пользователи', 'Модераторы', 'Администраторы'])
const roleData = computed(() => {
  const r = stats.value?.roles ?? {}
  return [r.user ?? 0, r.moderator ?? 0, r.admin ?? 0]
})

const barOptions = {
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 5 } },
    y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: 'rgba(122, 107, 93, 0.12)' } },
  },
}

const lineOptions = {
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false }, ticks: { maxRotation: 0, maxTicksLimit: 7 } },
    y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: 'rgba(122, 107, 93, 0.12)' } },
  },
  elements: { point: { radius: 2, hoverRadius: 4 } },
}

const postChart = computed(() => [
  {
    label: 'Посты',
    data: postData.value,
    backgroundColor: 'rgba(196, 92, 38, 0.78)',
    borderRadius: 6,
    maxBarThickness: 28,
  },
])

const eventChart = computed(() => [
  {
    label: 'События',
    data: eventData.value,
    backgroundColor: 'rgba(47, 125, 74, 0.72)',
    borderRadius: 6,
    maxBarThickness: 28,
  },
])

const viewChart = computed(() => [
  {
    label: 'Просмотры',
    data: viewData.value,
    borderColor: '#c45c26',
    backgroundColor: 'rgba(196, 92, 38, 0.12)',
    fill: true,
    tension: 0.35,
    borderWidth: 2,
  },
])

const roleChart = computed(() => [
  {
    data: roleData.value,
    backgroundColor: ['#d8c3a5', '#f0a16d', '#b42318'],
    borderWidth: 0,
    hoverOffset: 4,
  },
])

function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' })
}

function formatDateTime(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function statusLabel(status) {
  if (status === 'upcoming') return 'Скоро'
  if (status === 'ongoing') return 'Сейчас'
  return 'Прошло'
}

onMounted(() => {
  statsStore.load().catch(() => {})
})
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1>Сводка по клубу</h1>
        <p class="page-head__hint">Актуальные показатели публичного сайта и активность участников.</p>
      </div>
      <div class="page-actions">
        <Button size="sm" variant="default" :disabled="statsStore.loading" @click="statsStore.load()">
          Обновить
        </Button>
      </div>
    </div>

    <div v-if="statsStore.loading && !stats" class="card empty-state"><Spinner /></div>
    <div v-else-if="statsStore.error && !stats" class="alert">
      {{ statsStore.error }}
      <Button size="sm" variant="ghost" @click="statsStore.load()">Повторить</Button>
    </div>

    <template v-else-if="stats">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-card__label">Пользователи</div>
          <div class="stat-card__value">{{ counts.users }}</div>
          <div class="stat-card__hint">{{ counts.staff }} в панели</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label">Посты</div>
          <div class="stat-card__value">{{ counts.posts }}</div>
          <div class="stat-card__hint">скрыто: {{ counts.removedPosts }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label">Темы</div>
          <div class="stat-card__value">{{ counts.topics }}</div>
          <div class="stat-card__hint">разделов форума</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label">События</div>
          <div class="stat-card__value">{{ counts.events }}</div>
          <div class="stat-card__hint">предстоящих: {{ counts.upcomingEvents }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label">Просмотры</div>
          <div class="stat-card__value">{{ counts.views }}</div>
          <div class="stat-card__hint">карточек постов</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label">Блокировки</div>
          <div class="stat-card__value">{{ counts.banned }}</div>
          <div class="stat-card__hint">активных банов</div>
        </div>
      </div>

      <div class="charts-grid">
        <div class="chart-card">
          <h2>Посты по месяцам</h2>
          <ChartPanel type="bar" :labels="postLabels" :datasets="postChart" :options="barOptions" :height="230" />
        </div>
        <div class="chart-card">
          <h2>Роли пользователей</h2>
          <ChartPanel type="doughnut" :labels="roleLabels" :datasets="roleChart" :height="230" />
        </div>
        <div class="chart-card">
          <h2>Просмотры за 14 дней</h2>
          <ChartPanel type="line" :labels="viewLabels" :datasets="viewChart" :options="lineOptions" :height="230" />
        </div>
        <div class="chart-card">
          <h2>События по месяцам</h2>
          <ChartPanel type="bar" :labels="eventLabels" :datasets="eventChart" :options="barOptions" :height="230" />
        </div>
      </div>

      <div class="dashboard-columns">
        <div class="card">
          <h2 class="section-title">Популярные посты</h2>
          <ul v-if="stats.topPosts?.length" class="mini-list">
            <li v-for="post in stats.topPosts" :key="post.id">
              <a :href="`/posts/${post.id}`" @click.prevent="router.push(`/posts/${post.id}`)">
                {{ post.title }}
              </a>
              <span class="mini-list__meta">{{ post.views }} просмотров</span>
            </li>
          </ul>
          <p v-else class="muted">Просмотров пока нет.</p>
        </div>

        <div class="card">
          <h2 class="section-title">Ближайшие события</h2>
          <ul v-if="stats.recentEvents?.length" class="mini-list">
            <li v-for="event in stats.recentEvents" :key="event.id">
              <div>
                <div class="table__title">{{ event.title }}</div>
                <div class="table__sub">{{ event.place || 'Место не указано' }}</div>
              </div>
              <span class="mini-list__meta">{{ formatDateTime(event.startsAt) }} · {{ statusLabel(event.status) }}</span>
            </li>
          </ul>
          <p v-else class="muted">Предстоящих событий нет.</p>
        </div>

        <div class="card">
          <h2 class="section-title">Темы клуба</h2>
          <ul v-if="stats.topTopics?.length" class="mini-list">
            <li v-for="topic in stats.topTopics" :key="topic.id">
              <span>{{ topic.title }}</span>
              <span class="mini-list__meta">{{ topic.postsCount }} постов</span>
            </li>
          </ul>
          <p v-else class="muted">Тем пока нет.</p>
        </div>

        <div class="card">
          <h2 class="section-title">Последние блокировки</h2>
          <p class="muted">
            Активных блокировок: <b>{{ counts.banned }}</b>. Управление доступно в разделе
            <template v-if="auth.role !== 'admin'">пользователей (только администратор).</template>
            <template v-else>
              <a href="/users" @click.prevent="router.push('/users')">«Пользователи»</a>.
            </template>
          </p>
        </div>
      </div>
    </template>
  </div>
</template>
