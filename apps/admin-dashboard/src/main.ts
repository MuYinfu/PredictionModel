import { createApp } from 'vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { pinia } from './stores'
// 导入重置CSS样式
import '@ai/reset-css/reset.css'
import './style.css'
// 导入全局样式
import './styles/index.scss'
import App from './App.vue'

const app = createApp(App)

app.use(router)
app.use(ElementPlus)
app.use(pinia)

app.mount('#app')
