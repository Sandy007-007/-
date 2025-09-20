<template>
  <div class="p-8">
    <h1 class="text-2xl font-bold mb-4">测试页面</h1>
    <p class="text-gray-600 mb-4">这是一个简单的测试页面，用于检查基本功能是否正常。</p>
    
    <div class="space-y-4">
      <div class="bg-blue-100 p-4 rounded">
        <h2 class="font-semibold">Supabase 配置状态</h2>
        <p>配置状态: {{ supabaseConfigured ? '已配置' : '未配置' }}</p>
        <p>URL: {{ supabaseUrl }}</p>
      </div>
      
      <div class="bg-green-100 p-4 rounded">
        <h2 class="font-semibold">任务数据测试</h2>
        <button @click="testFetchTasks" class="bg-blue-500 text-white px-4 py-2 rounded mr-2">测试获取任务</button>
        <button @click="testCreateTask" class="bg-green-500 text-white px-4 py-2 rounded">测试创建任务</button>
        <div v-if="loading" class="mt-2 text-blue-600">加载中...</div>
        <div v-if="error" class="mt-2 text-red-600">错误: {{ error }}</div>
        <div v-if="tasks.length > 0" class="mt-2">
          <p>任务数量: {{ tasks.length }}</p>
          <ul class="list-disc list-inside">
            <li v-for="task in tasks.slice(0, 3)" :key="task.id">
              {{ task.title }} ({{ task.status }})
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useTaskStore } from '../stores/taskStore'

export default {
  name: 'TestView',
  setup() {
    const taskStore = useTaskStore()
    const loading = ref(false)
    const error = ref(null)
    const tasks = ref([])
    
    const supabaseConfigured = ref(isSupabaseConfigured())
    const supabaseUrl = ref(import.meta.env.VITE_SUPABASE_URL)
    
    const testFetchTasks = async () => {
      try {
        loading.value = true
        error.value = null
        await taskStore.fetchTasks()
        tasks.value = taskStore.tasks
      } catch (err) {
        error.value = err.message
        console.error('测试获取任务失败:', err)
      } finally {
        loading.value = false
      }
    }
    
    const testCreateTask = async () => {
      try {
        loading.value = true
        error.value = null
        const newTask = await taskStore.createTask({
          title: '测试任务 ' + Date.now(),
          description: '这是一个测试任务',
          status: 'todo'
        })
        tasks.value = taskStore.tasks
        console.log('创建任务成功:', newTask)
      } catch (err) {
        error.value = err.message
        console.error('测试创建任务失败:', err)
      } finally {
        loading.value = false
      }
    }
    
    return {
      loading,
      error,
      tasks,
      supabaseConfigured,
      supabaseUrl,
      testFetchTasks,
      testCreateTask
    }
  }
}
</script>