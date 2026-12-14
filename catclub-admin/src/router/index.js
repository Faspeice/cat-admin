import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/components/layout/AppLayout.vue'
import LoginView from '@/views/LoginView.vue'
import PostQueueView from '@/views/PostQueueView.vue'
import PostDetailView from '@/views/PostDetailView.vue'
import UserListView from '@/views/UserListView.vue'
import UserDetailView from '@/views/UserDetailView.vue'
import AuditLogView from '@/views/AuditLogView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { public: true, title: 'Вход' },
    },
    {
      path: '/',
      component: AppLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/queue' },
        { path: 'queue', name: 'queue', component: PostQueueView, meta: { title: 'Очередь модерации' } },
        { path: 'posts/:id', name: 'post-detail', component: PostDetailView, meta: { title: 'Пост' } },
        { path: 'users', name: 'users', component: UserListView, meta: { title: 'Пользователи' } },
        { path: 'users/:id', name: 'user-detail', component: UserDetailView, meta: { title: 'Пользователь' } },
        { path: 'audit', name: 'audit', component: AuditLogView, meta: { title: 'Журнал' } },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!auth.me && localStorage.getItem('refresh_token')) {
    await auth.restore()
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { path: '/login', query: { next: to.fullPath } }
  }

  if (to.path === '/login' && auth.isAuthenticated) {
    return '/queue'
  }

  return true
})

export default router
