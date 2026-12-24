import { ref } from 'vue'

const toasts = ref([])
let nextId = 1

function push(toast) {
  const id = nextId++
  const item = { id, timeout: 4000, ...toast }
  toasts.value = [...toasts.value, item]
  if (item.timeout) {
    window.setTimeout(() => dismiss(id), item.timeout)
  }
  return id
}

function dismiss(id) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

export function useToast() {
  return {
    toasts,
    success: (message) => push({ type: 'success', message }),
    danger: (message) => push({ type: 'danger', message }),
    undoable: (message, onUndo) =>
      push({
        type: 'warning',
        message,
        actionLabel: 'Отменить',
        onAction: onUndo,
        timeout: 6000,
      }),
    dismiss,
  }
}
