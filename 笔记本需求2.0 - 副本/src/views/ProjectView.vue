<template>
  <div class="project-view">
    <!-- 头部导航 -->
    <div class="project-header">
      <div class="header-left">
        <button @click="$router.go(-1)" class="back-btn">
          <ArrowLeftIcon class="w-5 h-5" />
        </button>
        <div class="header-info">
          <h1 class="page-title">项目管理</h1>
          <p class="page-subtitle">管理您的项目和任务进度</p>
        </div>
      </div>
      <div class="header-actions">
        <div class="view-switcher">
          <button 
            @click="setCurrentView('kanban')"
            :class="['view-btn', { active: currentView === 'kanban' }]"
          >
            <ViewColumnsIcon class="w-4 h-4" />
            看板
          </button>
          <button 
            @click="setCurrentView('list')"
            :class="['view-btn', { active: currentView === 'list' }]"
          >
            <ListBulletIcon class="w-4 h-4" />
            列表
          </button>
          <button 
            @click="setCurrentView('quadrant')"
            :class="['view-btn', { active: currentView === 'quadrant' }]"
          >
            <Squares2X2Icon class="w-4 h-4" />
            四象限
          </button>
        </div>
        <BaseButton 
          type="primary"
          @click="showCreateModal = true"
        >
          <PlusIcon class="w-4 h-4" />
          新建项目
        </BaseButton>
        <BaseButton 
          type="secondary"
          @click="showAIGenerator = true"
        >
          ✨ AI生成
        </BaseButton>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="stats-section">
      <div class="stat-card">
        <div class="stat-icon total">
          <FolderIcon class="w-6 h-6" />
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ totalProjects }}</div>
          <div class="stat-label">总项目</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon progress">
          <ClockIcon class="w-6 h-6" />
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ inProgressProjects }}</div>
          <div class="stat-label">进行中</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon completed">
          <CheckCircleIcon class="w-6 h-6" />
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ completedProjects }}</div>
          <div class="stat-label">已完成</div>
        </div>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <div class="search-box">
        <MagnifyingGlassIcon class="w-5 h-5 search-icon" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="搜索项目名称、描述或标签..."
          class="search-input"
        />
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="project-content">
      <!-- 看板视图 -->
      <div v-if="currentView === 'kanban'" class="kanban-view">
        <div class="kanban-columns">
          <div 
            v-for="(status, statusKey) in PROJECT_STATUS" 
            :key="statusKey"
            class="kanban-column"
          >
            <div class="column-header">
              <h3 class="column-title">{{ getStatusLabel(status) }}</h3>
              <span class="column-count">{{ getProjectsByStatus(status).length }}</span>
            </div>
            <div class="column-content">
              <div 
                v-for="project in getProjectsByStatus(status)"
                :key="project.id"
                class="project-card"
                @click="openProjectDetail(project)"
              >
                <div class="card-header">
                  <h4 class="project-name">{{ project.name }}</h4>
                  <div class="project-actions">
                    <button @click.stop="editProject(project)" class="action-btn">
                      <PencilIcon class="w-4 h-4" />
                    </button>
                    <button @click.stop="deleteProject(project.id)" class="action-btn delete">
                      <TrashIcon class="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p class="project-description">{{ project.description }}</p>
                
                <!-- 四象限标签 -->
                <div v-if="project.quadrant" class="quadrant-tag" :style="{ backgroundColor: project.quadrant.color }">
                  {{ project.quadrant.label }}
                </div>
                
                <!-- 进度条 -->
                <div class="progress-section">
                  <div class="progress-info">
                    <span class="progress-text">进度</span>
                    <span class="progress-percent">{{ project.progress }}%</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: project.progress + '%' }"></div>
                  </div>
                </div>
                
                <!-- 项目信息 -->
                <div class="project-meta">
                  <div class="meta-item">
                    <CalendarIcon class="w-4 h-4" />
                    <span>{{ formatDate(project.endDate) }}</span>
                  </div>
                  <div class="meta-item">
                    <UserIcon class="w-4 h-4" />
                    <span>{{ project.assignee }}</span>
                  </div>
                </div>
                
                <!-- 标签 -->
                <div class="project-tags">
                  <span v-for="tag in project.tags" :key="tag" class="tag">{{ tag }}</span>
                </div>
                
                <!-- 子项目统计 -->
                <div class="project-stats">
                  <div class="stat-item">
                    <CheckIcon class="w-4 h-4" />
                    <span>{{ project.subtasks?.length || 0 }} 子任务</span>
                  </div>
                  <div class="stat-item">
                    <DocumentTextIcon class="w-4 h-4" />
                    <span>{{ project.notes?.length || 0 }} 笔记</span>
                  </div>
                  <div class="stat-item">
                    <ListBulletIcon class="w-4 h-4" />
                    <span>{{ project.todos?.length || 0 }} 待办</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 列表视图 -->
      <div v-else-if="currentView === 'list'" class="list-view">
        <div class="list-header">
          <div class="list-col name">项目名称</div>
          <div class="list-col status">状态</div>
          <div class="list-col progress">进度</div>
          <div class="list-col assignee">负责人</div>
          <div class="list-col date">截止日期</div>
          <div class="list-col actions">操作</div>
        </div>
        <div class="list-body">
          <div 
            v-for="project in filteredProjects"
            :key="project.id"
            class="list-row"
            @click="openProjectDetail(project)"
          >
            <div class="list-col name">
              <div class="project-info">
                <h4 class="project-name">{{ project.name }}</h4>
                <p class="project-description">{{ project.description }}</p>
              </div>
            </div>
            <div class="list-col status">
              <span :class="['status-badge', project.status]">{{ getStatusLabel(project.status) }}</span>
            </div>
            <div class="list-col progress">
              <div class="progress-container">
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: project.progress + '%' }"></div>
                </div>
                <span class="progress-text">{{ project.progress }}%</span>
              </div>
            </div>
            <div class="list-col assignee">{{ project.assignee }}</div>
            <div class="list-col date">{{ formatDate(project.endDate) }}</div>
            <div class="list-col actions">
              <button @click.stop="editProject(project)" class="action-btn">
                <PencilIcon class="w-4 h-4" />
              </button>
              <button @click.stop="deleteProject(project.id)" class="action-btn delete">
                <TrashIcon class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 四象限视图 -->
      <div v-else-if="currentView === 'quadrant'" class="quadrant-view">
        <div class="quadrant-grid">
          <div 
            v-for="(quadrant, key) in QUADRANT_LABELS"
            :key="key"
            class="quadrant-section"
            :style="{ borderColor: quadrant.color }"
          >
            <div class="quadrant-header" :style="{ backgroundColor: quadrant.color }">
              <h3 class="quadrant-title">{{ quadrant.label }}</h3>
              <span class="quadrant-count">{{ getProjectsByQuadrant(key).length }}</span>
            </div>
            <div class="quadrant-content">
              <div 
                v-for="project in getProjectsByQuadrant(key)"
                :key="project.id"
                class="quadrant-project"
                @click="openProjectDetail(project)"
              >
                <h4 class="project-name">{{ project.name }}</h4>
                <div class="project-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: project.progress + '%' }"></div>
                  </div>
                  <span class="progress-text">{{ project.progress }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 项目创建/编辑模态框 -->
    <div v-if="showCreateModal || showEditModal" class="modal-overlay" @click="closeModals">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">{{ showEditModal ? '编辑项目' : '创建项目' }}</h3>
          <button @click="closeModals" class="close-btn">
            <XMarkIcon class="w-5 h-5" />
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submitProject">
            <div class="form-group">
              <label class="form-label">项目名称</label>
              <input 
                v-model="projectForm.name"
                type="text" 
                class="form-input"
                placeholder="输入项目名称"
                required
              />
            </div>
            <div class="form-group">
              <label class="form-label">项目描述</label>
              <textarea 
                v-model="projectForm.description"
                class="form-textarea"
                placeholder="输入项目描述"
                rows="3"
              ></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">开始日期</label>
                <input 
                  v-model="projectForm.startDate"
                  type="date" 
                  class="form-input"
                />
              </div>
              <div class="form-group">
                <label class="form-label">截止日期</label>
                <input 
                  v-model="projectForm.endDate"
                  type="date" 
                  class="form-input"
                />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">状态</label>
                <select v-model="projectForm.status" class="form-select">
                  <option v-for="(status, key) in PROJECT_STATUS" :key="key" :value="status">
                    {{ getStatusLabel(status) }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">优先级</label>
                <select v-model="projectForm.priority" class="form-select">
                  <option v-for="(priority, key) in PRIORITY" :key="key" :value="priority">
                    {{ getPriorityLabel(priority) }}
                  </option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">负责人</label>
              <input 
                v-model="projectForm.assignee"
                type="text" 
                class="form-input"
                placeholder="输入负责人姓名"
              />
            </div>
            <div class="form-group">
              <label class="form-label">四象限分类</label>
              <div class="quadrant-options">
                <label 
                  v-for="(quadrant, key) in QUADRANT_LABELS"
                  :key="key"
                  class="quadrant-option"
                >
                  <input 
                    type="radio" 
                    :value="quadrant" 
                    v-model="projectForm.quadrant"
                    class="quadrant-radio"
                  />
                  <span class="quadrant-label" :style="{ backgroundColor: quadrant.color }">
                    {{ quadrant.label }}
                  </span>
                </label>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">标签</label>
              <input 
                v-model="tagsInput"
                type="text" 
                class="form-input"
                placeholder="输入标签，用逗号分隔"
              />
            </div>
            <div class="form-actions">
              <button type="button" @click="closeModals" class="cancel-btn">
                取消
              </button>
              <button type="submit" class="submit-btn" :disabled="loading">
                {{ loading ? '保存中...' : (showEditModal ? '更新' : '创建') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- AI智能生成模态框 -->
    <div v-if="showAIGenerator" class="modal-overlay" @click="closeAIGenerator">
      <div class="modal-content ai-modal" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">
            <span class="ai-icon">🤖</span>
            AI智能项目生成
          </h3>
          <BaseButton
            type="text"
            @click="closeAIGenerator"
          >
            <XMarkIcon class="w-5 h-5" />
          </BaseButton>
        </div>
        <div class="modal-body">
          <AIProjectGenerator
            @project-created="handleAIProjectCreated"
            @draft-saved="handleDraftSaved"
          />
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading && !showCreateModal && !showEditModal && !showAIGenerator" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">加载中...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useProjectStore } from '../stores/projectStore'
import BaseButton from '../components/BaseButton.vue'
import AIProjectGenerator from '../components/AIProjectGenerator.vue'
import {
  ArrowLeftIcon,
  PlusIcon,
  ViewColumnsIcon,
  ListBulletIcon,
  Squares2X2Icon,
  FolderIcon,
  ClockIcon,
  CheckCircleIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  UserIcon,
  CheckIcon,
  DocumentTextIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'

const router = useRouter()
const {
  projects,
  loading,
  error,
  currentView,
  projectsByStatus,
  projectsByQuadrant,
  totalProjects,
  completedProjects,
  inProgressProjects,
  fetchProjects,
  createProject,
  updateProject,
  deleteProject: deleteProjectAction,
  setCurrentView,
  searchProjects,
  initializeProjects,
  PROJECT_STATUS,
  PRIORITY,
  QUADRANT_LABELS
} = useProjectStore()

// 响应式数据
const searchQuery = ref('')
const showCreateModal = ref(false)
const showEditModal = ref(false)
const showAIGenerator = ref(false)
const editingProject = ref(null)
const tagsInput = ref('')

// 项目表单数据
const projectForm = ref({
  name: '',
  description: '',
  status: PROJECT_STATUS.PLANNING,
  priority: PRIORITY.MEDIUM,
  startDate: '',
  endDate: '',
  assignee: '',
  quadrant: QUADRANT_LABELS.NOT_URGENT_NOT_IMPORTANT,
  tags: []
})

// 计算属性
const filteredProjects = computed(() => {
  if (!searchQuery.value.trim()) {
    return projects.value
  }
  return searchProjects(searchQuery.value)
})

// 方法
const getStatusLabel = (status) => {
  const labels = {
    [PROJECT_STATUS.PLANNING]: '规划中',
    [PROJECT_STATUS.IN_PROGRESS]: '进行中',
    [PROJECT_STATUS.REVIEW]: '审查中',
    [PROJECT_STATUS.COMPLETED]: '已完成',
    [PROJECT_STATUS.ARCHIVED]: '已归档'
  }
  return labels[status] || status
}

const getPriorityLabel = (priority) => {
  const labels = {
    [PRIORITY.LOW]: '低',
    [PRIORITY.MEDIUM]: '中',
    [PRIORITY.HIGH]: '高',
    [PRIORITY.URGENT]: '紧急'
  }
  return labels[priority] || priority
}

const getProjectsByStatus = (status) => {
  return filteredProjects.value.filter(project => project.status === status)
}

const getProjectsByQuadrant = (quadrantKey) => {
  const quadrant = QUADRANT_LABELS[quadrantKey]
  return filteredProjects.value.filter(project => 
    project.quadrant?.urgent === quadrant.urgent &&
    project.quadrant?.important === quadrant.important
  )
}

const formatDate = (dateString) => {
  if (!dateString) return '未设置'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const openProjectDetail = (project) => {
  // 暂时显示项目详情，后续可以跳转到详情页
  alert(`项目详情：${project.name}\n描述：${project.description}\n进度：${project.progress}%`)
}

const editProject = (project) => {
  editingProject.value = project
  projectForm.value = {
    name: project.name,
    description: project.description,
    status: project.status,
    priority: project.priority,
    startDate: project.startDate,
    endDate: project.endDate,
    assignee: project.assignee,
    quadrant: project.quadrant,
    tags: project.tags || []
  }
  tagsInput.value = project.tags?.join(', ') || ''
  showEditModal.value = true
}

const deleteProject = async (projectId) => {
  if (confirm('确定要删除这个项目吗？此操作不可撤销。')) {
    try {
      await deleteProjectAction(projectId)
    } catch (err) {
      alert('删除项目失败：' + err.message)
    }
  }
}

const submitProject = async () => {
  try {
    // 处理标签
    const tags = tagsInput.value
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
    
    const projectData = {
      ...projectForm.value,
      tags
    }
    
    if (showEditModal.value && editingProject.value) {
      await updateProject(editingProject.value.id, projectData)
    } else {
      await createProject(projectData)
    }
    
    closeModals()
  } catch (err) {
    alert('保存项目失败：' + err.message)
  }
}

const closeModals = () => {
  showCreateModal.value = false
  showEditModal.value = false
  editingProject.value = null
  resetForm()
}

const closeAIGenerator = () => {
  showAIGenerator.value = false
}

const handleAIProjectCreated = (projectData) => {
  // 将AI生成的项目数据转换为项目格式
  const newProject = {
    id: Date.now().toString(),
    name: projectData.title,
    description: projectData.description,
    status: PROJECT_STATUS.PLANNING,
    priority: projectData.tags.includes('紧急') ? PRIORITY.HIGH : PRIORITY.MEDIUM,
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    assignee: '',
    quadrant: getQuadrantFromTags(projectData.tags),
    tags: projectData.tags,
    subtasks: projectData.subtasks || [],
    reminders: projectData.reminders || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  
  // 添加到项目列表
  createProject(newProject)
  
  // 关闭AI生成器
  closeAIGenerator()
}

const handleDraftSaved = (draftData) => {
  // 处理草稿保存逻辑
  console.log('草稿已保存:', draftData)
  // 可以在这里添加草稿保存到本地存储或数据库的逻辑
}

const getQuadrantFromTags = (tags) => {
  const hasUrgent = tags.includes('紧急')
  const hasImportant = tags.includes('重要')
  
  if (hasUrgent && hasImportant) {
    return QUADRANT_LABELS.URGENT_IMPORTANT
  } else if (!hasUrgent && hasImportant) {
    return QUADRANT_LABELS.NOT_URGENT_IMPORTANT
  } else if (hasUrgent && !hasImportant) {
    return QUADRANT_LABELS.URGENT_NOT_IMPORTANT
  } else {
    return QUADRANT_LABELS.NOT_URGENT_NOT_IMPORTANT
  }
}

const resetForm = () => {
  projectForm.value = {
    name: '',
    description: '',
    status: PROJECT_STATUS.PLANNING,
    priority: PRIORITY.MEDIUM,
    startDate: '',
    endDate: '',
    assignee: '',
    quadrant: QUADRANT_LABELS.NOT_URGENT_NOT_IMPORTANT,
    tags: []
  }
  tagsInput.value = ''
}

// 生命周期
onMounted(() => {
  initializeProjects()
})
</script>

<style scoped>
.project-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  padding: 20px;
}

/* 头部样式 */
.project-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 10px;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateX(-2px);
}

.header-info {
  color: white;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  opacity: 0.8;
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.view-switcher {
  display: flex;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 4px;
}

.view-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
}

.view-btn:hover {
  color: white;
  background: rgba(255, 255, 255, 0.1);
}

.view-btn.active {
  color: white;
  background: rgba(255, 255, 255, 0.2);
}

.create-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: linear-gradient(135deg, #34d399 0%, #10b981 100%);
  border: none;
  border-radius: 10px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.create-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(52, 211, 153, 0.3);
}

/* 统计信息样式 */
.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.15);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.progress {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.completed {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-info {
  color: white;
}

.stat-number {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.8;
}

/* 搜索样式 */
.search-section {
  margin-bottom: 24px;
}

.search-box {
  position: relative;
  max-width: 400px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255, 255, 255, 0.6);
}

.search-input {
  width: 100%;
  padding: 12px 12px 12px 44px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: white;
  font-size: 14px;
  backdrop-filter: blur(10px);
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.search-input:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.15);
}

/* 看板视图样式 */
.kanban-view {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.kanban-columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.kanban-column {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px;
  min-height: 400px;
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.column-title {
  font-size: 16px;
  font-weight: 600;
  color: white;
  margin: 0;
}

.column-count {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.column-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.project-card {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.project-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  background: white;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.project-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  flex: 1;
}

.project-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.project-card:hover .project-actions {
  opacity: 1;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  border-radius: 6px;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: rgba(0, 0, 0, 0.1);
  color: #374151;
}

.action-btn.delete:hover {
  background: #fef2f2;
  color: #dc2626;
}

.project-description {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 12px 0;
  line-height: 1.4;
}

.quadrant-tag {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  margin-bottom: 12px;
}

.progress-section {
  margin-bottom: 12px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.progress-text {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.progress-percent {
  font-size: 12px;
  color: #374151;
  font-weight: 600;
}

.progress-bar {
  height: 6px;
  background: #f3f4f6;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.project-meta {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #6b7280;
}

.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.tag {
  padding: 2px 6px;
  background: #f3f4f6;
  color: #374151;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
}

.project-stats {
  display: flex;
  justify-content: space-between;
  padding-top: 8px;
  border-top: 1px solid #f3f4f6;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #6b7280;
}

/* 列表视图样式 */
.list-view {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.list-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr 100px;
  gap: 16px;
  padding: 16px 20px;
  background: rgba(0, 0, 0, 0.05);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}

.list-body {
  max-height: 600px;
  overflow-y: auto;
}

.list-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr 100px;
  gap: 16px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.2s ease;
}

.list-row:hover {
  background: rgba(0, 0, 0, 0.02);
}

.list-col {
  display: flex;
  align-items: center;
}

.list-col.name .project-info {
  flex: 1;
}

.list-col.name .project-name {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 2px 0;
}

.list-col.name .project-description {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

.status-badge.planning {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.in_progress {
  background: #dbeafe;
  color: #1e40af;
}

.status-badge.review {
  background: #fce7f3;
  color: #be185d;
}

.status-badge.completed {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.archived {
  background: #f3f4f6;
  color: #6b7280;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.progress-container .progress-bar {
  flex: 1;
  height: 6px;
}

.progress-container .progress-text {
  font-size: 12px;
  color: #6b7280;
  min-width: 35px;
}

.list-col.actions {
  gap: 4px;
}

/* 四象限视图样式 */
.quadrant-view {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.quadrant-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  min-height: 500px;
}

.quadrant-section {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  border: 2px solid;
  overflow: hidden;
}

.quadrant-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  color: white;
  font-weight: 600;
}

.quadrant-title {
  font-size: 14px;
  margin: 0;
}

.quadrant-count {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 6px;
  border-radius: 8px;
  font-size: 12px;
}

.quadrant-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 400px;
  overflow-y: auto;
}

.quadrant-project {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.quadrant-project:hover {
  background: white;
  border-color: #d1d5db;
  transform: translateY(-1px);
}

.quadrant-project .project-name {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
}

.quadrant-project .project-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quadrant-project .progress-bar {
  flex: 1;
  height: 4px;
}

.quadrant-project .progress-text {
  font-size: 11px;
  color: #6b7280;
  min-width: 30px;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.close-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: #f3f4f6;
  border: none;
  border-radius: 8px;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.modal-body {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 6px;
}

.form-input,
.form-textarea,
.form-select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  color: #1f2937;
  transition: all 0.2s ease;
}

.form-input:focus,
.form-textarea:focus,
.form-select:focus {
  outline: none;
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
}

.quadrant-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.quadrant-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.quadrant-radio {
  margin: 0;
}

.quadrant-label {
  padding: 6px 12px;
  border-radius: 6px;
  color: white;
  font-size: 12px;
  font-weight: 600;
  flex: 1;
  text-align: center;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.cancel-btn {
  padding: 10px 20px;
  background: #f3f4f6;
  border: none;
  border-radius: 8px;
  color: #6b7280;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.submit-btn {
  padding: 10px 20px;
  background: linear-gradient(135deg, #34d399 0%, #10b981 100%);
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(52, 211, 153, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 加载状态样式 */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 999;
  backdrop-filter: blur(2px);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

.loading-text {
  color: white;
  font-size: 14px;
  font-weight: 500;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* AI模态框样式 */
.ai-modal {
  max-width: 900px;
  width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
}

.ai-modal .modal-header {
  background: linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(0,0,0,0) 70%);
  border-bottom: 1px solid rgba(34, 197, 94, 0.2);
}

.ai-modal .modal-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #16a34a;
  font-weight: 600;
}

.ai-icon {
  font-size: 20px;
}

.ai-modal .modal-body {
  padding: 0;
  background: transparent;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .project-view {
    padding: 12px;
  }
  
  .project-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 12px;
  }
  
  .stats-section {
    grid-template-columns: 1fr;
  }
  
  .kanban-columns {
    grid-template-columns: 1fr;
  }
  
  .list-header,
  .list-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  
  .list-col {
    padding: 4px 0;
  }
  
  .quadrant-grid {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .quadrant-options {
    grid-template-columns: 1fr;
  }
}
</style>