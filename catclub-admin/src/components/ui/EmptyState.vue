<script setup>
defineProps({
  title: { type: String, required: true },
  hint: { type: String, default: '' },
})
</script>

<template>
  <div class="empty">
    <div class="empty__title">{{ title }}</div>
    <div v-if="hint" class="empty__hint">{{ hint }}</div>
  </div>
</template>

<style scoped>
.empty {
  text-align: center;
  padding: 48px 16px;
  color: var(--text-muted);
  background: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}
.empty__title { font-size: 16px; font-weight: 600; color: var(--text); }
.empty__hint { margin-top: 6px; font-size: 13px; }
</style>
