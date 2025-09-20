<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 头部 -->
    <div class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">📚 素材库</h1>
            <p class="text-sm text-gray-500">管理您的文件、图片和其他素材</p>
          </div>
          <div class="flex space-x-3">
            <a 
              href="/space-station"
              class="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-lg flex items-center space-x-2"
            >
              <span>🚀</span>
              <span>返回空间站</span>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- 主要内容 -->
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-white rounded-lg shadow">
        <div class="flex items-center justify-center h-96">
          <div class="text-center">
            <div class="text-6xl mb-4">📚</div>
            <h2 class="text-2xl font-semibold text-gray-700 mb-2">素材库功能开发中</h2>
            <p class="text-gray-500 mb-4">即将为您提供完整的素材管理功能</p>
            <div class="space-y-2 text-sm text-gray-600">
              <p>✨ 文件上传和管理</p>
              <p>✨ 图片预览和编辑</p>
              <p>✨ 素材分类和标签</p>
              <p>✨ 快速搜索和筛选</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { FolderIcon } from '@heroicons/vue/24/outline'
</script>

<style scoped>
.hover-lift {
  transition: transform 0.2s ease;
}

.hover-lift:hover {
  transform: translateY(-2px);
}

.animate-fade-in {
  animation: fadeIn 0.6s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>