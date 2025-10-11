<template>
  <div class="streaming-message">
    <!-- 思考过程展示 -->
    <div v-if="isThinkingStarted" class="thinking-section">
      <div class="thinking-header" @click="toggleThinking">
        <span class="thinking-title">
          {{
            props.terminated
              ? '已终止'
              : isThinkingComplete
                ? //  ? `已深度思考（用时 ${thinkingDuration} 秒）`
                  `已深度思考`
                : '深度思考中...'
          }}
        </span>
        <button class="thinking-toggle" :class="{ expanded: showThinking }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>
      <div v-if="showThinking" class="thinking-content">
        <div class="left">
          <img src="../assets/image/sdsk.png" alt="" />
          <div class="line"></div>
        </div>

        <div class="right">
          <div
            v-if="!isThinkingComplete && isStreaming"
            class="streaming-thinking"
          >
            <span v-html="formatThinkingContent(thinkingContent)"></span>
            <span class="cursor">|</span>
          </div>
          <div v-else v-html="formatThinkingContent(thinkingContent)"></div>
        </div>
      </div>
    </div>

    <!-- 主要内容 -->
    <div class="main-content">
      <div v-if="isStreaming && mainContent" class="streaming-content">
        <span v-html="formattedContent"></span>
        <span class="cursor">|</span>
      </div>
      <div
        v-else-if="mainContent"
        class="final-content"
        v-html="formattedContent"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface Props {
  content: string
  isStreaming?: boolean
  terminated?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isStreaming: false,
  terminated: false,
})

const emit = defineEmits<{
  thinkingToggle: [isExpanded: boolean]
}>()

const showThinking = ref(false)

// 思考用时相关
const thinkingStartTime = ref<number | null>(null)
const thinkingEndTime = ref<number | null>(null)
const thinkingDuration = ref<number>(0)

// 解析思考内容和主要内容 - 支持流式渲染
const parsedContent = computed(() => {
  const content = props.content

  // 查找 <think> 开始标签
  const thinkStartMatch = content.match(/<think>/)
  if (!thinkStartMatch) {
    return {
      thinking: '',
      main: content,
      isThinkingComplete: false,
      isThinkingStarted: false,
    }
  }

  const thinkStartIndex = thinkStartMatch.index! + '<think>'.length

  // 查找 </think> 结束标签
  const thinkEndMatch = content.match(/<\/think>/)

  if (thinkEndMatch) {
    // 思考过程已完整
    const thinkEndIndex = thinkEndMatch.index!
    const thinking = content.slice(thinkStartIndex, thinkEndIndex).trim()
    const main = content.replace(/<think>[\s\S]*?<\/think>/, '').trim()

    return {
      thinking,
      main,
      isThinkingComplete: true,
      isThinkingStarted: true,
    }
  } else {
    // 思考过程正在进行中，实时显示
    const thinking = content.slice(thinkStartIndex).trim()

    return {
      thinking,
      main: '',
      isThinkingComplete: false,
      isThinkingStarted: true,
    }
  }
})

const thinkingContent = computed(() => parsedContent.value.thinking)
const mainContent = computed(() => parsedContent.value.main)
const isThinkingStarted = computed(() => parsedContent.value.isThinkingStarted)
const isThinkingComplete = computed(
  () => parsedContent.value.isThinkingComplete
)

// 实时格式化内容
const formattedContent = computed(() => {
  return formatContent(mainContent.value)
})

// 格式化思考内容
const formatThinkingContent = (content: string) => {
  return formatContent(content)
}

