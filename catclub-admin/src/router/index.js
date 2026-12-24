import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/components/layout/AppLayout.vue'
import LoginView from '@/views/LoginView.vue'
import DashboardView from '@/views/DashboardView.vue'
import PostsView from '@/views/PostsView.vue'
import PostDetailView from '@/views/PostDetailView.vue'
import TopicsView from '@/views/TopicsView.vue'
import EventsView from '@/views/EventsView.vue'
import UsersView from '@/views/UsersView.vue'
import UserDetailView from '@/views/UserDetailView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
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
        { path: '', redirect: '/dashboard' },
        {
          path: 'dashboard',
          name: 'dashboard',
          component: DashboardView,
          meta: { title: 'Дашборд' },
        },
        {
          path: 'posts',
          name: 'posts',
          component: PostsView,
          meta: { title: 'Посты' },
        },
        {
          path: 'posts/new',
          name: 'post-create',
          component: PostDetailView,
          meta: { title: 'Новый пост' },
        },
        {
          path: 'posts/:id',
          name: 'post-detail',
          component: PostDetailView,
          meta: { title: 'Пост' },
        },
        {
          path: 'topics',
          name: 'topics',
          component: TopicsView,
          meta: { title: 'Темы' },
        },
        {
          path: 'events',
          name: 'events',
          component: EventsView,
          meta: { title: 'События' },
        },
        {
          path: 'users',
          name: 'users',
          component: UsersView,
          meta: { title: 'Пользователи', roles: ['admin'] },
        },
        {
          path: 'users/:id',
          name: 'user-detail',
          component: UserDetailView,
          meta: { title: 'Пользователь', roles: ['admin'] },
        },
        { path: 'queue', redirect: '/posts' },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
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
    return '/dashboard'
  }

  if (to.meta.roles && !to.meta.roles.includes(auth.role)) {
    return '/dashboard'
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} — CatClub Admin` : 'CatClub Admin'
})

export default router
