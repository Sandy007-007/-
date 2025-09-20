<template>
  <div class="file-upload">
    <!-- 文件上传区域 -->
    <div
      ref="dropZone"
      @click="triggerFileInput"
      @dragover.prevent="handleDragOver"
      @dragleave.prevent="handleDragLeave"
      @drop.prevent="handleDrop"
      :class="[
        'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200',
        isDragOver ? 'border-primary-400 bg-primary-50' : 'border-gray-300 hover:border-gray-400',
        isUploading ? 'pointer-events-none opacity-50' : ''
      ]"
    >
      <!-- 上传图标和文字 -->
      <div class="flex flex-col items-center space-y-2">
        <CloudArrowUpIcon class="w-8 h-8 text-gray-400" />
        <div class="text-sm text-gray-600">
          <span class="font-medium text-primary-600">点击上传</span>
          或拖拽文件到此处
        </div>
        <div class="text-xs text-gray-500">
          支持图片、文档等文件，单个文件最大 {{ maxSizeMB }}MB
        </div>
      </div>

      <!-- 上传进度 -->
      <div v-if="isUploading" class="mt-4">
        <div class="w-full bg-gray-200 rounded-full h-2">
          <div 
            class="bg-primary-500 h-2 rounded-full transition-all duration-300"
            :style="{ width: uploadProgress + '%' }"
          ></div>
        </div>
        <div class="text-xs text-gray-500 mt-1">上传中... {{ uploadProgress }}%</div>
      </div>
    </div>

    <!-- 隐藏的文件输入 -->
    <input
      ref="fileInput"
      type="file"
      multiple
      :accept="acceptedTypes"
      @change="handleFileSelect"
      class="hidden"
    >

    <!-- 文件列表 -->
    <div v-if="files.length > 0" class="mt-4 space-y-2">
      <h4 class="text-sm font-medium text-gray-900">已上传文件</h4>
      <div class="space-y-2">
        <div
          v-for="file in files"
          :key="file.id"
          class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg group hover:bg-gray-100 transition-colors"
        >
          <!-- 文件图标/预览 -->
          <div class="flex-shrink-0">
            <!-- 图片预览 -->
            <div v-if="file.type.startsWith('image/')" class="w-10 h-10 rounded overflow-hidden">
              <img 
                :src="file.url" 
                :alt="file.name"
                class="w-full h-full object-cover"
                @error="handleImageError"
              >
            </div>
            <!-- 文件图标 -->
            <div v-else class="w-10 h-10 bg-white rounded border flex items-center justify-center">
              <DocumentIcon class="w-6 h-6 text-gray-400" />
            </div>
          </div>

          <!-- 文件信息 -->
          <div class="flex-1 min-w-0">
            <div class="text-sm font-medium text-gray-900 truncate">{{ file.name }}</div>
            <div class="text-xs text-gray-500">
              {{ formatFileSize(file.size) }} • {{ formatFileType(file.type) }}
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <!-- 下载按钮 -->
            <BaseButton
              type="icon"
              size="small"
              :icon="ArrowDownTrayIcon"
              icon-only
              @click="downloadFile(file)"
              title="下载"
            />
            
            <!-- 删除按钮 -->
            <BaseButton
              type="icon"
              size="small"
              :icon="TrashIcon"
              icon-only
              @click="removeFile(file.id)"
              title="删除"
              class="text-red-400 hover:text-red-600"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="mt-2 text-sm text-red-600">
      {{ error }}
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { attachmentService } from '../lib/supabase'
import {
  CloudArrowUpIcon,
  DocumentIcon,
  ArrowDownTrayIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'
import BaseButton from './BaseButton.vue'

export default {
  name: 'FileUpload',
  components: {
    CloudArrowUpIcon,
    DocumentIcon,
    ArrowDownTrayIcon,
    TrashIcon,
    BaseButton
  },
  props: {
    taskId: {
      type: String,
      required: true
    },
    maxSizeMB: {
      type: Number,
      default: 10
    },
    acceptedTypes: {
      type: String,
      default: 'image/*,.pdf,.doc,.docx,.txt,.md'
    }
  },
  emits: ['files-updated'],
  setup(props, { emit }) {
    const files = ref([])
    const isDragOver = ref(false)
    const isUploading = ref(false)
    const uploadProgress = ref(0)
    const error = ref('')
    const dropZone = ref(null)
    const fileInput = ref(null)

    // 最大文件大小（字节）
    const maxSizeBytes = computed(() => props.maxSizeMB * 1024 * 1024)

    // 触发文件选择
    const triggerFileInput = () => {
      if (!isUploading.value) {
        fileInput.value?.click()
      }
    }

    // 处理拖拽悬停
    const handleDragOver = (event) => {
      event.dataTransfer.dropEffect = 'copy'
      isDragOver.value = true
    }

    // 处理拖拽离开
    const handleDragLeave = () => {
      isDragOver.value = false
    }

    // 处理文件拖拽
    const handleDrop = (event) => {
      isDragOver.value = false
      const droppedFiles = Array.from(event.dataTransfer.files)
      uploadFiles(droppedFiles)
    }

    // 处理文件选择
    const handleFileSelect = (event) => {
      const selectedFiles = Array.from(event.target.files)
      uploadFiles(selectedFiles)
      // 清空input值，允许重复选择同一文件
      event.target.value = ''
    }

    // 验证文件
    const validateFile = (file) => {
      // 检查文件大小
      if (file.size > maxSizeBytes.value) {
        return `文件 "${file.name}" 超过最大大小限制 ${props.maxSizeMB}MB`
      }

      // 检查文件类型（简单验证）
      const acceptedExtensions = props.acceptedTypes.split(',').map(type => type.trim())
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase()
      const mimeType = file.type

      const isAccepted = acceptedExtensions.some(accepted => {
        if (accepted.startsWith('.')) {
          return fileExtension === accepted
        }
        if (accepted.includes('*')) {
          const baseType = accepted.split('/')[0]
          return mimeType.startsWith(baseType)
        }
        return mimeType === accepted
      })

      if (!isAccepted) {
        return `文件类型不支持: ${file.name}`
      }

      return null
    }

    // 上传文件
    const uploadFiles = async (fileList) => {
      if (fileList.length === 0) return

      error.value = ''
      isUploading.value = true
      uploadProgress.value = 0

      try {
        const validFiles = []
        
        // 验证所有文件
        for (const file of fileList) {
          const validationError = validateFile(file)
          if (validationError) {
            error.value = validationError
            isUploading.value = false
            return
          }
          validFiles.push(file)
        }

        // 上传文件
        for (let i = 0; i < validFiles.length; i++) {
          const file = validFiles[i]
          
          try {
            // 模拟上传进度
            const progressStep = 100 / validFiles.length
            const baseProgress = i * progressStep
            
            // 这里应该调用实际的文件上传服务
            // const result = await attachmentService.uploadFile(props.taskId, file)
            
            // 模拟上传过程
            for (let progress = 0; progress <= 100; progress += 10) {
              uploadProgress.value = baseProgress + (progress * progressStep / 100)
              await new Promise(resolve => setTimeout(resolve, 50))
            }
            
            // 模拟上传结果
            const mockResult = {
              id: Date.now() + i,
              name: file.name,
              size: file.size,
              type: file.type,
              url: URL.createObjectURL(file), // 临时URL，实际应该是服务器返回的URL
              uploadedAt: new Date()
            }
            
            files.value.push(mockResult)
            
          } catch (uploadError) {
            console.error('文件上传失败:', uploadError)
            error.value = `文件 "${file.name}" 上传失败`
            break
          }
        }

        // 通知父组件文件列表更新
        emit('files-updated', files.value)
        
      } catch (err) {
        console.error('上传过程出错:', err)
        error.value = '上传失败，请重试'
      } finally {
        isUploading.value = false
        uploadProgress.value = 0
      }
    }

    // 删除文件
    const removeFile = async (fileId) => {
      try {
        const fileIndex = files.value.findIndex(f => f.id === fileId)
        if (fileIndex === -1) return

        const file = files.value[fileIndex]
        
        // 这里应该调用实际的删除服务
        // await attachmentService.deleteFile(file.id)
        
        // 释放临时URL
        if (file.url.startsWith('blob:')) {
          URL.revokeObjectURL(file.url)
        }
        
        files.value.splice(fileIndex, 1)
        emit('files-updated', files.value)
        
      } catch (err) {
        console.error('删除文件失败:', err)
        error.value = '删除文件失败'
      }
    }

    // 下载文件
    const downloadFile = (file) => {
      const link = document.createElement('a')
      link.href = file.url
      link.download = file.name
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }

    // 格式化文件大小
    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
    }

    // 格式化文件类型
    const formatFileType = (mimeType) => {
      const typeMap = {
        'image/jpeg': 'JPEG图片',
        'image/png': 'PNG图片',
        'image/gif': 'GIF图片',
        'image/webp': 'WebP图片',
        'application/pdf': 'PDF文档',
        'application/msword': 'Word文档',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word文档',
        'text/plain': '文本文件',
        'text/markdown': 'Markdown文件'
      }
      return typeMap[mimeType] || '未知类型'
    }

    // 处理图片加载错误
    const handleImageError = (event) => {
      event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMCAyOEMyNCA0IDI4IDggMjggMTJDMjggMTYgMjQgMjAgMjAgMjBDMTYgMjAgMTIgMTYgMTIgMTJDMTIgOCAxNiA0IDIwIDRaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo='
    }

    // 加载已有文件
    const loadExistingFiles = async () => {
      try {
        // 这里应该调用实际的API获取任务的附件列表
        // const existingFiles = await attachmentService.getTaskAttachments(props.taskId)
        // files.value = existingFiles
        
        // 模拟已有文件（如果需要）
        files.value = []
      } catch (err) {
        console.error('加载文件列表失败:', err)
      }
    }

    // 组件挂载时加载已有文件
    onMounted(() => {
      loadExistingFiles()
    })

    return {
      files,
      isDragOver,
      isUploading,
      uploadProgress,
      error,
      dropZone,
      fileInput,
      triggerFileInput,
      handleDragOver,
      handleDragLeave,
      handleDrop,
      handleFileSelect,
      removeFile,
      downloadFile,
      formatFileSize,
      formatFileType,
      handleImageError
    }
  }
}
</script>

<style scoped>
.file-upload {
  @apply w-full;
}

/* 拖拽动画 */
.border-dashed {
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

/* 文件项悬停效果 */
.group:hover .opacity-0 {
  opacity: 1;
}
</style>