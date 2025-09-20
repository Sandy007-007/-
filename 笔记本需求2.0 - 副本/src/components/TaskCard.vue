<template>
  <div
    class="task-card group"
    :class="{
      'border-l-4 border-l-red-400': isOverdue,
      'border-l-4 border-l-yellow-400': isDueSoon,
      'border-l-4 border-l-green-400': task.status === 'done'
    }"
    :draggable="draggable"
    @dragstart="$emit('dragstart', $event)"
    @dragend="$emit('dragend', $event)"
  >
    <!-- 任务头部 -->
    <div class="flex items-start justify-between mb-3">
      <h4 class="font-medium text-gray-900 line-clamp-2 flex-1 mr-2">
        {{ task.title }}
      </h4>
      
      <!-- 任务操作菜单 -->
      <div class="relative">
        <BaseButton
          @click.stop="showMenu = !showMenu"
          type="ghost"
          size="sm"
          :icon="EllipsisVerticalIcon"
          icon-only
          class="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 rounded"
        />
        
        <!-- 下拉菜单 -->
        <div
          v-if="showMenu"
          v-click-outside="() => showMenu = false"
          class="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-32"
        >
          <BaseButton
            @click="handleEdit"
            type="ghost"
            size="sm"
            :icon="PencilIcon"
            class="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
          >
            编辑
          </BaseButton>
          <BaseButton
            @click="handleArchive"
            type="ghost"
            size="sm"
            :icon="ArchiveBoxIcon"
            class="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
          >
            归档
          </BaseButton>
          <BaseButton
            @click="handleDelete"
            type="danger"
            size="sm"
            :icon="TrashIcon"
            class="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
          >
            删除
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- 任务描述 -->
    <div
      v-if="task.description"
      class="text-sm text-gray-600 mb-3 line-clamp-3"
      v-html="truncatedDescription"
    ></div>

    <!-- 附件预览 -->
    <div v-if="task.attachments && task.attachments.length > 0" class="mb-3">
      <div class="flex items-center space-x-2">
        <PaperClipIcon class="w-4 h-4 text-gray-400" />
        <span class="text-xs text-gray-500">
          {{ task.attachments.length }} 个附件
        </span>
      </div>
      
      <!-- 图片附件预览 -->
      <div v-if="imageAttachments.length > 0" class="mt-2 flex space-x-2">
        <img
          v-for="(attachment, index) in imageAttachments.slice(0, 3)"
          :key="attachment.id"
          :src="attachment.file_url"
          :alt="attachment.file_name"
          class="w-12 h-12 object-cover rounded border"
          @error="handleImageError"
        />
        <div
          v-if="imageAttachments.length > 3"
          class="w-12 h-12 bg-gray-100 rounded border flex items-center justify-center text-xs text-gray-500"
        >
          +{{ imageAttachments.length - 3 }}
        </div>
      </div>
    </div>

    <!-- 任务底部信息 -->
    <div class="flex items-center justify-between text-xs text-gray-500">
      <!-- 截止日期 -->
      <div v-if="task.due_date" class="flex items-center space-x-1">
        <CalendarIcon class="w-4 h-4" />
        <span :class="dueDateClass">{{ formattedDueDate }}</span>
      </div>
      
      <!-- 状态标签 -->
      <div class="flex items-center space-x-2">
        <span class="px-2 py-1 rounded-full text-xs font-medium" :class="statusClass">
          {{ statusText }}
        </span>
        
        <!-- 优先级指示器 -->
        <div
          v-if="task.priority"
          class="w-2 h-2 rounded-full"
          :class="priorityClass"
          :title="`优先级: ${task.priority}`"
        ></div>
      </div>
    </div>

    <!-- 拖拽指示器 -->
    <div
      v-if="draggable"
      class="absolute top-2 left-2 opacity-0 group-hover:opacity-50 transition-opacity"
    >
      <svg class="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"></path>
      </svg>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import {
  EllipsisVerticalIcon,
  PencilIcon,
  ArchiveBoxIcon,
  TrashIcon,
  PaperClipIcon,
  CalendarIcon
} from '@heroicons/vue/24/outline'
import BaseButton from './BaseButton.vue'

// 简单的点击外部指令实现
const clickOutside = {
  beforeMount(el, binding) {
    el.clickOutsideEvent = function(event) {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value()
      }
    }
    document.addEventListener('click', el.clickOutsideEvent)
  },
  unmounted(el) {
    document.removeEventListener('click', el.clickOutsideEvent)
  }
}

