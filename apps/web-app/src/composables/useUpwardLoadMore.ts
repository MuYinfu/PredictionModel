import { ref, onMounted, onUnmounted, watch, type Ref } from 'vue'
import { applyAfterLoadMoreScroll } from '@/composables/useTopLoadCompensation'
import type { LoadMoreMode } from '@/types/chat'

/**
 * 向上加载更多组合式：在靠近顶部且触发滚动/手势时，触发 onLoadMore。
 * 支持滚轮/触摸手势检测、冷却机制与滚动补偿。
 */

export interface UpwardLoadMoreOptions {
  /** 是否还有更多数据可加载 */
  hasMore: Ref<boolean>
  /** 全局加载状态（请求发送中） */
  isLoading: Ref<boolean>
  /** 正在执行“加载更多” */
  isLoadingMore: Ref<boolean>
  /** 加载完成后的滚动补偿模式 */
  loadMoreMode: Ref<LoadMoreMode>
  /** 触发加载更多的回调 */
  onLoadMore: () => void
  /** 程序化滚动标记（来自下滚组合式） */
  programmaticScroll?: Ref<boolean>
  /** 在加载更多期间抑制自动下滚 */
  suppressAutoScrollByLoadMore?: Ref<boolean>
  /** 首次窗口期内忽略上拉触发 */
  ignoreDuringInitialAutoScroll?: Ref<boolean>
  /** 顶部阈值（px），默认 100 */
  nearTopPx?: number
  /** 滚轮结束判定窗口（ms），默认 250 */
  wheelEndMs?: number
  /** 顶部手势冷却时间（ms），默认 800 */
  topGestureCooldownMs?: number
}

/**
 * 封装上拉加载更多逻辑。
 * @param containerRef 滚动容器引用
 * @param options 见 UpwardLoadMoreOptions
 */
