<template>
  <div id="app" class="h-screen bg-gradient-to-br from-green-50 to-emerald-50">
    <!-- 主布局容器 -->
    <div class="flex h-full">
      <!-- 左侧导航栏 -->
      <LeftSidebar class="w-64 flex-shrink-0" />
      
      <!-- 中间主内容区 -->
      <main class="flex-1 overflow-hidden">
        <router-view />
      </main>
      
      <!-- 右侧多功能面板 -->
      <RightPanel class="w-80 flex-shrink-0" />
    </div>
  </div>
</template>

<script>
import LeftSidebar from './components/LeftSidebar.vue'
import RightPanel from './components/RightPanel.vue'

export default {
  name: 'App',
  components: {
    LeftSidebar,
    RightPanel
  }
}
</script>

<style scoped>
/* 确保应用占满整个视口 */
#app {
  font-family: 'Inter', system-ui, sans-serif;
}
</style>