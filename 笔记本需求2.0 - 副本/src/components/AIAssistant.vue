<template>
  <div class="h-full flex flex-col">
    <!-- 头部 -->
    <div class="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-white to-gray-50">
      <div class="flex items-center space-x-3">
        <div class="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center hover-lift animate-pulse-soft">
          <SparklesIcon class="w-5 h-5 text-white animate-wiggle" />
        </div>
        <div>
          <h3 class="font-medium text-gray-900 hover:text-primary-600 transition-colors duration-200">AI助手</h3>
          <p class="text-sm text-gray-500">智能任务管理助手 ✨</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <div class="w-3 h-3 bg-green-400 rounded-full animate-pulse-soft"></div>
        <span class="text-xs text-green-600 font-medium">在线</span>
      </div>
    </div>

    <!-- 聊天区域 -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4" ref="chatContainer">
      <!-- 欢迎消息 -->
      <div v-if="messages.length === 0" class="text-center py-8 animate-fade-in">
        <div class="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full mx-auto mb-4 flex items-center justify-center hover-lift animate-float">
          <SparklesIcon class="w-8 h-8 text-white animate-wiggle" />
        </div>
        <h4 class="text-lg font-medium text-gray-900 mb-2 animate-slide-in">Hi Sandy! 👋</h4>
        <p class="text-gray-600 text-sm mb-4 animate-slide-in" style="animation-delay: 0.1s">{{ greeting }}</p>
        <div class="space-y-2">
          <BaseButton
            v-for="(suggestion, index) in quickSuggestions"
            :key="suggestion.text"
            @click="sendMessage(suggestion.text)"
            type="ghost"
            size="sm"
            class="block w-full text-left p-3 bg-gray-50 hover:bg-primary-50 rounded-lg text-sm transition-all duration-200 hover-lift hover:shadow-md transform hover:scale-105 animate-slide-in"
            :style="`animation-delay: ${0.2 + index * 0.1}s`"
          >
            {{ suggestion.text }}
          </BaseButton>
        </div>
      </div>

      <!-- 消息列表 -->
      <div v-for="message in messages" :key="message.id" class="flex animate-slide-in" :class="message.isUser ? 'justify-end' : 'justify-start'">
        <!-- AI消息 -->
        <div v-if="!message.isUser" class="flex space-x-3 max-w-xs lg:max-w-md">
          <div class="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center flex-shrink-0 hover-lift">
            <SparklesIcon class="w-4 h-4 text-white" />
          </div>
          <div class="bg-gray-100 rounded-lg p-3 hover-glow transition-all duration-200 hover:bg-gray-50">
            <div class="text-sm text-gray-900" v-html="formatMessage(message.content)"></div>
            <div class="text-xs text-gray-500 mt-1 flex items-center">
              <span>{{ formatTime(message.timestamp) }}</span>
              <div class="ml-2 w-1 h-1 bg-green-400 rounded-full animate-pulse-soft"></div>
            </div>
          </div>
        </div>

        <!-- 用户消息 -->
        <div v-else class="flex space-x-3 max-w-xs lg:max-w-md">
          <div class="bg-primary-500 text-white rounded-lg p-3 hover-glow transition-all duration-200 hover:bg-primary-600">
            <div class="text-sm">{{ message.content }}</div>
            <div class="text-xs text-primary-100 mt-1">{{ formatTime(message.timestamp) }}</div>
          </div>
          <div class="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 hover-lift">
            <span class="text-white text-sm font-medium">S</span>
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="isLoading" class="flex justify-start animate-fade-in">
        <div class="flex space-x-3 max-w-xs lg:max-w-md">
          <div class="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse-soft">
            <SparklesIcon class="w-4 h-4 text-white" />
          </div>
          <div class="bg-gray-100 rounded-lg p-3 hover-glow">
            <div class="flex space-x-1">
              <div class="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></div>
              <div class="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
              <div class="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
            </div>
            <div class="text-xs text-gray-500 mt-1">AI正在思考...</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="p-4 border-t border-gray-100">
      <!-- 快速操作按钮 -->
      <div class="flex flex-wrap gap-2 mb-4">
        <BaseButton 
          v-for="action in quickActions" 
          :key="action.text"
          @click="sendMessage(action.text)"
          type="ghost"
          size="xs"
          class="px-3 py-1 text-xs bg-gray-100 hover:bg-primary-100 rounded-full transition-all duration-200 hover-lift hover:text-primary-700 hover:shadow-md transform hover:scale-105"
        >
          {{ action.text }}
        </BaseButton>
      </div>

      <!-- 输入框 -->
      <div class="flex space-x-2">
        <div class="flex-1 relative">
          <textarea
            v-model="inputMessage"
            ref="messageInput"
            placeholder="输入消息或语音指令..."
            class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none transition-all duration-200 hover:border-primary-300 focus:scale-[1.02]"
            rows="1"
            @keydown.enter.prevent="handleEnterKey"
            @input="adjustTextareaHeight"
          ></textarea>
          
          <!-- 语音输入按钮 -->
          <div class="absolute right-2 top-2 relative">
            <BaseButton
              @click="toggleVoiceInput"
              type="ghost"
              size="sm"
              :icon="MicrophoneIcon"
              icon-only
              class="p-1 rounded-full transition-all duration-200 hover-lift transform hover:scale-110 relative z-10"
              :class="isRecording ? 'bg-red-500 text-white animate-pulse-soft' : 'text-gray-400 hover:text-primary-600'"
              :title="isRecording ? '停止录音' : '语音输入'"
            />
            <!-- 录音时的音波效果 -->
            <div v-if="isRecording" class="absolute inset-0 rounded-full">
              <div class="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-20"></div>
              <div class="absolute inset-0 bg-red-400 rounded-full animate-pulse opacity-30" style="animation-delay: 0.1s"></div>
            </div>
          </div>
        </div>
        
        <BaseButton
          @click="sendMessage()"
          :disabled="!inputMessage.trim() || isLoading"
          type="primary"
          size="md"
          :icon="PaperAirplaneIcon"
          icon-only
          class="px-4 py-2 transition-all duration-200 hover-lift transform hover:scale-110 disabled:transform-none disabled:hover:scale-100 flex items-center space-x-1"
        />
      </div>

      <!-- 语音输入状态 -->
      <div v-if="isRecording" class="mt-2 flex items-center space-x-2 text-red-600 text-sm">
        <div class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
        <span>正在录音...</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, nextTick, onMounted } from 'vue'
