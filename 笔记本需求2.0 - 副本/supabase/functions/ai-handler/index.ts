// Sandy's Notepad AI Handler Edge Function
// 处理所有AI相关的请求，包括问候、任务创建、文本润色等

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface AIRequest {
  type: 'greeting' | 'create_task' | 'polish_text' | 'generate_report' | 'chat'
  data?: any
  message?: string
}

interface AIResponse {
  success: boolean
  message: string
  action?: string
  taskData?: any
  error?: string
}

serve(async (req) => {
  // 处理CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    })
  }

  try {
    // 验证请求方法
    if (req.method !== 'POST') {
      throw new Error('Method not allowed')
    }

    // 获取请求数据
    const { type, data, message }: AIRequest = await req.json()

    // 验证请求类型
    if (!type) {
      throw new Error('Request type is required')
    }

    // 获取用户认证信息
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Authorization header is required')
    }

    // 初始化Supabase客户端
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // 验证用户token
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      throw new Error('Invalid authentication token')
    }

    let response: AIResponse

    // 根据请求类型处理不同的AI功能
    switch (type) {
      case 'greeting':
        response = await handleGreeting(user.id)
        break
      
      case 'create_task':
        response = await handleCreateTask(message || '', user.id, supabase)
        break
      
      case 'polish_text':
        response = await handlePolishText(data?.text || '')
        break
      
      case 'generate_report':
        response = await handleGenerateReport(data, user.id, supabase)
        break
      
      case 'chat':
        response = await handleChat(message || '', user.id, supabase)
        break
      
      default:
        throw new Error(`Unsupported request type: ${type}`)
    }

    return new Response(JSON.stringify(response), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    })

  } catch (error) {
    console.error('AI Handler Error:', error)
    
    const errorResponse: AIResponse = {
      success: false,
      message: '抱歉，AI服务暂时不可用，请稍后再试。',
      error: error.message
    }

    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    })
  }
})

// 处理问候功能
async function handleGreeting(userId: string): Promise<AIResponse> {
  const greetings = [
    'Hi Sandy! 今天也要加油哦！让我们一起把任务安排得井井有条吧。',
    'Hi Sandy! 新的一天开始了，准备好迎接充满创造力的挑战了吗？',
    'Hi Sandy! 你好！我是你的AI助手，随时准备帮助你提高工作效率。',
    'Hi Sandy! 美好的一天从整理任务开始，让我来帮你规划今天的工作吧！',
    'Hi Sandy! 今天想要完成什么特别的事情呢？我来帮你制定计划！'
  ]

  const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)]

  return {
    success: true,
    message: randomGreeting
  }
}

// 处理任务创建功能
async function handleCreateTask(message: string, userId: string, supabase: any): Promise<AIResponse> {
  try {
    // 使用简单的关键词提取来解析任务信息
    const taskInfo = parseTaskFromMessage(message)
    
    if (!taskInfo.title) {
      return {
        success: false,
        message: '我需要更多信息来创建任务。请告诉我任务的标题，比如："帮我创建一个设计海报的任务"'
      }
    }

    // 创建任务
    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        title: taskInfo.title,
        description: taskInfo.description,
        status: 'todo',
        priority: taskInfo.priority,
        due_date: taskInfo.dueDate,
        user_id: userId
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return {
      success: true,
      message: `好的！我已经为你创建了任务「${taskInfo.title}」。你可以在空间站看板中查看和管理这个任务。`,
      action: 'task_created',
      taskData: task
    }

  } catch (error) {
    console.error('Create task error:', error)
    return {
      success: false,
      message: '创建任务时出现了问题，请稍后再试。'
    }
  }
}

// 处理文本润色功能
async function handlePolishText(text: string): Promise<AIResponse> {
  if (!text.trim()) {
    return {
      success: false,
      message: '请提供需要润色的文本内容。'
    }
  }

  // 这里应该调用OpenAI API进行文本润色
  // 由于没有实际的API密钥，我们提供一个模拟的润色结果
  const polishedText = simulateTextPolishing(text)

  return {
    success: true,
    message: `我已经为你润色了文本内容：\n\n${polishedText}\n\n你觉得这样的表达更好吗？`
  }
}

// 处理报告生成功能
async function handleGenerateReport(data: any, userId: string, supabase: any): Promise<AIResponse> {
  try {
    const { startDate, endDate, reportType = 'weekly' } = data || {}
    
    // 获取指定时间范围内的任务数据
    let query = supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)

    if (startDate) {
      query = query.gte('created_at', startDate)
    }
    if (endDate) {
      query = query.lte('created_at', endDate)
    }

    const { data: tasks, error } = await query

    if (error) {
      throw error
    }

    // 生成报告
    const report = generateTaskReport(tasks, reportType)

    return {
      success: true,
      message: report
    }

  } catch (error) {
    console.error('Generate report error:', error)
    return {
      success: false,
      message: '生成报告时出现了问题，请稍后再试。'
    }
  }
}

