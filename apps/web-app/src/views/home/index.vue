<template>
  <div class="home">
    <!--侧边栏-->
    <side
      class="home-side"
      :is-collapsed="isCollapsed"
      @toggle-sidebar="toggleSidebar"
    ></side>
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
import { ref } from 'vue'
import side from './components/side.vue'
import content from './components/content.vue'

// 侧边栏收起状态
const isCollapsed = ref(false)

// 切换侧边栏状态
const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value
}
</script>

<style scoped lang="scss">
.home {
  display: flex;
}

.home-side {
  transition: width 0.3s ease;

  &.collapsed {
    width: 0px;
    padding: 0;
  }
}

.home-content {
  flex: 1;
  transition: margin-left 0.3s ease;
  background: white;
  padding: 0 12px;
  position: relative;

  &.expanded {
    margin-left: 0;
  }
}
</style>
