<script setup>
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()

async function runAction(item) {
  try {
    await item.onAction?.()
  } finally {
    dismiss(item.id)
  }
}
</script>

<template>
  <div class="toasts">
    <div v-for="item in toasts" :key="item.id" class="toast" :class="`toast--${item.type}`">
      <span>{{ item.message }}</span>
      <button v-if="item.actionLabel" class="toast__action" @click="runAction(item)">
        {{ item.actionLabel }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 16px;
  bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 50;
}
.toast {
  min-width: 240px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #2c2118;
  color: #fff;
  box-shadow: var(--shadow-sm);
}
.toast--success { background: var(--success); }
.toast--danger { background: var(--danger); }
.toast--warning { background: var(--warning); }
.toast__action {
  background: transparent;
  border: 0;
  color: inherit;
  font-weight: 700;
  cursor: pointer;
}
</style>
