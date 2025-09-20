<template>
  <div class="ai-generator">
    <!-- 输入区域 -->
    <div class="input-section">
      <div class="input-wrapper">
        <input
          v-model="projectTitle"
          type="text"
          placeholder="输入项目标题，AI将为您智能生成完整项目..."
          class="title-input"
          @input="handleTitleInput"
          @keyup.enter="generateProject"
        />
        <BaseButton
          type="primary"
          :loading="isGenerating"
          @click="generateProject"
          :disabled="!projectTitle.trim()"
        >
          <template v-if="!isGenerating">
            ✨ AI生成
          </template>
          <template v-else>
            生成中...
          </template>
        </BaseButton>
      </div>
      
      <!-- 语音输入按钮 -->
      <BaseButton
        type="icon"
        class="voice-button"
        @click="toggleVoiceInput"
        :class="{ 'voice-active': isListening }"
      >
        🎤
      </BaseButton>
    </div>

    <!-- AI生成结果面板 -->
    <div v-if="aiSuggestions" class="glass-panel">
      <div class="panel-header">
        <h3 class="panel-title">
          <span class="ai-icon">🤖</span>
          AI智能建议
        </h3>
        <BaseButton
          type="text"
          size="small"
          @click="regenerateProject"
          :loading="isGenerating"
        >
          重新生成
        </BaseButton>
      </div>

      <!-- 项目描述 -->
      <div class="suggestion-section">
        <label class="section-label">项目描述</label>
        <div class="editable-content">
          <textarea
            v-model="aiSuggestions.description"
            class="description-textarea"
            placeholder="AI生成的项目描述..."
            rows="3"
          />
        </div>
      </div>

      <!-- 智能标签 -->
      <div class="suggestion-section">
        <label class="section-label">智能标签</label>
        <div class="tags-container">
          <div
            v-for="tag in aiSuggestions.tags"
            :key="tag"
            class="tag-item"
            :class="getTagClass(tag)"
          >
            {{ tag }}
          </div>
        </div>
      </div>

      <!-- 子任务清单 -->
      <div class="suggestion-section">
        <label class="section-label">子任务清单</label>
        <div class="subtasks-container">
          <div
            v-for="(task, index) in aiSuggestions.subtasks"
            :key="index"
            class="subtask-item"
          >
            <div class="subtask-checkbox">
              <input type="checkbox" :id="`task-${index}`" />
              <label :for="`task-${index}`"></label>
            </div>
            <input
              v-model="aiSuggestions.subtasks[index]"
              class="subtask-input"
              placeholder="子任务内容..."
            />
            <BaseButton
              type="text"
              size="small"
              @click="removeSubtask(index)"
            >
              ✕
            </BaseButton>
          </div>
          <BaseButton
            type="secondary"
            size="small"
            @click="addSubtask"
            class="add-subtask-btn"
          >
            + 添加子任务
          </BaseButton>
        </div>
      </div>

      <!-- 提醒节点 -->
      <div class="suggestion-section">
        <label class="section-label">提醒节点</label>
        <div class="reminders-container">
          <div
            v-for="(reminder, index) in aiSuggestions.reminders"
            :key="index"
            class="reminder-item"
          >
            <div class="reminder-pill">
              <span class="reminder-title">{{ reminder.title }}</span>
              <span class="reminder-time">{{ reminder.time }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <BaseButton
          type="primary"
          @click="createProject"
          :loading="isCreating"
        >
          创建项目
        </BaseButton>
        <BaseButton
          type="secondary"
          @click="saveAsDraft"
        >
          保存草稿
        </BaseButton>
        <BaseButton
          type="text"
          @click="clearSuggestions"
        >
          清空
        </BaseButton>
      </div>
    </div>

    <!-- 示例提示 -->
    <div v-if="!aiSuggestions && !isGenerating" class="examples-section">
      <h4 class="examples-title">💡 试试这些示例：</h4>
      <div class="examples-grid">
        <div
          v-for="example in examples"
          :key="example"
          class="example-item"
          @click="useExample(example)"
        >
          {{ example }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import BaseButton from './BaseButton.vue'

const props = defineProps({
  onProjectCreated: {
    type: Function,
    default: () => {}
  }
})

const emit = defineEmits(['project-created', 'draft-saved'])

// 响应式数据
const projectTitle = ref('')
const aiSuggestions = ref(null)
const isGenerating = ref(false)
const isCreating = ref(false)
const isListening = ref(false)
const debounceTimer = ref(null)

// 示例数据
const examples = ref([
  '电商大促活动',
  '移动应用开发',
  '品牌营销策划',
  '团队建设活动',
  '产品发布会',
  '客户服务优化'
])

// 语音识别相关
let recognition = null

// 计算属性
const canGenerate = computed(() => {
  return projectTitle.value.trim().length > 0 && !isGenerating.value
})

// 方法
const handleTitleInput = () => {
  // 防抖处理
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value)
  }
  
  debounceTimer.value = setTimeout(() => {
    if (projectTitle.value.trim().length > 2) {
      // 可以在这里添加实时建议功能
    }
  }, 500)
}

