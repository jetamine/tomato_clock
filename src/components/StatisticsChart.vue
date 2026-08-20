<script setup>
import * as echarts from 'echarts'
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { getMonthStatistics, getWeekStatistics } from '../api/statistics'

const chartEl = ref(null)
const activeTab = ref('week')
const loading = ref(false)
let chart = null

function buildOption(data, type) {
  const labels = data.map((item) => item.date.slice(5))
  const values = data.map((item) => item.studyTime)

  return {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br />学习时长：{c} 分钟'
    },
    grid: {
      left: 42,
      right: 18,
      top: 30,
      bottom: 34
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#d9e3de' } },
      axisLabel: { color: '#62736b' }
    },
    yAxis: {
      type: 'value',
      minInterval: 30,
      axisLabel: { color: '#62736b' },
      splitLine: { lineStyle: { color: '#edf2ef' } }
    },
    series: [
      {
        name: '学习时长',
        type: type === 'week' ? 'bar' : 'line',
        data: values,
        barWidth: 28,
        smooth: true,
        symbolSize: 7,
        itemStyle: { color: '#3aa981', borderRadius: [6, 6, 0, 0] },
        lineStyle: { color: '#3aa981', width: 3 },
        areaStyle:
          type === 'month'
            ? {
                color: 'rgba(58, 169, 129, 0.12)'
              }
            : undefined
      }
    ]
  }
}

async function renderChart() {
  loading.value = true
  const data = activeTab.value === 'week' ? await getWeekStatistics() : await getMonthStatistics()
  await nextTick()
  if (!chart && chartEl.value) {
    chart = echarts.init(chartEl.value)
  }
  chart?.setOption(buildOption(data, activeTab.value), true)
  loading.value = false
}

function switchTab(tab) {
  activeTab.value = tab
  renderChart()
}

function resizeChart() {
  chart?.resize()
}

defineExpose({ renderChart })

onMounted(() => {
  renderChart()
  window.addEventListener('resize', resizeChart)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeChart)
  chart?.dispose()
  chart = null
})
</script>

<template>
  <section class="panel statistics-panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Statistics</p>
        <h2>学习数据统计</h2>
      </div>
      <div class="mode-switch">
        <button :class="{ active: activeTab === 'week' }" @click="switchTab('week')">7天</button>
        <button :class="{ active: activeTab === 'month' }" @click="switchTab('month')">30天</button>
      </div>
    </div>
    <div ref="chartEl" class="chart-box"></div>
    <div v-if="loading" class="chart-loading">加载中</div>
  </section>
</template>

