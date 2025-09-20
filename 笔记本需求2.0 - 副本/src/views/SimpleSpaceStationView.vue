<template>
  <div class="h-full flex flex-col bg-gradient-to-br from-green-50 to-emerald-50">
    <!-- 页面头部 -->
    <header class="p-6 bg-white/80 backdrop-blur-sm border-b border-green-100">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 flex items-center">
            🚀 空间站
          </h1>
          <p class="text-gray-600 mt-1">在这里管理你的所有项目任务</p>
        </div>
        
        <!-- 快速操作按钮 -->
        <div class="flex items-center space-x-3">
          <button
            @click="showCreateForm = !showCreateForm"
            :disabled="!user"
            class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ➕ 新建任务
          </button>
          
          <button
            @click="refreshTasks"
            class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
            :disabled="loading"
          >
            {{ loading ? '🔄 刷新中...' : '🔄 刷新' }}
          </button>
          
          <a 
            href="/debug"
            class="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 px-4 py-2 rounded-lg transition-colors"
          >
            🔧 调试
          </a>
        </div>
      </div>
    </header>

    <!-- 用户状态提示 -->
    <div v-if="!user" class="p-6 bg-yellow-50 border-b border-yellow-200">
      <div class="flex items-center">
        <span class="text-yellow-600 mr-2">⚠️</span>
        <div>
          <p class="text-yellow-800 font-medium">需要登录才能使用任务管理功能</p>
          <p class="text-yellow-700 text-sm mt-1">
            请访问 <a href="/debug" class="underline hover:text-yellow-900">调试页面</a> 进行登录或注册
          </p>
        </div>
      </div>
    </div>

    <!-- 创建任务模态框 -->
    <CreateTaskModal
      :is-visible="showCreateForm"
      @close="showCreateForm = false"
      @create-task="handleTaskCreated"
    />

    <!-- 看板主体 -->
    <main class="flex-1 p-6 overflow-hidden">
      <div class="h-full flex space-x-6">
        <!-- 待办列 -->
        <div class="flex-1 bg-white rounded-lg p-4 shadow-sm">
          <h3 class="font-semibold text-gray-800 mb-4 flex items-center">
            <div class="w-3 h-3 rounded-full bg-gray-400 mr-2"></div>
            待办 ({{ todoTasks.length }})
          </h3>

          <div class="space-y-3">
            <div v-if="!user" class="text-center py-8 text-gray-500">
              请先登录
            </div>
            <div v-else-if="loading" class="text-center py-8 text-gray-500">
              加载中...
            </div>
            <div v-else-if="todoTasks.length === 0" class="text-center py-8 text-gray-400">
              暂无待办任务
            </div>
            <div
              v-else
              v-for="task in todoTasks"
              :key="task.id"
              class="bg-gray-50 p-3 rounded-lg border hover:shadow-md transition-shadow cursor-pointer"
              @click="selectTask(task)"
            >
              <h4 class="font-medium text-gray-900">{{ task.title }}</h4>
              <p v-if="task.description" class="text-sm text-gray-600 mt-1">{{ task.description }}</p>
              <div class="flex justify-between items-center mt-2">
                <span class="text-xs text-gray-500">{{ formatDate(task.created_at) }}</span>
                <button
                  @click.stop="updateTaskStatus(task.id, 'in_progress')"
                  class="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                >
                  开始
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 进行中列 -->
        <div class="flex-1 bg-white rounded-lg p-4 shadow-sm">
          <h3 class="font-semibold text-gray-800 mb-4 flex items-center">
            <div class="w-3 h-3 rounded-full bg-blue-400 mr-2"></div>
            进行中 ({{ inProgressTasks.length }})
          </h3>
          <div class="space-y-3">
            <div v-if="!user" class="text-center py-8 text-gray-500">
              请先登录
            </div>
            <div v-else-if="loading" class="text-center py-8 text-gray-500">
              加载中...
            </div>
            <div v-else-if="inProgressTasks.length === 0" class="text-center py-8 text-gray-400">
              暂无进行中的任务
            </div>
            <div
              v-else
              v-for="task in inProgressTasks"
              :key="task.id"
              class="bg-blue-50 p-3 rounded-lg border border-blue-200 hover:shadow-md transition-shadow cursor-pointer"
              @click="selectTask(task)"
            >
              <h4 class="font-medium text-gray-900">{{ task.title }}</h4>
              <p v-if="task.description" class="text-sm text-gray-600 mt-1">{{ task.description }}</p>
              <div class="flex justify-between items-center mt-2">
                <span class="text-xs text-gray-500">{{ formatDate(task.created_at) }}</span>
                <button
                  @click.stop="updateTaskStatus(task.id, 'done')"
                  class="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200 transition-colors"
                >
                  完成
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 已完成列 -->
        <div class="flex-1 bg-white rounded-lg p-4 shadow-sm">
          <h3 class="font-semibold text-gray-800 mb-4 flex items-center">
            <div class="w-3 h-3 rounded-full bg-green-400 mr-2"></div>
            已完成 ({{ doneTasks.length }})
          </h3>
          <div class="space-y-3">
            <div v-if="!user" class="text-center py-8 text-gray-500">
              请先登录
            </div>
            <div v-else-if="loading" class="text-center py-8 text-gray-500">
              加载中...
            </div>
            <div v-else-if="doneTasks.length === 0" class="text-center py-8 text-gray-400">
              暂无已完成的任务
            </div>
            <div
              v-else
              v-for="task in doneTasks"
              :key="task.id"
              class="bg-green-50 p-3 rounded-lg border border-green-200 hover:shadow-md transition-shadow cursor-pointer"
              @click="selectTask(task)"
            >
              <h4 class="font-medium text-gray-900">{{ task.title }}</h4>
              <p v-if="task.description" class="text-sm text-gray-600 mt-1">{{ task.description }}</p>
              <div class="flex justify-between items-center mt-2">
                <span class="text-xs text-gray-500">{{ formatDate(task.created_at) }}</span>
                <span class="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                  ✅ 已完成
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 错误提示 -->
    <div
      v-if="error"
      class="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg"
    >
      {{ error }}
    </div>

    <!-- 选中任务详情 -->
    <div
      v-if="selectedTask"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      @click="selectedTask = null"
    >
      <div
        class="bg-white rounded-lg p-6 max-w-md w-full"
        @click.stop
      >
        <h3 class="text-lg font-semibold mb-4">{{ selectedTask.title }}</h3>
        <p v-if="selectedTask.description" class="text-gray-600 mb-4">{{ selectedTask.description }}</p>
        <div class="flex justify-between items-center">
          <span class="text-sm text-gray-500">状态: {{ getStatusText(selectedTask.status) }}</span>
          <button
            @click="selectedTask = null"
            class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useTaskStore } from '../stores/taskStore'
