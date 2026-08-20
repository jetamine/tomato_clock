const APP_KEY = 'study-focus-tracker-state'

export const defaultState = {
  timerConfig: {
    focusMinutes: 25,
    breakMinutes: 5
  },
  timerRecords: [],
  tasks: [],
  clocks: []
}

const clone = (value) => JSON.parse(JSON.stringify(value))

export function readState() {
  try {
    const raw = window.localStorage.getItem(APP_KEY)
    if (!raw) {
      return clone(defaultState)
    }

    const parsed = JSON.parse(raw)
    return {
      timerConfig: { ...defaultState.timerConfig, ...(parsed.timerConfig || {}) },
      timerRecords: Array.isArray(parsed.timerRecords) ? parsed.timerRecords : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      clocks: Array.isArray(parsed.clocks) ? parsed.clocks : []
    }
  } catch (error) {
    console.warn('LocalStorage read failed:', error)
    return clone(defaultState)
  }
}

export function writeState(nextState) {
  try {
    window.localStorage.setItem(APP_KEY, JSON.stringify(nextState))
    return true
  } catch (error) {
    console.warn('LocalStorage write failed:', error)
    return false
  }
}

export function updateState(mutator) {
  const state = readState()
  const result = mutator(state)
  writeState(state)
  return result ?? state
}

export function createId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

export function todayKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

