<script setup>
import { computed, onMounted, ref } from 'vue'
import { addClock, getClockList } from '../api/clock'
import { todayKey } from '../utils/storage'

const props = defineProps({
  todayFocusMinutes: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['clock-added'])

const clocks = ref([])
const manualMinutes = ref(0)
const message = ref('')
const isSubmitting = ref(false)

const todayClocked = computed(() => clocks.value.some((clock) => clock.date === todayKey()))
const recentStudyDate = computed(() => clocks.value[0]?.date || '暂无记录')

function setMessage(text) {
  message.value = text
  window.setTimeout(() => {
    if (message.value === text) {
      message.value = ''
    }
  }, 2400)
}

async function refreshClocks() {
  clocks.value = await getClockList()
}

async function clockIn() {
  if (isSubmitting.value || todayClocked.value) {
    setMessage('今日已经打卡')
    return
  }

  const minutes = Math.max(0, Math.round(Number(manualMinutes.value || 0))) + props.todayFocusMinutes
  isSubmitting.value = true
  try {
    await addClock(minutes)
    manualMinutes.value = 0
    await refreshClocks()
    emit('clock-added')
    setMessage('打卡成功')
  } catch (error) {
    setMessage(error.message || '打卡失败')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(refreshClocks)
</script>

<template>
  <section class="panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Clock In</p>
        <h2>每日学习打卡</h2>
      </div>
      <span class="status-pill" :class="{ done: todayClocked }">{{ todayClocked ? '已打卡' : '未打卡' }}</span>
    </div>

    <div class="clock-grid">
      <div class="metric-block">
        <span>今日番茄学习</span>
        <strong>{{ todayFocusMinutes }} 分钟</strong>
      </div>
      <div class="metric-block">
        <span>最近学习日期</span>
        <strong>{{ recentStudyDate }}</strong>
      </div>
    </div>

    <div class="clock-form">
      <label>
        额外学习时长
        <input v-model.number="manualMinutes" type="number" min="0" max="1440" placeholder="0" />
      </label>
      <button class="primary-btn" :disabled="todayClocked || isSubmitting" @click="clockIn">
        {{ isSubmitting ? '提交中' : '今日打卡' }}
      </button>
    </div>

    <p v-if="message" class="feedback">{{ message }}</p>

    <div class="history-list">
      <div v-for="clock in clocks" :key="clock.date" class="history-item">
        <span>{{ clock.date }}</span>
        <strong>{{ clock.studyTime }} 分钟</strong>
      </div>
      <div v-if="!clocks.length" class="empty-state">暂无打卡记录</div>
    </div>
  </section>
</template>

