<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 头部导航 -->
    <div class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">📅 日历</h1>
            <p class="text-sm text-gray-500">查看和管理您的日程安排</p>
          </div>
          <div class="flex space-x-3">
            <button
              @click="createNewEvent"
              class="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              <span>新建日程</span>
            </button>
            <a 
              href="/space-station"
              class="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <span>🚀</span>
              <span>返回空间站</span>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- 日历控制栏 -->
    <div class="bg-white border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <!-- 日期导航 -->
          <div class="flex items-center space-x-4">
            <button
              @click="previousMonth"
              class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h2 class="text-xl font-semibold text-gray-900">
              {{ currentMonthYear }}
            </h2>
            <button
              @click="nextMonth"
              class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <button
              @click="goToToday"
              class="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              今天
            </button>
          </div>

          <!-- 视图切换 -->
          <div class="flex bg-gray-100 rounded-lg p-1">
            <button
              v-for="view in viewOptions"
              :key="view.value"
              @click="currentView = view.value"
              :class="[
                'px-3 py-1 text-sm rounded-md transition-colors',
                currentView === view.value
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              ]"
            >
              {{ view.label }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- 月视图 -->
      <div v-if="currentView === 'month'" class="bg-white rounded-lg shadow overflow-hidden">
        <!-- 星期标题 -->
        <div class="grid grid-cols-7 bg-gray-50 border-b">
          <div
            v-for="day in weekDays"
            :key="day"
            class="px-4 py-3 text-sm font-medium text-gray-700 text-center"
          >
            {{ day }}
          </div>
        </div>

        <!-- 日期网格 -->
        <div class="grid grid-cols-7">
          <div
            v-for="date in calendarDates"
            :key="date.key"
            :class="[
              'min-h-[120px] border-r border-b border-gray-200 p-2 relative',
              date.isCurrentMonth ? 'bg-white' : 'bg-gray-50',
              date.isToday ? 'bg-blue-50' : '',
              'hover:bg-gray-50 cursor-pointer transition-colors'
            ]"
            @click="selectDate(date)"
          >
            <!-- 日期数字 -->
            <div
              :class="[
                'text-sm font-medium mb-1',
                date.isCurrentMonth ? 'text-gray-900' : 'text-gray-400',
                date.isToday ? 'text-blue-600' : ''
              ]"
            >
              {{ date.date }}
            </div>

            <!-- 任务列表 -->
            <div class="space-y-1">
              <div
                v-for="task in getTasksForDate(date.fullDate)"
                :key="task.id"
                :class="[
                  'text-xs px-2 py-1 rounded truncate cursor-pointer',
                  getTaskStatusColor(task.status)
                ]"
                @click.stop="editTask(task)"
                :title="task.title"
              >
                {{ task.title }}
              </div>
              
              <!-- 更多任务指示器 -->
              <div
                v-if="getTasksForDate(date.fullDate).length > 3"
                class="text-xs text-gray-500 px-2"
              >
                +{{ getTasksForDate(date.fullDate).length - 3 }} 更多
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 周视图 -->
      <div v-else-if="currentView === 'week'" class="bg-white rounded-lg shadow">
        <div class="p-6 text-center text-gray-500">
          <div class="text-4xl mb-4">📅</div>
          <p>周视图功能开发中...</p>
        </div>
      </div>

      <!-- 日视图 -->
      <div v-else-if="currentView === 'day'" class="bg-white rounded-lg shadow">
        <div class="p-6 text-center text-gray-500">
          <div class="text-4xl mb-4">📅</div>
          <p>日视图功能开发中...</p>
        </div>
      </div>
    </div>

    <!-- 任务创建/编辑模态框 -->
    <div
      v-if="showTaskModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="closeTaskModal"
    >
      <div
        class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6"
        @click.stop
      >
        <h3 class="text-lg font-semibold mb-4">
          {{ editingTask ? '编辑任务' : '新建任务' }}
        </h3>
        
        <form @submit.prevent="saveTask">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                任务标题
              </label>
              <input
                v-model="taskForm.title"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="输入任务标题"
                required
              >
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                描述
              </label>
              <textarea
                v-model="taskForm.description"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="任务描述（可选）"
              ></textarea>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                日期
              </label>
              <input
                v-model="taskForm.date"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                状态
              </label>
              <select
                v-model="taskForm.status"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="todo">待办</option>
                <option value="in-progress">进行中</option>
                <option value="done">已完成</option>
              </select>
            </div>
          </div>
          
          <div class="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              @click="closeTaskModal"
              class="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors"
            >
              {{ editingTask ? '更新' : '创建' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTaskStore } from '../stores/taskStore'

const taskStore = useTaskStore()

// 响应式数据
const currentDate = ref(new Date())
const currentView = ref('month')
const showTaskModal = ref(false)
const editingTask = ref(null)
const selectedDate = ref(null)

// 任务表单
const taskForm = ref({
  title: '',
  description: '',
  date: '',
  status: 'todo'
})

// 视图选项
const viewOptions = [
  { value: 'month', label: '月' },
  { value: 'week', label: '周' },
  { value: 'day', label: '日' }
]

// 星期标题
const weekDays = ['日', '一', '二', '三', '四', '五', '六']

// 计算属性
const currentMonthYear = computed(() => {
  return currentDate.value.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long'
  })
})

