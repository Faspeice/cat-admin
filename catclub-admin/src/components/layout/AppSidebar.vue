<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const auth = useAuthStore()

const links = computed(() => {
  const items = [
    { to: '/dashboard', label: 'Дашборд' },
    { to: '/posts', label: 'Посты' },
    { to: '/topics', label: 'Темы' },
    { to: '/events', label: 'События' },
  ]
  if (auth.role === 'admin') {
    items.push({ to: '/users', label: 'Пользователи' })
  }
  return items
})

function isActive(to) {
  if (to === '/dashboard') return route.path === '/dashboard'
  return route.path === to || route.path.startsWith(`${to}/`)
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar__brand">
      <span class="sidebar__logo">CC</span>
      <span class="sidebar__brand-text">
        <strong>CatClub</strong>
        <small>панель управления</small>
      </span>
    </div>

    <nav class="sidebar__nav" aria-label="Разделы панели">
      <router-link
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="sidebar__link"
        :class="{ 'is-active': isActive(link.to) }"
      >
        {{ link.label }}
      </router-link>
    </nav>

    <div class="sidebar__footer">
      <span class="sidebar__dot"></span>
      <span>API подключён</span>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: var(--sidebar-width);
  flex: 0 0 var(--sidebar-width);
  background: linear-gradient(180deg, #2c2118 0%, #241a12 100%);
  color: #f8efe6;
  min-height: 100vh;
  padding: 20px 12px;
  display: flex;
  flex-direction: column;
}
.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px 24px;
}
.sidebar__logo {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: #c45c26;
  font-weight: 800;
  font-size: 14px;
  letter-spacing: 0.5px;
}
.sidebar__brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}
.sidebar__brand-text strong {
  font-size: 17px;
}
.sidebar__brand-text small {
  font-size: 11px;
  color: #d8c8b8;
}
.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sidebar__link {
  display: block;
  padding: 10px 12px;
  border-radius: 9px;
  color: #f8efe6;
  font-size: 14px;
}
.sidebar__link:hover {
  background: rgba(255, 255, 255, 0.08);
}
.sidebar__link.is-active {
  background: rgba(196, 92, 38, 0.55);
  box-shadow: inset 3px 0 0 #f3a36e;
}
.sidebar__footer {
  margin-top: auto;
  padding: 14px 10px 4px;
  color: #cbb9a7;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.sidebar__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ecb71;
  box-shadow: 0 0 0 3px rgba(78, 203, 113, 0.16);
}
@media (max-width: 900px) {
  .sidebar {
    width: 100%;
    flex: none;
    min-height: auto;
    padding: 14px 16px;
    gap: 12px;
  }
  .sidebar__brand {
    padding: 0 0 4px;
  }
  .sidebar__nav {
    flex-direction: row;
    flex-wrap: wrap;
  }
  .sidebar__link {
    padding: 8px 12px;
  }
  .sidebar__footer {
    display: none;
  }
}
</style>
