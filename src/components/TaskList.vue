<script setup>
import { onMounted, ref } from 'vue'
import { addTask, clearTasks, deleteTask, getTaskList, updateTask } from '../api/task'

const tasks = ref([])
const newTask = ref('')
const editingId = ref('')
const editingContent = ref('')
const errorText = ref('')
const pending = ref(false)

function showError(message) {
  errorText.value = message
  window.setTimeout(() => {
    if (errorText.value === message) {
      errorText.value = ''
    }
  }, 2400)
}

async function refreshTasks() {
  tasks.value = await getTaskList()
}

async function submitTask() {
  if (pending.value) {
    return
  }
  const content = newTask.value.trim()
  if (!content) {
    showError('请输入任务内容')
    return
  }

  pending.value = true
  try {
    await addTask(content)
    newTask.value = ''
    await refreshTasks()
  } catch (error) {
    showError(error.message)
  } finally {
    pending.value = false
  }
}

function startEdit(task) {
  editingId.value = task.id
  editingContent.value = task.content
}

function cancelEdit() {
  editingId.value = ''
  editingContent.value = ''
}

async function saveEdit(task) {
  const content = editingContent.value.trim()
  if (!content) {
    showError('任务内容不能为空')
    return
  }
  await updateTask({ ...task, content })
  cancelEdit()
  await refreshTasks()
}

async function toggleStatus(task) {
  await updateTask({ ...task, status: task.status === 'done' ? 'todo' : 'done' })
  await refreshTasks()
}

async function removeTask(id) {
  await deleteTask(id)
  await refreshTasks()
}

async function clearAllTasks() {
  if (!tasks.value.length) {
    return
  }
  await clearTasks()
  await refreshTasks()
}

onMounted(refreshTasks)
</script>

<template>
  <section class="panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Tasks</p>
        <h2>学习任务</h2>
      </div>
      <button class="ghost-btn compact" :disabled="!tasks.length" @click="clearAllTasks">清空</button>
    </div>

    <form class="task-form" @submit.prevent="submitTask">
      <input v-model="newTask" type="text" maxlength="80" placeholder="添加今天要完成的学习任务" />
      <button class="primary-btn" :disabled="pending">添加</button>
    </form>

    <p v-if="errorText" class="error-text">{{ errorText }}</p>

    <ul class="task-list">
      <li v-for="task in tasks" :key="task.id" class="task-item" :class="{ completed: task.status === 'done' }">
        <input type="checkbox" :checked="task.status === 'done'" @change="toggleStatus(task)" />

        <template v-if="editingId === task.id">
          <input v-model="editingContent" class="edit-input" maxlength="80" @keyup.enter="saveEdit(task)" />
          <button class="secondary-btn compact" @click="saveEdit(task)">保存</button>
          <button class="ghost-btn compact" @click="cancelEdit">取消</button>
        </template>

        <template v-else>
          <span class="task-content">{{ task.content }}</span>
          <button class="secondary-btn compact" @click="startEdit(task)">修改</button>
          <button class="danger-btn compact" @click="removeTask(task.id)">删除</button>
        </template>
      </li>
    </ul>

    <div v-if="!tasks.length" class="empty-state">暂无任务</div>
  </section>
</template>

