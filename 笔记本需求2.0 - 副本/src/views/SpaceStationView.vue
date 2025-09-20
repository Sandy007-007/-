<template>
  <div class="h-full flex flex-col bg-gradient-to-br from-green-50 to-emerald-50">
    <!-- 页面头部 -->
    <header class="p-6 bg-white/80 backdrop-blur-sm border-b border-green-100">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 flex items-center">
            <RocketLaunchIcon class="w-8 h-8 text-primary-500 mr-3" />
            空间站
          </h1>
          <p class="text-gray-600 mt-1">在这里管理你的所有项目任务</p>
        </div>
        
        <!-- 快速操作按钮 -->
        <div class="flex items-center space-x-3">
          <button
            @click="showCreateTaskModal = true"
            class="btn-primary flex items-center space-x-2"
          >
            <PlusIcon class="w-5 h-5" />
            <span>新建任务</span>
          </button>
          
          <button
            @click="refreshTasks"
            class="btn-secondary flex items-center space-x-2"
            :disabled="loading"
          >
            <ArrowPathIcon class="w-5 h-5" :class="{ 'animate-spin': loading }" />
            <span>刷新</span>
          </button>
        </div>
      </div>
    </header>

    <!-- 看板主体 -->
    <main class="flex-1 p-6 overflow-hidden">
      <div class="h-full flex space-x-6">
        <!-- 待办列 -->
        <KanbanColumn
          title="待办"
          status="todo"
          :tasks="todoTasks"
          :loading="loading"
          @task-moved="handleTaskMoved"
          @task-selected="handleTaskSelected"
          class="flex-1"
        />
        
        <!-- 进行中列 -->
        <KanbanColumn
          title="进行中"
          status="in_progress"
          :tasks="inProgressTasks"
          :loading="loading"
          @task-moved="handleTaskMoved"
          @task-selected="handleTaskSelected"
          class="flex-1"
        />
        
        <!-- 已完成列 -->
        <KanbanColumn
          title="已完成"
          status="done"
          :tasks="doneTasks"
          :loading="loading"
          @task-moved="handleTaskMoved"
          @task-selected="handleTaskSelected"
          class="flex-1"
        />
      </div>
    </main>

    <!-- 创建任务模态框 -->
    <CreateTaskModal
      v-if="showCreateTaskModal"
      @close="showCreateTaskModal = false"
      @task-created="handleTaskCreated"
    />

    <!-- 错误提示 -->
    <div
      v-if="error"
      class="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg animate-slide-up"
    >
      {{ error }}
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useTaskStore } from '../stores/taskStore'
import {
  RocketLaunchIcon,
  PlusIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'
import KanbanColumn from '../components/KanbanColumn.vue'
import CreateTaskModal from '../components/CreateTaskModal.vue'

export default {
  name: 'SpaceStationView',
  components: {
    RocketLaunchIcon,
    PlusIcon,
    ArrowPathIcon,
    KanbanColumn,
    CreateTaskModal
  },
  setup() {
    const taskStore = useTaskStore()
    const showCreateTaskModal = ref(false)

    // 计算属性：按状态分组的任务
    const todoTasks = computed(() => taskStore.getTasksByStatus('todo'))
    const inProgressTasks = computed(() => taskStore.getTasksByStatus('in_progress'))
    const doneTasks = computed(() => taskStore.getTasksByStatus('done'))

    // 响应式状态
    const loading = computed(() => taskStore.loading)
    const error = computed(() => taskStore.error)

    // 刷新任务
    const refreshTasks = async () => {
      await taskStore.fetchTasks()
    }

    // 处理任务移动
    const handleTaskMoved = async (taskId, newStatus, newIndex) => {
      try {
        await taskStore.updateTask({
          id: taskId,
          status: newStatus
        })
      } catch (err) {
        console.error('移动任务失败:', err)
      }
    }

    // 处理任务选择
    const handleTaskSelected = (task) => {
      taskStore.selectTask(task)
    }

    // 处理任务创建
    const handleTaskCreated = (newTask) => {
      showCreateTaskModal.value = false
      // 任务已在store中创建，这里可以添加额外的处理逻辑
    }

    // 组件挂载时获取任务
    onMounted(() => {
      refreshTasks()
    })

    return {
      // 状态
      showCreateTaskModal,
      loading,
      error,
      
      // 计算属性
      todoTasks,
      inProgressTasks,
      doneTasks,
      
      // 方法
      refreshTasks,
      handleTaskMoved,
      handleTaskSelected,
      handleTaskCreated
    }
  }
}
</script>

<style scoped>
.animate-slide-up {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>