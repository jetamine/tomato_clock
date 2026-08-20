import request from './request'
import { readState, todayKey } from '../utils/storage'

function lastDays(count) {
  const days = []
  const now = new Date()
  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(now)
    date.setDate(now.getDate() - index)
    days.push(todayKey(date))
  }
  return days
}

function localStats(count) {
  const state = readState()
  return lastDays(count).map((date) => {
    const timerMinutes = state.timerRecords
      .filter((record) => record.date === date)
      .reduce((sum, record) => sum + Number(record.minutes || 0), 0)
    const clockMinutes = state.clocks
      .filter((clock) => clock.date === date)
      .reduce((sum, clock) => sum + Number(clock.studyTime || 0), 0)
    return {
      date,
      studyTime: timerMinutes + clockMinutes
    }
  })
}

export async function getWeekStatistics() {
  try {
    return await request.get('/api/stat/week')
  } catch (error) {
    return localStats(7)
  }
}

export async function getMonthStatistics() {
  try {
    return await request.get('/api/stat/month')
  } catch (error) {
    return localStats(30)
  }
}