export default {
  name: 'TaskCard',
  components: {
    EllipsisVerticalIcon,
    PencilIcon,
    ArchiveBoxIcon,
    TrashIcon,
    PaperClipIcon,
    CalendarIcon,
    BaseButton
  },
  directives: {
    clickOutside
  },
  props: {
    task: {
      type: Object,
      required: true
    },
    draggable: {
      type: Boolean,
      default: true
    }
  },
  emits: ['edit', 'archive', 'delete', 'dragstart', 'dragend'],
  setup(props, { emit }) {
    const showMenu = ref(false)

    // 计算属性：截断的描述
    const truncatedDescription = computed(() => {
      if (!props.task.description) return ''
      const maxLength = 100
      if (props.task.description.length <= maxLength) {
        return props.task.description
      }
      return props.task.description.substring(0, maxLength) + '...'
    })

    // 计算属性：图片附件
    const imageAttachments = computed(() => {
      if (!props.task.attachments) return []
      return props.task.attachments.filter(attachment => 
        attachment.file_type && attachment.file_type.startsWith('image/')
      )
    })

    // 计算属性：格式化的截止日期
    const formattedDueDate = computed(() => {
      if (!props.task.due_date) return ''
      const date = new Date(props.task.due_date)
      const now = new Date()
      const diffTime = date.getTime() - now.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      
      if (diffDays === 0) return '今天'
      if (diffDays === 1) return '明天'
      if (diffDays === -1) return '昨天'
      if (diffDays > 0) return `${diffDays}天后`
      return `${Math.abs(diffDays)}天前`
    })

    // 计算属性：是否过期
    const isOverdue = computed(() => {
      if (!props.task.due_date || props.task.status === 'done') return false
      return new Date(props.task.due_date) < new Date()
    })

    // 计算属性：是否即将到期
    const isDueSoon = computed(() => {
      if (!props.task.due_date || props.task.status === 'done' || isOverdue.value) return false
      const date = new Date(props.task.due_date)
      const now = new Date()
      const diffTime = date.getTime() - now.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays <= 3
    })

    // 计算属性：截止日期样式
    const dueDateClass = computed(() => {
      if (isOverdue.value) return 'text-red-600 font-medium'
      if (isDueSoon.value) return 'text-yellow-600 font-medium'
      return 'text-gray-500'
    })

    // 计算属性：状态文本
    const statusText = computed(() => {
      const statusMap = {
        todo: '待办',
        in_progress: '进行中',
        done: '已完成'
      }
      return statusMap[props.task.status] || '未知'
    })

    // 计算属性：状态样式
    const statusClass = computed(() => {
      const classMap = {
        todo: 'bg-gray-100 text-gray-600',
        in_progress: 'bg-blue-100 text-blue-600',
        done: 'bg-green-100 text-green-600'
      }
      return classMap[props.task.status] || 'bg-gray-100 text-gray-600'
    })

    // 计算属性：优先级样式
    const priorityClass = computed(() => {
      const classMap = {
        high: 'bg-red-400',
        medium: 'bg-yellow-400',
        low: 'bg-green-400'
      }
      return classMap[props.task.priority] || 'bg-gray-400'
    })

    // 处理编辑
    const handleEdit = () => {
      showMenu.value = false
      emit('edit', props.task)
    }

    // 处理归档
    const handleArchive = () => {
      showMenu.value = false
      emit('archive', props.task)
    }

    // 处理删除
    const handleDelete = () => {
      showMenu.value = false
      if (confirm('确定要删除这个任务吗？')) {
        emit('delete', props.task)
      }
    }

    // 处理图片加载错误
    const handleImageError = (event) => {
      event.target.style.display = 'none'
    }

    return {
      showMenu,
      truncatedDescription,
      imageAttachments,
      formattedDueDate,
      isOverdue,
      isDueSoon,
      dueDateClass,
      statusText,
      statusClass,
      priorityClass,
      handleEdit,
      handleArchive,
      handleDelete,
      handleImageError
    }
  }
}
</script>

<style scoped>
/* 文本截断样式 */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 拖拽时的样式 */
.task-card:active {
  cursor: grabbing;
}

.task-card[draggable="true"] {
  cursor: grab;
}

/* 悬停效果 */
.task-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px -5px rgba(0, 0, 0, 0.1);
}
</style>