// 格式化函数 - 支持流式渲染
const formatContent = (content: string) => {
  if (!content) return ''

  let formatted = content

  // 处理代码块（三个反引号）
  formatted = formatted.replace(
    /```(\w+)?\n([\s\S]*?)```/g,
    (_match, lang, code) => {
      const language = lang || 'text'
      return `<pre class="code-block"><code class="language-${language}">${escapeHtml(
        code.trim()
      )}</code></pre>`
    }
  )

  // 处理行内代码
  formatted = formatted.replace(
    /`([^`]+)`/g,
    '<code class="inline-code">$1</code>'
  )

  // 处理粗体
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')

  // 处理斜体
  formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>')

  // 处理标题
  formatted = formatted.replace(/^### (.*$)/gm, '<h3>$1</h3>')
  formatted = formatted.replace(/^## (.*$)/gm, '<h2>$1</h2>')
  formatted = formatted.replace(/^# (.*$)/gm, '<h1>$1</h1>')

  // 处理列表
  formatted = formatted.replace(/^\* (.*$)/gm, '<li>$1</li>')
  formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')

  // 处理数字列表
  formatted = formatted.replace(/^\d+\. (.*$)/gm, '<li>$1</li>')
  formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ol>$1</ol>')

  // 处理换行
  formatted = formatted.replace(/\n/g, '<br>')

  return formatted
}

// HTML 转义函数
const escapeHtml = (text: string) => {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

// 切换思考过程显示
const toggleThinking = () => {
  showThinking.value = !showThinking.value
  emit('thinkingToggle', showThinking.value)
}

// 监听思考过程开始，记录开始时间
watch(
  isThinkingStarted,
  newValue => {
    if (newValue && !thinkingStartTime.value) {
      thinkingStartTime.value = Date.now()
    }
  },
  { immediate: true }
)

// 监听思考过程完成，记录结束时间并计算用时
watch(
  isThinkingComplete,
  newValue => {
    if (newValue && thinkingStartTime.value && !thinkingEndTime.value) {
      thinkingEndTime.value = Date.now()
      thinkingDuration.value = Math.round(
        (thinkingEndTime.value - thinkingStartTime.value) / 1000
      )
    }
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.streaming-message {
  .thinking-section {
    margin-bottom: 16px;
    overflow: hidden;

    .thinking-header {
      display: flex;
      align-items: center;
      cursor: pointer;
      user-select: none;

      .thinking-title {
        font-weight: 400;
        font-size: 14px;
        color: #999999;
        line-height: 1.5;
      }

      .thinking-toggle {
        width: 24px;
        height: 24px;
        border: none;
        background: none;
        color: #9ca3af;
        cursor: pointer;
        transition: all 0.2s ease;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;

        &:hover {
          background: #f3f4f6;
          color: #6b7280;
        }

        &.expanded {
          transform: rotate(180deg);
        }

        svg {
          width: 16px;
          height: 16px;
        }
      }
    }

    .thinking-content {
      display: flex;
      font-size: 14px;
      color: #4b5563;
      margin-top: 24px;

      .left {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-right: 7px;
        width: 20px;
        flex-shrink: 0;

        img {
          flex-shrink: 0;
        }

        .line {
          flex: 1;
          width: 1px;
          background: #dddddd;
          margin-top: 8px;
        }
      }

      .streaming-thinking {
        .cursor {
          display: inline-block;
          animation: blink 1s infinite;
          color: #6366f1;
          font-weight: bold;
          margin-left: 2px;
        }
      }
    }
  }

  .main-content {
    .streaming-content {
      .cursor {
        display: inline-block;
        animation: blink 1s infinite;
        color: #6366f1;
        font-weight: bold;
      }
    }
  }
}

// 格式化内容的样式
:deep(.code-block) {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 16px;
  margin: 12px 0;
  overflow-x: auto;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.5;

  code {
    background: none;
    padding: 0;
    border: none;
    font-family: inherit;
  }
}

:deep(.inline-code) {
  background: #f1f5f9;
  color: #e11d48;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.9em;
}

:deep(h1) {
  font-size: 1.5em;
  font-weight: 600;
  margin: 16px 0 8px 0;
  color: #1f2937;
}

:deep(h2) {
  font-size: 1.3em;
  font-weight: 600;
  margin: 14px 0 6px 0;
  color: #1f2937;
}

:deep(h3) {
  font-size: 1.1em;
  font-weight: 600;
  margin: 12px 0 4px 0;
  color: #1f2937;
}

:deep(ul),
:deep(ol) {
  margin: 8px 0;
  padding-left: 24px;

  li {
    margin: 4px 0;
    line-height: 1.6;
  }
}

:deep(strong) {
  font-weight: 600;
  color: #1f2937;
}

:deep(em) {
  font-style: italic;
  color: #4b5563;
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  51%,
  100% {
    opacity: 0;
  }
}
</style>
