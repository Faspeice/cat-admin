<script setup>
defineProps({
  tone: { type: String, default: 'default' },
})
</script>

<template>
  <span class="badge" :class="`badge--${tone}`"><slot /></span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: var(--surface-2);
  color: var(--text-muted);
}
.badge--success { background: #e7f6ec; color: var(--success); }
.badge--danger { background: #fde8e8; color: var(--danger); }
.badge--warning { background: #fff4e5; color: var(--warning); }
</style>