// 处理聊天功能
async function handleChat(message: string, userId: string, supabase: any): Promise<AIResponse> {
  // 简单的关键词匹配来提供相应的回复
  const lowerMessage = message.toLowerCase()

  if (lowerMessage.includes('创建') && lowerMessage.includes('任务')) {
    return {
      success: true,
      message: '好的！我来帮你创建一个新任务。请告诉我任务的标题和详细描述。',
      action: 'create_task_prompt'
    }
  }

  if (lowerMessage.includes('总结') || lowerMessage.includes('报告')) {
    try {
      // 获取最近的任务统计
      const { data: stats } = await supabase
        .rpc('get_user_task_stats', { user_uuid: userId })

      if (stats && stats.length > 0) {
        const stat = stats[0]
        return {
          success: true,
          message: `根据你的任务数据，这里是一个简单的总结：\n\n📊 任务统计：\n• 总任务数：${stat.total_tasks}\n• 待办：${stat.todo_count}\n• 进行中：${stat.in_progress_count}\n• 已完成：${stat.done_count}\n• 已归档：${stat.archived_count}\n• 逾期：${stat.overdue_count}\n\n继续保持这种良好的工作习惯！`
        }
      }
    } catch (error) {
      console.error('Get stats error:', error)
    }
  }

  if (lowerMessage.includes('效率') || lowerMessage.includes('建议')) {
    return {
      success: true,
      message: '这里有一些提高效率的建议：\n\n🍅 使用番茄工作法，专注25分钟后休息5分钟\n⭐ 优先处理重要且紧急的任务\n📝 定期整理和回顾你的任务列表\n🧹 保持工作环境整洁有序\n🎯 为每个任务设定明确的目标和截止时间\n\n你想了解其中哪个方法的详细信息吗？'
    }
  }

  if (lowerMessage.includes('帮助') || lowerMessage.includes('功能')) {
    return {
      success: true,
      message: '我可以帮你做这些事情：\n\n✨ 创建和管理任务\n📝 润色和改进文本内容\n📊 生成工作报告和统计\n💡 提供效率提升建议\n🗣️ 通过语音创建任务\n\n你想尝试哪个功能呢？'
    }
  }

  // 默认回复
  return {
    success: true,
    message: '我理解了你的问题。作为你的AI助手，我会尽力帮助你管理任务和提高工作效率。你可以让我帮你创建任务、生成报告，或者给你一些工作建议。还有什么我可以帮助你的吗？'
  }
}

// 从消息中解析任务信息
function parseTaskFromMessage(message: string): {
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
  dueDate: string | null
} {
  const result = {
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: null as string | null
  }

  // 提取任务标题（简单的关键词匹配）
  const titleMatches = [
    /创建.*?[""'']([^""'']+)[""'']/,
    /创建.*?([^，。！？]+)/,
    /任务.*?[""'']([^""'']+)[""'']/,
    /任务.*?([^，。！？]+)/
  ]

  for (const pattern of titleMatches) {
    const match = message.match(pattern)
    if (match && match[1]) {
      result.title = match[1].trim()
      break
    }
  }

  // 如果没有找到明确的标题，使用整个消息作为标题
  if (!result.title) {
    result.title = message.replace(/^(帮我|请|创建|新建|添加)/, '').trim()
  }

  // 提取优先级
  if (message.includes('紧急') || message.includes('重要') || message.includes('高优先级')) {
    result.priority = 'high'
  } else if (message.includes('低优先级') || message.includes('不急')) {
    result.priority = 'low'
  }

  // 提取截止时间（简单匹配）
  const timePatterns = [
    /今天/,
    /明天/,
    /后天/,
    /本周/,
    /下周/,
    /(\d+)天后/,
    /(周[一二三四五六日])/
  ]

  for (const pattern of timePatterns) {
    if (pattern.test(message)) {
      // 这里可以添加更复杂的日期解析逻辑
      // 现在只是简单地设置为一周后
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + 7)
      result.dueDate = dueDate.toISOString()
      break
    }
  }

  return result
}

// 模拟文本润色
function simulateTextPolishing(text: string): string {
  // 简单的文本改进规则
  let polished = text
    .replace(/。。+/g, '。')
    .replace(/！！+/g, '！')
    .replace(/？？+/g, '？')
    .replace(/\s+/g, ' ')
    .trim()

  // 添加一些改进建议
  if (polished.length < 10) {
    polished += '\n\n💡 建议：可以添加更多细节来让描述更加完整。'
  }

  return polished
}

// 生成任务报告
function generateTaskReport(tasks: any[], reportType: string): string {
  const totalTasks = tasks.length
  const todoTasks = tasks.filter(t => t.status === 'todo').length
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length
  const doneTasks = tasks.filter(t => t.status === 'done').length
  const overdueTasks = tasks.filter(t => 
    t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done'
  ).length

  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0

  return `📊 ${reportType === 'weekly' ? '本周' : '本月'}工作报告\n\n` +
    `📈 任务统计：\n` +
    `• 总任务数：${totalTasks}\n` +
    `• 已完成：${doneTasks}\n` +
    `• 进行中：${inProgressTasks}\n` +
    `• 待处理：${todoTasks}\n` +
    `• 逾期任务：${overdueTasks}\n\n` +
    `🎯 完成率：${completionRate}%\n\n` +
    `${completionRate >= 80 ? '🎉 表现优秀！继续保持这种高效的工作状态！' : 
      completionRate >= 60 ? '👍 不错的进展，再接再厉！' : 
      '💪 还有提升空间，建议优化任务管理策略。'}`
}