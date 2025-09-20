<template>
  <div class="rich-text-editor">
    <!-- 工具栏 -->
    <div class="toolbar border-b border-gray-200 p-2 flex items-center space-x-1 bg-gray-50 rounded-t-lg">
      <!-- 格式化按钮 -->
      <BaseButton
        v-for="tool in formatTools"
        :key="tool.command"
        type="icon"
        size="small"
        :icon="tool.icon"
        icon-only
        @click="execCommand(tool.command, tool.value)"
        :class="isActive(tool.command) ? 'active-tool' : ''"
        :title="tool.title"
      />

      <div class="w-px h-6 bg-gray-300 mx-1"></div>

      <!-- 列表按钮 -->
      <BaseButton
        v-for="tool in listTools"
        :key="tool.command"
        type="icon"
        size="small"
        :icon="tool.icon"
        icon-only
        @click="execCommand(tool.command)"
        :class="isActive(tool.command) ? 'active-tool' : ''"
        :title="tool.title"
      />

      <div class="w-px h-6 bg-gray-300 mx-1"></div>

      <!-- 标题选择器 -->
      <select
        @change="execCommand('formatBlock', $event.target.value)"
        class="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <option value="div">正文</option>
        <option value="h1">标题 1</option>
        <option value="h2">标题 2</option>
        <option value="h3">标题 3</option>
      </select>

      <!-- AI辅助按钮 -->
      <div class="flex-1"></div>
      <BaseButton
        type="text"
        size="small"
        :icon="SparklesIcon"
        @click="$emit('ai-assist')"
        title="AI辅助"
      >
        AI辅助
      </BaseButton>
    </div>

    <!-- 编辑区域 -->
    <div
      ref="editor"
      class="editor-content p-4 min-h-32 max-h-64 overflow-y-auto border border-gray-200 rounded-b-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
      contenteditable="true"
      @input="handleInput"
      @keydown="handleKeydown"
      @paste="handlePaste"
      v-html="modelValue"
    ></div>

    <!-- 字数统计 -->
    <div class="text-xs text-gray-500 mt-1 text-right">
      字数: {{ wordCount }}
    </div>
  </div>
</template>

<script>
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import {
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
  ListBulletIcon,
  NumberedListIcon,
  SparklesIcon
} from '@heroicons/vue/24/outline'
import BaseButton from './BaseButton.vue'

