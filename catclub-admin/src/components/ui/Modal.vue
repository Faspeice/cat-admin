<script setup>
defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  size: { type: String, default: 'md' },
})
const emit = defineEmits(['update:open', 'close'])

function close() {
  emit('update:open', false)
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="backdrop" @click.self="close">
      <div class="modal" :class="`modal--${size}`" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2 v-if="title">{{ title }}</h2>
          <button class="modal__close" type="button" aria-label="Закрыть" @click="close">×</button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(44, 33, 24, 0.42);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 40;
  padding: 16px;
}
.modal {
  width: min(480px, 100%);
  max-height: 90vh;
  overflow: auto;
  background: var(--surface);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(44, 33, 24, 0.2);
}
.modal--lg {
  width: min(640px, 100%);
}
.modal__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.modal h2 {
  margin: 0 0 12px;
  font-size: 18px;
}
.modal__close {
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 8px;
  background: var(--surface-2);
  color: var(--text-muted);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}
.modal__close:hover {
  color: var(--text);
}
</style>