import { aiService } from '../lib/supabase'
import {
  SparklesIcon,
  MicrophoneIcon,
  PaperAirplaneIcon
} from '@heroicons/vue/24/outline'
import BaseButton from './BaseButton.vue'

export default {
  name: 'AIAssistant',
  components: {
    SparklesIcon,
    MicrophoneIcon,
    PaperAirplaneIcon,
    BaseButton
  },
  emits: ['create-task'],
  setup(props, { emit }) {
    const messages = ref([])
    const inputMessage = ref('')
    const isLoading = ref(false)
    const isRecording = ref(false)
    const greeting = ref('今天也要加油哦！我可以帮你创建任务、整理想法，或者回答任何问题。')
    const chatContainer = ref(null)
    const messageInput = ref(null)
    const recognition = ref(null)

    // 快速建议
    const quickSuggestions = [
      { text: '帮我创建一个新任务' },
      { text: '总结一下我今天的工作' },
      { text: '给我一些提高效率的建议' }
    ]

    // 快速操作
    const quickActions = [
      { label: '创建任务', text: '帮我创建一个新任务' },
      { label: '工作总结', text: '总结我今天的工作进展' },
      { label: '效率建议', text: '给我一些提高工作效率的建议' }
    ]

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
          inputMessage.value = transcript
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

    // 调整文本框高度
    const adjustTextareaHeight = () => {
      nextTick(() => {
        const textarea = messageInput.value
        if (textarea) {
          textarea.style.height = 'auto'
          textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px'
        }
      })
    }

    // 处理回车键
    const handleEnterKey = (event) => {
      if (!event.shiftKey) {
        sendMessage()
      } else {
        // Shift+Enter 换行
        inputMessage.value += '\n'
        adjustTextareaHeight()
      }
    }

    // 发送消息
    const sendMessage = async (message = null) => {
      const messageText = message || inputMessage.value.trim()
      if (!messageText || isLoading.value) return

      // 添加用户消息
      const userMessage = {
        id: Date.now(),
        content: messageText,
        isUser: true,
        timestamp: new Date()
      }
      messages.value.push(userMessage)

      // 清空输入框
      if (!message) {
        inputMessage.value = ''
        adjustTextareaHeight()
      }

      // 滚动到底部
      scrollToBottom()

      try {
        isLoading.value = true
        
        // 调用AI服务
        const response = await callAIService(messageText)
        
        // 添加AI回复
        const aiMessage = {
          id: Date.now() + 1,
          content: response.message,
          isUser: false,
          timestamp: new Date()
        }
        messages.value.push(aiMessage)

        // 如果AI建议创建任务，处理任务创建
        if (response.action === 'create_task' && response.taskData) {
          emit('create-task', response.taskData)
        }

      } catch (error) {
        console.error('AI调用失败:', error)
        const errorMessage = {
          id: Date.now() + 1,
          content: '抱歉，我现在无法回应。请稍后再试。',
          isUser: false,
          timestamp: new Date()
        }
        messages.value.push(errorMessage)
      } finally {
        isLoading.value = false
        scrollToBottom()
      }
    }

    // 调用AI服务
    const callAIService = async (message) => {
      try {
        // 尝试调用实际的AI服务
        if (message.includes('创建') && message.includes('任务')) {
          const response = await aiService.createTaskWithAI(message)
          if (response.taskData) {
            return {
              message: `我已经为你准备了一个任务："${response.taskData.title}"。是否要创建这个任务？`,
              action: 'create_task',
              taskData: response.taskData
            }
          }
        }
        
        if (message.includes('润色') || message.includes('优化')) {
          const textToPolish = message.replace(/润色|优化/g, '').trim()
          if (textToPolish) {
            const response = await aiService.polishText(textToPolish)
            return {
              message: `润色后的文本：\n\n${response.polishedText}`
            }
          }
        }
        
        if (message.includes('总结') || message.includes('报告')) {
          const response = await aiService.generateReport('today', [])
          return {
            message: response.report || '根据你今天的任务进展，我看到你在项目管理方面很有条理。建议继续保持这种良好的工作习惯！'
          }
        }
        
        // 通用AI对话
        const response = await aiService.callAI('chat', { message })
        return {
          message: response.message || '我理解了你的问题。作为你的AI助手，我会尽力帮助你管理任务和提高工作效率。'
        }
        
      } catch (error) {
        console.warn('AI服务调用失败，使用本地响应:', error)
        
        // 如果AI服务不可用，使用本地智能响应
        return getLocalAIResponse(message)
      }
    }
    
    // 本地AI响应（备用方案）
    const getLocalAIResponse = (message) => {
      // 模拟延迟
      return new Promise(resolve => {
        setTimeout(() => {
          if (message.includes('创建') && message.includes('任务')) {
            resolve({
              message: '好的！我来帮你创建一个新任务。请告诉我任务的标题和详细描述，我会为你整理成合适的格式。',
              action: 'create_task_prompt'
            })
          } else if (message.includes('总结') || message.includes('工作')) {
            resolve({
              message: '📊 根据你的任务管理习惯，我发现你很有条理！\n\n建议：\n• 继续保持定期回顾任务的好习惯\n• 可以尝试设置更具体的截止时间\n• 适当休息，保持工作与生活的平衡'
            })
          } else if (message.includes('效率') || message.includes('建议')) {
            resolve({
              message: '🚀 这里有一些提高效率的建议：\n\n1. **番茄工作法** - 专注25分钟，休息5分钟\n2. **优先级管理** - 先处理重要且紧急的任务\n3. **定期整理** - 每天花5分钟整理任务列表\n4. **环境优化** - 保持工作空间整洁有序\n5. **适当休息** - 劳逸结合才能持续高效'
            })
          } else if (message.includes('你好') || message.includes('hi')) {
            resolve({
              message: '你好！👋 我是你的AI助手Sandy，很高兴为你服务！\n\n我可以帮你：\n• 创建和管理任务\n• 提供工作效率建议\n• 润色和优化文本\n• 生成工作总结报告\n\n有什么我可以帮助你的吗？'
            })
          } else {
            resolve({
              message: '我理解了你的问题。💡 作为你的AI助手，我会尽力帮助你管理任务和提高工作效率。\n\n你可以尝试问我：\n• "帮我创建一个任务"\n• "给我一些效率建议"\n• "总结我的工作进展"\n\n还有什么我可以帮助你的吗？'
            })
          }
        }, 800)
      })
    }

    // 格式化消息
    const formatMessage = (content) => {
      return content.replace(/\n/g, '<br>')
    }

    // 格式化时间
    const formatTime = (timestamp) => {
      return timestamp.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    // 滚动到底部
    const scrollToBottom = () => {
      nextTick(() => {
        if (chatContainer.value) {
          chatContainer.value.scrollTop = chatContainer.value.scrollHeight
        }
      })
    }

    // 获取AI问候语
    const fetchGreeting = async () => {
      try {
        // 这里应该调用实际的AI服务获取个性化问候语
        // const response = await aiService.getGreeting()
        // greeting.value = response.message
        
        // 模拟不同的问候语
        const greetings = [
          '今天也要加油哦！我可以帮你创建任务、整理想法，或者回答任何问题。',
          '新的一天开始了！让我们一起把今天的任务安排得井井有条吧。',
          'Hi Sandy！准备好迎接充满创造力的一天了吗？',
          '你好！我是你的AI助手，随时准备帮助你提高工作效率。'
        ]
        greeting.value = greetings[Math.floor(Math.random() * greetings.length)]
      } catch (error) {
        console.error('获取问候语失败:', error)
      }
    }

    // 组件挂载时初始化
    onMounted(() => {
      initSpeechRecognition()
      fetchGreeting()
    })

    return {
      messages,
      inputMessage,
      isLoading,
      isRecording,
      greeting,
      chatContainer,
      messageInput,
      quickSuggestions,
      quickActions,
      toggleVoiceInput,
      adjustTextareaHeight,
      handleEnterKey,
      sendMessage,
      formatMessage,
      formatTime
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

/* 文本框自动调整高度 */
textarea {
  min-height: 40px;
  max-height: 120px;
  overflow-y: auto;
}
</style>