const generateProject = async () => {
  if (!canGenerate.value) return
  
  isGenerating.value = true
  
  try {
    // 模拟AI生成过程
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // 模拟AI生成结果
    aiSuggestions.value = await mockAIGeneration(projectTitle.value)
  } catch (error) {
    console.error('AI生成失败:', error)
    // 这里可以添加错误提示
  } finally {
    isGenerating.value = false
  }
}

const regenerateProject = () => {
  generateProject()
}

const mockAIGeneration = async (title) => {
  // 模拟AI生成逻辑
  const templates = {
    '电商': {
      description: '策划618促销方案，包含流量导入、优惠策略、库存准备',
      tags: ['紧急', '重要', '营销'],
      subtasks: ['设计促销页面', '设置优惠券', '准备库存报告', '策划推广活动'],
      reminders: [
        { title: '设计评审', time: '3天后' },
        { title: '压力测试', time: '截止前1周' }
      ]
    },
    '开发': {
      description: '构建现代化移动应用，注重用户体验和性能优化',
      tags: ['技术', '重要', '长期'],
      subtasks: ['需求分析', 'UI/UX设计', '前端开发', '后端开发', '测试部署'],
      reminders: [
        { title: '代码评审', time: '每周五' },
        { title: '进度汇报', time: '每两周' }
      ]
    },
    '营销': {
      description: '制定全方位品牌推广策略，提升品牌知名度和用户转化',
      tags: ['营销', '重要', '创意'],
      subtasks: ['市场调研', '创意策划', '内容制作', '渠道投放', '效果分析'],
      reminders: [
        { title: '创意评审', time: '方案完成后' },
        { title: '效果复盘', time: '活动结束后' }
      ]
    }
  }
  
  // 根据标题关键词匹配模板
  let template = templates['开发'] // 默认模板
  
  if (title.includes('电商') || title.includes('促销') || title.includes('活动')) {
    template = templates['电商']
  } else if (title.includes('营销') || title.includes('品牌') || title.includes('推广')) {
    template = templates['营销']
  } else if (title.includes('开发') || title.includes('应用') || title.includes('系统')) {
    template = templates['开发']
  }
  
  return {
    ...template,
    description: template.description.replace('项目', title)
  }
}

const getTagClass = (tag) => {
  const tagClasses = {
    '紧急': 'tag-urgent',
    '重要': 'tag-important',
    '营销': 'tag-marketing',
    '技术': 'tag-tech',
    '长期': 'tag-longterm',
    '创意': 'tag-creative'
  }
  return tagClasses[tag] || 'tag-default'
}

const addSubtask = () => {
  if (aiSuggestions.value) {
    aiSuggestions.value.subtasks.push('')
  }
}

const removeSubtask = (index) => {
  if (aiSuggestions.value) {
    aiSuggestions.value.subtasks.splice(index, 1)
  }
}

const createProject = async () => {
  isCreating.value = true
  
  try {
    // 模拟项目创建过程
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const projectData = {
      title: projectTitle.value,
      ...aiSuggestions.value,
      createdAt: new Date().toISOString()
    }
    
    emit('project-created', projectData)
    
    // 清空表单
    clearSuggestions()
    projectTitle.value = ''
  } catch (error) {
    console.error('项目创建失败:', error)
  } finally {
    isCreating.value = false
  }
}

const saveAsDraft = () => {
  const draftData = {
    title: projectTitle.value,
    ...aiSuggestions.value,
    isDraft: true,
    savedAt: new Date().toISOString()
  }
  
  emit('draft-saved', draftData)
}

const clearSuggestions = () => {
  aiSuggestions.value = null
}

const useExample = (example) => {
  projectTitle.value = example
  generateProject()
}

// 语音输入功能
const initVoiceRecognition = () => {
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    recognition = new SpeechRecognition()
    
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'zh-CN'
    
    recognition.onstart = () => {
      isListening.value = true
    }
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      projectTitle.value = transcript
      generateProject()
    }
    
    recognition.onend = () => {
      isListening.value = false
    }
    
    recognition.onerror = (event) => {
      console.error('语音识别错误:', event.error)
      isListening.value = false
    }
  }
}

