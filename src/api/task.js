import request from './request'
import { createId, readState, updateState } from '../utils/storage'

export async function getTaskList() {
  try {
    return await request.get('/api/task/list')
  } catch (error) {
    return readState().tasks
  }
}

export async function addTask(content) {
  const normalized = String(content || '').trim()
  if (!normalized) {
    throw new Error('任务内容不能为空')
  }

  try {
    return await request.post('/api/task/add', { content: normalized })
  } catch (error) {
    return updateState((state) => {
      const task = {
        id: createId('task'),
        content: normalized,
        status: 'todo',
        createTime: new Date().toISOString()
      }
      state.tasks.unshift(task)
      return task
    })
  }
}

export async function updateTask(task) {
  const content = String(task.content || '').trim()
  if (!content) {
    throw new Error('任务内容不能为空')
  }

  try {
    return await request.put('/api/task/update', { ...task, content })
  } catch (error) {
    return updateState((state) => {
      state.tasks = state.tasks.map((item) => (item.id === task.id ? { ...item, ...task, content } : item))
      return state.tasks.find((item) => item.id === task.id)
    })
  }
}

export async function deleteTask(id) {
  try {
    return await request.delete('/api/task/delete', { data: { id } })
  } catch (error) {
    return updateState((state) => {
      state.tasks = state.tasks.filter((task) => task.id !== id)
      return { id }
    })
  }
}

export async function clearTasks() {
  try {
    return await request.delete('/api/task/clear')
  } catch (error) {
    return updateState((state) => {
      state.tasks = []
      return []
    })
  }
}

