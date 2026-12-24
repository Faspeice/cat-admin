<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Button from '@/components/ui/Button.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const title = computed(() => route.meta.title || 'Панель управления')

async function logout() {
  await auth.logout()
  router.replace('/login')
}
</script>

<template>
  <header class="header">
    <div>
      <h1>{{ title }}</h1>
      <p class="header__subtitle">КэтКлуб · административная панель</p>
    </div>
    <div class="header__user">
      <span class="header__role" :class="`header__role--${auth.role}`">{{ auth.roleLabel }}</span>
      <span class="header__name">{{ auth.me?.nickname }}</span>
      <Button size="sm" variant="ghost" @click="logout">Выйти</Button>
    </div>
  </header>
</template>

<style scoped>
.header {
  min-height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 28px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}
.header h1 {
  margin: 0;
  font-size: 20px;
}
.header__subtitle {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}
.header__user {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-muted);
  flex-wrap: wrap;
  justify-content: flex-end;
}
.header__role {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  padding: 4px 8px;
  border-radius: 999px;
  background: #f2e7dc;
  color: #7a4b28;
}
.header__role--admin {
  background: #fde8e8;
  color: var(--danger);
}
.header__role--moderator {
  background: #fff4e5;
  color: var(--warning);
}
.header__name {
  font-size: 14px;
  color: var(--text);
  font-weight: 600;
}
@media (max-width: 700px) {
  .header {
    padding: 12px 16px;
    align-items: flex-start;
    flex-direction: column;
  }
  .header__user {
    justify-content: flex-start;
  }
}
</style>
