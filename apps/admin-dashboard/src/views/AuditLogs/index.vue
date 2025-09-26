<template>
  <div class="audit-logs">
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>审计日志</h3>
        </div>
      </template>

      <!-- 筛选条件 -->
      <div class="filter-section">
        <el-form :model="filterForm" inline>
          <el-form-item label="用户">
            <el-input
              v-model="filterForm.username"
              placeholder="请输入用户名"
              style="width: 200px"
              clearable
            />
          </el-form-item>
          <el-form-item label="操作类型">
            <el-select
              v-model="filterForm.action"
              placeholder="请选择操作类型"
              style="width: 150px"
              clearable
            >
              <el-option label="登录" value="login" />
              <el-option label="登出" value="logout" />
              <el-option label="创建用户" value="create_user" />
              <el-option label="编辑用户" value="edit_user" />
              <el-option label="删除用户" value="delete_user" />
              <el-option label="创建角色" value="create_role" />
              <el-option label="编辑角色" value="edit_role" />
              <el-option label="删除角色" value="delete_role" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="filterForm.dateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              style="width: 350px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 日志表格 -->
      <el-table :data="filteredLogs" style="width: 100%" border>
        <el-table-column prop="timestamp" label="时间" width="160" align="left">
          <template #default="{ row }">
            {{ formatDateTime(row.timestamp) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="username"
          label="操作用户"
          min-width="100"
          align="left"
        />
        <el-table-column
          prop="action"
          label="操作类型"
          min-width="100"
          align="left"
        >
          <template #default="{ row }">
            {{ getActionText(row.action) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="resource"
          label="操作对象"
          min-width="120"
          align="left"
        />
        <el-table-column label="结果" min-width="80" align="left">
          <template #default="{ row }">
            <el-tag :type="row.success ? 'success' : 'danger'" size="small">
              {{ row.success ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="ip"
          label="IP地址"
          min-width="120"
          align="left"
        />
        <el-table-column
          prop="terminal"
          label="终端"
          min-width="100"
          align="left"
          show-overflow-tooltip
        />
        <el-table-column
          prop="details"
          label="操作描述"
          min-width="150"
          align="left"
          show-overflow-tooltip
        />
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

interface AuditLog {
  id: number
  username: string
  action: string
  resource: string
  ip: string
  terminal: string
  timestamp: string
  success: boolean
  details: string
}

interface FilterForm {
  username: string
  action: string
  dateRange: [Date, Date] | null
}

const logs = ref<AuditLog[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 筛选表单
const filterForm = reactive<FilterForm>({
  username: '',
  action: '',
  dateRange: null,
})

// 模拟审计日志数据
const mockLogs: AuditLog[] = [
  {
    id: 1001,
    username: 'admin',
    action: 'login',
    resource: '系统',
    ip: '192.168.1.100',
    terminal: 'Chrome',
    timestamp: '2023-01-16 10:24',
    success: true,
    details: '管理员登录系统',
  },
  {
    id: 1002,
    username: 'admin',
    action: 'create_user',
    resource: '用户: lijun',
    ip: '192.168.1.100',
    terminal: 'Chrome',
    timestamp: '2023-01-16 10:25',
    success: true,
    details: '创建新用户 lijun',
  },
  {
    id: 1003,
    username: 'lijun',
    action: 'login',
    resource: '系统',
    ip: '192.168.1.101',
    terminal: 'Firefox',
    timestamp: '2023-01-16 10:26',
    success: true,
    details: '用户登录系统',
  },
  {
    id: 1004,
    username: 'admin',
    action: 'edit_user',
    resource: '用户: lijun',
    ip: '192.168.1.100',
    terminal: 'Chrome',
    timestamp: '2023-01-16 10:27',
    success: true,
    details: '修改用户 lijun 的权限',
  },
  {
    id: 1005,
    username: 'admin',
    action: 'create_role',
    resource: '角色: 操作员',
    ip: '192.168.1.100',
    terminal: 'Chrome',
    timestamp: '2023-01-16 10:28',
    success: true,
    details: '创建新角色 操作员',
  },
  {
    id: 1006,
    username: 'lijun',
    action: 'login',
    resource: '系统',
    ip: '192.168.1.101',
    terminal: 'Firefox',
    timestamp: '2023-01-16 10:29',
    success: false,
    details: '登录失败：密码错误',
  },
  {
    id: 1007,
    username: 'admin',
    action: 'delete_user',
    resource: '用户: testuser',
    ip: '192.168.1.100',
    terminal: 'Chrome',
    timestamp: '2023-01-16 10:30',
    success: true,
    details: '删除用户 testuser',
  },
  {
    id: 1008,
    username: 'jiangbaoshi',
    action: 'login',
    resource: '系统',
    ip: '192.168.1.102',
    terminal: 'Safari',
    timestamp: '2023-01-16 10:31',
    success: true,
    details: '用户登录系统',
  },
]

// 获取操作类型文本
const getActionText = (action: string) => {
  const actionMap: Record<string, string> = {
    login: '登录',
    logout: '登出',
    create_user: '创建用户',
    edit_user: '编辑用户',
    delete_user: '删除用户',
    create_role: '创建角色',
    edit_role: '编辑角色',
    delete_role: '删除角色',
  }
  return actionMap[action] || action
}

// 格式化日期时间
const formatDateTime = (timestamp: string) => {
  return timestamp
}

// 筛选后的日志
const filteredLogs = computed(() => {
  let result = [...logs.value]

  // 按用户名筛选
  if (filterForm.username) {
    result = result.filter(log =>
      log.username.toLowerCase().includes(filterForm.username.toLowerCase())
    )
  }

  // 按操作类型筛选
  if (filterForm.action) {
    result = result.filter(log => log.action === filterForm.action)
  }

  // 按时间范围筛选
  if (filterForm.dateRange && filterForm.dateRange.length === 2) {
    const [startDate, endDate] = filterForm.dateRange
    result = result.filter(log => {
      const logDate = new Date(log.timestamp)
      return logDate >= startDate && logDate <= endDate
    })
  }

  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  // eslint-disable-next-line vue/no-side-effects-in-computed-properties
  total.value = result.length

  return result.slice(start, end)
})

// 加载日志数据
const loadLogs = () => {
  logs.value = mockLogs
}

// 查询
const handleSearch = () => {
  currentPage.value = 1
  ElMessage.success('查询完成')
}

// 重置
const handleReset = () => {
  Object.assign(filterForm, {
    username: '',
    action: '',
    dateRange: null,
  })
  currentPage.value = 1
  ElMessage.success('筛选条件已重置')
}

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

onMounted(() => {
  loadLogs()
})
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.audit-logs {
  @include page-container;

  .card-header {
    @include center-vertical;
    justify-content: space-between;

    h3 {
      margin: 0;
      color: $text-color-primary;
      font-size: $font-size-lg;
      font-weight: $font-weight-medium;
    }
  }

  .filter-section {
    @include filter-section-style;
  }

  .pagination-wrapper {
    @include pagination-style;
    margin-top: 16px;
    display: flex;
    justify-content: center;
  }
}

:deep(.el-card) {
  @include card-style;
}

:deep(.el-table) {
  @include table-style;
}

:deep(.el-button) {
  @include button-style;
}

:deep(.el-tag) {
  @include tag-style;
}

:deep(.el-form) {
  @include form-style;
}

:deep(.el-descriptions__label) {
  font-weight: $font-weight-medium;
  color: $text-color-regular;
}
</style>
