<script setup lang="ts">
// App.vue 现在只负责渲染路由视图
// 导航和布局逻辑已移至 AdminLayout 组件
console.log(import.meta.env.VITE_APP_BASE_PATH)
</script>

<template>
  <router-view />
</template>

<style scoped>
#app-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}
</style>
