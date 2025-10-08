<template>
  <div class="home">
    <!--侧边栏-->
    <side
      class="home-side"
      :class="{ collapsed: isCollapsed, mobile: isMobile }"
      :is-collapsed="isCollapsed"
      @toggle-sidebar="toggleSidebar"
    ></side>
    <!--遮罩层-->
    <div v-if="showOverlay" class="overlay" @click="handleOverlayClick"></div>
    <!--内容-->
    <div class="home-content" :class="{ expanded: isCollapsed }">
      <content
        :is-collapsed="isCollapsed"
        @toggle-sidebar="toggleSidebar"
      ></content>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import side from './components/side.vue'
import content from './components/content.vue'

// 侧边栏收起状态
const isCollapsed = ref(false)
// 是否为移动端
const isMobile = ref(false)
// 是否显示遮罩层
const showOverlay = ref(false)

// 响应式断点
const MOBILE_BREAKPOINT = 768

// 检查屏幕尺寸
const checkScreenSize = () => {
  const width = window.innerWidth
  const wasMobile = isMobile.value
  isMobile.value = width <= MOBILE_BREAKPOINT

  // 如果从桌面端切换到移动端，自动收起侧边栏
  if (!wasMobile && isMobile.value) {
    isCollapsed.value = true
    showOverlay.value = false
  }
  // 如果从移动端切换到桌面端，自动展开侧边栏
  else if (wasMobile && !isMobile.value) {
    isCollapsed.value = false
    showOverlay.value = false
  }
}

// 切换侧边栏状态
const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value

  // 在移动端，展开侧边栏时显示遮罩层
  if (isMobile.value) {
    showOverlay.value = !isCollapsed.value
  } else {
    showOverlay.value = false
  }
}

// 点击遮罩层关闭侧边栏
const handleOverlayClick = () => {
  if (isMobile.value) {
    isCollapsed.value = true
    showOverlay.value = false
  }
}

// 监听窗口大小变化
const handleResize = () => {
  checkScreenSize()
}

onMounted(() => {
  checkScreenSize()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped lang="scss">
.home {
  display: flex;
  height: 100vh;
  position: relative;
}

.home-side {
  transition: all 0.3s ease;
  z-index: 1000;

  &.collapsed {
    width: 0px;
    padding: 0;
    overflow: hidden;
  }

  // 移动端样式
  &.mobile {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    width: 260px !important; // 固定宽度，覆盖collapsed样式
    padding: 12px !important; // 保持padding，覆盖collapsed样式
    z-index: 1001;

    &.collapsed {
      transform: translateX(-100%);
    }

    &:not(.collapsed) {
      transform: translateX(0);
    }
  }
}

// 遮罩层
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  backdrop-filter: blur(2px);
}

.home-content {
  flex: 1;
  transition: margin-left 0.3s ease;
  background: white;
  padding: 0 12px;
  position: relative;
  min-width: 0; // 防止flex子项溢出

  &.expanded {
    margin-left: 0;
  }
}

// 响应式断点
@media (max-width: 768px) {
  .home-content {
    padding: 0 8px;
    margin-left: 0 !important; // 移动端始终占满宽度
  }
}
</style>
