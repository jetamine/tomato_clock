import { createId, readState, todayKey, updateState } from '../utils/storage'

const delay = (payload, ms = 220) =>
  new Promise((resolve) => {
    window.setTimeout(() => resolve(payload), ms)
  })

const response = (data = {}, msg = 'success') => ({
  code: 200,
  msg,
  data
})

const normalizeMethod = (method = 'get') => method.toLowerCase()

const parsePayload = (config) => {
  if (!config.data) {
    return config.params || {}
  }
  if (typeof config.data === 'string') {
    return JSON.parse(config.data)
  }
  return config.data
}

const lastDays = (count) => {
  const days = []
  const now = new Date()
  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(now)
    date.setDate(now.getDate() - index)
    days.push(todayKey(date))
  }
  return days
}

const sumMinutesByDate = (state, date) => {
  const timerMinutes = state.timerRecords
    .filter((record) => record.date === date)
    .reduce((sum, record) => sum + Number(record.minutes || 0), 0)

  const clockMinutes = state.clocks
    .filter((clock) => clock.date === date)
    .reduce((sum, clock) => sum + Number(clock.studyTime || 0), 0)

  return timerMinutes + clockMinutes
}

function buildStatistics(days) {
  const state = readState()
  return days.map((date) => ({
    date,
    studyTime: sumMinutesByDate(state, date)
  }))
}

const handlers = {
  'get /api/timer/config': () => response(readState().timerConfig),
  'put /api/timer/config': (data) =>
    response(
      updateState((state) => {
        state.timerConfig = {
          focusMinutes: Number(data.focusMinutes),
          breakMinutes: Number(data.breakMinutes)
        }
        return state.timerConfig
      })
    ),
  'post /api/timer/record': (data) =>
    response(
      updateState((state) => {
        const record = {
          id: createId('timer'),
          date: data.date || todayKey(),
          minutes: Number(data.minutes || 0),
          createTime: new Date().toISOString()
        }
        state.timerRecords.unshift(record)
        return record
      })
    ),

  'get /api/task/list': () => response(readState().tasks),
  'post /api/task/add': (data) =>
    response(
      updateState((state) => {
        const task = {
          id: createId('task'),
          content: String(data.content || '').trim(),
          status: 'todo',
          createTime: new Date().toISOString()
        }
        state.tasks.unshift(task)
        return task
      })
    ),
  'put /api/task/update': (data) =>
    response(
      updateState((state) => {
        state.tasks = state.tasks.map((task) =>
          task.id === data.id
            ? {
                ...task,
                content: typeof data.content === 'string' ? data.content.trim() : task.content,
                status: data.status || task.status
              }
            : task
        )
        return state.tasks.find((task) => task.id === data.id)
      })
    ),
  'delete /api/task/delete': (data) =>
    response(
      updateState((state) => {
        state.tasks = state.tasks.filter((task) => task.id !== data.id)
        return { id: data.id }
      })
    ),
  'delete /api/task/clear': () =>
    response(
      updateState((state) => {
        state.tasks = []
        return []
      })
    ),

  'get /api/clock/list': () => response(readState().clocks),
  'post /api/clock/add': (data) =>
    response(
      updateState((state) => {
        const date = data.date || todayKey()
        const existed = state.clocks.find((clock) => clock.date === date)
        if (existed) {
          throw new Error('今日已经打卡')
        }
        const clock = {
          date,
          studyTime: Number(data.studyTime || 0),
          createTime: new Date().toISOString()
        }
        state.clocks.unshift(clock)
        return clock
      })
    ),

  'get /api/stat/week': () => response(buildStatistics(lastDays(7))),
  'get /api/stat/month': () => response(buildStatistics(lastDays(30)))
}

export async function mockAdapter(config) {
  const shouldFail = window.localStorage.getItem('study-focus-tracker-force-api-fail') === '1'
  if (shouldFail) {
    throw new Error('Mock API disabled')
  }

  const key = `${normalizeMethod(config.method)} ${config.url}`
  const handler = handlers[key]
  if (!handler) {
    return delay({
      status: 404,
      statusText: 'Not Found',
      headers: {},
      config,
      data: { code: 404, msg: '接口不存在', data: null }
    })
  }

  try {
    const payload = parsePayload(config)
    const data = await handler(payload)
    return delay({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data
    })
  } catch (error) {
    return delay({
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      config,
      data: { code: 400, msg: error.message, data: null }
    })
  }
}
