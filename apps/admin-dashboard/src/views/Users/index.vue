<template>
  <div class="users-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>用户管理</h3>
          <el-button
            v-if="permissions.canCreateUser"
            type="primary"
            @click="handleAddUser"
          >
            创建用户
          </el-button>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-area" style="margin-bottom: 16px">
        <el-form :model="searchForm" inline>
          <el-form-item label="用户名">
            <el-input
              v-model="searchForm.username"
              placeholder="请输入用户名"
              clearable
              style="width: 200px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 用户表格 -->
      <el-table v-loading="loading" :data="users" style="width: 100%" border>
        <el-table-column prop="id" label="用户ID" width="120" align="left" />
        <el-table-column prop="username" label="用户名" width="180" />
        <el-table-column prop="role" label="角色" width="150">
          <template #default="scope">
            <el-tag size="small">
              {{ scope.row.role_name }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="status"
          label="状态"
          min-width="120"
          align="left"
        >
          <template #default="scope">
            <el-tag
              :type="scope.row.status === 0 ? 'success' : 'info'"
              size="small"
            >
              {{ scope.row.status === 0 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="left" min-width="200">
          <template #default="scope">
            <el-button type="text" size="small" @click="handleEdit(scope.row)">
              设置
            </el-button>
            <el-button
              v-if="scope.row.status === 0 && permissions.canEditUser"
              type="text"
              size="small"
              @click="handleBanUser(scope.row)"
            >
              禁用
            </el-button>

            <el-button
              v-if="scope.row.status === 1 && permissions.canEditUser"
              type="text"
              size="small"
              @click="handleEnableUser(scope.row)"
            >
              启用
            </el-button>
            <el-button
              v-if="permissions.canDeleteUser"
              type="text"
              size="small"
              style="color: #f56c6c"
              @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
            <el-button
              type="text"
              size="small"
              @click="handleResetPassword(scope.row)"
            >
              重置密码
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-area" style="margin-top: 16px; text-align: right">
        <el-pagination
          v-model:page-size="pagination.page_size"
          :current-page="pagination.page"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 创建用户弹窗 -->
    <el-dialog
      v-model="createDialogVisible"
      title="创建用户"
      width="500px"
      :before-close="handleCreateDialogClose"
    >
      <el-form
        ref="createFormRef"
        :model="createForm"
        :rules="createRules"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="createForm.username"
            placeholder="请输入用户名"
            clearable
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="createForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item label="确认密码" prop="password2">
          <el-input
            v-model="createForm.password2"
            type="password"
            placeholder="请再次输入密码"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item label="角色" prop="role">
          <el-radio-group v-model="createForm.role">
            <el-radio :value="1">管理员</el-radio>
            <el-radio :value="0">普通用户</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="访问权限" prop="permissions">
          <el-checkbox-group v-model="createForm.permissions">
            <el-checkbox value="dashboard">DS平台</el-checkbox>
            <el-checkbox value="users">预测平台</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCreateDialogClose">取消</el-button>
          <el-button type="primary" @click="handleCreateUser">创建</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 编辑用户弹窗 -->
    <el-dialog
      v-model="editDialogVisible"
      title="设置"
      width="400px"
      :before-close="handleEditDialogClose"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="editForm.username"
            placeholder="请输入用户名"
            clearable
          />
        </el-form-item>

        <el-form-item label="角色">
          <el-radio-group v-model="editForm.role">
            <el-radio :value="1">管理员</el-radio>
            <el-radio :value="0">普通用户</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="访问权限" prop="permissions">
          <el-checkbox-group v-model="editForm.permissions">
            <el-checkbox value="dashboard">DS平台</el-checkbox>
            <el-checkbox value="users">预测平台</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleEditDialogClose">取消</el-button>
          <el-button type="primary" @click="handleUpdateUser">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 重置密码弹窗 -->
    <el-dialog
      v-model="resetPasswordDialogVisible"
      title="重置密码"
      width="400px"
      :before-close="handleResetPasswordDialogClose"
    >
      <el-form
        ref="resetPasswordFormRef"
        :model="resetPasswordForm"
        :rules="resetPasswordRules"
        label-width="80px"
      >
        <el-form-item label="新密码" prop="password">
          <el-input
            v-model="resetPasswordForm.password"
            type="password"
            placeholder="请输入新密码"
            clearable
            show-password
          />
        </el-form-item>

        <el-form-item label="确认密码" prop="password2">
          <el-input
            v-model="resetPasswordForm.password2"
            type="password"
            placeholder="请再次输入新密码"
            clearable
            show-password
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleResetPasswordDialogClose">取消</el-button>
          <el-button type="primary" @click="handleSubmitResetPassword"
            >确定</el-button
          >
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  userList,
  userAdd,
  userSave,
  userDelete,
  userBan,
  userReset,
} from '@/api/user'
import type {
  UserItem,
  UserListParams,
  CreateUserParams,
  UpdateUserParams,
  DeleteUserParams,
  ResetPasswordParams,
  UserBanParams,
} from '@/types/user'
import { usePermissions } from '@/composables/usePermissions'
const users = ref<UserItem[]>([])
const loading = ref(false)
const total = ref(0)

// 权限控制
const { permissions } = usePermissions()

// 分页参数
const pagination = reactive({
  page: 1,
  page_size: 10,
})

// 搜索参数
const searchForm = reactive({
  username: '',
})

// 弹窗控制
const createDialogVisible = ref(false)
const editDialogVisible = ref(false)
const resetPasswordDialogVisible = ref(false)

// 表单引用
const createFormRef = ref<FormInstance>()
const editFormRef = ref<FormInstance>()
const resetPasswordFormRef = ref<FormInstance>()

// 表单数据
const createForm = reactive({
  username: '',
  password: '',
  password2: '',
  role: 1, // 默认管理员
  permissions: [] as string[],
})

const editForm = reactive({
  username: '',
  role: 1, // 默认管理员
  permissions: [] as string[],
})

const resetPasswordForm = reactive({
  password: '',
  password2: '',
})

const currentEditUser = ref<UserItem | null>(null)
const currentResetPasswordUser = ref<UserItem | null>(null)

// 表单验证规则
const createRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    {
      min: 3,
      max: 20,
      message: '用户名长度在 3 到 20 个字符',
      trigger: 'blur',
    },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' },
  ],
  password2: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule: any, value: string, callback: any) => {
        if (value !== createForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  permissions: [
    {
      type: 'array',
      required: true,
      message: '请至少选择一个访问权限',
      trigger: 'change',
      validator: (rule: any, value: string[], callback: any) => {
        if (!value || value.length === 0) {
          callback(new Error('请至少选择一个访问权限'))
        } else {
          callback()
        }
      },
    },
  ],
}

const editRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    {
      min: 3,
      max: 20,
      message: '用户名长度在 3 到 20 个字符',
      trigger: 'blur',
    },
  ],
  permissions: [
    {
      required: true,
      message: '请至少选择一个访问权限',
      trigger: 'change',
      validator: (rule: any, value: string[], callback: any) => {
        if (!value || value.length === 0) {
          callback(new Error('请至少选择一个访问权限'))
        } else {
          callback()
        }
      },
    },
  ],
}

