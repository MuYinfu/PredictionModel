<template>
  <div class="home">
    <!--侧边栏-->
    <side
      class="side"
      :is-collapsed="isCollapsed"
      @toggle-sidebar="toggleSidebar"
    ></side>
    <!--内容-->
    <div class="content" :class="{ expanded: isCollapsed }">
      <content></content>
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

.side {
  transition: width 0.3s ease;

  &.collapsed {
    width: 0px;
    padding: 0;
  }
}

.content {
  flex: 1;
  transition: margin-left 0.3s ease;

  &.expanded {
    margin-left: 0;
  }
}
</style>
