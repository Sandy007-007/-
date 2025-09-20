<template>
  <div class="min-h-screen bg-gray-50 p-8">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">系统调试页面</h1>
      
      <!-- Supabase连接状态 -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4">Supabase连接状态</h2>
        <div class="space-y-2">
          <p><strong>配置状态:</strong> 
            <span :class="isConfigured ? 'text-green-600' : 'text-red-600'">
              {{ isConfigured ? '✓ 已配置' : '✗ 未配置' }}
            </span>
          </p>
          <p><strong>URL:</strong> {{ supabaseUrl }}</p>
          <p><strong>Key:</strong> {{ supabaseKey.substring(0, 20) }}...</p>
        </div>
      </div>

      <!-- 用户认证状态 -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4">用户认证状态</h2>
        <div class="space-y-4">
          <p><strong>当前用户:</strong> 
            <span :class="user ? 'text-green-600' : 'text-red-600'">
              {{ user ? user.email : '未登录' }}
            </span>
          </p>
          
          <div v-if="!user" class="space-y-4">
            <div class="bg-yellow-50 border border-yellow-200 rounded p-4">
              <p class="text-yellow-800">⚠️ 检测到未登录状态。数据库启用了行级安全策略，需要用户认证才能访问数据。</p>
            </div>
            
            <!-- 简单登录表单 -->
            <div class="border rounded p-4">
              <h3 class="font-medium mb-3">快速登录测试</h3>
              <div class="space-y-3">
                <input 
                  v-model="email" 
                  type="email" 
                  placeholder="邮箱地址"
                  class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                <input 
                  v-model="password" 
                  type="password" 
                  placeholder="密码"
                  class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                <div class="flex space-x-2">
                  <button 
                    @click="signIn" 
                    :disabled="authLoading"
                    class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                  >
                    {{ authLoading ? '登录中...' : '登录' }}
                  </button>
                  <button 
                    @click="signUp" 
                    :disabled="authLoading"
                    class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                  >
                    {{ authLoading ? '注册中...' : '注册' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div v-else>
            <button 
              @click="signOut" 
              class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              退出登录
            </button>
          </div>
        </div>
      </div>

      <!-- 数据库连接测试 -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4">数据库连接测试</h2>
        <div class="space-y-4">
          <button 
            @click="testConnection" 
            :disabled="testLoading"
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {{ testLoading ? '测试中...' : '测试数据库连接' }}
          </button>
          
          <div v-if="testResult" class="p-4 rounded" :class="testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'">
            <p :class="testResult.success ? 'text-green-800' : 'text-red-800'">
              {{ testResult.message }}
            </p>
            <pre v-if="testResult.error" class="mt-2 text-sm text-red-600">{{ testResult.error }}</pre>
          </div>
        </div>
      </div>

      <!-- 任务操作测试 -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-xl font-semibold mb-4">任务操作测试</h2>
        <div class="space-y-4">
          <div class="flex space-x-2">
            <button 
              @click="fetchTasks" 
              :disabled="taskLoading"
              class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {{ taskLoading ? '获取中...' : '获取任务列表' }}
            </button>
            <button 
              @click="createTestTask" 
              :disabled="taskLoading"
              class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              {{ taskLoading ? '创建中...' : '创建测试任务' }}
            </button>
          </div>
          
          <div v-if="taskResult" class="p-4 rounded" :class="taskResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'">
            <p :class="taskResult.success ? 'text-green-800' : 'text-red-800'">
              {{ taskResult.message }}
            </p>
            <pre v-if="taskResult.data" class="mt-2 text-sm text-gray-600">{{ JSON.stringify(taskResult.data, null, 2) }}</pre>
            <pre v-if="taskResult.error" class="mt-2 text-sm text-red-600">{{ taskResult.error }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase, isSupabaseConfigured, taskService } from '../lib/supabase'

// 状态
const isConfigured = ref(false)
const supabaseUrl = ref('')
const supabaseKey = ref('')
const user = ref(null)
const email = ref('test@example.com')
const password = ref('123456')
const authLoading = ref(false)
const testLoading = ref(false)
const testResult = ref(null)
const taskLoading = ref(false)
const taskResult = ref(null)

// 初始化
onMounted(async () => {
  isConfigured.value = isSupabaseConfigured()
  supabaseUrl.value = import.meta.env.VITE_SUPABASE_URL || 'Not configured'
  supabaseKey.value = import.meta.env.VITE_SUPABASE_ANON_KEY || 'Not configured'
  
  // 检查当前用户状态
  const { data: { user: currentUser } } = await supabase.auth.getUser()
  user.value = currentUser
  
  // 监听认证状态变化
  supabase.auth.onAuthStateChange((event, session) => {
    user.value = session?.user || null
  })
})

// 登录
const signIn = async () => {
  try {
    authLoading.value = true
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.value,
      password: password.value
    })
    
    if (error) throw error
    
    console.log('登录成功:', data)
  } catch (error) {
    console.error('登录失败:', error)
    alert('登录失败: ' + error.message)
  } finally {
    authLoading.value = false
  }
}

// 注册
const signUp = async () => {
  try {
    authLoading.value = true
    const { data, error } = await supabase.auth.signUp({
      email: email.value,
      password: password.value
    })
    
    if (error) throw error
    
    console.log('注册成功:', data)
    alert('注册成功！请检查邮箱确认链接。')
  } catch (error) {
    console.error('注册失败:', error)
    alert('注册失败: ' + error.message)
  } finally {
    authLoading.value = false
  }
}

// 退出登录
const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  } catch (error) {
    console.error('退出登录失败:', error)
  }
}

// 测试数据库连接
const testConnection = async () => {
  try {
    testLoading.value = true
    testResult.value = null
    
    // 尝试查询一个简单的表
    const { data, error } = await supabase
      .from('tasks')
      .select('count')
      .limit(1)
    
    if (error) throw error
    
    testResult.value = {
      success: true,
      message: '✓ 数据库连接成功！',
      data: data
    }
  } catch (error) {
    testResult.value = {
      success: false,
      message: '✗ 数据库连接失败',
      error: error.message
    }
  } finally {
    testLoading.value = false
  }
}

// 获取任务
const fetchTasks = async () => {
  try {
    taskLoading.value = true
    taskResult.value = null
    
    const data = await taskService.getAllTasks()
    
    taskResult.value = {
      success: true,
      message: `✓ 成功获取 ${data.length} 个任务`,
      data: data
    }
  } catch (error) {
    taskResult.value = {
      success: false,
      message: '✗ 获取任务失败',
      error: error.message
    }
  } finally {
    taskLoading.value = false
  }
}

// 创建测试任务
const createTestTask = async () => {
  try {
    taskLoading.value = true
    taskResult.value = null
    
    const testTask = {
      title: '测试任务 ' + new Date().toLocaleTimeString(),
      description: '这是一个测试任务，用于验证系统功能',
      status: 'todo',
      priority: 'medium'
    }
    
    const data = await taskService.createTask(testTask)
    
    taskResult.value = {
      success: true,
      message: '✓ 成功创建测试任务',
      data: data
    }
  } catch (error) {
    taskResult.value = {
      success: false,
      message: '✗ 创建任务失败',
      error: error.message
    }
  } finally {
    taskLoading.value = false
  }
}
</script>