const resetPasswordRules: FormRules = {
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' },
  ],
  password2: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule: any, value: string, callback: any) => {
        if (value !== resetPasswordForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
}

// 加载用户数据
const loadUsers = () => {
  loading.value = true
  const params: UserListParams = {
    page: pagination.page,
    page_size: pagination.page_size,
    username: searchForm.username,
  }

  userList(params)
    .then(res => {
      users.value = res.list
      total.value = res.num
    })
    .finally(() => {
      loading.value = false
    })
}

// 搜索用户
const handleSearch = () => {
  pagination.page = 1 // 重置到第一页
  loadUsers()
}

// 重置搜索
const handleReset = () => {
  searchForm.username = ''
  pagination.page = 1
  loadUsers()
}

// 分页大小改变
const handleSizeChange = (size: number) => {
  pagination.page_size = size
  pagination.page = 1
  loadUsers()
}

// 当前页改变
const handleCurrentChange = (page: number) => {
  pagination.page = page // API 使用 1 基础的页码
  loadUsers()
}

// 添加用户
const handleAddUser = () => {
  createDialogVisible.value = true
}

// 编辑用户
const handleEdit = (user: UserItem) => {
  currentEditUser.value = user
  editForm.username = user.username
  editForm.role = user.role_id
  editForm.permissions = ['dashboard'] // 默认权限
  editDialogVisible.value = true
}

// 删除用户
const handleDelete = (user: UserItem) => {
  ElMessageBox.confirm(`确定要删除用户 ${user.username} 吗？`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    callback: () => {
      const params: DeleteUserParams = {
        id: user.id,
      }
      userDelete(params).then(() => {
        ElMessage.success('删除成功')
        loadUsers() // 重新加载用户列表
      })
    },
  })
}

