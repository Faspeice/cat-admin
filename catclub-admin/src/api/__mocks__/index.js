const wait = (data, ms = 250) => new Promise((resolve) => setTimeout(() => resolve(data), ms))

const me = { id: '1', nickname: 'mod_anna', role: 'admin' }

const posts = [
  {
    id: '1',
    userId: '1',
    topicId: '1',
    title: 'Мой мейн-кун',
    body: 'Посмотрите, какой красавец! Ему уже 2 года.',
    photoUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800',
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'pending',
    removedReason: null,
    author: { id: '1', nickname: 'catlover' },
    topic: 'Породы',
    reportsCount: 2,
    lastReport: { reason: 'spam', createdAt: new Date().toISOString() },
  },
  {
    id: '2',
    userId: '2',
    topicId: '2',
    title: 'Корм для котят',
    body: 'Ребята, чем кормите котят до 6 месяцев?',
    photoUrl: '',
    createdAt: new Date(Date.now() - 86400_000).toISOString(),
    updatedAt: new Date(Date.now() - 86400_000).toISOString(),
    status: 'published',
    removedReason: null,
    author: { id: '2', nickname: 'kitty_mom' },
    topic: 'Здоровье',
    reportsCount: 0,
    lastReport: null,
  },
  {
    id: '3',
    userId: '3',
    topicId: '3',
    title: 'Продам котят срочно',
    body: 'Дорого и быстро. Пишите в личку.',
    photoUrl: '',
    createdAt: new Date(Date.now() - 7200_000).toISOString(),
    updatedAt: new Date(Date.now() - 1800_000).toISOString(),
    status: 'pending',
    removedReason: null,
    author: { id: '3', nickname: 'seller_01' },
    topic: 'Объявления',
    reportsCount: 8,
    lastReport: { reason: 'ads', createdAt: new Date().toISOString() },
  },
]

const users = [
  { id: '1', nickname: 'catlover', email: 'c@x.com', status: 'active', postsCount: 12, reportsCount: 2, createdAt: new Date().toISOString() },
  { id: '2', nickname: 'kitty_mom', email: 'k@x.com', status: 'active', postsCount: 45, reportsCount: 0, createdAt: new Date().toISOString() },
  { id: '3', nickname: 'seller_01', email: 's@x.com', status: 'restricted', postsCount: 3, reportsCount: 8, createdAt: new Date().toISOString() },
]

const audit = []
let auditId = 1
function addAudit(entry) {
  audit.unshift({
    ...entry,
    id: String(auditId++),
    actor: { id: me.id, nickname: me.nickname },
    createdAt: new Date().toISOString(),
  })
}

export const mockAuthApi = {
  login: async ({ login, password }) => {
    if (!login || !password) {
      throw { response: { data: { message: 'Введите логин и пароль' } } }
    }
    return wait({ accessToken: 'mock-access-' + Date.now(), refreshToken: 'mock-refresh', expiresIn: 3600 })
  },
  me: async () => wait(me),
  logout: async () => wait(undefined),
  refresh: async () => wait({ accessToken: 'mock-access-' + Date.now(), refreshToken: 'mock-refresh', expiresIn: 3600 }),
}

export const mockPostsApi = {
  list: async (params = {}) => {
    let list = [...posts]
    if (params.status && params.status !== 'all') list = list.filter((p) => p.status === params.status)
    if (params.q) list = list.filter((p) => p.title.toLowerCase().includes(params.q.toLowerCase()))
    return wait({ items: list, total: list.length, page: params.page ?? 1, perPage: params.perPage ?? 20 })
  },
  get: async (id) => {
    const p = posts.find((x) => String(x.id) === String(id))
    if (!p) {
      const err = new Error('Пост не найден')
      err.status = 404
      throw err
    }
    return wait({ ...p })
  },
  update: async (id, patch) => {
    const p = posts.find((x) => String(x.id) === String(id))
    if (!p) {
      const err = new Error('Пост не найден')
      err.status = 404
      throw err
    }
    Object.assign(p, patch, { updatedAt: new Date().toISOString() })
    addAudit({ action: 'post.update', targetId: id, diff: patch })
    return wait({ ...p })
  },
  remove: async (id, reason) => {
    const p = posts.find((x) => String(x.id) === String(id))
    if (p) {
      p.status = 'removed'
      p.removedReason = reason
      p.updatedAt = new Date().toISOString()
      addAudit({ action: 'post.remove', targetId: id, reason })
    }
    return wait(undefined)
  },
  restore: async (id) => {
    const p = posts.find((x) => String(x.id) === String(id))
    if (p) {
      p.status = 'published'
      p.removedReason = null
      p.updatedAt = new Date().toISOString()
      addAudit({ action: 'post.restore', targetId: id })
    }
    return wait(undefined)
  },
}

export const mockUsersApi = {
  list: async (params = {}) => {
    let list = [...users]
    if (params.status && params.status !== 'all') list = list.filter((u) => u.status === params.status)
    if (params.q) list = list.filter((u) => u.nickname.toLowerCase().includes(params.q.toLowerCase()))
    return wait({ items: list, total: list.length, page: params.page ?? 1, perPage: params.perPage ?? 20 })
  },
  get: async (id) => {
    const u = users.find((x) => String(x.id) === String(id))
    if (!u) {
      const err = new Error('Пользователь не найден')
      err.status = 404
      throw err
    }
    return wait({ ...u })
  },
  ban: async (payload) => {
    const u = users.find((x) => x.id === payload.userId)
    if (u) {
      u.status = 'banned'
      u.ban = {
        reason: payload.reason,
        expiresAt: payload.durationHours ? new Date(Date.now() + payload.durationHours * 3600_000).toISOString() : null,
        createdAt: new Date().toISOString(),
      }
      addAudit({ action: 'user.ban', targetId: u.id, reason: payload.reason })
    }
    return wait(undefined)
  },
  unban: async (userId) => {
    const u = users.find((x) => x.id === userId)
    if (u) {
      u.status = 'active'
      u.ban = null
      addAudit({ action: 'user.unban', targetId: u.id })
    }
    return wait(undefined)
  },
}

export const mockModerationApi = {
  audit: async (params = {}) =>
    wait({
      items: audit,
      total: audit.length,
      page: params.page ?? 1,
      perPage: params.perPage ?? 20,
    }),
}
