import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './style.css'

// 导入页面组件
import SpaceStationView from './views/SpaceStationView.vue'
import SimpleSpaceStationView from './views/SimpleSpaceStationView.vue'
import CalendarView from './views/CalendarView.vue'
import ProjectView from './views/ProjectView.vue'
import ArchiveView from './views/ArchiveView.vue'
import MaterialLibraryView from './views/MaterialLibraryView.vue'
import ReportHallView from './views/ReportHallView.vue'
import TestView from './views/TestView.vue'
import TestTaskView from './views/TestTaskView.vue'
import DebugView from './views/DebugView.vue'

// 路由配置
const routes = [
  { path: '/', redirect: '/space-station' },
  { path: '/space-station', component: SimpleSpaceStationView, name: 'SpaceStation' },
  { path: '/space-station-full', component: SpaceStationView, name: 'SpaceStationFull' },
  { path: '/calendar', component: CalendarView, name: 'Calendar' },
  { path: '/projects', component: ProjectView, name: 'Projects' },
  { path: '/archive', component: ArchiveView, name: 'Archive' },
  { path: '/materials', component: MaterialLibraryView, name: 'Materials' },
  { path: '/reports', component: ReportHallView, name: 'Reports' },
  { path: '/test', component: TestView, name: 'Test' },
  { path: '/test-task', component: TestTaskView, name: 'TestTask' },
  { path: '/debug', component: DebugView, name: 'Debug' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

const app = createApp(App)
app.use(router)
app.mount('#app')