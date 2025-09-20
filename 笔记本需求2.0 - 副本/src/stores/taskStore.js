import { ref, computed } from 'vue'
import { taskService } from '../lib/supabase'
import { useAuthStore } from './authStore'

// 模拟数据存储（当Supabase未配置时使用）
const mockTasks = ref([
  {
    id: '1',
    title: '完成项目文档',
    description: '编写项目的技术文档和用户手册',
    status: 'todo',
    priority: 'high',
    created_at: new Date().toISOString(),
    user_id: 'mock-user'
  },
  {
    id: '2',
    title: '代码审查',
    description: '审查团队成员提交的代码',
    status: 'in_progress',
    priority: 'medium',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    user_id: 'mock-user'
  },
  {
    id: '3',
    title: '修复Bug #123',
    description: '修复登录页面的样式问题',
    status: 'done',
    priority: 'low',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    user_id: 'mock-user'
  }
])

let mockTaskIdCounter = 4

// 全局任务状态管理
const tasks = ref([])
const selectedTask = ref(null)
const loading = ref(false)
const error = ref(null)

export function useTaskStore() {
  // 获取任务列表
  const fetchTasks = async () => {
    try {
      loading.value = true
      error.value = null
      console.log('开始获取任务列表')
      console.log('当前环境:', import.meta.env.MODE)
      console.log('模拟数据:', mockTasks.value)
      
      // 开发环境直接使用模拟数据，跳过Supabase
      if (import.meta.env.DEV) {
        console.log('开发环境：直接使用模拟数据，跳过Supabase')
        tasks.value = [...mockTasks.value]
        console.log('使用模拟任务数据，共', tasks.value.length, '个任务')
      } else {
        // 生产环境才尝试使用Supabase
        console.log('生产环境：使用Supabase获取任务')
        const data = await taskService.getAllTasks()
        console.log('获取到的任务数据:', data)
        
        // 确保data是数组
        if (Array.isArray(data)) {
          tasks.value = data
          console.log('任务列表更新成功，共', data.length, '个任务')
        } else {
          console.warn('获取的任务数据不是数组:', data)
          tasks.value = []
        }
      }
    } catch (err) {
      console.error('获取任务失败:', err)
      error.value = err.message || '获取任务失败'
      // 如果失败，回退到模拟数据
      console.log('回退到模拟数据')
      tasks.value = [...mockTasks.value]
    } finally {
      loading.value = false
    }
  }

  // 创建新任务
  const createTask = async (taskData) => {
    try {
      loading.value = true
      error.value = null
      console.log('taskStore: 开始创建任务', taskData)
      
      let newTask
      if (import.meta.env.DEV) {
        console.log('开发环境：使用模拟数据创建任务，跳过Supabase')
        // 创建模拟任务
        newTask = {
          id: String(mockTaskIdCounter++),
          ...taskData,
          created_at: new Date().toISOString(),
          user_id: 'mock-user'
        }
        // 添加到模拟数据中
        mockTasks.value.unshift(newTask)
        console.log('模拟任务创建成功:', newTask)
      } else {
        console.log('生产环境：使用Supabase创建任务')
        newTask = await taskService.createTask(taskData)
        console.log('taskStore: 从数据库返回的新任务:', newTask)
      }
      
      // 确保新任务添加到tasks数组
      tasks.value.unshift(newTask)
      
      // 同时更新模拟数据以保持一致性
      if (import.meta.env.DEV) {
        // 确保模拟数据也包含新任务
        const existingIndex = mockTasks.value.findIndex(t => t.id === newTask.id)
        if (existingIndex === -1) {
          mockTasks.value.unshift(newTask)
        }
      }
      
      console.log('taskStore: 添加到tasks数组后的长度:', tasks.value.length)
      console.log('taskStore: 当前tasks数组:', tasks.value)
      return newTask
    } catch (err) {
      error.value = err.message
      console.error('创建任务失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 更新任务
  const updateTask = async (taskData) => {
    try {
      loading.value = true
      error.value = null
      console.log('taskStore: 开始更新任务', taskData)
      
      let updatedTask
      if (import.meta.env.DEV) {
        console.log('开发环境：使用模拟数据更新任务，跳过Supabase')
        // 在开发环境下直接更新模拟数据
        updatedTask = { ...taskData, updated_at: new Date().toISOString() }
        
        // 更新模拟数据中的任务
        const mockIndex = mockTasks.value.findIndex(t => t.id === taskData.id)
        if (mockIndex !== -1) {
          mockTasks.value[mockIndex] = { ...mockTasks.value[mockIndex], ...updatedTask }
          console.log('模拟任务更新成功:', mockTasks.value[mockIndex])
        }
      } else {
        console.log('生产环境：使用Supabase更新任务')
        updatedTask = await taskService.updateTask(taskData.id, taskData)
        console.log('taskStore: 从数据库返回的更新任务:', updatedTask)
      }
      
      // 更新本地状态
      const index = tasks.value.findIndex(t => t.id === taskData.id)
      if (index !== -1) {
        tasks.value[index] = { ...tasks.value[index], ...updatedTask }
        console.log('taskStore: 本地任务状态更新成功')
      }
      
      // 如果是当前选中的任务，也要更新
      if (selectedTask.value && selectedTask.value.id === taskData.id) {
        selectedTask.value = { ...selectedTask.value, ...updatedTask }
      }
      
      return updatedTask
    } catch (err) {
      error.value = err.message
      console.error('更新任务失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 删除任务
  const deleteTask = async (taskId) => {
    try {
      loading.value = true
      error.value = null
      await taskService.deleteTask(taskId)
      
      // 从本地状态中移除
      tasks.value = tasks.value.filter(t => t.id !== taskId)
      
      // 如果删除的是当前选中的任务，清空选中状态
      if (selectedTask.value && selectedTask.value.id === taskId) {
        selectedTask.value = null
      }
    } catch (err) {
      error.value = err.message
      console.error('删除任务失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 归档任务
  const archiveTask = async (taskId) => {
    try {
      loading.value = true
      error.value = null
      await taskService.archiveTask(taskId)
      
      // 从当前任务列表中移除
      tasks.value = tasks.value.filter(t => t.id !== taskId)
      
      // 如果归档的是当前选中的任务，清空选中状态
      if (selectedTask.value && selectedTask.value.id === taskId) {
        selectedTask.value = null
      }
    } catch (err) {
      error.value = err.message
      console.error('归档任务失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 选择任务
  const selectTask = (task) => {
    selectedTask.value = task
  }

  // 清空选中的任务
  const clearSelectedTask = () => {
    selectedTask.value = null
  }

  // 根据状态获取任务
  const getTasksByStatus = (status) => {
    console.log(`=== getTasksByStatus(${status}) 开始 ===`)
    // 确保tasks.value是数组
    if (!Array.isArray(tasks.value)) {
      console.warn('tasks.value不是数组:', tasks.value)
      return []
    }
    
    const filteredTasks = tasks.value.filter(task => {
      // 确保task对象存在且有status属性
      if (!task || typeof task !== 'object') {
        console.warn('无效的任务对象:', task)
        return false
      }
      
      // 检查status字段 - 修复过滤逻辑
      const taskStatus = String(task.status || '').trim()
      const searchStatus = String(status || '').trim()
      
      // 处理状态映射 - 统一使用下划线格式
      let normalizedTaskStatus = taskStatus
      let normalizedSearchStatus = searchStatus
      
      // 将 'in_progress' 和 'in-progress' 都统一为 'in_progress'
      if (taskStatus === 'in-progress') {
        normalizedTaskStatus = 'in_progress'
      }
      if (searchStatus === 'in-progress') {
        normalizedSearchStatus = 'in_progress'
      }
      
      const match = normalizedTaskStatus === normalizedSearchStatus
      
      console.log(`任务过滤检查:`, {
        taskId: task.id,
        taskTitle: task.title,
        originalTaskStatus: taskStatus,
        normalizedTaskStatus: normalizedTaskStatus,
        searchStatus: normalizedSearchStatus,
        match: match
      })
      
      return match
    })
    
    console.log(`getTasksByStatus(${status}) - 最终结果:`, {
      totalTasks: tasks.value.length,
      filteredCount: filteredTasks.length,
      filteredTasks: filteredTasks.map(t => ({ id: t.id, title: t.title, status: t.status }))
    })
    console.log(`=== getTasksByStatus(${status}) 结束 ===`)
    
    return filteredTasks
  }

  // 搜索任务
  const searchTasks = (query) => {
    if (!query.trim()) return tasks.value
    
    const lowercaseQuery = query.toLowerCase()
    return tasks.value.filter(task => 
      task.title.toLowerCase().includes(lowercaseQuery) ||
      task.description.toLowerCase().includes(lowercaseQuery)
    )
  }

  return {
    // 状态
    tasks,
    selectedTask,
    loading,
    error,
    
    // 方法
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    archiveTask,
    selectTask,
    clearSelectedTask,
    getTasksByStatus,
    searchTasks
  }
}