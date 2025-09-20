import { ref, computed } from 'vue'
import { useAuthStore } from './authStore'

// 项目状态枚举
export const PROJECT_STATUS = {
  PLANNING: 'planning',
  IN_PROGRESS: 'in_progress',
  REVIEW: 'review',
  COMPLETED: 'completed',
  ARCHIVED: 'archived'
}

// 优先级枚举
export const PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
}

// 四象限标签
export const QUADRANT_LABELS = {
  URGENT_IMPORTANT: { label: '紧急重要', color: '#ef4444', urgent: true, important: true },
  URGENT_NOT_IMPORTANT: { label: '紧急不重要', color: '#f97316', urgent: true, important: false },
  NOT_URGENT_IMPORTANT: { label: '不紧急重要', color: '#3b82f6', urgent: false, important: true },
  NOT_URGENT_NOT_IMPORTANT: { label: '不紧急不重要', color: '#6b7280', urgent: false, important: false }
}

// 模拟项目数据
const mockProjects = ref([
  {
    id: '1',
    name: '笔记应用开发',
    description: '开发一个功能完整的笔记管理应用',
    status: PROJECT_STATUS.IN_PROGRESS,
    priority: PRIORITY.HIGH,
    quadrant: QUADRANT_LABELS.URGENT_IMPORTANT,
    startDate: '2024-01-15',
    endDate: '2024-03-15',
    assignee: '张三',
    tags: ['前端', 'Vue3', '项目管理'],
    progress: 65,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    user_id: 'mock-user',
    subtasks: [
      { id: 's1', title: '设计UI界面', completed: true, created_at: new Date().toISOString() },
      { id: 's2', title: '实现核心功能', completed: true, created_at: new Date().toISOString() },
      { id: 's3', title: '添加项目管理', completed: false, created_at: new Date().toISOString() },
      { id: 's4', title: '测试和优化', completed: false, created_at: new Date().toISOString() }
    ],
    notes: [
      { id: 'n1', title: '技术选型', content: '使用Vue3 + Vite构建', created_at: new Date().toISOString() },
      { id: 'n2', title: '进度记录', content: '已完成基础框架搭建', created_at: new Date().toISOString() }
    ],
    todos: [
      { id: 't1', title: '完善项目文档', completed: false, created_at: new Date().toISOString() },
      { id: 't2', title: '代码重构', completed: true, created_at: new Date().toISOString() }
    ]
  },
  {
    id: '2',
    name: '用户体验优化',
    description: '优化应用的用户界面和交互体验',
    status: PROJECT_STATUS.PLANNING,
    priority: PRIORITY.MEDIUM,
    quadrant: QUADRANT_LABELS.NOT_URGENT_IMPORTANT,
    startDate: '2024-02-01',
    endDate: '2024-02-28',
    assignee: '李四',
    tags: ['UX', '设计', '优化'],
    progress: 20,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    user_id: 'mock-user',
    subtasks: [
      { id: 's5', title: '用户调研', completed: true, created_at: new Date().toISOString() },
      { id: 's6', title: '界面重设计', completed: false, created_at: new Date().toISOString() }
    ],
    notes: [
      { id: 'n3', title: '用户反馈', content: '用户希望界面更简洁', created_at: new Date().toISOString() }
    ],
    todos: [
      { id: 't3', title: '制作原型图', completed: false, created_at: new Date().toISOString() }
    ]
  }
])

let mockProjectIdCounter = 3
let mockSubtaskIdCounter = 7
let mockNoteIdCounter = 4
let mockTodoIdCounter = 4

// 全局项目状态管理
const projects = ref([])
const selectedProject = ref(null)
const loading = ref(false)
const error = ref(null)
const currentView = ref('kanban') // kanban, calendar, list

