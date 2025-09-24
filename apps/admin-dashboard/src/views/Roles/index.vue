<template>
  <div class="role-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>角色管理</h3>
          <el-button type="primary" @click="handleAddRole">
            创建角色
          </el-button>
        </div>
      </template>

      <el-table :data="roles" style="width: 100%" border>
        <el-table-column
          prop="name"
          label="角色名称"
          width="180"
          align="left"
        />
        <el-table-column
          prop="description"
          label="描述"
          min-width="200"
          align="left"
        />
        <el-table-column label="权限" min-width="350" align="left">
          <template #default="{ row }">
            <el-tag
              v-for="permission in row.permissions"
              :key="permission"
              size="small"
              type="info"
              style="margin-right: 6px; margin-bottom: 4px"
            >
              {{ getPermissionText(permission) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="200" align="left">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="handleEdit(row)"
              >编辑</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="handleEditPermissions(row)"
              >权限配置</el-button
            >
            <el-button
              type="text"
              size="small"
              style="color: #f56c6c"
              @click="handleDelete(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 创建角色弹窗 -->
    <el-dialog
      v-model="createDialogVisible"
      title="创建角色"
      width="500px"
      @close="handleCreateDialogClose"
    >
      <el-form
        ref="createFormRef"
        :model="createForm"
        :rules="createRules"
        label-width="80px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="createForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="createForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </el-form-item>
        <el-form-item label="权限配置" prop="permissions">
          <el-checkbox-group v-model="createForm.permissions">
            <el-checkbox label="dashboard">仪表盘</el-checkbox>
            <el-checkbox label="users">用户管理</el-checkbox>
            <el-checkbox label="roles">角色管理</el-checkbox>
            <el-checkbox label="audit">审计日志</el-checkbox>
            <el-checkbox label="settings">系统设置</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCreateDialogClose">取消</el-button>
        <el-button type="primary" @click="handleCreateRole">确定</el-button>
      </template>
    </el-dialog>

    <!-- 编辑角色弹窗 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑角色"
      width="500px"
      @close="handleEditDialogClose"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="80px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="editForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </el-form-item>
        <el-form-item label="权限配置" prop="permissions">
          <el-checkbox-group v-model="editForm.permissions">
            <el-checkbox label="dashboard">仪表盘</el-checkbox>
            <el-checkbox label="users">用户管理</el-checkbox>
            <el-checkbox label="roles">角色管理</el-checkbox>
            <el-checkbox label="audit">审计日志</el-checkbox>
            <el-checkbox label="settings">系统设置</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleEditDialogClose">取消</el-button>
        <el-button type="primary" @click="handleUpdateRole">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

interface Role {
  id: number
  name: string
  description: string
  permissions: string[]
}

interface CreateForm {
  name: string
  description: string
  permissions: string[]
}

interface EditForm {
  name: string
  description: string
  permissions: string[]
}

const roles = ref<Role[]>([])

// 弹窗控制
const createDialogVisible = ref(false)
const editDialogVisible = ref(false)

// 表单引用
const createFormRef = ref<FormInstance>()
const editFormRef = ref<FormInstance>()

// 表单数据
const createForm = reactive<CreateForm>({
  name: '',
  description: '',
  permissions: [],
})

const editForm = reactive<EditForm>({
  name: '',
  description: '',
  permissions: [],
})

const currentEditRole = ref<Role | null>(null)

// 表单验证规则
const createRules: FormRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    {
      min: 2,
      max: 20,
      message: '角色名称长度在 2 到 20 个字符',
      trigger: 'blur',
    },
  ],
  description: [{ required: true, message: '请输入角色描述', trigger: 'blur' }],
}

const editRules: FormRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    {
      min: 2,
      max: 20,
      message: '角色名称长度在 2 到 20 个字符',
      trigger: 'blur',
    },
  ],
  description: [{ required: true, message: '请输入角色描述', trigger: 'blur' }],
}

// 模拟角色数据
const mockRoles: Role[] = [
  {
    id: 1,
    name: '超级管理员',
    description: '拥有系统所有权限',
    permissions: ['dashboard', 'users', 'roles', 'audit', 'settings'],
  },
  {
    id: 2,
    name: '管理员',
    description: '拥有用户管理和审计查看权限',
    permissions: ['dashboard', 'users', 'audit'],
  },
  {
    id: 3,
    name: '操作员',
    description: '只能查看仪表盘',
    permissions: ['dashboard'],
  },
]

// 获取权限文本
const getPermissionText = (permission: string) => {
  const permissionMap: Record<string, string> = {
    dashboard: '仪表盘',
    users: '用户管理',
    roles: '角色管理',
    audit: '审计日志',
    settings: '系统设置',
  }
  return permissionMap[permission] || permission
}

// 加载角色数据
const loadRoles = () => {
  roles.value = mockRoles
}

// 添加角色
const handleAddRole = () => {
  createDialogVisible.value = true
}

// 编辑角色
const handleEdit = (role: Role) => {
  currentEditRole.value = role
  editForm.name = role.name
  editForm.description = role.description
  editForm.permissions = [...role.permissions]
  editDialogVisible.value = true
}

// 编辑权限（与编辑角色相同）
const handleEditPermissions = (role: Role) => {
  handleEdit(role)
}

// 删除角色
const handleDelete = async (role: Role) => {
  try {
    await ElMessageBox.confirm(`确定要删除角色 ${role.name} 吗？`, '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })

    const index = roles.value.findIndex(r => r.id === role.id)
    if (index > -1) {
      roles.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  } catch {
    ElMessage.info('已取消删除')
  }
}

// 创建角色
const handleCreateRole = async () => {
  if (!createFormRef.value) return

  try {
    const valid = await createFormRef.value.validate()
    if (!valid) return

    const newRole: Role = {
      id: Date.now(),
      name: createForm.name,
      description: createForm.description,
      permissions: [...createForm.permissions],
    }

    roles.value.push(newRole)
    ElMessage.success('创建角色成功')
    handleCreateDialogClose()
  } catch (error) {
    console.error('创建角色失败:', error)
  }
}

// 更新角色
const handleUpdateRole = async () => {
  if (!editFormRef.value || !currentEditRole.value) return

  try {
    const valid = await editFormRef.value.validate()
    if (!valid) return

    const roleIndex = roles.value.findIndex(
      r => r.id === currentEditRole.value!.id
    )
    if (roleIndex > -1) {
      const existingRole = roles.value[roleIndex]
      if (existingRole) {
        roles.value[roleIndex] = {
          id: existingRole.id,
          name: editForm.name,
          description: editForm.description,
          permissions: [...editForm.permissions],
        }
        ElMessage.success('更新角色成功')
        handleEditDialogClose()
      }
    }
  } catch (error) {
    console.error('更新角色失败:', error)
  }
}

// 关闭创建弹窗
const handleCreateDialogClose = () => {
  createDialogVisible.value = false
  createFormRef.value?.resetFields()
  Object.assign(createForm, {
    name: '',
    description: '',
    permissions: [],
  })
}

// 关闭编辑弹窗
const handleEditDialogClose = () => {
  editDialogVisible.value = false
  editFormRef.value?.resetFields()
  currentEditRole.value = null
  Object.assign(editForm, {
    name: '',
    description: '',
    permissions: [],
  })
}

onMounted(() => {
  loadRoles()
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables';
@import '@/styles/mixins';

.role-management {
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
