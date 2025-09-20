<template>
  <!-- 模态框遮罩 -->
  <div
    v-if="isVisible"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    @click="handleBackdropClick"
  >
    <!-- 模态框内容 -->
    <div
      ref="modalContent"
      class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-fade-in"
      @click.stop
    >
      <!-- 头部 -->
      <div class="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 class="text-xl font-semibold text-gray-900 flex items-center">
          <PlusIcon class="w-6 h-6 mr-2 text-primary-500" />
          创建新任务
        </h2>
        <BaseButton
          @click="closeModal"
          type="ghost"
          size="sm"
          :icon="XMarkIcon"
          :iconOnly="true"
          class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        />
      </div>

      <!-- 表单内容 -->
      <div class="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- 任务标题 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              任务标题 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.title"
              ref="titleInput"
              type="text"
              placeholder="请输入任务标题"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              :class="{ 'border-red-300': errors.title }"
            >
            <p v-if="errors.title" class="mt-1 text-sm text-red-600">{{ errors.title }}</p>
          </div>

          <!-- 任务描述 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              任务描述
            </label>
            <RichTextEditor
              v-model="form.description"
              placeholder="详细描述这个任务..."
              @ai-assist="handleAIAssist"
            />
          </div>

          <!-- 状态和优先级 -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- 任务状态 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                任务状态
              </label>
              <select
                v-model="form.status"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="todo">待办</option>
                <option value="in_progress">进行中</option>
                <option value="done">已完成</option>
              </select>
            </div>

            <!-- 优先级 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                优先级
              </label>
              <select
                v-model="form.priority"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
              </select>
            </div>
          </div>

          <!-- 时间设置 -->
          <div class="space-y-4">
            <h3 class="text-sm font-medium text-gray-700">时间设置</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- 开始时间 -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  开始时间
                </label>
                <input
                  v-model="form.startDate"
                  type="datetime-local"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
              </div>

              <!-- 结束时间 -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  结束时间
                </label>
                <input
                  v-model="form.endDate"
                  type="datetime-local"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  :class="{ 'border-red-300': errors.endDate }"
                >
                <p v-if="errors.endDate" class="mt-1 text-sm text-red-600">{{ errors.endDate }}</p>
              </div>
            </div>

            <!-- 截止日期 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                截止日期
              </label>
              <input
                v-model="form.dueDate"
                type="datetime-local"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
            </div>
          </div>

          <!-- 语音输入区域 -->
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="flex items-center justify-between mb-3">
              <label class="text-sm font-medium text-gray-700">
                语音输入
              </label>
              <BaseButton
                @click="toggleVoiceInput"
                :type="isRecording ? 'danger' : 'primary'"
                size="sm"
                :icon="MicrophoneIcon"
                class="px-3 py-1 rounded-full text-sm font-medium transition-colors"
              >
                {{ isRecording ? '停止录音' : '开始录音' }}
              </BaseButton>
            </div>
            
            <div v-if="isRecording" class="flex items-center space-x-2 text-red-600 text-sm">
              <div class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span>正在录音，请说话...</span>
            </div>
            
            <div v-if="voiceText" class="mt-2 p-3 bg-white rounded border text-sm">
              <p class="text-gray-600 mb-2">识别结果：</p>
              <p class="text-gray-900">{{ voiceText }}</p>
              <div class="mt-2 flex space-x-2">
                <BaseButton
                  @click="applyVoiceToTitle"
                  type="ghost"
                  size="xs"
                  class="px-3 py-1 bg-primary-100 text-primary-700 rounded text-xs hover:bg-primary-200 transition-colors"
                >
                  应用到标题
                </BaseButton>
                <BaseButton
                  @click="applyVoiceToDescription"
                  type="ghost"
                  size="xs"
                  class="px-3 py-1 bg-primary-100 text-primary-700 rounded text-xs hover:bg-primary-200 transition-colors"
                >
                  应用到描述
                </BaseButton>
                <BaseButton
                  @click="clearVoiceText"
                  type="ghost"
                  size="xs"
                  class="px-3 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 transition-colors"
                >
                  清除
                </BaseButton>
              </div>
            </div>
          </div>

          <!-- 文件上传 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              附件
            </label>
            <FileUpload
              :task-id="'temp-' + Date.now()"
              @files-updated="handleFilesUpdated"
            />
          </div>
        </form>
      </div>

      <!-- 底部按钮 -->
      <div class="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
        <BaseButton
          @click="closeModal"
          type="secondary"
          size="md"
          class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          取消
        </BaseButton>
        <BaseButton
          @click="handleSubmit"
          :disabled="isSubmitting || !form.title.trim()"
          type="primary"
          size="md"
          :icon="!isSubmitting ? PlusIcon : null"
          class="px-6 py-2 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center space-x-2"
        >
          <span v-if="isSubmitting">创建中...</span>
          <span v-else>创建任务</span>
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, nextTick, watch, onMounted, onUnmounted } from 'vue'
import RichTextEditor from './RichTextEditor.vue'
import FileUpload from './FileUpload.vue'
import BaseButton from './BaseButton.vue'
import {
  PlusIcon,
  XMarkIcon,
  MicrophoneIcon
} from '@heroicons/vue/24/outline'

