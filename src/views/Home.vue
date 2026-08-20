<script setup>
import { computed, onMounted, ref } from 'vue'
import ClockCalendar from '../components/ClockCalendar.vue'
import PomodoroTimer from '../components/PomodoroTimer.vue'
import StatisticsChart from '../components/StatisticsChart.vue'
import TaskList from '../components/TaskList.vue'
import { readState, todayKey } from '../utils/storage'

const chartRef = ref(null)
const refreshKey = ref(0)

const todayFocusMinutes = computed(() => {
  refreshKey.value
  const state = readState()
  return state.timerRecords
    .filter((record) => record.date === todayKey())
    .reduce((sum, record) => sum + Number(record.minutes || 0), 0)
})

function refreshDashboard() {
  refreshKey.value += 1
  chartRef.value?.renderChart()
}

onMounted(refreshDashboard)
</script>

<template>
  <main class="app-shell">
    <header class="app-header">
      <div>
        <p class="eyebrow">Study Focus Tracker</p>
        <h1>轻量化学习专注打卡工具</h1>
      </div>
      <span class="header-badge">大学生自习助手</span>
    </header>

    <PomodoroTimer @focus-complete="refreshDashboard" />

    <section class="dashboard-grid">
      <TaskList />
      <ClockCalendar :today-focus-minutes="todayFocusMinutes" @clock-added="refreshDashboard" />
    </section>

    <StatisticsChart ref="chartRef" />
  </main>
</template>

