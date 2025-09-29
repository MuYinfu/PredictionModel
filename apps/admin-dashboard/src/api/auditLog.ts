import http from '@/utils/http'
import type {
  AuditLogQueryParams,
  AuditLogListResponse,
} from '@/types/auditLog'

/**
 * 审计日志列表
 */
export function auditLogList(
  params: AuditLogQueryParams
): Promise<AuditLogListResponse> {
  return http.get('/admin/log', { params })
}
