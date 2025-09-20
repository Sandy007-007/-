<template>
  <aside class="bg-white border-l border-green-100 h-full flex flex-col relative overflow-hidden">
    <!-- 装饰性背景 -->
    <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary-50 to-transparent opacity-50 rounded-full transform translate-x-16 -translate-y-16"></div>
    <div class="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-emerald-50 to-transparent opacity-50 rounded-full transform -translate-x-12 translate-y-12"></div>
    <!-- Tab切换头部 -->
    <div class="p-4 border-b border-green-100 bg-gradient-to-r from-white to-gray-50">
      <div class="flex space-x-1 bg-gray-100 rounded-lg p-1 relative">
        <!-- 活跃Tab背景指示器 -->
        <div 
          class="absolute top-1 bottom-1 bg-white rounded-md shadow-sm transition-all duration-300 ease-out"
          :style="`left: ${activeTabIndex * 50}%; width: 50%`"
        ></div>
        
        <BaseButton
          v-for="(tab, index) in tabs"
          :key="tab.id"
          @click="switchTab(tab.id)"
          type="ghost"
          size="sm"
          :icon="tab.icon === 'DocumentTextIcon' ? DocumentTextIcon : tab.icon === 'SparklesIcon' ? SparklesIcon : ClockIcon"
          class="tab-button flex-1 text-center relative z-10 py-2 px-3 rounded-md transition-all duration-200 hover-lift"
          :class="{
            'text-primary-600 font-medium': activeTab === tab.id,
            'text-gray-600 hover:text-primary-500': activeTab !== tab.id
          }"
        >
          <span class="transition-all duration-200">{{ tab.label }}</span>
          
          <!-- 活跃状态小点 -->
          <div v-if="activeTab === tab.id" class="absolute -top-1 -right-1 w-2 h-2 bg-primary-500 rounded-full animate-pulse-soft"></div>
        </BaseButton>
      </div>
    </div>

    <!-- Tab内容区域 -->
    <div class="flex-1 overflow-hidden relative">
      <!-- 任务详情Tab -->
      <Transition 
        name="tab-slide" 
        mode="out-in"
        enter-active-class="animate-slide-in"
        leave-active-class="animate-slide-out"
      >
        <div v-if="activeTab === 'details'" key="details" class="h-full animate-fade-in">
          <div class="h-full bg-gradient-to-b from-white to-gray-50">
            <!-- 任务详情头部 -->
            <div class="p-4 border-b border-gray-100 bg-white">
              <div class="flex items-center space-x-3">
                <div class="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center hover-lift">
                  <DocumentTextIcon class="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 class="font-medium text-gray-900">任务详情</h3>
                  <p class="text-sm text-gray-500">查看和编辑任务信息</p>
                </div>
              </div>
            </div>
            
            <!-- 任务详情内容 -->
            <div class="flex-1 overflow-y-auto">
              <TaskDetails :task="selectedTask" @update-task="handleUpdateTask" />
            </div>
          </div>
        </div>
      </Transition>

      <!-- AI助手Tab -->
      <Transition 
        name="tab-slide" 
        mode="out-in"
        enter-active-class="animate-slide-in"
        leave-active-class="animate-slide-out"
      >
        <div v-if="activeTab === 'ai'" key="ai" class="h-full animate-fade-in">
          <AIAssistant @create-task="handleCreateTask" />
        </div>
       </Transition>

      <!-- 番茄钟Tab -->
      <Transition 
        name="tab-slide" 
        mode="out-in"
        enter-active-class="animate-slide-in"
        leave-active-class="animate-slide-out"
      >
        <div v-if="activeTab === 'pomodoro'" key="pomodoro" class="h-full animate-fade-in overflow-y-auto">
          <div class="p-4">
            <PomodoroTimer />
          </div>
        </div>
       </Transition>
     </div>
     
     <!-- 底部快速操作区域 -->
     <div class="p-4 border-t border-green-100 bg-gradient-to-r from-white to-gray-50 relative z-10">
       <div class="space-y-3">
         <!-- 快速统计 -->
         <div class="grid grid-cols-3 gap-2 text-xs">
           <div class="bg-white p-2 rounded-lg text-center hover:bg-primary-50 transition-all duration-200 cursor-pointer hover-lift border border-gray-100">
             <div class="font-medium text-primary-600">{{ taskStats.pending }}</div>
             <div class="text-gray-500">待办</div>
           </div>
           <div class="bg-white p-2 rounded-lg text-center hover:bg-yellow-50 transition-all duration-200 cursor-pointer hover-lift border border-gray-100">
             <div class="font-medium text-yellow-600">{{ taskStats.inProgress }}</div>
             <div class="text-gray-500">进行中</div>
           </div>
           <div class="bg-white p-2 rounded-lg text-center hover:bg-green-50 transition-all duration-200 cursor-pointer hover-lift border border-gray-100">
             <div class="font-medium text-green-600">{{ taskStats.completed }}</div>
             <div class="text-gray-500">已完成</div>
           </div>
         </div>
         
         <!-- 快速操作按钮 -->
         <div class="flex space-x-2">
           <BaseButton
             type="primary"
             size="sm"
             :icon="PlusIcon"
             class="flex-1 text-xs py-2 px-3 rounded-lg transition-all duration-200 hover-lift transform hover:scale-105 flex items-center justify-center space-x-1"
           >
             新建
           </BaseButton>
           <BaseButton
             type="success"
             size="sm"
             :icon="HeartIcon"
             class="flex-1 text-xs py-2 px-3 rounded-lg transition-all duration-200 hover-lift transform hover:scale-105 flex items-center justify-center space-x-1"
           >
             收藏
           </BaseButton>
         </div>
         
         <!-- 状态指示器 -->
         <div class="flex items-center justify-between text-xs text-gray-500">
           <div class="flex items-center space-x-2">
             <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse-soft"></div>
             <span>实时同步</span>
           </div>
           <div class="flex items-center space-x-1">
             <span>最后更新:</span>
             <span class="text-primary-600">刚刚</span>
           </div>
         </div>
       </div>
     </div>
   </aside>
