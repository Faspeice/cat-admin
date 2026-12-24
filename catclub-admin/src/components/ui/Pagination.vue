<script setup>
import { computed } from 'vue'

const props = defineProps({
  page: { type: Number, required: true },
  total: { type: Number, required: true },
  perPage: { type: Number, required: true },
})
const emit = defineEmits(['update:page'])

const pages = computed(() => Math.max(1, Math.ceil(props.total / props.perPage)))
const from = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.perPage + 1))
const to = computed(() => Math.min(props.total, props.page * props.perPage))

const visible = computed(() => {
  const count = pages.value
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const current = props.page
  const set = new Set([1, count, current - 1, current, current + 1])
  if (current <= 3) [2, 3, 4].forEach((n) => set.add(n))
  if (current >= count - 2) [count - 3, count - 2, count - 1].forEach((n) => set.add(n))
  return [...set].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b)
})

function go(n) {
  if (n < 1 || n > pages.value || n === props.page) return
  emit('update:page', n)
}
</script>

<template>
  <div class="pagination">
    <span class="pagination__info">{{ from }}–{{ to }} из {{ total }}</span>
    <div class="pagination__buttons">
      <button type="button" class="pagination__btn" :disabled="page <= 1" @click="go(page - 1)">←</button>
      <template v-for="(n, i) in visible" :key="n">
        <span v-if="i > 0 && n - visible[i - 1] > 1" class="pagination__gap">…</span>
        <button
          type="button"
          class="pagination__btn"
          :class="{ 'is-active': n === page }"
          @click="go(n)"
        >
          {{ n }}
        </button>
      </template>
      <button type="button" class="pagination__btn" :disabled="page >= pages" @click="go(page + 1)">→</button>
    </div>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  color: var(--text-muted);
  font-size: 13px;
}
.pagination__buttons {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}
.pagination__info {
  white-space: nowrap;
}
.pagination__btn {
  min-width: 32px;
  height: 32px;
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 8px;
  cursor: pointer;
  color: var(--text);
}
.pagination__btn:hover:not(:disabled):not(.is-active) {
  border-color: var(--primary);
  color: var(--primary);
}
.pagination__btn:disabled {
  opacity: 0.45;
}
.pagination__btn.is-active {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
  font-weight: 700;
}
.pagination__gap {
  padding: 0 2px;
}
</style>