const toggleVoiceInput = () => {
  if (!recognition) return
  
  if (isListening.value) {
    recognition.stop()
  } else {
    recognition.start()
  }
}

// 生命周期
onMounted(() => {
  initVoiceRecognition()
})

onUnmounted(() => {
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value)
  }
  if (recognition) {
    recognition.stop()
  }
})
</script>

<style scoped>
.ai-generator {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.input-section {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.input-wrapper {
  flex: 1;
  display: flex;
  gap: 12px;
}

.title-input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid rgba(116, 108, 245, 0.2);
  border-radius: 8px;
  font-size: 16px;
  background: rgba(255, 255, 255, 0.95);
  color: #333333;
  transition: all 0.2s ease;
}

.title-input::placeholder {
  color: #999999;
}

.title-input:focus {
  outline: none;
  border-color: #16a34a;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
}

.voice-button {
  min-width: 48px;
  font-size: 18px;
  transition: all 0.3s ease;
}

.voice-active {
  background: rgba(255, 65, 108, 0.1) !important;
  color: #ff416c !important;
  animation: pulse-voice 1s infinite;
}

@keyframes pulse-voice {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.glass-panel {
  background: radial-gradient(circle at top right, 
              rgba(116, 108, 245, 0.1) 0%, 
              rgba(0,0,0,0) 70%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.ai-icon {
  font-size: 20px;
}

.suggestion-section {
  margin-bottom: 20px;
}

.section-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
}

.editable-content {
  position: relative;
}

.description-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.5;
  resize: vertical;
  background: rgba(255, 255, 255, 0.8);
  color: #333333;
  transition: border-color 0.2s ease;
}

.description-textarea:focus {
  outline: none;
  border-color: #16a34a;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  color: white;
  background: #16a34a;
}

.tag-urgent { background: linear-gradient(135deg, #ff416c, #ff4b2b); }
.tag-important { background: linear-gradient(135deg, #f093fb, #f5576c); }
.tag-marketing { background: linear-gradient(135deg, #4facfe, #00f2fe); }
.tag-tech { background: linear-gradient(135deg, #43e97b, #38f9d7); }
.tag-longterm { background: linear-gradient(135deg, #fa709a, #fee140); }
.tag-creative { background: linear-gradient(135deg, #a8edea, #fed6e3); }

.subtasks-container {
  space-y: 8px;
}

.subtask-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.subtask-checkbox {
  position: relative;
}

.subtask-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  margin: 0;
}

.subtask-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 6px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.8);
  color: #333333;
}

.add-subtask-btn {
  margin-top: 8px;
}

.reminders-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.reminder-pill {
  display: flex;
  flex-direction: column;
  padding: 8px 12px;
  background: rgba(34, 197, 94, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(34, 197, 94, 0.2);
}

.reminder-title {
  font-size: 12px;
  font-weight: 500;
  color: #16a34a;
}

.reminder-time {
  font-size: 11px;
  color: #999;
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

.examples-section {
  text-align: center;
  padding: 40px 20px;
}

.examples-title {
  font-size: 16px;
  color: #666;
  margin-bottom: 16px;
}

.examples-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  max-width: 600px;
  margin: 0 auto;
}

.example-item {
  padding: 12px 16px;
  background: rgba(34, 197, 94, 0.05);
  border: 1px solid rgba(34, 197, 94, 0.1);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  color: #16a34a;
}

.example-item:hover {
  background: rgba(34, 197, 94, 0.1);
  transform: translateY(-2px);
}

/* 移动端适配 */
@media (max-width: 768px) {
  .ai-generator {
    padding: 16px;
  }
  
  .input-section {
    flex-direction: column;
    gap: 12px;
  }
  
  .input-wrapper {
    flex-direction: column;
  }
  
  .glass-panel {
    padding: 16px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .examples-grid {
    grid-template-columns: 1fr;
  }
  
  .subtask-item {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .subtask-input {
    min-width: 200px;
  }
}

/* 深色模式适配 - 暂时禁用以确保文字可见性 */
/* @media (prefers-color-scheme: dark) {
  .panel-title {
    color: #fff;
  }
  
  .section-label {
    color: #ccc;
  }
  
  .title-input,
  .description-textarea,
  .subtask-input {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    border-color: rgba(255, 255, 255, 0.2);
  }
  
  .examples-title {
    color: #ccc;
  }
} */
</style>