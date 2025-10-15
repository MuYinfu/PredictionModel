// 聊天历史加载交互模式
// incremental: 原有的向上分页加载
// eager: 进入会话后先把全部历史加载完成，再展示消息
export const CHAT_LOAD_MODE: 'incremental' | 'eager' = 'eager'

// eager 模式下每次请求的页大小（后端游标分页参数 num）
export const EAGER_PAGE_SIZE = 5
