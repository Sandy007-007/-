import { ref, reactive } from 'vue'
import { supabase } from '../lib/supabase'

// 全局认证状态管理
const user = ref(null)
const loading = ref(false)
const error = ref(null)

export function useAuthStore() {
  // 登录
  const signIn = async (email, password) => {
    try {
      loading.value = true
      error.value = null
      
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (authError) throw authError
      
      user.value = data.user
      return data
    } catch (err) {
      error.value = err.message
      console.error('登录失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 注册
  const signUp = async (email, password) => {
    try {
      loading.value = true
      error.value = null
      
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password
      })
      
      if (authError) throw authError
      
      // 注册成功后不会立即设置用户，需要邮箱确认
      return data
    } catch (err) {
      error.value = err.message
      console.error('注册失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 退出登录
  const signOut = async () => {
    try {
      loading.value = true
      error.value = null
      
      const { error: authError } = await supabase.auth.signOut()
      
      if (authError) throw authError
      
      user.value = null
    } catch (err) {
      error.value = err.message
      console.error('退出登录失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 获取当前用户
  const getCurrentUser = async () => {
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      user.value = currentUser
      return currentUser
    } catch (err) {
      console.error('获取用户信息失败:', err)
      user.value = null
      return null
    }
  }

  // 初始化认证状态
  const initAuth = async () => {
    // 获取当前用户
    await getCurrentUser()
    
    // 监听认证状态变化
    supabase.auth.onAuthStateChange((event, session) => {
      user.value = session?.user || null
      
      if (event === 'SIGNED_IN') {
        console.log('用户已登录:', session.user.email)
      } else if (event === 'SIGNED_OUT') {
        console.log('用户已退出登录')
      }
    })
  }

  return {
    // 状态
    user,
    loading,
    error,
    
    // 方法
    signIn,
    signUp,
    signOut,
    getCurrentUser,
    initAuth
  }
}

// 开发环境自动设置模拟用户（在初始化之前）
if (import.meta.env.DEV) {
  console.log('开发环境：直接设置模拟用户，跳过Supabase认证')
  user.value = {
    id: 'mock-user',
    email: 'test@example.com',
    user_metadata: {
      name: 'Sandy'
    }
  }
  console.log('开发环境：模拟用户设置完成', user.value)
}

// 自动初始化
const authStore = useAuthStore()
if (!import.meta.env.DEV) {
  // 只在生产环境初始化Supabase认证
  authStore.initAuth()
}