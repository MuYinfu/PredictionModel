<template>
  <div class="markdown-content" v-html="html"></div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { markdownToHtml } from '@/utils/markdownToHtml'

interface Props {
  content: string
}

const props = defineProps<Props>()

const html = ref('')

watch(
  () => props.content,
  async content => {
    html.value = await markdownToHtml(content || '')
  },
  { immediate: true }
)
</script>

<style scoped>
.markdown-content {
  white-space: normal;
}

/* 表格优化样式 */
.markdown-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  border-spacing: 0;
  margin: 12px 0;
}
.markdown-content :deep(th),
.markdown-content :deep(td) {
  border: 1px solid #e5e7eb;
  padding: 8px 10px;
}
.markdown-content :deep(thead th) {
  background-color: #f9fafb;
  font-weight: 600;
}

/* 代码块样式与高亮配合 */
.markdown-content :deep(pre) {
  background-color: #1c1c1c; /* GitHub Dark 背景色 */
  border: 1px solid #1f2937; /* 深色边框提升层次 */
  border-radius: 10px;
  overflow-x: auto;
  margin: 16px 0;
  padding: 14px 16px;
  font-size: 13px;
  line-height: 1.6;
}

/* 让高亮类使用预设主题颜色，代码文字颜色与主题一致 */
.markdown-content :deep(pre code.hljs) {
  color: #c9d1d9;
  background: transparent; /* 使用父元素背景 */
}

/* 通用 inline code（非块级）样式 */
.markdown-content :deep(:not(pre) > code) {
  background-color: #1e293b; /* slate-800 */
  color: #e2e8f0; /* slate-200 */
  padding: 2px 6px;
  border-radius: 6px;
  border: 1px solid #334155; /* slate-700 */
  font-family:
    'SFMono-Regular', Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New',
    monospace;
  font-size: 0.9em;
}

/* 优化滚动条在代码块中的显示 */
.markdown-content :deep(pre::-webkit-scrollbar) {
  height: 8px;
}
.markdown-content :deep(pre::-webkit-scrollbar-track) {
  background: #0b0f16;
  border-radius: 6px;
}
.markdown-content :deep(pre::-webkit-scrollbar-thumb) {
  background: #2d3748; /* slate-700 */
  border-radius: 6px;
}
.markdown-content :deep(pre::-webkit-scrollbar-thumb:hover) {
  background: #4b5563; /* slate-600 */
}

/* 分隔线间距 */
.markdown-content :deep(hr) {
  border: none;
  border-top: 1px solid #e5e7eb;
  margin: 18px 0;
}
</style>