import { useAuthStore } from '../stores/authStore'
import CreateTaskModal from '../components/CreateTaskModal.vue'

export default {
  name: 'SimpleSpaceStationView',
  components: {
    CreateTaskModal
  },
  setup() {
    const taskStore = useTaskStore()
    const authStore = useAuthStore()
    const showCreateForm = ref(false)
    const selectedTask = ref(null)

    // 计算属性：按状态分组的任务
    const todoTasks = computed(() => {
      console.log('=== todoTasks computed 开始 ===')
      console.log('taskStore.tasks.value:', taskStore.tasks.value)
      console.log('taskStore.tasks.value 类型:', typeof taskStore.tasks.value)
      console.log('taskStore.tasks.value 是否为数组:', Array.isArray(taskStore.tasks.value))
      if (Array.isArray(taskStore.tasks.value)) {
        console.log('所有任务详情:', taskStore.tasks.value.map(t => ({
          id: t.id,
          title: t.title,
          status: t.status,
          statusType: typeof t.status,
          statusLength: String(t.status).length
        })))
      }
      const result = taskStore.getTasksByStatus('todo')
      console.log('todoTasks 结果:', result)
      console.log('=== todoTasks 计算属性结束 ===')
      return result
    })
    const inProgressTasks = computed(() => {
      console.log('=== inProgressTasks computed 开始 ===')
      const result = taskStore.getTasksByStatus('in_progress')
      console.log('inProgressTasks 结果:', result)
      console.log('=== inProgressTasks 计算属性结束 ===')
      return result
    })
    const doneTasks = computed(() => {
      console.log('=== doneTasks computed 开始 ===')
      const result = taskStore.getTasksByStatus('done')
      console.log('doneTasks 结果:', result)
      console.log('=== doneTasks 计算属性结束 ===')
      return result
    })

    // 响应式状态
    const loading = computed(() => taskStore.loading)
    const error = computed(() => taskStore.error)
    const user = computed(() => authStore.user)

    // 刷新任务
    const refreshTasks = async () => {
      await taskStore.fetchTasks()
    }

    // 处理任务创建完成
    const handleTaskCreated = async (taskData) => {
      try {
        console.log('=== SimpleSpaceStationView: 开始创建任务 ===', taskData)
        const newTask = await taskStore.createTask(taskData)
        console.log('=== SimpleSpaceStationView: 任务创建成功 ===', newTask)
        console.log('当前任务总数:', Array.isArray(taskStore.tasks.value) ? taskStore.tasks.value.length : 'tasks不是数组')
        console.log('当前任务列表:', Array.isArray(taskStore.tasks.value) ? taskStore.tasks.value.map(t => ({ id: t.id, title: t.title, status: t.status })) : 'tasks不是数组')
        
        // 强制触发计算属性重新计算
        console.log('强制检查待办任务:')
        const currentTodoTasks = todoTasks.value
        console.log('待办任务数量:', Array.isArray(currentTodoTasks) ? currentTodoTasks.length : 'todoTasks不是数组')
        console.log('待办任务列表:', Array.isArray(currentTodoTasks) ? currentTodoTasks.map(t => ({ id: t.id, title: t.title, status: t.status })) : 'todoTasks不是数组')
        
        showCreateForm.value = false
        // 任务已经在createTask中添加到tasks数组，无需重新获取
      } catch (err) {
        console.error('创建任务失败:', err)
        // 保持模态框打开，让用户重试
      }
    }

    // 更新任务状态
    const updateTaskStatus = async (taskId, newStatus) => {
      try {
        await taskStore.updateTask({
          id: taskId,
          status: newStatus
        })
      } catch (err) {
        console.error('更新任务状态失败:', err)
      }
    }

    // 选择任务
    const selectTask = (task) => {
      selectedTask.value = task
    }

    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN')
    }

    // 获取状态文本
    const getStatusText = (status) => {
      const statusMap = {
        todo: '待办',
        in_progress: '进行中',
        done: '已完成'
      }
      return statusMap[status] || status
    }

    // 监听tasks数组变化
    watch(
      () => taskStore.tasks.value,
      (newTasks) => {
        console.log('tasks数组变化:', {
          type: typeof newTasks,
          isArray: Array.isArray(newTasks),
          length: newTasks?.length || 0,
          tasks: Array.isArray(newTasks) ? newTasks.map(t => ({ id: t.id, title: t.title, status: t.status })) : 'not an array'
        })
      },
      { deep: true }
    )

    // 监听用户状态变化，当用户登录时自动获取任务
    watch(
      () => authStore.user,
      (newUser, oldUser) => {
        console.log('用户状态变化:', { newUser: !!newUser, oldUser: !!oldUser })
        if (newUser && !oldUser) {
          // 用户刚登录，获取任务
          console.log('用户刚登录，开始获取任务')
          refreshTasks()
        } else if (!newUser && oldUser) {
          // 用户退出登录，清空任务
          console.log('用户退出登录，清空任务')
          taskStore.tasks.value.splice(0)
        }
      },
      { immediate: true }
    )

    // 组件挂载时获取任务
    onMounted(async () => {
      console.log('SimpleSpaceStationView 组件挂载')
      console.log('当前用户状态:', authStore.user)
      console.log('当前任务数量:', taskStore.tasks.value.length)
      
      // 在开发环境下直接获取任务，不依赖用户状态
      if (import.meta.env.DEV) {
        console.log('开发环境：直接获取任务，不等待用户状态')
        await refreshTasks()
      } else if (authStore.user) {
        console.log('生产环境：用户已登录，开始获取任务')
        await refreshTasks()
      } else {
        console.log('生产环境：用户未登录，等待用户状态变化')
      }
      
      // 强制触发计算属性以查看调试信息
      console.log('=== 强制触发计算属性 ===')
      console.log('todoTasks.value:', todoTasks.value)
      console.log('inProgressTasks.value:', inProgressTasks.value)
      console.log('doneTasks.value:', doneTasks.value)
      console.log('=== 计算属性触发完成 ===')
    })

    return {
      // 状态
      showCreateForm,
      selectedTask,
      loading: taskStore.loading,
      error: taskStore.error,
      user,
      taskStore,
      
      // 计算属性
      todoTasks,
      inProgressTasks,
      doneTasks,
      
      // 方法
      refreshTasks,
      handleTaskCreated,
      updateTaskStatus,
      selectTask,
      formatDate,
      getStatusText
    }
  }
}
</script>