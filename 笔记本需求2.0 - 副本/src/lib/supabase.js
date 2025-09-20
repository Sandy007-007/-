import { createClient } from '@supabase/supabase-js'

// 注意：在生产环境中，这些值应该从环境变量中获取
// 这里使用占位符，用户需要替换为实际的Supabase项目配置
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key'

// 创建Supabase客户端（如果配置不正确，将使用占位符）
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 检查Supabase配置是否正确
export const isSupabaseConfigured = () => {
  return supabaseUrl !== 'https://placeholder.supabase.co' && 
         supabaseAnonKey !== 'placeholder-anon-key'
}

// 任务相关的数据库操作
export const taskService = {
  // 获取所有任务
  async getAllTasks() {
    try {
      // 检查用户是否已登录
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        // 如果没有用户登录，返回空数组而不是抛出错误
        console.warn('用户未登录，返回空任务列表')
        return []
      }

      const { data, error } = await supabase
        .from('tasks')
        .select(`
          *,
          attachments (
            id,
            file_name,
            file_url,
            file_type,
            uploaded_at
          )
        `)
        .eq('is_archived', false)
        .order('created_at', { ascending: false })
      
      if (error) {
        console.error('获取任务失败:', error)
        throw error
      }
      return data || []
    } catch (error) {
      console.error('getAllTasks error:', error)
      // 如果是认证相关错误，返回空数组
      if (error.message?.includes('JWT') || error.message?.includes('auth')) {
        return []
      }
      throw error
    }
  },

  // 创建新任务
  async createTask(task) {
    try {
      // 检查用户是否已登录
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('请先登录后再创建任务')
      }

      const { data, error } = await supabase
        .from('tasks')
        .insert([{
          title: task.title,
          description: task.description || '',
          status: task.status || 'todo',
          priority: task.priority || 'medium',
          start_date: task.startDate || null,
          end_date: task.endDate || null,
          due_date: task.dueDate || null,
          is_archived: false,
          user_id: user.id
        }])
        .select()
      
      if (error) {
        console.error('创建任务失败:', error)
        throw error
      }
      return data[0]
    } catch (error) {
      console.error('createTask error:', error)
      throw error
    }
  },

  // 更新任务
  async updateTask(id, updates) {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
    
    if (error) throw error
    return data[0]
  },

  // 删除任务
  async deleteTask(id) {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  // 归档任务
  async archiveTask(id) {
    return this.updateTask(id, { is_archived: true })
  },

  // 获取归档的任务
  async getArchivedTasks() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('is_archived', true)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  }
}

// 附件相关的数据库操作
export const attachmentService = {
  // 上传文件到Supabase Storage
  async uploadFile(file, taskId) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `attachments/${fileName}`

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('attachments')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    // 获取文件的公开URL
    const { data: { publicUrl } } = supabase.storage
      .from('attachments')
      .getPublicUrl(filePath)

    // 在数据库中记录附件信息
    const { data, error } = await supabase
      .from('attachments')
      .insert([{
        task_id: taskId,
        file_name: file.name,
        file_url: publicUrl,
        file_type: file.type
      }])
      .select()

    if (error) throw error
    return data[0]
  },

  // 删除附件
  async deleteAttachment(id, filePath) {
    // 从存储中删除文件
    const { error: storageError } = await supabase.storage
      .from('attachments')
      .remove([filePath])

    if (storageError) throw storageError

    // 从数据库中删除记录
    const { error } = await supabase
      .from('attachments')
      .delete()
      .eq('id', id)

    if (error) throw error
  }
}

// AI服务调用
export const aiService = {
  // 调用AI助手
  async callAI(type, data) {
    const { data: result, error } = await supabase.functions.invoke('ai-handler', {
      body: { type, data }
    })

    if (error) throw error
    return result
  },

  // 获取AI问候语
  async getGreeting() {
    return this.callAI('greeting', {})
  },

  // AI创建任务
  async createTaskWithAI(prompt) {
    return this.callAI('create_task', { prompt })
  },

  // AI文本润色
  async polishText(text) {
    return this.callAI('polish_text', { text })
  },

  // AI生成报告
  async generateReport(timeRange, tasks) {
    return this.callAI('generate_report', { timeRange, tasks })
  }
}