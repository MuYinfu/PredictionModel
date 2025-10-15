import { ref, watch, nextTick, type Ref } from 'vue'
import type { ChatMessage } from '@/types/chat'

/**
 * 自动向下滚动组合式：在首次加载窗口期或 AI 流式输出期间，保持视口贴近底部。
 * 支持程序化滚动与用户交互抑制，避免“向上加载更多”等场景的干扰。
 */

export interface AutoScrollDownOptions {
  /** 当前消息列表（用于判断最后一条是否流式输出） */
  messages: Ref<ChatMessage[]>
  /** 全局 loading（用于首次请求未开始时也保持滚动到底部） */
  isLoading: Ref<boolean>
  /** 由“向上加载更多”暂时抑制自动下滚 */
  suppressAutoScrollByLoadMore?: Ref<boolean>
  /** 首次从无到有的自动下滚窗口期（ms），默认 800ms */
  initialWindowMs?: number
}

/**
 * 封装自动下滚逻辑。
 * @param scrollContainerRef 外层滚动容器引用（优先使用）
 * @param contentContainerRef 内容容器引用（作为回退）
 * @param options 见 AutoScrollDownOptions
 */
export function useAutoScrollDown(
  scrollContainerRef: Ref<HTMLElement | null | undefined>,
  contentContainerRef: Ref<HTMLElement | null | undefined>,
  options: AutoScrollDownOptions
) {
  const programmaticScroll = ref(false)
  const isUserInteracting = ref(false)
  const initialAutoScroll = ref(false)
  const initialTimer = ref<number | null>(null)
  const previousLen = ref(0)
  let observer: MutationObserver | null = null
  let resizeObserver: ResizeObserver | null = null
  let settleTimer: number | null = null

  const getEl = (): HTMLElement | null => {
    return scrollContainerRef.value || contentContainerRef.value || null
  }

  /**
   * 平滑滚动至底部，并在短暂时间内标记为程序化滚动。
   */
  const scrollToBottom = () => {
    programmaticScroll.value = true
    nextTick(() => {
      // 使用双 RAF，等待布局与图片等资源造成的尺寸变化稳定
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const el = getEl()
          if (el) {
            // 读取最新的 scrollHeight 后再滚动
            el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
          }
          if (settleTimer) {
            window.clearTimeout(settleTimer)
          }
          // 稍后解除程序化标记，避免与上拉加载互相影响
          settleTimer = window.setTimeout(() => {
            programmaticScroll.value = false
            settleTimer = null
          }, 300)
        })
      })
    })
  }

  /**
   * 平滑滚动至顶部，并在短暂时间内标记为程序化滚动。
   */
  const scrollToTop = () => {
    programmaticScroll.value = true
    nextTick(() => {
      const el = getEl()
      if (el) {
        el.scrollTo({ top: 0, behavior: 'smooth' })
      }
      setTimeout(() => {
        programmaticScroll.value = false
      }, 200)
    })
  }

  /**
   * 判定是否应自动向下滚动（用户交互/加载更多抑制/首条窗口期）。
   */
  const shouldAutoScrollDown = (): boolean => {
    if (isUserInteracting.value) return false
    if (options.suppressAutoScrollByLoadMore?.value) return false

    const msgs = options.messages.value
    const last = msgs[msgs.length - 1]

    if (options.isLoading.value) return true
    if (last && (last as any).isStreaming) return true
    if (last && (last as any).streaming) return true

    if (initialAutoScroll.value) return true

    return false
  }

  /**
   * 绑定 MutationObserver，监听内容变化并触发自动下滚。
   */
  const attach = () => {
    const el = contentContainerRef.value || getEl()
    if (!el) return
    observer = new MutationObserver(() => {
      if (shouldAutoScrollDown()) {
        scrollToBottom()
      }
    })
    observer.observe(el, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    // 监听容器尺寸变化（如图片加载、代码高亮渲染导致高度变化）
    resizeObserver = new ResizeObserver(() => {
      if (shouldAutoScrollDown()) {
        scrollToBottom()
      }
    })
    resizeObserver.observe(el)
  }

  /**
   * 解除观察器并清理首次窗口期计时器。
   */
  const detach = () => {
    if (observer) {
      observer.disconnect()
      observer = null
    }
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
    if (initialTimer.value) {
      window.clearTimeout(initialTimer.value)
      initialTimer.value = null
    }
    if (settleTimer) {
      window.clearTimeout(settleTimer)
      settleTimer = null
    }
  }

  /**
   * 暂停自动下滚一段时间，避免交互过程中视口跳动。
   * @param ms 暂停时长（默认 500ms）
   */
  const suspendAutoScroll = (ms = 500) => {
    isUserInteracting.value = true
    window.setTimeout(() => {
      isUserInteracting.value = false
    }, ms)
  }

  watch(
    () => options.messages.value.length,
    (newLen, oldLen) => {
      previousLen.value = oldLen
      if (oldLen === 0 && newLen > 0) {
        initialAutoScroll.value = true
        if (initialTimer.value) {
          window.clearTimeout(initialTimer.value)
        }
        initialTimer.value = window.setTimeout(() => {
          initialAutoScroll.value = false
          initialTimer.value = null
        }, options.initialWindowMs ?? 800)
      }
    }
  )

  return {
    /** 绑定内容变化监听 */
    attach,
    /** 解除内容变化监听 */
    detach,
    /** 滚动到底部 */
    scrollToBottom,
    /** 滚动到顶部 */
    scrollToTop,
    /** 程序化滚动标记，供其他组合式协同使用 */
    programmaticScroll,
    /** 首次窗口期标记（只读引用） */
    initialAutoScrollRef: initialAutoScroll,
    /** 暂停自动下滚 */
    suspendAutoScroll,
  }
}

export default useAutoScrollDown
