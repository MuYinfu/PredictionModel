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
      <el-table :data="logs" style="width: 100%" border>
        <el-table-column prop="time" label="时间" width="160" align="left">
          <template #default="{ row }">
            {{ formatDateTime(row.time) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="user_name"
          label="操作用户"
          min-width="100"
          align="left"
        />
        <el-table-column
          prop="type"
          label="操作类型"
          min-width="100"
          align="left"
        />
        <el-table-column
          prop="object_id"
          label="操作对象ID"
          min-width="120"
          align="left"
        />
        <el-table-column label="结果" min-width="80" align="left">
          <template #default="{ row }">
            <el-tag size="small">
              {{ row.result }}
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
          prop="ua"
          label="用户代理"
          min-width="100"
          align="left"
          show-overflow-tooltip
        />
        <el-table-column
          prop="desc"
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
import { ref, reactive, onMounted } from 'vue'
import { auditLogList } from '@/api/auditLog'
import type { AuditLog, AuditLogQueryParams } from '@/types/auditLog'

interface FilterForm {
  username: string
  dateRange: [Date, Date] | null
}

const logs = ref<AuditLog[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 筛选表单
const filterForm = reactive<FilterForm>({
  username: '',
  dateRange: null,
})

// 格式化日期时间
const formatDateTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

// 加载日志数据
const loadLogs = async () => {
  const params: AuditLogQueryParams = {
    username: filterForm.username || undefined,
    start_time: filterForm.dateRange?.[0]
      ? Math.floor(filterForm.dateRange[0].getTime() / 1000)
      : 0,
    end_time: filterForm.dateRange?.[1]
      ? Math.floor(filterForm.dateRange[1].getTime() / 1000)
      : 0,
    page: currentPage.value, // API使用1基索引
    page_size: pageSize.value,
  }

  auditLogList(params).then(res => {
    logs.value = res.list
    total.value = res.list.length
  })
}

// 查询
const handleSearch = () => {
  currentPage.value = 1
  loadLogs()
}

// 重置
const handleReset = () => {
  Object.assign(filterForm, {
    username: '',
    dateRange: null,
  })
  currentPage.value = 1
  loadLogs()
}

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
  loadLogs()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadLogs()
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