export default {
  name: 'RichTextEditor',
  components: {
    BoldIcon,
    ItalicIcon,
    UnderlineIcon,
    ListBulletIcon,
    NumberedListIcon,
    SparklesIcon,
    BaseButton
  },
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '请输入内容...'
    }
  },
  emits: ['update:modelValue', 'ai-assist'],
  setup(props, { emit }) {
    const editor = ref(null)
    const isComposing = ref(false)

    // 工具栏配置
    const formatTools = [
      { command: 'bold', icon: BoldIcon, title: '粗体' },
      { command: 'italic', icon: ItalicIcon, title: '斜体' },
      { command: 'underline', icon: UnderlineIcon, title: '下划线' }
    ]

    const listTools = [
      { command: 'insertUnorderedList', icon: ListBulletIcon, title: '无序列表' },
      { command: 'insertOrderedList', icon: NumberedListIcon, title: '有序列表' }
    ]

    // 字数统计
    const wordCount = computed(() => {
      if (!props.modelValue) return 0
      const text = props.modelValue.replace(/<[^>]*>/g, '').trim()
      return text.length
    })

    // 执行编辑命令
    const execCommand = (command, value = null) => {
      document.execCommand(command, false, value)
      editor.value.focus()
      handleInput()
    }

    // 检查命令是否激活
    const isActive = (command) => {
      try {
        return document.queryCommandState(command)
      } catch (e) {
        return false
      }
    }

    // 处理输入
    const handleInput = () => {
      if (isComposing.value) return
      
      const content = editor.value.innerHTML
      emit('update:modelValue', content)
    }

    // 处理键盘事件
    const handleKeydown = (event) => {
      // Ctrl+B 粗体
      if (event.ctrlKey && event.key === 'b') {
        event.preventDefault()
        execCommand('bold')
      }
      // Ctrl+I 斜体
      else if (event.ctrlKey && event.key === 'i') {
        event.preventDefault()
        execCommand('italic')
      }
      // Ctrl+U 下划线
      else if (event.ctrlKey && event.key === 'u') {
        event.preventDefault()
        execCommand('underline')
      }
      // Enter 键处理
      else if (event.key === 'Enter') {
        // 在列表中按Enter，如果当前行为空，则退出列表
        const selection = window.getSelection()
        const range = selection.getRangeAt(0)
        const container = range.commonAncestorContainer
        const listItem = container.nodeType === Node.TEXT_NODE 
          ? container.parentElement.closest('li')
          : container.closest('li')
        
        if (listItem && listItem.textContent.trim() === '') {
          event.preventDefault()
          execCommand('outdent')
        }
      }
    }

    // 处理粘贴
    const handlePaste = (event) => {
      event.preventDefault()
      
      const clipboardData = event.clipboardData || window.clipboardData
      const pastedData = clipboardData.getData('text/plain')
      
      // 插入纯文本，避免粘贴带格式的内容
      document.execCommand('insertText', false, pastedData)
      handleInput()
    }

    // 设置占位符
    const setPlaceholder = () => {
      if (!editor.value) return
      
      if (editor.value.textContent.trim() === '') {
        editor.value.innerHTML = `<div style="color: #9ca3af;">${props.placeholder}</div>`
      }
    }

    // 清除占位符
    const clearPlaceholder = () => {
      if (!editor.value) return
      
      const placeholder = editor.value.querySelector('div[style*="color: #9ca3af"]')
      if (placeholder && placeholder.textContent === props.placeholder) {
        editor.value.innerHTML = ''
      }
    }

    // 监听内容变化
    watch(() => props.modelValue, (newValue) => {
      if (editor.value && editor.value.innerHTML !== newValue) {
        editor.value.innerHTML = newValue || ''
        if (!newValue) {
          setPlaceholder()
        }
      }
    })

    // 组件挂载后初始化
    onMounted(() => {
      if (editor.value) {
        // 设置初始内容
        editor.value.innerHTML = props.modelValue || ''
        
        // 如果没有内容，显示占位符
        if (!props.modelValue) {
          setPlaceholder()
        }

        // 监听焦点事件
        editor.value.addEventListener('focus', clearPlaceholder)
        editor.value.addEventListener('blur', () => {
          if (editor.value.textContent.trim() === '') {
            setPlaceholder()
          }
        })

        // 监听输入法事件
        editor.value.addEventListener('compositionstart', () => {
          isComposing.value = true
        })
        
        editor.value.addEventListener('compositionend', () => {
          isComposing.value = false
          handleInput()
        })
      }
    })

    return {
      editor,
      formatTools,
      listTools,
      wordCount,
      execCommand,
      isActive,
      handleInput,
      handleKeydown,
      handlePaste
    }
  }
}
</script>

<style scoped>
.rich-text-editor {
  @apply w-full;
}

.editor-content {
  line-height: 1.6;
}

.editor-content:focus {
  outline: none;
}

/* 编辑器内容样式 */
.editor-content :deep(h1) {
  @apply text-2xl font-bold mb-4 mt-2;
}

.editor-content :deep(h2) {
  @apply text-xl font-bold mb-3 mt-2;
}

.editor-content :deep(h3) {
  @apply text-lg font-bold mb-2 mt-2;
}

.editor-content :deep(p) {
  @apply mb-2;
}

.editor-content :deep(ul) {
  @apply list-disc list-inside mb-2 pl-4;
}

.editor-content :deep(ol) {
  @apply list-decimal list-inside mb-2 pl-4;
}

.editor-content :deep(li) {
  @apply mb-1;
}

.editor-content :deep(strong) {
  @apply font-bold;
}

.editor-content :deep(em) {
  @apply italic;
}

.editor-content :deep(u) {
  @apply underline;
}

/* 自定义滚动条 */
.editor-content::-webkit-scrollbar {
  width: 6px;
}

.editor-content::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.editor-content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.editor-content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 激活工具样式 */
.active-tool {
  background-color: rgba(34, 197, 94, 0.15) !important;
  color: #16a34a !important;
}
</style>