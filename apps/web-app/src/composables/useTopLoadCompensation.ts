import type { LoadMoreMode } from '@/types/chat'

/**
 * 向上加载更多完成后的滚动补偿：根据模式选择向上/向下补偿新增高度。
 */

export interface CompensationOptions {
  /** 滚动容器 */
  container: HTMLElement
  /** 加载前的 scrollHeight（无则使用当前值作为基准） */
  beforeHeight: number | null
  /** 补偿模式（reveal/anchor） */
  mode: LoadMoreMode
}

/**
 * 在“向上加载更多”完成后，根据新增高度进行滚动补偿。
 * - reveal: 向上滚动新增高度，展示新加载的顶部内容
 * - anchor: 向下补偿新增高度，保持原视口位置不变
 */
export function applyAfterLoadMoreScroll({
  container,
  beforeHeight,
  mode,
}: CompensationOptions): void {
  const before = beforeHeight ?? container.scrollHeight
  const after = container.scrollHeight
  const delta = after - before
  if (delta <= 0) {
    container.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const direction = mode === 'reveal' ? -delta : +delta
  container.scrollBy({ top: direction, behavior: 'smooth' })
}

export {}
