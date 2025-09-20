<template>
  <div class="pomodoro-timer bg-white rounded-lg p-6 shadow-sm border">
    <!-- 标题 -->
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-lg font-semibold text-gray-800 flex items-center">
        <ClockIcon class="w-5 h-5 mr-2 text-red-500" />
        番茄钟
      </h3>
      <BaseButton
        @click="showSettings = !showSettings"
        type="ghost"
        size="sm"
        :icon="CogIcon"
        icon-only
        class="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg hover:bg-gray-100"
        title="设置"
      />
    </div>

    <!-- 设置面板 -->
    <div v-if="showSettings" class="mb-6 p-4 bg-gray-50 rounded-lg">
      <h4 class="text-sm font-medium text-gray-700 mb-3">时间设置</h4>
      <div class="space-y-3">
        <div>
          <label class="block text-xs text-gray-600 mb-1">工作时间（分钟）</label>
          <input
            v-model.number="settings.workMinutes"
            type="number"
            min="1"
            max="60"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
        </div>
        <div>
          <label class="block text-xs text-gray-600 mb-1">短休息（分钟）</label>
          <input
            v-model.number="settings.shortBreakMinutes"
            type="number"
            min="1"
            max="30"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
        </div>
        <div>
          <label class="block text-xs text-gray-600 mb-1">长休息（分钟）</label>
          <input
            v-model.number="settings.longBreakMinutes"
            type="number"
            min="1"
            max="60"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
        </div>
      </div>
    </div>

    <!-- 当前模式显示 -->
    <div class="text-center mb-4">
      <div class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
           :class="modeClasses">
        <component :is="modeIcon" class="w-4 h-4 mr-1" />
        {{ modeText }}
      </div>
      <div class="text-xs text-gray-500 mt-1">
        第 {{ currentCycle }} 个番茄钟
      </div>
    </div>

    <!-- 时间显示 -->
    <div class="text-center mb-6">
      <div class="text-4xl font-mono font-bold text-gray-800 mb-2">
        {{ formattedTime }}
      </div>
      <div class="w-full bg-gray-200 rounded-full h-2">
        <div
          class="h-2 rounded-full transition-all duration-1000"
          :class="progressBarClass"
          :style="{ width: progressPercentage + '%' }"
        ></div>
      </div>
    </div>

    <!-- 控制按钮 -->
    <div class="flex justify-center space-x-3">
      <BaseButton
        @click="toggleTimer"
        :type="isRunning ? 'warning' : 'success'"
        size="md"
        :icon="isRunning ? PauseIcon : PlayIcon"
        class="flex items-center px-4 py-2 rounded-lg font-medium transition-colors"
      >
        {{ isRunning ? '暂停' : '开始' }}
      </BaseButton>
      
      <BaseButton
        @click="resetTimer"
        type="secondary"
        size="md"
        :icon="ArrowPathIcon"
        class="flex items-center px-4 py-2 rounded-lg font-medium transition-colors"
      >
        重置
      </BaseButton>
      
      <BaseButton
        @click="skipSession"
        type="primary"
        size="md"
        :icon="ForwardIcon"
        class="flex items-center px-4 py-2 rounded-lg font-medium transition-colors"
      >
        跳过
      </BaseButton>
    </div>

    <!-- 统计信息 -->
    <div class="mt-6 pt-4 border-t border-gray-200">
      <div class="grid grid-cols-3 gap-4 text-center">
        <div>
          <div class="text-lg font-semibold text-gray-800">{{ todayPomodoros }}</div>
          <div class="text-xs text-gray-500">今日完成</div>
        </div>
        <div>
          <div class="text-lg font-semibold text-gray-800">{{ totalPomodoros }}</div>
          <div class="text-xs text-gray-500">总计完成</div>
        </div>
        <div>
          <div class="text-lg font-semibold text-gray-800">{{ formatDuration(totalFocusTime) }}</div>
          <div class="text-xs text-gray-500">专注时间</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  ClockIcon,
  CogIcon,
  PlayIcon,
  PauseIcon,
  ArrowPathIcon,
  ForwardIcon,
  FireIcon,
  BeakerIcon
} from '@heroicons/vue/24/outline'
import BaseButton from './BaseButton.vue'

