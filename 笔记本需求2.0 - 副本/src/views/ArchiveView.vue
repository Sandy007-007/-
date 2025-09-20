<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 头部 -->
    <div class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">📦 归档</h1>
            <p class="text-sm text-gray-500">查看已归档的任务和项目</p>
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
            <div class="text-6xl mb-4">📦</div>
            <h2 class="text-2xl font-semibold text-gray-700 mb-2">归档功能开发中</h2>
            <p class="text-gray-500 mb-4">即将为您提供完整的任务归档功能</p>
            <div class="space-y-2 text-sm text-gray-600">
              <p>✨ 已完成任务归档</p>
              <p>✨ 归档任务搜索</p>
              <p>✨ 批量归档操作</p>
              <p>✨ 归档任务恢复</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ArchiveBoxIcon } from '@heroicons/vue/24/outline'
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