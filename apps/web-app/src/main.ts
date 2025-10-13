import { createApp } from 'vue'
import { pinia } from './stores'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
// 导入重置CSS样式
import '@ai/reset-css/reset.css'
// 代码高亮主题样式（可根据喜好更换主题）
import 'highlight.js/styles/github-dark.css'
import App from './App.vue'

const app = createApp(App)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(pinia)
app.use(router)
app.use(ElementPlus)

app.mount('#app')
