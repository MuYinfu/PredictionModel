<template>
  <div class="users-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>用户管理</h3>
          <el-button type="primary" @click="handleAddUser">
            添加用户
          </el-button>
        </div>
      </template>

      <!-- 用户表格 -->
      <el-table :data="users" style="width: 100%" border>
        <el-table-column prop="id" label="用户ID" width="120" align="left" />
        <el-table-column prop="username" label="用户名" width="180" />
        <el-table-column prop="role" label="角色" width="150">
          <template #default="scope">
            <el-tag
              :type="scope.row.role === 'super_admin' ? 'danger' : 'primary'"
              size="small"
            >
              {{ getRoleText(scope.row.role) }}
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
              :type="scope.row.status === 'active' ? 'success' : 'info'"
              size="small"
            >
              {{ scope.row.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="left" min-width="200">
          <template #default="scope">
            <el-button type="text" size="small" @click="handleEdit(scope.row)">
              编辑
            </el-button>
            <el-button
              type="text"
              size="small"
              @click="handleEditPermissions(scope.row)"
            >
              权限配置
            </el-button>
            <el-button
              type="text"
              size="small"
              style="color: #f56c6c"
              @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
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

        <el-form-item label="角色" prop="role">
          <el-radio-group v-model="createForm.role">
            <el-radio value="super_admin">超级管理员</el-radio>
            <el-radio value="admin">管理员</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="访问权限">
          <el-checkbox-group v-model="createForm.permissions">
            <el-checkbox value="dashboard">仪表盘</el-checkbox>
            <el-checkbox value="users">用户管理</el-checkbox>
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
      title="编辑"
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
            <el-radio value="super_admin">超级管理员</el-radio>
            <el-radio value="admin">管理员</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="访问权限">
          <el-checkbox-group v-model="editForm.permissions">
            <el-checkbox value="dashboard">仪表盘</el-checkbox>
            <el-checkbox value="users">用户管理</el-checkbox>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

interface User {
  id: number
  username: string
  role: 'super_admin' | 'admin'
  status: 'active' | 'inactive'
  permissions: string[]
}

interface CreateForm {
  username: string
  password: string
  role: 'super_admin' | 'admin'
  permissions: string[]
}

interface EditForm {
  username: string
  role: 'super_admin' | 'admin'
  permissions: string[]
}

const users = ref<User[]>([])

// 弹窗控制
const createDialogVisible = ref(false)
const editDialogVisible = ref(false)

// 表单引用
const createFormRef = ref<FormInstance>()
const editFormRef = ref<FormInstance>()

// 表单数据
const createForm = reactive<CreateForm>({
  username: '',
  password: '',
  role: 'admin',
  permissions: [],
})

const editForm = reactive<EditForm>({
  username: '',
  role: 'admin',
  permissions: [],
})

const currentEditUser = ref<User | null>(null)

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
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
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
}

// 模拟用户数据
const mockUsers: User[] = [
  {
    id: 123456,
    username: 'admin',
    role: 'super_admin',
    status: 'active',
    permissions: ['dashboard', 'users'],
  },
  {
    id: 123456,
    username: 'lijun',
    role: 'admin',
    status: 'active',
    permissions: ['dashboard'],
  },
  {
    id: 123456,
    username: 'jiangbaoshi',
    role: 'admin',
    status: 'active',
    permissions: ['dashboard', 'users'],
  },
]

// 获取角色文本
const getRoleText = (role: string) => {
  const roleMap: Record<string, string> = {
    super_admin: '超级管理员',
    admin: '管理员',
  }
  return roleMap[role] || role
}

// 加载用户数据
const loadUsers = () => {
  users.value = mockUsers
}

// 添加用户
const handleAddUser = () => {
  createDialogVisible.value = true
}

// 编辑用户
const handleEdit = (user: User) => {
  currentEditUser.value = user
  editForm.username = user.username
  editForm.role = user.role
  editForm.permissions = [...user.permissions]
  editDialogVisible.value = true
}

// 编辑权限（与编辑用户相同）
const handleEditPermissions = (user: User) => {
  handleEdit(user)
}

// 删除用户
const handleDelete = async (user: User) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 ${user.username} 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    const index = users.value.findIndex(u => u.id === user.id)
    if (index > -1) {
      users.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  } catch {
    ElMessage.info('已取消删除')
  }
}

// 创建用户
const handleCreateUser = async () => {
  if (!createFormRef.value) return

  try {
    const valid = await createFormRef.value.validate()
    if (!valid) return

    const newUser: User = {
      id: Date.now(),
      username: createForm.username,
      role: createForm.role,
      status: 'active',
      permissions: [...createForm.permissions],
    }

    users.value.push(newUser)
    ElMessage.success('创建用户成功')
    handleCreateDialogClose()
  } catch (error) {
    console.error('创建用户失败:', error)
  }
}

// 更新用户
const handleUpdateUser = async () => {
  if (!editFormRef.value || !currentEditUser.value) return

  try {
    const valid = await editFormRef.value.validate()
    if (!valid) return

    const userIndex = users.value.findIndex(
      u => u.id === currentEditUser.value!.id
    )
    if (userIndex > -1) {
      const existingUser = users.value[userIndex]
      if (existingUser) {
        users.value[userIndex] = {
          id: existingUser.id,
          username: editForm.username,
          role: editForm.role,
          status: existingUser.status,
          permissions: [...editForm.permissions],
        }
        ElMessage.success('更新用户成功')
        handleEditDialogClose()
      }
    }
  } catch (error) {
    console.error('更新用户失败:', error)
  }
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

onMounted(() => {
  loadUsers()
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables';
@import '@/styles/mixins';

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

:deep(.el-dialog) {
  border-radius: $border-radius-base * 2;

  .el-dialog__header {
    padding: $spacing-xl $spacing-xl $spacing-md;
    border-bottom: 1px solid $border-color-light;
  }

  .el-dialog__body {
    padding: $spacing-xl;
  }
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
</style>
