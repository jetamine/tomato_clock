import request from './request'
import { readState, todayKey, updateState } from '../utils/storage'

export async function getClockList() {
  try {
    return await request.get('/api/clock/list')
  } catch (error) {
    return readState().clocks
  }
}

export async function addClock(studyTime) {
  const payload = {
    date: todayKey(),
    studyTime: Math.max(0, Math.round(Number(studyTime || 0)))
  }

  try {
    return await request.post('/api/clock/add', payload)
  } catch (error) {
    const clocks = readState().clocks
    if (clocks.some((clock) => clock.date === payload.date)) {
      throw new Error('今日已经打卡')
    }

    return updateState((state) => {
      const clock = {
        ...payload,
        createTime: new Date().toISOString()
      }
      state.clocks.unshift(clock)
      return clock
    })
  }
}

