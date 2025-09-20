<template>
  <aside class="bg-white border-r border-green-100 h-full flex flex-col">
    <!-- Logo区域 -->
    <div class="p-6 border-b border-green-100 bg-gradient-to-r from-white to-gray-50">
      <div class="flex items-center space-x-3 group cursor-pointer">
        <div class="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center hover-lift animate-float group-hover:animate-wiggle transition-all duration-300">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </div>
        <div class="group-hover:translate-x-1 transition-transform duration-200">
          <h1 class="text-xl font-bold text-gradient group-hover:animate-pulse-soft">Sandy's Notepad ✨</h1>
          <p class="text-sm text-gray-500 group-hover:text-primary-600 transition-colors duration-200">AI驱动的项目管理</p>
        </div>
      </div>
    </div>

    <!-- 搜索框 -->
    <div class="p-4 border-b border-green-100">
      <div class="relative">
        <input 
          type="text" 
          placeholder="搜索任务、项目..."
          class="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover:border-primary-300 focus:scale-[1.02]"
        />
        <div class="absolute left-3 top-2.5 text-gray-400">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>
    </div>

    <!-- 快捷操作 -->
    <div class="p-4 border-b border-green-100">
      <div class="flex space-x-2">
        <BaseButton
          type="primary"
          size="sm"
          :icon="PlusIcon"
          class="flex-1 text-xs py-2 px-3 transition-all duration-200 hover-lift transform hover:scale-105"
        >
          新任务
        </BaseButton>
        <BaseButton
          type="success"
          size="sm"
          :icon="RectangleGroupIcon"
          class="flex-1 text-xs py-2 px-3 transition-all duration-200 hover-lift transform hover:scale-105"
        >
          项目
        </BaseButton>
      </div>
    </div>

    <!-- 导航菜单 -->
    <nav class="flex-1 p-4 space-y-2">
      <router-link
        v-for="(item, index) in navigationItems"
        :key="item.name"
        :to="item.path"
        class="sidebar-item group relative overflow-hidden animate-slide-in hover-lift"
        :class="{ 'active': $route.name === item.name }"
        :style="`animation-delay: ${index * 0.1}s`"
      >
        <!-- 背景动画效果 -->
        <div class="absolute inset-0 bg-gradient-to-r from-primary-50 to-primary-100 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out"></div>
        
        <!-- 图标 -->
        <component 
          :is="item.icon" 
          class="w-5 h-5 relative z-10 transition-all duration-200 group-hover:scale-110" 
          :class="$route.name === item.name ? 'text-primary-600 animate-bounce-gentle' : 'group-hover:text-primary-600'"
        />
        
        <!-- 标签 -->
        <span class="relative z-10 transition-all duration-200 group-hover:translate-x-1 group-hover:font-medium">{{ item.label }}</span>
        
        <!-- 活跃状态指示器 -->
        <div v-if="$route.name === item.name" class="ml-auto relative z-10">
          <div class="w-2 h-2 bg-primary-500 rounded-full animate-pulse-soft"></div>
          <div class="absolute inset-0 w-2 h-2 bg-primary-400 rounded-full animate-ping opacity-30"></div>
        </div>
        
        <!-- 悬停时的小箭头 -->
        <div class="ml-auto opacity-0 group-hover:opacity-100 transition-opacity duration-200 relative z-10">
          <svg class="w-4 h-4 text-primary-500 transform group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </router-link>
    </nav>

    <!-- 底部用户信息 -->
    <div class="p-4 border-t border-green-100 bg-gradient-to-r from-white to-gray-50">
      <div class="flex items-center space-x-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg group hover:shadow-md transition-all duration-200 hover-glow cursor-pointer">
        <!-- 用户头像 -->
        <div class="relative">
          <div class="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center hover-lift group-hover:animate-bounce-gentle transition-all duration-200">
            <span class="text-white text-sm font-medium">S</span>
          </div>
          <!-- 在线状态指示器 -->
          <div class="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 border-2 border-white rounded-full animate-pulse-soft"></div>
        </div>
        
        <!-- 用户信息 -->
        <div class="flex-1 group-hover:translate-x-1 transition-transform duration-200">
          <p class="text-sm font-medium text-gray-900 group-hover:text-emerald-700 transition-colors duration-200">Sandy 👋</p>
          <p class="text-xs text-gray-500 group-hover:text-emerald-600 transition-colors duration-200">创意工作者 ✨</p>
        </div>
        
        <!-- 设置按钮 -->
        <BaseButton
          type="ghost"
          size="sm"
          :icon="CogIcon"
          icon-only
          class="text-gray-400 hover:text-emerald-600 transition-all duration-200 hover-lift transform hover:scale-110 hover:rotate-90 p-1 rounded-full hover:bg-emerald-100"
        />
      </div>
      
      <!-- 快速统计信息 -->
      <div class="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div class="bg-white p-2 rounded-lg text-center hover:bg-primary-50 transition-colors duration-200 cursor-pointer hover-lift">
          <div class="font-medium text-primary-600">12</div>
          <div class="text-gray-500">进行中</div>
        </div>
        <div class="bg-white p-2 rounded-lg text-center hover:bg-green-50 transition-colors duration-200 cursor-pointer hover-lift">
          <div class="font-medium text-green-600">8</div>
          <div class="text-gray-500">已完成</div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script>
import {
  RocketLaunchIcon,
  CalendarDaysIcon,
  ArchiveBoxIcon,
  FolderIcon,
  ChartBarIcon,
  RectangleStackIcon,
  PlusIcon,
  RectangleGroupIcon,
  CogIcon
} from '@heroicons/vue/24/outline'
import BaseButton from './BaseButton.vue'

export default {
  name: 'LeftSidebar',
  components: {
    RocketLaunchIcon,
    CalendarDaysIcon,
    ArchiveBoxIcon,
    FolderIcon,
    ChartBarIcon,
    RectangleStackIcon,
    PlusIcon,
    RectangleGroupIcon,
    CogIcon,
    BaseButton
  },
  data() {
    return {
      navigationItems: [
        {
          name: 'SpaceStation',
          label: '空间站',
          path: '/space-station',
          icon: 'RocketLaunchIcon'
        },
        {
          name: 'Calendar',
          label: '日历',
          path: '/calendar',
          icon: 'CalendarDaysIcon'
        },
        {
          name: 'Projects',
          label: '项目管理',
          path: '/projects',
          icon: 'RectangleStackIcon'
        },
        {
          name: 'Archive',
          label: '档案馆',
          path: '/archive',
          icon: 'ArchiveBoxIcon'
        },
        {
          name: 'Materials',
          label: '材料库',
          path: '/materials',
          icon: 'FolderIcon'
        },
        {
          name: 'Reports',
          label: '报告厅',
          path: '/reports',
          icon: 'ChartBarIcon'
        }
      ]
    }
  }
}
</script>