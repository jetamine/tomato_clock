<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { addTimerRecord, getTimerConfig, updateTimerConfig } from '../api/timer'
import { clampMinutes, formatSeconds, minutesToSeconds } from '../utils/timer'

const emit = defineEmits(['focus-complete'])

const focusMinutes = ref(25)
const breakMinutes = ref(5)
const mode = ref('focus')
const remainingSeconds = ref(minutesToSeconds(25))
const totalSeconds = ref(minutesToSeconds(25))
const isRunning = ref(false)
const isSaving = ref(false)
const feedback = ref('')

let intervalId = null
let endAt = 0

const modeLabel = computed(() => (mode.value === 'focus' ? '学习' : '休息'))
const timeText = computed(() => formatSeconds(remainingSeconds.value))
const progress = computed(() => {
  if (!totalSeconds.value) {
    return 0
  }
  return Math.max(0, Math.min(1, remainingSeconds.value / totalSeconds.value))
})
const circleStyle = computed(() => ({
  background: `conic-gradient(#3aa981 ${progress.value * 360}deg, #e5ece8 0deg)`
}))

function setMessage(message) {
  feedback.value = message
  window.setTimeout(() => {
    if (feedback.value === message) {
      feedback.value = ''
    }
  }, 2200)
}

function clearTicker() {
  if (intervalId) {
    window.clearInterval(intervalId)
    intervalId = null
  }
}

function syncDurationByMode() {
  const nextTotal = minutesToSeconds(mode.value === 'focus' ? focusMinutes.value : breakMinutes.value)
  totalSeconds.value = nextTotal
  remainingSeconds.value = nextTotal
}

async function loadConfig() {
  const config = await getTimerConfig()
  focusMinutes.value = clampMinutes(config.focusMinutes, 25)
  breakMinutes.value = clampMinutes(config.breakMinutes, 5)
  syncDurationByMode()
}

async function saveConfig() {
  const normalized = {
    focusMinutes: clampMinutes(focusMinutes.value, 25),
    breakMinutes: clampMinutes(breakMinutes.value, 5)
  }

  focusMinutes.value = normalized.focusMinutes
  breakMinutes.value = normalized.breakMinutes
  isSaving.value = true
  try {
    await updateTimerConfig(normalized)
    if (!isRunning.value) {
      syncDurationByMode()
    }
    setMessage('计时配置已保存')
  } finally {
    isSaving.value = false
  }
}

function tick() {
  const secondsLeft = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
  remainingSeconds.value = secondsLeft
  if (secondsLeft <= 0) {
    completeCurrentMode()
  }
}

function start() {
  if (isRunning.value || remainingSeconds.value <= 0) {
    return
  }
  isRunning.value = true
  endAt = Date.now() + remainingSeconds.value * 1000
  clearTicker()
  intervalId = window.setInterval(tick, 250)
  tick()
}

function pause() {
  if (!isRunning.value) {
    return
  }
  tick()
  isRunning.value = false
  clearTicker()
}

function reset() {
  isRunning.value = false
  clearTicker()
  syncDurationByMode()
}

async function completeCurrentMode() {
  clearTicker()
  isRunning.value = false

  if (mode.value === 'focus') {
    await addTimerRecord(focusMinutes.value)
    emit('focus-complete', focusMinutes.value)
    window.alert('学习时间结束，请休息一下。')
    mode.value = 'break'
  } else {
    window.alert('休息时间结束，准备进入下一轮学习。')
    mode.value = 'focus'
  }

  syncDurationByMode()
}

function switchMode(nextMode) {
  if (isRunning.value || mode.value === nextMode) {
    return
  }
  mode.value = nextMode
  syncDurationByMode()
}

onMounted(loadConfig)
onBeforeUnmount(clearTicker)
</script>

<template>
  <section class="panel timer-panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Pomodoro</p>
        <h2>番茄专注计时</h2>
      </div>
      <div class="mode-switch" aria-label="切换计时模式">
        <button :class="{ active: mode === 'focus' }" :disabled="isRunning" @click="switchMode('focus')">
          学习
        </button>
        <button :class="{ active: mode === 'break' }" :disabled="isRunning" @click="switchMode('break')">
          休息
        </button>
      </div>
    </div>

    <div class="timer-layout">
      <div class="timer-circle" :style="circleStyle">
        <div class="timer-inner">
          <span class="timer-mode">{{ modeLabel }}</span>
          <strong>{{ timeText }}</strong>
          <span>{{ isRunning ? '进行中' : '待开始' }}</span>
        </div>
      </div>

      <div class="timer-controls">
        <label>
          学习时长
          <input v-model.number="focusMinutes" type="number" min="1" max="180" :disabled="isRunning" />
        </label>
        <label>
          休息时长
          <input v-model.number="breakMinutes" type="number" min="1" max="180" :disabled="isRunning" />
        </label>
        <button class="secondary-btn" :disabled="isRunning || isSaving" @click="saveConfig">
          {{ isSaving ? '保存中' : '保存配置' }}
        </button>
      </div>
    </div>

    <div class="action-row">
      <button class="primary-btn" :disabled="isRunning" @click="start">开始</button>
      <button class="secondary-btn" :disabled="!isRunning" @click="pause">暂停</button>
      <button class="ghost-btn" @click="reset">重置</button>
    </div>
    <p v-if="feedback" class="feedback">{{ feedback }}</p>
  </section>
</template>

