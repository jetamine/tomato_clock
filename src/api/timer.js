import request from './request'
import { clampMinutes } from '../utils/timer'
import { readState, todayKey, updateState, createId } from '../utils/storage'

export async function getTimerConfig() {
  try {
    return await request.get('/api/timer/config')
  } catch (error) {
    return readState().timerConfig
  }
}

export async function updateTimerConfig(config) {
  const normalized = {
    focusMinutes: clampMinutes(config.focusMinutes, 25),
    breakMinutes: clampMinutes(config.breakMinutes, 5)
  }

  try {
    return await request.put('/api/timer/config', normalized)
  } catch (error) {
    return updateState((state) => {
      state.timerConfig = normalized
      return normalized
    })
  }
}

export async function addTimerRecord(minutes) {
  const payload = {
    date: todayKey(),
    minutes: Number(minutes || 0)
  }

  try {
    return await request.post('/api/timer/record', payload)
  } catch (error) {
    return updateState((state) => {
      const record = {
        id: createId('timer'),
        date: payload.date,
        minutes: payload.minutes,
        createTime: new Date().toISOString()
      }
      state.timerRecords.unshift(record)
      return record
    })
  }
}

