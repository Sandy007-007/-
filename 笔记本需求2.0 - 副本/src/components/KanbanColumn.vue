<template>
  <div class="kanban-column h-full flex flex-col">
    <!-- 列头部 -->
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center space-x-2">
        <div class="w-3 h-3 rounded-full" :class="statusColor"></div>
        <h3 class="font-semibold text-gray-800">{{ title }}</h3>
        <span class="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">
          {{ tasks.length }}
        </span>
      </div>
      
      <!-- 列操作按钮 -->
      <div class="flex items-center space-x-1">
        <BaseButton
          v-if="status === 'todo'"
          type="icon"
          size="small"
          :icon="PlusIcon"
          icon-only
          @click="$emit('add-task')"
          title="添加任务"
        />
        
        <BaseButton
          type="icon"
          size="small"
          :icon="EllipsisHorizontalIcon"
          icon-only
          title="更多选项"
        />
      </div>
    </div>

    <!-- 任务列表容器 -->
    <div
      ref="columnContainer"
      class="flex-1 space-y-3 overflow-y-auto"
      :class="{
        'opacity-50': loading,
        'min-h-32': tasks.length === 0
      }"
    >
      <!-- 加载状态 -->
      <div v-if="loading" class="flex items-center justify-center py-8">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
      </div>

      <!-- 任务卡片列表 -->
      <TransitionGroup
        v-else
        name="task-list"
        tag="div"
        class="space-y-3"
      >
        <TaskCard
          v-for="task in tasks"
          :key="task.id"
          :task="task"
          :draggable="true"
          @click="handleTaskClick(task)"
          @dragstart="handleDragStart($event, task)"
          @dragend="handleDragEnd"
          class="cursor-pointer"
        />
      </TransitionGroup>

      <!-- 空状态 -->
      <div
        v-if="!loading && tasks.length === 0"
        class="flex flex-col items-center justify-center py-12 text-gray-400"
      >
        <component :is="emptyIcon" class="w-12 h-12 mb-3 opacity-50" />
        <p class="text-sm">{{ emptyMessage }}</p>
      </div>

      <!-- 拖拽放置区域 -->
      <div
        ref="dropZone"
        class="drop-zone min-h-16 border-2 border-dashed border-transparent rounded-lg transition-all duration-200"
        :class="{
          'border-primary-300 bg-primary-50': isDragOver,
          'border-gray-200': !isDragOver && tasks.length === 0
        }"
        @dragover.prevent="handleDragOver"
        @dragleave="handleDragLeave"
        @drop="handleDrop"
      >
        <div
          v-if="isDragOver"
          class="flex items-center justify-center h-16 text-primary-600 text-sm font-medium"
        >
          <ArrowDownIcon class="w-4 h-4 mr-2" />
          放置到{{ title }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import {
  PlusIcon,
  EllipsisHorizontalIcon,
  ArrowDownIcon,
  ClockIcon,
  PlayIcon,
  CheckCircleIcon
} from '@heroicons/vue/24/outline'
import TaskCard from './TaskCard.vue'
import BaseButton from './BaseButton.vue'

export default {
  name: 'KanbanColumn',
  components: {
    PlusIcon,
    EllipsisHorizontalIcon,
    ArrowDownIcon,
    ClockIcon,
    PlayIcon,
    CheckCircleIcon,
    TaskCard,
    BaseButton
  },
  props: {
    title: {
      type: String,
      required: true
    },
    status: {
      type: String,
      required: true,
      validator: (value) => ['todo', 'in_progress', 'done'].includes(value)
    },
    tasks: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['task-moved', 'task-selected', 'add-task'],
  setup(props, { emit }) {
    const isDragOver = ref(false)
    const draggedTask = ref(null)
    const columnContainer = ref(null)
    const dropZone = ref(null)

    // 计算属性：状态颜色
    const statusColor = computed(() => {
      const colors = {
        todo: 'bg-gray-400',
        in_progress: 'bg-blue-400',
        done: 'bg-green-400'
      }
      return colors[props.status] || 'bg-gray-400'
    })

    // 计算属性：空状态图标
    const emptyIcon = computed(() => {
      const icons = {
        todo: 'ClockIcon',
        in_progress: 'PlayIcon',
        done: 'CheckCircleIcon'
      }
      return icons[props.status] || 'ClockIcon'
    })

    // 计算属性：空状态消息
    const emptyMessage = computed(() => {
      const messages = {
        todo: '暂无待办任务',
        in_progress: '暂无进行中的任务',
        done: '暂无已完成的任务'
      }
      return messages[props.status] || '暂无任务'
    })

    // 处理任务点击
    const handleTaskClick = (task) => {
      emit('task-selected', task)
    }

    // 处理拖拽开始
    const handleDragStart = (event, task) => {
      draggedTask.value = task
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', task.id)
      
      // 添加拖拽样式
      event.target.classList.add('opacity-50', 'transform', 'rotate-2')
    }

    // 处理拖拽结束
    const handleDragEnd = (event) => {
      // 移除拖拽样式
      event.target.classList.remove('opacity-50', 'transform', 'rotate-2')
      draggedTask.value = null
    }

    // 处理拖拽悬停
    const handleDragOver = (event) => {
      event.preventDefault()
      isDragOver.value = true
    }

    // 处理拖拽离开
    const handleDragLeave = (event) => {
      // 确保真正离开了拖拽区域
      if (!event.currentTarget.contains(event.relatedTarget)) {
        isDragOver.value = false
      }
    }

    // 处理拖拽放置
    const handleDrop = (event) => {
      event.preventDefault()
      isDragOver.value = false
      
      const taskId = event.dataTransfer.getData('text/plain')
      if (taskId && draggedTask.value) {
        // 如果任务状态发生变化，触发移动事件
        if (draggedTask.value.status !== props.status) {
          emit('task-moved', taskId, props.status, props.tasks.length)
        }
      }
    }

    return {
      isDragOver,
      draggedTask,
      columnContainer,
      dropZone,
      statusColor,
      emptyIcon,
      emptyMessage,
      handleTaskClick,
      handleDragStart,
      handleDragEnd,
      handleDragOver,
      handleDragLeave,
      handleDrop
    }
  }
}
</script>

<style scoped>
/* 任务列表过渡动画 */
.task-list-enter-active,
.task-list-leave-active {
  transition: all 0.3s ease;
}

.task-list-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.task-list-leave-to {
  opacity: 0;
  transform: translateX(10px);
}

.task-list-move {
  transition: transform 0.3s ease;
}

/* 拖拽区域样式 */
.drop-zone {
  transition: all 0.2s ease;
}

/* 自定义滚动条 */
.kanban-column::-webkit-scrollbar {
  width: 4px;
}

.kanban-column::-webkit-scrollbar-track {
  background: transparent;
}

.kanban-column::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}

.kanban-column::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>