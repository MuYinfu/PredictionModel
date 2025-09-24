# @ai/reset-css

现代化的CSS重置样式包，为项目提供一致的跨浏览器基础样式。

## 📦 安装

在monorepo项目中，该包已经作为workspace包存在，可以直接在应用中引用：

```json
{
  "dependencies": {
    "@ai/reset-css": "workspace:*"
  }
}
```

## 🚀 使用方法

### 1. 现代重置样式 (推荐)

适用于需要完全自定义样式的现代Web应用：

```typescript
// 在应用的main.ts或入口文件中导入
import '@ai/reset-css/reset.css'
```

### 2. 标准化样式

适用于需要保留部分浏览器默认样式的项目：

```typescript
// 在应用的main.ts或入口文件中导入
import '@ai/reset-css/normalize.css'
```

### 3. 编程式使用

```typescript
import resetCss, {
  getRecommendedConfig,
  styleDescriptions,
} from '@ai/reset-css'

// 获取推荐配置
const modernConfig = getRecommendedConfig('modern') // 现代化配置
const compatConfig = getRecommendedConfig('compatible') // 兼容性配置

// 查看样式说明
console.log(styleDescriptions.reset.description)
console.log(styleDescriptions.normalize.description)
```

## 🎯 样式特性

### Modern Reset (reset.css)

- ✅ 完全移除默认margin和padding
- ✅ 统一box-sizing为border-box
- ✅ 优化字体渲染和平滑度
- ✅ 响应式图片处理
- ✅ 无障碍访问优化
- ✅ 支持用户偏好设置（减少动画等）
- ✅ 现代字体栈
- ✅ 优化表单元素样式

### Modern Normalize (normalize.css)

- ✅ 保留有用的默认样式
- ✅ 修复浏览器差异
- ✅ 改进表单元素样式
- ✅ 优化排版显示
- ✅ 现代字体栈
- ✅ 跨浏览器一致性

## 📋 项目集成示例

### Admin Dashboard

```typescript
// apps/admin-dashboard/src/main.ts
import { createApp } from 'vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { pinia } from './stores'
// 导入重置CSS样式
import '@ai/reset-css/reset.css'
import './style.css'
import App from './App.vue'

const app = createApp(App)
app.use(router)
app.use(ElementPlus)
app.use(pinia)
app.mount('#app')
```

### Web App

```typescript
// apps/web-app/src/main.ts
import { createApp } from 'vue'
import { pinia } from './stores'
import router from './router'
// 导入重置CSS样式
import '@zhuimi/reset-css/reset.css'
import './style.css'
import App from './App.vue'

const app = createApp(App)
app.use(pinia)
app.use(router)
app.mount('#app')
```

## 🔧 开发

```bash
# 构建包
pnpm run build

# 开发模式（监听文件变化）
pnpm run dev

# 清理构建文件
pnpm run clean
```

## 📝 版本

当前版本：1.0.0

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个包。

## 📄 许可证

MIT License
