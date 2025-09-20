<template>
  <div class="h-full flex flex-col">
    <!-- 头部 -->
    <div class="p-4 border-b border-gray-100">
      <h3 class="text-lg font-semibold text-gray-900 flex items-center">
        <DocumentTextIcon class="w-5 h-5 mr-2 text-primary-500" />
        任务详情
      </h3>
    </div>

    <!-- 内容区域 -->
    <div class="flex-1 overflow-y-auto">
      <div v-if="!task" class="flex flex-col items-center justify-center h-full text-gray-500">
        <DocumentTextIcon class="w-16 h-16 mb-4 opacity-30" />
        <p class="text-lg font-medium mb-2">选择一个任务</p>
        <p class="text-sm text-center px-4">点击左侧的任务卡片来查看详细信息</p>
      </div>

      <div v-else class="p-4 space-y-6">
        <!-- 任务标题 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">任务标题</label>
          <input
            v-model="editableTask.title"
            type="text"
            class="input-field"
            placeholder="输入任务标题..."
            @blur="handleUpdate"
          />
        </div>

        <!-- 任务状态 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">状态</label>
          <select
            v-model="editableTask.status"
            class="input-field"
            @change="handleUpdate"
          >
            <option value="todo">待办</option>
            <option value="in_progress">进行中</option>
            <option value="done">已完成</option>
          </select>
        </div>

        <!-- 优先级 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">优先级</label>
          <div class="flex space-x-2">
            <BaseButton
              v-for="priority in priorities"
              :key="priority.value"
              @click="setPriority(priority.value)"
              type="ghost"
              size="sm"
              class="flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all"
              :class="editableTask.priority === priority.value 
                ? `${priority.activeClass} border-transparent` 
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'"
            >
              <div class="flex items-center justify-center space-x-1">
                <div class="w-2 h-2 rounded-full" :class="priority.color"></div>
                <span>{{ priority.label }}</span>
              </div>
            </BaseButton>
          </div>
        </div>

        <!-- 截止日期 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">截止日期</label>
          <input
            v-model="editableTask.due_date"
            type="date"
            class="input-field"
            @change="handleUpdate"
          />
        </div>

        <!-- 任务描述 -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">描述</label>
          <RichTextEditor
            v-model="editableTask.description"
            placeholder="添加任务描述..."
            @update="handleUpdate"
          />
        </div>

        <!-- 附件管理 -->
        <div v-if="task && task.id">
          <label class="block text-sm font-medium text-gray-700 mb-2">附件</label>
          <FileUpload
            :task-id="task.id"
            :attachments="task.attachments || []"
            @file-uploaded="handleFileUploaded"
            @file-deleted="handleFileDeleted"
          />
        </div>

        <!-- 创建和更新时间 -->
        <div class="pt-4 border-t border-gray-100">
          <div class="text-xs text-gray-500 space-y-1">
            <div class="flex items-center">
              <ClockIcon class="w-4 h-4 mr-1" />
              <span>创建于: {{ formatDate(task.created_at) }}</span>
            </div>
            <div v-if="task.updated_at && task.updated_at !== task.created_at" class="flex items-center">
              <PencilIcon class="w-4 h-4 mr-1" />
              <span>更新于: {{ formatDate(task.updated_at) }}</span>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="flex space-x-2 pt-4">
          <BaseButton
            @click="handleArchive"
            type="secondary"
            size="md"
            :icon="ArchiveBoxIcon"
            class="flex-1 flex items-center justify-center space-x-2"
          >
            归档
          </BaseButton>
          
          <BaseButton
            @click="handleDelete"
            type="danger"
            size="md"
            :icon="TrashIcon"
            class="px-4 py-2 font-medium transition-colors flex items-center space-x-2"
          >
            删除
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch, computed } from 'vue'
import { useTaskStore } from '../stores/taskStore'
import {
  DocumentTextIcon,
  ClockIcon,
  PencilIcon,
  ArchiveBoxIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'
import RichTextEditor from './RichTextEditor.vue'
import FileUpload from './FileUpload.vue'
import BaseButton from './BaseButton.vue'

export default {
  name: 'TaskDetails',
  components: {
    DocumentTextIcon,
    ClockIcon,
    PencilIcon,
    ArchiveBoxIcon,
    TrashIcon,
    RichTextEditor,
    FileUpload,
    BaseButton
  },
  props: {
    task: {
      type: Object,
      default: null
    }
  },
  emits: ['update-task'],
  setup(props, { emit }) {
    const taskStore = useTaskStore()
    const editableTask = ref({})
    const updateTimeout = ref(null)

    // 优先级选项
    const priorities = [
      {
        value: 'low',
        label: '低',
        color: 'bg-green-400',
        activeClass: 'bg-green-100 text-green-700'
      },
      {
        value: 'medium',
        label: '中',
        color: 'bg-yellow-400',
        activeClass: 'bg-yellow-100 text-yellow-700'
      },
      {
        value: 'high',
        label: '高',
        color: 'bg-red-400',
        activeClass: 'bg-red-100 text-red-700'
      }
    ]

    // 监听任务变化
    watch(
      () => props.task,
      (newTask) => {
        if (newTask) {
          editableTask.value = { ...newTask }
        } else {
          editableTask.value = {}
        }
      },
      { immediate: true, deep: true }
    )

    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    // 设置优先级
    const setPriority = (priority) => {
      editableTask.value.priority = priority
      handleUpdate()
    }

    // 防抖更新
    const handleUpdate = () => {
      if (updateTimeout.value) {
        clearTimeout(updateTimeout.value)
      }
      
      updateTimeout.value = setTimeout(async () => {
        try {
          await taskStore.updateTask(editableTask.value)
          emit('update-task', editableTask.value)
        } catch (error) {
          console.error('更新任务失败:', error)
        }
      }, 500)
    }

    // 处理文件上传
    const handleFileUploaded = (attachment) => {
      if (!editableTask.value.attachments) {
        editableTask.value.attachments = []
      }
      editableTask.value.attachments.push(attachment)
    }

    // 处理文件删除
    const handleFileDeleted = (attachmentId) => {
      if (editableTask.value.attachments) {
        editableTask.value.attachments = editableTask.value.attachments.filter(
          attachment => attachment.id !== attachmentId
        )
      }
    }

    // 归档任务
    const handleArchive = async () => {
      if (confirm('确定要归档这个任务吗？')) {
        try {
          await taskStore.archiveTask(props.task.id)
        } catch (error) {
          console.error('归档任务失败:', error)
        }
      }
    }

    // 删除任务
    const handleDelete = async () => {
      if (confirm('确定要删除这个任务吗？此操作无法撤销。')) {
        try {
          await taskStore.deleteTask(props.task.id)
        } catch (error) {
          console.error('删除任务失败:', error)
        }
      }
    }

    return {
      editableTask,
      priorities,
      formatDate,
      setPriority,
      handleUpdate,
      handleFileUploaded,
      handleFileDeleted,
      handleArchive,
      handleDelete
    }
  }
}
</script>

<style scoped>
/* 自定义滚动条 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>