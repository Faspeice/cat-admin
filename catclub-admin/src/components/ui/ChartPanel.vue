<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Chart from 'chart.js/auto'

const props = defineProps({
  type: { type: String, default: 'bar' },
  labels: { type: Array, default: () => [] },
  datasets: { type: Array, default: () => [] },
  options: { type: Object, default: () => ({}) },
  height: { type: Number, default: 260 },
})

const canvas = ref(null)
let chart = null

const chartData = computed(() => ({
  labels: props.labels,
  datasets: props.datasets,
}))

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 250 },
  layout: { padding: { top: 4, right: 32, bottom: 0, left: 2 } },
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        usePointStyle: true,
        boxWidth: 8,
        font: { family: 'Segoe UI, system-ui, sans-serif', size: 12 },
        color: '#5b493b',
      },
    },
  },
}

function render() {
  if (!canvas.value) return
  if (chart) {
    chart.destroy()
    chart = null
  }
  chart = new Chart(canvas.value.getContext('2d'), {
    type: props.type,
    data: chartData.value,
    options: {
      ...baseOptions,
      ...props.options,
      plugins: {
        ...baseOptions.plugins,
        ...(props.options?.plugins ?? {}),
      },
    },
  })
}

onMounted(async () => {
  await nextTick()
  render()
})

watch(
  () => [props.type, props.labels, props.datasets],
  async () => {
    await nextTick()
    render()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  chart?.destroy()
})
</script>

<template>
  <div class="chart" :style="{ height: `${height}px` }">
    <canvas ref="canvas"></canvas>
  </div>
</template>

<style scoped>
.chart {
  position: relative;
  width: 100%;
}
</style>