export default {
  name: 'PomodoroTimer',
  components: {
    ClockIcon,
    CogIcon,
    PlayIcon,
    PauseIcon,
    ArrowPathIcon,
    ForwardIcon,
    FireIcon,
    BeakerIcon,
    BaseButton
  },
  setup() {
    // 响应式状态
    const isRunning = ref(false)
    const currentMode = ref('work') // 'work', 'shortBreak', 'longBreak'
    const timeLeft = ref(25 * 60) // 默认25分钟，以秒为单位
    const currentCycle = ref(1)
    const showSettings = ref(false)
    const todayPomodoros = ref(0)
    const totalPomodoros = ref(0)
    const totalFocusTime = ref(0)
    
    // 设置
    const settings = ref({
      workMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15
    })
    
    // 定时器引用
    let timer = null
    
    // 计算属性
    const formattedTime = computed(() => {
      const minutes = Math.floor(timeLeft.value / 60)
      const seconds = timeLeft.value % 60
      return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    })
    
    const progressPercentage = computed(() => {
      const totalTime = getCurrentModeTime()
      return ((totalTime - timeLeft.value) / totalTime) * 100
    })
    
    const modeText = computed(() => {
      const texts = {
        work: '专注工作',
        shortBreak: '短休息',
        longBreak: '长休息'
      }
      return texts[currentMode.value]
    })
    
    const modeIcon = computed(() => {
      const icons = {
        work: 'FireIcon',
        shortBreak: 'BeakerIcon',
        longBreak: 'BeakerIcon'
      }
      return icons[currentMode.value]
    })
    
    const modeClasses = computed(() => {
      const classes = {
        work: 'bg-red-100 text-red-800',
        shortBreak: 'bg-green-100 text-green-800',
        longBreak: 'bg-blue-100 text-blue-800'
      }
      return classes[currentMode.value]
    })
    
    const progressBarClass = computed(() => {
      const classes = {
        work: 'bg-red-500',
        shortBreak: 'bg-green-500',
        longBreak: 'bg-blue-500'
      }
      return classes[currentMode.value]
    })
    
    // 方法
    const getCurrentModeTime = () => {
      const times = {
        work: settings.value.workMinutes * 60,
        shortBreak: settings.value.shortBreakMinutes * 60,
        longBreak: settings.value.longBreakMinutes * 60
      }
      return times[currentMode.value]
    }
    
    const toggleTimer = () => {
      if (isRunning.value) {
        pauseTimer()
      } else {
        startTimer()
      }
    }
    
    const startTimer = () => {
      isRunning.value = true
      timer = setInterval(() => {
        if (timeLeft.value > 0) {
          timeLeft.value--
        } else {
          completeSession()
        }
      }, 1000)
    }
    
    const pauseTimer = () => {
      isRunning.value = false
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }
    
    const resetTimer = () => {
      pauseTimer()
      timeLeft.value = getCurrentModeTime()
    }
    
    const skipSession = () => {
      pauseTimer()
      completeSession()
    }
    
    const completeSession = () => {
      pauseTimer()
      
      if (currentMode.value === 'work') {
        // 完成一个番茄钟
        todayPomodoros.value++
        totalPomodoros.value++
        totalFocusTime.value += settings.value.workMinutes * 60
        
        // 保存统计数据
        saveStats()
        
        // 决定下一个模式
        if (currentCycle.value % 4 === 0) {
          currentMode.value = 'longBreak'
        } else {
          currentMode.value = 'shortBreak'
        }
        currentCycle.value++
      } else {
        // 休息结束，回到工作模式
        currentMode.value = 'work'
      }
      
      // 设置新的时间
      timeLeft.value = getCurrentModeTime()
      
      // 显示通知
      showNotification()
    }
    
    const showNotification = () => {
      if ('Notification' in window && Notification.permission === 'granted') {
        const messages = {
          work: '休息结束，开始专注工作！',
          shortBreak: '番茄钟完成，休息一下吧！',
          longBreak: '恭喜！享受长休息时间！'
        }
        new Notification('番茄钟提醒', {
          body: messages[currentMode.value],
          icon: '/favicon.ico'
        })
      }
    }
    
    const formatDuration = (seconds) => {
      const hours = Math.floor(seconds / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      if (hours > 0) {
        return `${hours}h ${minutes}m`
      }
      return `${minutes}m`
    }
    
    const saveStats = () => {
      const today = new Date().toDateString()
      const stats = {
        todayPomodoros: todayPomodoros.value,
        totalPomodoros: totalPomodoros.value,
        totalFocusTime: totalFocusTime.value,
        lastUpdate: today
      }
      localStorage.setItem('pomodoroStats', JSON.stringify(stats))
    }
    
    const loadStats = () => {
      const saved = localStorage.getItem('pomodoroStats')
      if (saved) {
        const stats = JSON.parse(saved)
        const today = new Date().toDateString()
        
        // 如果是新的一天，重置今日统计
        if (stats.lastUpdate !== today) {
          todayPomodoros.value = 0
        } else {
          todayPomodoros.value = stats.todayPomodoros || 0
        }
        
        totalPomodoros.value = stats.totalPomodoros || 0
        totalFocusTime.value = stats.totalFocusTime || 0
      }
    }
    
    const requestNotificationPermission = () => {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission()
      }
    }
    
    // 生命周期
    onMounted(() => {
      loadStats()
      requestNotificationPermission()
      timeLeft.value = getCurrentModeTime()
    })
    
    onUnmounted(() => {
      if (timer) {
        clearInterval(timer)
      }
    })
    
    return {
      // 状态
      isRunning,
      currentMode,
      timeLeft,
      currentCycle,
      showSettings,
      todayPomodoros,
      totalPomodoros,
      totalFocusTime,
      settings,
      
      // 计算属性
      formattedTime,
      progressPercentage,
      modeText,
      modeIcon,
      modeClasses,
      progressBarClass,
      
      // 方法
      toggleTimer,
      resetTimer,
      skipSession,
      formatDuration
    }
  }
}
</script>

<style scoped>
.pomodoro-timer {
  min-width: 300px;
}

/* 动画效果 */
.transition-all {
  transition: all 0.3s ease;
}

/* 进度条动画 */
@keyframes progress {
  from {
    width: 0%;
  }
  to {
    width: var(--progress-width);
  }
}
</style>