import { sessionInfo } from '@/api/chat'
import type { SessionMessage } from '@/types/chat'

/**
 * 会话历史加载工具：按游标分页抓取，并可聚合为完整历史。
 */

export interface FetchPageResult {
  /** 当前页返回的会话消息 */
  sessions: SessionMessage[]
  /** 下一页游标（按最早消息的 id 推进），无则 null */
  nextCursor: number | null
  /** 是否还有更多数据可抓取 */
  hasMore: boolean
}

/**
 * 按游标分页抓取一页会话消息
 */
export async function fetchSessionPage(
  sessionId: number,
  cursor: number,
  num: number
): Promise<FetchPageResult> {
  const response = await sessionInfo({ session_id: sessionId, id: cursor, num })
  const sessions = response.sessions || []

  let nextCursor: number | null = null
  if (sessions.length > 0) {
    const earliestById = sessions.reduce(
      (min, s) => (s.id < min.id ? s : min),
      sessions[0]
    )
    nextCursor = earliestById.id
  }

  const hasMore = sessions.length === num
  return { sessions, nextCursor, hasMore }
}

/**
 * 抓取整个历史（循环分页），返回按时间升序的唯一列表
 */
export async function loadAllSessionHistory(
  sessionId: number,
  pageSize = 50
): Promise<SessionMessage[]> {
  let cursor = 0
  const aggregated: SessionMessage[] = []
  let hasMore = true

  while (hasMore) {
    const {
      sessions,
      nextCursor,
      hasMore: _hasMore,
    } = await fetchSessionPage(sessionId, cursor, pageSize)
    if (sessions.length === 0) {
      hasMore = false
      break
    }
    aggregated.push(...sessions)
    cursor = nextCursor ?? 0
    hasMore = _hasMore
  }

  // 去重并按时间升序
  const unique = aggregated.filter(
    (s, idx, arr) => arr.findIndex(v => v.id === s.id) === idx
  )
  unique.sort((a, b) => a.created_at - b.created_at)
  return unique
}
