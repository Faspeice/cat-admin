const PUBLIC_URL = String(import.meta.env.VITE_PUBLIC_URL || '').replace(/\/+$/, '')

/**
 * Приводит URL изображения из API к адресу публичного сайта.
 * API возвращает пути вида /uploads/... относительно публичного origin,
 * а админка может быть размещена на другом домене или порту.
 */
export function mediaUrl(value) {
  if (!value) return ''
  const url = String(value)
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:')) return url
  if (url.startsWith('/')) return `${PUBLIC_URL}${url}`
  return url
}
