import { createApp } from 'vue'
import { pinia } from './stores'
import router from './router'
// 导入重置CSS样式
import '@ai/reset-css/reset.css'
import './style.css'
import App from './App.vue'

const app = createApp(App)

app.use(pinia)
app.use(router)

app.mount('#app')