const calendarDates = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  
  // 获取当月第一天和最后一天
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  // 获取日历开始日期（包含上月末尾几天）
  const startDate = new Date(firstDay)
  startDate.setDate(startDate.getDate() - firstDay.getDay())
  
  // 获取日历结束日期（包含下月开始几天）
  const endDate = new Date(lastDay)
  const remainingDays = 6 - lastDay.getDay()
  endDate.setDate(endDate.getDate() + remainingDays)
  
  const dates = []
  const current = new Date(startDate)
  const today = new Date()
  
  while (current <= endDate) {
    const isCurrentMonth = current.getMonth() === month
    const isToday = 
      current.getDate() === today.getDate() &&
      current.getMonth() === today.getMonth() &&
      current.getFullYear() === today.getFullYear()
    
    dates.push({
      date: current.getDate(),
      fullDate: new Date(current),
      isCurrentMonth,
      isToday,
      key: current.toISOString().split('T')[0]
    })
    
    current.setDate(current.getDate() + 1)
  }
  
  return dates
})

// 方法
const previousMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1)
}

const nextMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1)
}

const goToToday = () => {
  currentDate.value = new Date()
}

const selectDate = (date) => {
  selectedDate.value = date.fullDate
  taskForm.value.date = date.fullDate.toISOString().split('T')[0]
}

const getTasksForDate = (date) => {
  if (!taskStore.tasks || !Array.isArray(taskStore.tasks)) return []
  
  const dateStr = date.toISOString().split('T')[0]
  return taskStore.tasks.filter(task => {
    if (!task.due_date && !task.start_date) return false
    const taskDate = task.due_date || task.start_date
    return taskDate && taskDate.split('T')[0] === dateStr
  }).slice(0, 4) // 最多显示4个任务
}

const getTaskStatusColor = (status) => {
  const colors = {
    'todo': 'bg-gray-100 text-gray-700',
    'in-progress': 'bg-blue-100 text-blue-700',
    'done': 'bg-green-100 text-green-700'
  }
  return colors[status] || colors.todo
}

const createNewEvent = () => {
  editingTask.value = null
  taskForm.value = {
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    status: 'todo'
  }
  showTaskModal.value = true
}

const editTask = (task) => {
  editingTask.value = task
  taskForm.value = {
    title: task.title,
    description: task.description || '',
    date: (task.due_date || task.start_date || '').split('T')[0],
    status: task.status
  }
  showTaskModal.value = true
}

const closeTaskModal = () => {
  showTaskModal.value = false
  editingTask.value = null
}

const saveTask = async () => {
  try {
    const taskData = {
      title: taskForm.value.title,
      description: taskForm.value.description,
      due_date: taskForm.value.date + 'T23:59:59',
      status: taskForm.value.status
    }
    
    if (editingTask.value) {
      await taskStore.updateTask({ ...editingTask.value, ...taskData })
    } else {
      await taskStore.createTask(taskData)
    }
    
    closeTaskModal()
  } catch (error) {
    console.error('保存任务失败:', error)
  }
}

// 生命周期
onMounted(() => {
  // 确保任务数据已加载
  if (!taskStore.tasks.length) {
    taskStore.fetchTasks()
  }
})
</script>

<style scoped>
.hover-lift {
  transition: transform 0.2s ease;
}

.hover-lift:hover {
  transform: translateY(-2px);
}

.animate-fade-in {
  animation: fadeIn 0.6s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>