</template>

<script>
import { ref, computed } from 'vue'
import { useTaskStore } from '../stores/taskStore'
import {
  DocumentTextIcon,
  SparklesIcon,
  ClockIcon,
  PlusIcon,
  HeartIcon
} from '@heroicons/vue/24/outline'
import TaskDetails from './TaskDetails.vue'
import AIAssistant from './AIAssistant.vue'
import PomodoroTimer from './PomodoroTimer.vue'
import BaseButton from './BaseButton.vue'

export default {
  name: 'RightPanel',
  components: {
    DocumentTextIcon,
    SparklesIcon,
    ClockIcon,
    PlusIcon,
    HeartIcon,
    TaskDetails,
    AIAssistant,
    PomodoroTimer,
    BaseButton
  },
  setup() {
    const taskStore = useTaskStore()
    const activeTab = ref('ai') // 默认显示AI助手
    const isTransitioning = ref(false)

    const tabs = [
      {
        id: 'details',
        label: '任务详情',
        icon: 'DocumentTextIcon'
      },
      {
        id: 'ai',
        label: 'AI助手',
        icon: 'SparklesIcon'
      },
      {
        id: 'pomodoro',
        label: '番茄钟',
        icon: 'ClockIcon'
      }
    ]

    const selectedTask = computed(() => taskStore.selectedTask)
    
    // 计算当前活跃Tab的索引
    const activeTabIndex = computed(() => {
      return tabs.findIndex(tab => tab.id === activeTab.value)
    })
    
    // 计算任务统计数据
    const taskStats = computed(() => {
      const tasks = taskStore.tasks
      // 确保tasks是数组，避免filter错误
      if (!Array.isArray(tasks)) {
        return {
          pending: 0,
          inProgress: 0,
          completed: 0
        }
      }
      
      return {
        pending: tasks.filter(task => task.status === 'todo').length,
        inProgress: tasks.filter(task => task.status === 'in-progress').length,
        completed: tasks.filter(task => task.status === 'done').length
      }
    })

    // Tab切换函数，添加动画效果
    const switchTab = (tabId) => {
      if (activeTab.value === tabId || isTransitioning.value) return
      
      isTransitioning.value = true
      activeTab.value = tabId
      
      // 重置过渡状态
      setTimeout(() => {
        isTransitioning.value = false
      }, 300)
    }

    const handleUpdateTask = (taskData) => {
      taskStore.updateTask(taskData)
    }

    const handleCreateTask = (taskData) => {
      taskStore.createTask(taskData)
      // 创建任务后可以选择性地切换到详情Tab
      // switchTab('details')
    }

    // 当选择任务时自动切换到详情Tab
    const switchToDetails = () => {
      switchTab('details')
    }

    return {
      activeTab,
      activeTabIndex,
      tabs,
      selectedTask,
      taskStats,
      isTransitioning,
      switchTab,
      handleUpdateTask,
      handleCreateTask,
      switchToDetails
    }
  }
}
</script>