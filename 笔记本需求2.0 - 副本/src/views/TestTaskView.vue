<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">任务功能测试</h1>
    
    <!-- 用户状态 -->
    <div class="mb-4 p-4 bg-gray-100 rounded">
      <h2 class="font-semibold mb-2">用户状态:</h2>
      <p>用户: {{ user ? user.email : '未登录' }}</p>
      <p>用户ID: {{ user ? user.id : 'N/A' }}</p>
    </div>
    
    <!-- 任务列表状态 -->
    <div class="mb-4 p-4 bg-blue-100 rounded">
      <h2 class="font-semibold mb-2">任务列表状态:</h2>
      <p>总任务数: {{ tasks.length }}</p>
      <p>待办任务: {{ todoTasks.length }}</p>
      <p>进行中任务: {{ inProgressTasks.length }}</p>
      <p>已完成任务: {{ doneTasks.length }}</p>
      <p>加载中: {{ loading }}</p>
      <p>错误: {{ error || '无' }}</p>
    </div>
    
    <!-- 操作按钮 -->
    <div class="mb-4 space-x-2">
      <button 
        @click="refreshTasks" 
        class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        刷新任务
      </button>
      <button 
        @click="createTestTask" 
        class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
      >
        创建测试任务
      </button>
      <button 
        @click="createTaskDirectly" 
        class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
      >
        直接创建任务
      </button>
      <button 
        @click="clearConsole" 
        class="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
      >
        清空控制台
      </button>
    </div>
    
    <!-- 任务列表 -->
    <div class="grid grid-cols-3 gap-4">
      <!-- 待办 -->
      <div class="bg-white p-4 rounded border">
        <h3 class="font-semibold mb-2">待办 ({{ todoTasks.length }})</h3>
        <div v-for="task in todoTasks" :key="task.id" class="mb-2 p-2 bg-gray-50 rounded">
          <p class="font-medium">{{ task.title }}</p>
          <p class="text-sm text-gray-600">ID: {{ task.id }}</p>
          <p class="text-sm text-gray-600">状态: {{ task.status }}</p>
        </div>
      </div>
      
      <!-- 进行中 -->
      <div class="bg-white p-4 rounded border">
        <h3 class="font-semibold mb-2">进行中 ({{ inProgressTasks.length }})</h3>
        <div v-for="task in inProgressTasks" :key="task.id" class="mb-2 p-2 bg-blue-50 rounded">
          <p class="font-medium">{{ task.title }}</p>
          <p class="text-sm text-gray-600">ID: {{ task.id }}</p>
          <p class="text-sm text-gray-600">状态: {{ task.status }}</p>
        </div>
      </div>
      
      <!-- 已完成 -->
      <div class="bg-white p-4 rounded border">
        <h3 class="font-semibold mb-2">已完成 ({{ doneTasks.length }})</h3>
        <div v-for="task in doneTasks" :key="task.id" class="mb-2 p-2 bg-green-50 rounded">
          <p class="font-medium">{{ task.title }}</p>
          <p class="text-sm text-gray-600">ID: {{ task.id }}</p>
          <p class="text-sm text-gray-600">状态: {{ task.status }}</p>
        </div>
      </div>
    </div>
    
    <!-- 原始数据 -->
    <div class="mt-6 p-4 bg-yellow-100 rounded">
      <h2 class="font-semibold mb-2">原始任务数据:</h2>
      <div class="text-xs overflow-auto max-h-40">
        <pre v-if="tasks.length > 0">{{ JSON.stringify(tasks, null, 2) }}</pre>
        <p v-else>暂无任务数据</p>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useTaskStore } from '../stores/taskStore'
import { useAuthStore } from '../stores/authStore'

export default {
  name: 'TestTaskView',
  setup() {
    const taskStore = useTaskStore()
    const authStore = useAuthStore()
    
    // 计算属性
    const tasks = computed(() => taskStore.tasks)
    const todoTasks = computed(() => taskStore.getTasksByStatus('todo'))
    const inProgressTasks = computed(() => taskStore.getTasksByStatus('in_progress'))
    const doneTasks = computed(() => taskStore.getTasksByStatus('done'))
    const loading = computed(() => taskStore.loading)
    const error = computed(() => taskStore.error)
    const user = computed(() => authStore.user)
    
    // 方法
    const refreshTasks = async () => {
      console.log('=== 开始刷新任务 ===')
      await taskStore.fetchTasks()
      console.log('=== 刷新任务完成 ===')
    }
    
    const createTestTask = async () => {
      console.log('=== 开始创建测试任务 ===')
      console.log('当前用户:', authStore.user)
      console.log('创建前任务数量:', taskStore.tasks.length)
      
      const taskData = {
        title: '测试任务 ' + Date.now(),
        description: '这是一个测试任务',
        status: 'todo',
        priority: 'medium'
      }
      
      console.log('任务数据:', taskData)
      
      try {
        const result = await taskStore.createTask(taskData)
        console.log('任务创建结果:', result)
        console.log('创建后任务数量:', taskStore.tasks.length)
        console.log('当前任务列表:', taskStore.tasks.map(t => ({ id: t.id, title: t.title, status: t.status })))
        
        // 更新显示的任务列表
        tasks.value = [...taskStore.tasks]
        console.log('更新后的显示任务数量:', tasks.value.length)
        console.log('=== 任务创建完成 ===')
      } catch (error) {
        console.error('创建任务失败:', error)
      }
    }
    
    const createTaskDirectly = async () => {
      console.log('直接创建任务测试')
      try {
        // 直接调用taskStore的内部逻辑
        const taskData = {
          title: `直接任务 ${new Date().toLocaleTimeString()}`,
          description: '直接创建的任务，用于测试',
          status: 'todo',
          priority: 'high'
        }
        
        console.log('=== 开始直接创建任务 ===')
        console.log('任务数据:', taskData)
        console.log('当前环境:', import.meta.env.DEV ? '开发环境' : '生产环境')
        console.log('创建前任务数量:', taskStore.tasks.length)
        
        const newTask = await taskStore.createTask(taskData)
        
        console.log('创建后的新任务:', newTask)
        console.log('创建后任务数量:', taskStore.tasks.length)
        console.log('当前所有任务:', taskStore.tasks.map(t => ({ id: t.id, title: t.title, status: t.status })))
        console.log('=== 任务创建完成 ===')
        
      } catch (error) {
        console.error('直接创建任务失败:', error)
      }
    }
    
    const clearConsole = () => {
      console.clear()
      console.log('控制台已清空')
    }
    
    // 初始化
    refreshTasks()
    
    return {
      tasks,
      todoTasks,
      inProgressTasks,
      doneTasks,
      loading,
      error,
      user,
      refreshTasks,
      createTestTask,
      createTaskDirectly,
      clearConsole
    }
  }
}
</script>