// 禁用用户
const handleBanUser = async (user: UserItem) => {
  ElMessageBox.confirm(`确定要禁用用户 ${user.username} 吗？`, '确认禁用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    callback: () => {
      const params: UserBanParams = {
        id: user.id,
        status: 1,
      }
      userBan(params).then(() => {
        ElMessage.success('禁用成功')
        loadUsers()
      })
    },
  })
}

// 启用用户
const handleEnableUser = async (user: UserItem) => {
  ElMessageBox.confirm(`确定要启用用户 ${user.username} 吗？`, '确认启用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    callback: () => {
      const params: UserBanParams = {
        id: user.id,
        status: 0,
      }

      userBan(params).then(() => {
        ElMessage.success('启用成功')
        loadUsers() // 重新加载用户列表
      })
    },
  })
}

// 创建用户
const handleCreateUser = () => {
  if (!createFormRef.value) return

  createFormRef.value.validate(valid => {
    if (valid) {
      const params: CreateUserParams = {
        username: createForm.username,
        password: createForm.password,
        password2: createForm.password2,
        role_id: createForm.role,
      }

      userAdd(params).then(() => {
        ElMessage.success('创建用户成功')
        handleCreateDialogClose()
        loadUsers() // 重新加载用户列表
      })
    }
  })
}

// 更新用户
const handleUpdateUser = () => {
  if (!editFormRef.value || !currentEditUser.value) return

  editFormRef.value.validate(valid => {
    if (!valid || !currentEditUser.value) return

    const params: UpdateUserParams = {
      id: currentEditUser.value.id,
      username: editForm.username,
      role_id: editForm.role,
    }

    userSave(params).then(() => {
      ElMessage.success('更新用户成功')
      handleEditDialogClose()
      loadUsers() // 重新加载用户列表
    })
  })
}

// 关闭创建弹窗
const handleCreateDialogClose = () => {
  createDialogVisible.value = false
  createFormRef.value?.resetFields()
  Object.assign(createForm, {
    username: '',
    password: '',
    role: 'admin',
    permissions: [],
  })
}

// 关闭编辑弹窗
const handleEditDialogClose = () => {
  editDialogVisible.value = false
  editFormRef.value?.resetFields()
  currentEditUser.value = null
  Object.assign(editForm, {
    username: '',
    role: 'admin',
    permissions: [],
  })
}

// 重置密码
const handleResetPassword = (user: UserItem) => {
  currentResetPasswordUser.value = user
  resetPasswordDialogVisible.value = true
}

// 提交重置密码
const handleSubmitResetPassword = () => {
  if (!resetPasswordFormRef.value || !currentResetPasswordUser.value) return

  resetPasswordFormRef.value.validate(async valid => {
    if (!valid || !currentResetPasswordUser.value) return
    const params: ResetPasswordParams = {
      id: currentResetPasswordUser.value.id,
      password: resetPasswordForm.password,
      password2: resetPasswordForm.password2,
    }
    userReset(params).then(() => {
      ElMessage.success('密码重置成功')
      handleResetPasswordDialogClose()
    })
  })
}

// 关闭重置密码弹窗
const handleResetPasswordDialogClose = () => {
  resetPasswordDialogVisible.value = false
  resetPasswordFormRef.value?.resetFields()
  currentResetPasswordUser.value = null
  Object.assign(resetPasswordForm, {
    password: '',
    password2: '',
  })
}

onMounted(() => {
  loadUsers()
})
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.users-page {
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

  .el-checkbox-group {
    display: flex;
    flex-direction: column;
    gap: $spacing-sm;
  }

  .el-checkbox {
    margin-right: 0;
  }
}

.pagination-area {
  display: flex;
  justify-content: center;
}
</style>