export function useProjectStore() {
  // 计算属性
  const projectsByStatus = computed(() => {
    const grouped = {}
    Object.values(PROJECT_STATUS).forEach(status => {
      grouped[status] = projects.value.filter(project => project.status === status)
    })
    return grouped
  })

  const projectsByQuadrant = computed(() => {
    const grouped = {}
    Object.keys(QUADRANT_LABELS).forEach(key => {
      grouped[key] = projects.value.filter(project => 
        project.quadrant?.urgent === QUADRANT_LABELS[key].urgent &&
        project.quadrant?.important === QUADRANT_LABELS[key].important
      )
    })
    return grouped
  })

  const totalProjects = computed(() => projects.value.length)
  const completedProjects = computed(() => 
    projects.value.filter(p => p.status === PROJECT_STATUS.COMPLETED).length
  )
  const inProgressProjects = computed(() => 
    projects.value.filter(p => p.status === PROJECT_STATUS.IN_PROGRESS).length
  )

  // 获取项目列表
  const fetchProjects = async () => {
    try {
      loading.value = true
      error.value = null
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500))
      projects.value = [...mockProjects.value]
      
      console.log('项目列表加载成功:', projects.value.length)
    } catch (err) {
      error.value = '获取项目列表失败'
      console.error('获取项目失败:', err)
    } finally {
      loading.value = false
    }
  }

  // 创建项目
  const createProject = async (projectData) => {
    try {
      loading.value = true
      error.value = null

      const newProject = {
        id: String(mockProjectIdCounter++),
        ...projectData,
        progress: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user_id: 'mock-user',
        subtasks: [],
        notes: [],
        todos: []
      }

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 300))
      
      projects.value.push(newProject)
      mockProjects.value.push(newProject)
      
      console.log('项目创建成功:', newProject)
      return newProject
    } catch (err) {
      error.value = '创建项目失败'
      console.error('创建项目失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 更新项目
  const updateProject = async (projectId, updates) => {
    try {
      loading.value = true
      error.value = null

      const projectIndex = projects.value.findIndex(p => p.id === projectId)
      if (projectIndex === -1) {
        throw new Error('项目不存在')
      }

      const updatedProject = {
        ...projects.value[projectIndex],
        ...updates,
        updated_at: new Date().toISOString()
      }

      // 重新计算进度
      if (updatedProject.subtasks?.length > 0) {
        const completedSubtasks = updatedProject.subtasks.filter(st => st.completed).length
        updatedProject.progress = Math.round((completedSubtasks / updatedProject.subtasks.length) * 100)
      }

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 200))
      
      projects.value[projectIndex] = updatedProject
      
      // 更新模拟数据
      const mockIndex = mockProjects.value.findIndex(p => p.id === projectId)
      if (mockIndex !== -1) {
        mockProjects.value[mockIndex] = updatedProject
      }
      
      console.log('项目更新成功:', updatedProject)
      return updatedProject
    } catch (err) {
      error.value = '更新项目失败'
      console.error('更新项目失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 删除项目
  const deleteProject = async (projectId) => {
    try {
      loading.value = true
      error.value = null

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 200))
      
      projects.value = projects.value.filter(p => p.id !== projectId)
      mockProjects.value = mockProjects.value.filter(p => p.id !== projectId)
      
      if (selectedProject.value?.id === projectId) {
        selectedProject.value = null
      }
      
      console.log('项目删除成功:', projectId)
    } catch (err) {
      error.value = '删除项目失败'
      console.error('删除项目失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 归档项目
  const archiveProject = async (projectId) => {
    return updateProject(projectId, { status: PROJECT_STATUS.ARCHIVED })
  }

  // 完成项目
  const completeProject = async (projectId) => {
    return updateProject(projectId, { 
      status: PROJECT_STATUS.COMPLETED,
      progress: 100
    })
  }

  // 子任务管理
  const addSubtask = async (projectId, subtaskData) => {
    const project = projects.value.find(p => p.id === projectId)
    if (!project) throw new Error('项目不存在')

    const newSubtask = {
      id: `s${mockSubtaskIdCounter++}`,
      ...subtaskData,
      completed: false,
      created_at: new Date().toISOString()
    }

    const updatedSubtasks = [...project.subtasks, newSubtask]
    return updateProject(projectId, { subtasks: updatedSubtasks })
  }

  const updateSubtask = async (projectId, subtaskId, updates) => {
    const project = projects.value.find(p => p.id === projectId)
    if (!project) throw new Error('项目不存在')

    const updatedSubtasks = project.subtasks.map(st => 
      st.id === subtaskId ? { ...st, ...updates } : st
    )
    return updateProject(projectId, { subtasks: updatedSubtasks })
  }

  const deleteSubtask = async (projectId, subtaskId) => {
    const project = projects.value.find(p => p.id === projectId)
    if (!project) throw new Error('项目不存在')

    const updatedSubtasks = project.subtasks.filter(st => st.id !== subtaskId)
    return updateProject(projectId, { subtasks: updatedSubtasks })
  }

  // 笔记管理
  const addNote = async (projectId, noteData) => {
    const project = projects.value.find(p => p.id === projectId)
    if (!project) throw new Error('项目不存在')

    const newNote = {
      id: `n${mockNoteIdCounter++}`,
      ...noteData,
      created_at: new Date().toISOString()
    }

    const updatedNotes = [...project.notes, newNote]
    return updateProject(projectId, { notes: updatedNotes })
  }

  const updateNote = async (projectId, noteId, updates) => {
    const project = projects.value.find(p => p.id === projectId)
    if (!project) throw new Error('项目不存在')

    const updatedNotes = project.notes.map(note => 
      note.id === noteId ? { ...note, ...updates } : note
    )
    return updateProject(projectId, { notes: updatedNotes })
  }

  const deleteNote = async (projectId, noteId) => {
    const project = projects.value.find(p => p.id === projectId)
    if (!project) throw new Error('项目不存在')

    const updatedNotes = project.notes.filter(note => note.id !== noteId)
    return updateProject(projectId, { notes: updatedNotes })
  }

  // 待办事项管理
  const addTodo = async (projectId, todoData) => {
    const project = projects.value.find(p => p.id === projectId)
    if (!project) throw new Error('项目不存在')

    const newTodo = {
      id: `t${mockTodoIdCounter++}`,
      ...todoData,
      completed: false,
      created_at: new Date().toISOString()
    }

    const updatedTodos = [...project.todos, newTodo]
    return updateProject(projectId, { todos: updatedTodos })
  }

  const updateTodo = async (projectId, todoId, updates) => {
    const project = projects.value.find(p => p.id === projectId)
    if (!project) throw new Error('项目不存在')

    const updatedTodos = project.todos.map(todo => 
      todo.id === todoId ? { ...todo, ...updates } : todo
    )
    return updateProject(projectId, { todos: updatedTodos })
  }

  const deleteTodo = async (projectId, todoId) => {
    const project = projects.value.find(p => p.id === projectId)
    if (!project) throw new Error('项目不存在')

    const updatedTodos = project.todos.filter(todo => todo.id !== todoId)
    return updateProject(projectId, { todos: updatedTodos })
  }

  // 获取单个项目
  const getProject = (projectId) => {
    return projects.value.find(p => p.id === projectId)
  }

  // 设置选中项目
  const setSelectedProject = (project) => {
    selectedProject.value = project
  }

  // 设置当前视图
  const setCurrentView = (view) => {
    currentView.value = view
  }

  // 搜索项目
  const searchProjects = (query) => {
    if (!query.trim()) return projects.value
    
    const lowercaseQuery = query.toLowerCase()
    return projects.value.filter(project => 
      project.name.toLowerCase().includes(lowercaseQuery) ||
      project.description.toLowerCase().includes(lowercaseQuery) ||
      project.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    )
  }

  // 初始化数据
  const initializeProjects = () => {
    if (projects.value.length === 0) {
      fetchProjects()
    }
  }

  return {
    // 状态
    projects,
    selectedProject,
    loading,
    error,
    currentView,
    
    // 计算属性
    projectsByStatus,
    projectsByQuadrant,
    totalProjects,
    completedProjects,
    inProgressProjects,
    
    // 项目操作
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
    archiveProject,
    completeProject,
    getProject,
    setSelectedProject,
    searchProjects,
    
    // 子任务操作
    addSubtask,
    updateSubtask,
    deleteSubtask,
    
    // 笔记操作
    addNote,
    updateNote,
    deleteNote,
    
    // 待办事项操作
    addTodo,
    updateTodo,
    deleteTodo,
    
    // 视图操作
    setCurrentView,
    
    // 初始化
    initializeProjects,
    
    // 常量
    PROJECT_STATUS,
    PRIORITY,
    QUADRANT_LABELS
  }
}