export function useUpwardLoadMore(
  containerRef: Ref<HTMLElement | null | undefined>,
  options: UpwardLoadMoreOptions
) {
  const lastScrollTop = ref(0)
  const wasNearTop = ref(false)
  const loadMoreLock = ref(false)
  const touchStartY = ref<number | null>(null)
  const wheelGestureActive = ref(false)
  const wheelGestureTriggered = ref(false)
  const wheelEndTimer = ref<number | null>(null)
  const touchGestureActive = ref(false)
  const touchGestureTriggered = ref(false)
  const topGestureCooldownUntil = ref<number | null>(null)
  const preLoadScrollHeight = ref<number | null>(null)

  const nearTopPx = options.nearTopPx ?? 100
  const wheelEndMs = options.wheelEndMs ?? 250
  const topGestureCooldownMs = options.topGestureCooldownMs ?? 800

  const getEl = (): HTMLElement | null => containerRef.value ?? null

  /**
   * 触发加载更多并设置短暂抑制自动下滚标记。
   */
  const triggerLoadMore = () => {
    if (loadMoreLock.value) return
    loadMoreLock.value = true
    options.onLoadMore()
    if (options.suppressAutoScrollByLoadMore) {
      options.suppressAutoScrollByLoadMore.value = true
      setTimeout(() => {
        options.suppressAutoScrollByLoadMore!.value = false
      }, 500)
    }
  }

  /**
   * 当前是否应该忽略触发逻辑（加载中、无更多、程序化滚动等）。
   */
  const shouldIgnore = (): boolean => {
    if (options.isLoadingMore.value) return true
    if (options.isLoading.value) return true
    if (!options.hasMore.value) return true
    if (options.programmaticScroll?.value) return true
    if (options.ignoreDuringInitialAutoScroll?.value) return true
    return false
  }

  /**
   * 处理滚动事件：在向上滚动且接近顶部时触发加载更多。
   */
  const handleScroll = () => {
    const el = getEl()
    if (!el || shouldIgnore()) return

    const { scrollTop } = el

    const isScrollingUp = scrollTop < lastScrollTop.value
    lastScrollTop.value = scrollTop

    const canScroll = el.scrollHeight > el.clientHeight
    if (!canScroll) return

    const isNearTop = scrollTop <= nearTopPx
    if (
      isScrollingUp &&
      isNearTop &&
      !wasNearTop.value &&
      !loadMoreLock.value &&
      !wheelGestureActive.value &&
      !touchGestureActive.value
    ) {
      triggerLoadMore()
    }

    wasNearTop.value = isNearTop
  }

  /**
   * 处理滚轮事件：检测滚轮上推手势，并在顶部阈值内触发加载更多。
   */
  const handleWheel = (e: WheelEvent) => {
    const el = getEl()
    if (!el || shouldIgnore()) return
    const { scrollTop } = el
    const isNearTop = scrollTop <= nearTopPx
    const isWheelUp = e.deltaY < 0

    if (isWheelUp && !wheelGestureActive.value) {
      wheelGestureActive.value = true
      wheelGestureTriggered.value = false
    }
    if (wheelEndTimer.value) {
      clearTimeout(wheelEndTimer.value)
    }
    wheelEndTimer.value = window.setTimeout(() => {
      wheelGestureActive.value = false
      wheelGestureTriggered.value = false
      wheelEndTimer.value = null
    }, wheelEndMs)

    if (
      isWheelUp &&
      isNearTop &&
      !loadMoreLock.value &&
      !wheelGestureTriggered.value &&
      (!topGestureCooldownUntil.value ||
        Date.now() >= topGestureCooldownUntil.value)
    ) {
      triggerLoadMore()
      wheelGestureTriggered.value = true
    }
  }

  /**
   * 记录触摸起点，开启触摸手势检测。
   */
  const handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0]
    touchStartY.value = touch.clientY
    touchGestureActive.value = true
    touchGestureTriggered.value = false
  }

  /**
   * 处理触摸移动：向下滑动并接近顶部时触发加载更多。
   */
  const handleTouchMove = (e: TouchEvent) => {
    const el = getEl()
    if (!el || shouldIgnore()) return
    const { scrollTop } = el
    const isNearTop = scrollTop <= nearTopPx
    if (touchStartY.value != null) {
      const currentY = e.touches[0].clientY
      const dy = currentY - touchStartY.value
      const fingerMovesDown = dy > 20
      if (
        fingerMovesDown &&
        isNearTop &&
        !loadMoreLock.value &&
        !touchGestureTriggered.value &&
        (!topGestureCooldownUntil.value ||
          Date.now() >= topGestureCooldownUntil.value)
      ) {
        triggerLoadMore()
        touchGestureTriggered.value = true
      }
    }
  }

  /**
   * 结束触摸手势检测并重置状态。
   */
  const handleTouchEnd = () => {
    touchStartY.value = null
    touchGestureActive.value = false
    touchGestureTriggered.value = false
  }

  /**
   * 绑定滚动、滚轮与触摸事件监听。
   */
  const attach = () => {
    const el = getEl()
    if (!el) return
    el.addEventListener('scroll', handleScroll)
    el.addEventListener('wheel', handleWheel, { passive: true })
    el.addEventListener('touchstart', handleTouchStart, { passive: true })
    el.addEventListener('touchmove', handleTouchMove, { passive: true })
    el.addEventListener('touchend', handleTouchEnd, { passive: true })
    lastScrollTop.value = el.scrollTop
    wasNearTop.value = lastScrollTop.value <= nearTopPx
  }

  /**
   * 解除所有事件监听。
   */
  const detach = () => {
    const el = getEl()
    if (!el) return
    el.removeEventListener('scroll', handleScroll)
    el.removeEventListener('wheel', handleWheel)
    el.removeEventListener('touchstart', handleTouchStart)
    el.removeEventListener('touchmove', handleTouchMove)
    el.removeEventListener('touchend', handleTouchEnd)
  }

  onMounted(() => {
    attach()
  })

  onUnmounted(() => {
    detach()
  })

  watch(
    () => options.isLoadingMore.value,
    (newVal, oldVal) => {
      const el = getEl()
      if (!el) return
      if (newVal) {
        preLoadScrollHeight.value = el.scrollHeight
      }
      if (oldVal && !newVal) {
        // 加载更多结束：根据模式进行滚动补偿
        requestAnimationFrame(() => {
          applyAfterLoadMoreScroll({
            container: el,
            beforeHeight: preLoadScrollHeight.value,
            mode: options.loadMoreMode.value || ('reveal' as LoadMoreMode),
          })
        })
        // 解除触发锁并开启冷却
        loadMoreLock.value = false
        topGestureCooldownUntil.value = Date.now() + topGestureCooldownMs
        preLoadScrollHeight.value = null
      }
    }
  )

  return {
    /** 绑定事件监听以启用上拉加载 */
    attach,
    /** 解除事件监听以停用上拉加载 */
    detach,
  }
}

export default useUpwardLoadMore