export default {
  name: 'CreateTaskModal',
  components: {
    RichTextEditor,
    FileUpload,
    BaseButton,
    PlusIcon,
    XMarkIcon,
    MicrophoneIcon
  },
  props: {
    isVisible: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close', 'create-task'],
  setup(props, { emit }) {
    const modalContent = ref(null)
    const titleInput = ref(null)
    const isSubmitting = ref(false)
    const isRecording = ref(false)
    const voiceText = ref('')
    const recognition = ref(null)
    const attachments = ref([])

    // 表单数据
    const form = reactive({
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      startDate: '',
      endDate: '',
      dueDate: ''
    })

    // 表单验证错误
    const errors = reactive({
      title: '',
      endDate: ''
    })

    // 初始化语音识别
    const initSpeechRecognition = () => {
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        recognition.value = new SpeechRecognition()
        recognition.value.continuous = false
        recognition.value.interimResults = false
        recognition.value.lang = 'zh-CN'

        recognition.value.onresult = (event) => {
          const transcript = event.results[0][0].transcript
          voiceText.value = transcript
          isRecording.value = false
        }

        recognition.value.onerror = (event) => {
          console.error('语音识别错误:', event.error)
          isRecording.value = false
        }

        recognition.value.onend = () => {
          isRecording.value = false
        }
      }
    }

    // 切换语音输入
    const toggleVoiceInput = () => {
      if (!recognition.value) {
        alert('您的浏览器不支持语音识别功能')
        return
      }

      if (isRecording.value) {
        recognition.value.stop()
        isRecording.value = false
      } else {
        recognition.value.start()
        isRecording.value = true
      }
    }

    // 应用语音文本到标题
    const applyVoiceToTitle = () => {
      if (voiceText.value) {
        form.title = voiceText.value
        clearVoiceText()
      }
    }

    // 应用语音文本到描述
    const applyVoiceToDescription = () => {
      if (voiceText.value) {
        form.description = voiceText.value
        clearVoiceText()
      }
    }

    // 清除语音文本
    const clearVoiceText = () => {
      voiceText.value = ''
    }

    // 处理文件更新
    const handleFilesUpdated = (files) => {
      attachments.value = files
    }

    // 处理AI辅助
    const handleAIAssist = () => {
      // 这里可以集成AI辅助功能
      console.log('AI辅助功能')
    }

    // 验证表单
    const validateForm = () => {
      errors.title = ''
      errors.endDate = ''
      
      if (!form.title.trim()) {
        errors.title = '请输入任务标题'
        return false
      }
      
      // 验证结束时间不能早于开始时间
      if (form.startDate && form.endDate) {
        const startTime = new Date(form.startDate)
        const endTime = new Date(form.endDate)
        
        if (endTime <= startTime) {
          errors.endDate = '结束时间必须晚于开始时间'
          return false
        }
      }
      
      return true
    }

    // 重置表单
    const resetForm = () => {
      form.title = ''
      form.description = ''
      form.status = 'todo'
      form.priority = 'medium'
      form.startDate = ''
      form.endDate = ''
      form.dueDate = ''
      attachments.value = []
      voiceText.value = ''
      errors.title = ''
      errors.endDate = ''
    }

    // 处理表单提交
    const handleSubmit = async () => {
      if (!validateForm()) {
        return
      }

      isSubmitting.value = true

      try {
        const taskData = {
          title: form.title.trim(),
          description: form.description,
          status: form.status,
          priority: form.priority,
          startDate: form.startDate ? new Date(form.startDate) : null,
          endDate: form.endDate ? new Date(form.endDate) : null,
          dueDate: form.dueDate ? new Date(form.dueDate) : null,
          attachments: attachments.value
        }

        emit('create-task', taskData)
        resetForm()
        closeModal()
      } catch (error) {
        console.error('创建任务失败:', error)
        alert('创建任务失败，请重试')
      } finally {
        isSubmitting.value = false
      }
    }

    // 关闭模态框
    const closeModal = () => {
      if (isRecording.value) {
        recognition.value?.stop()
        isRecording.value = false
      }
      emit('close')
    }

    // 处理背景点击
    const handleBackdropClick = (event) => {
      if (event.target === event.currentTarget) {
        closeModal()
      }
    }

    // 处理ESC键
    const handleEscKey = (event) => {
      if (event.key === 'Escape' && props.isVisible) {
        closeModal()
      }
    }

    // 监听模态框显示状态
    watch(() => props.isVisible, (newValue) => {
      if (newValue) {
        nextTick(() => {
          titleInput.value?.focus()
        })
        document.addEventListener('keydown', handleEscKey)
        document.body.style.overflow = 'hidden'
      } else {
        document.removeEventListener('keydown', handleEscKey)
        document.body.style.overflow = ''
        resetForm()
      }
    })

    // 组件挂载时初始化
    onMounted(() => {
      initSpeechRecognition()
    })

    // 组件卸载时清理
    onUnmounted(() => {
      document.removeEventListener('keydown', handleEscKey)
      document.body.style.overflow = ''
      if (recognition.value && isRecording.value) {
        recognition.value.stop()
      }
    })

    return {
      modalContent,
      titleInput,
      form,
      errors,
      isSubmitting,
      isRecording,
      voiceText,
      toggleVoiceInput,
      applyVoiceToTitle,
      applyVoiceToDescription,
      clearVoiceText,
      handleFilesUpdated,
      handleAIAssist,
      handleSubmit,
      closeModal,
      handleBackdropClick
    }
  }
}
</script>

<style scoped>
/* 模态框动画 */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.2s ease-out;
}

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