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
            <el-button type="text" size="small" @click="handleEditRole(row)"
              >编辑</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="handleAssignPermissions(row)"
              >分配权限</el-button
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
          <div class="permission-assignment">
            <div class="permission-section">
              <h4 class="section-title">用户管理</h4>
              <div class="permission-options">
                <el-checkbox
                  v-model="createForm.permissions"
                  value="users:create"
                  class="permission-item"
                >
                  创建用户
                </el-checkbox>
                <el-checkbox
                  v-model="createForm.permissions"
                  value="users:edit"
                  class="permission-item"
                >
                  禁用/启用
                </el-checkbox>
                <el-checkbox
                  v-model="createForm.permissions"
                  value="users:delete"
                  class="permission-item"
                >
                  删除
                </el-checkbox>
              </div>
            </div>
            <div class="permission-section">
              <h4 class="section-title">角色管理</h4>
              <div class="permission-options">
                <el-checkbox
                  v-model="createForm.permissions"
                  value="roles:create"
                  class="permission-item"
                >
                  创建角色
                </el-checkbox>
                <el-checkbox
                  v-model="createForm.permissions"
                  value="roles:assign"
                  class="permission-item"
                >
                  分配权限
                </el-checkbox>
                <el-checkbox
                  v-model="createForm.permissions"
                  value="roles:edit"
                  class="permission-item"
                >
                  编辑
                </el-checkbox>
              </div>
            </div>

            <div class="permission-section">
              <h4 class="section-title">审计日志</h4>
              <div class="permission-options">
                <el-checkbox
                  v-model="createForm.permissions"
                  value="audit:view"
                  class="permission-item"
                >
                  查看日志
                </el-checkbox>
              </div>
            </div>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCreateDialogClose">取消</el-button>
        <el-button type="primary" @click="handleCreateRole">确定</el-button>
      </template>
    </el-dialog>

    <!-- 编辑角色名称弹窗 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑角色"
      width="400px"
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
      </el-form>
      <template #footer>
        <el-button @click="handleEditDialogClose">取消</el-button>
        <el-button type="primary" @click="handleUpdateRoleName">确定</el-button>
      </template>
    </el-dialog>

    <!-- 分配权限弹窗 -->
    <el-dialog
      v-model="permissionDialogVisible"
      title="分配权限"
      width="400px"
      @close="handlePermissionDialogClose"
    >
      <div class="permission-assignment">
        <div class="permission-section">
          <h4 class="section-title">用户管理</h4>
          <div class="permission-options">
            <el-checkbox
              v-model="permissionForm.permissions"
              value="users:create"
              class="permission-item"
            >
              创建用户
            </el-checkbox>
            <el-checkbox
              v-model="permissionForm.permissions"
              value="users:edit"
              class="permission-item"
            >
              禁用/启用
            </el-checkbox>
            <el-checkbox
              v-model="permissionForm.permissions"
              value="users:delete"
              class="permission-item"
            >
              删除
            </el-checkbox>
          </div>
        </div>

        <div class="permission-section">
          <h4 class="section-title">角色管理</h4>
          <div class="permission-options">
            <el-checkbox
              v-model="permissionForm.permissions"
              value="roles:create"
              class="permission-item"
            >
              创建角色
            </el-checkbox>
            <el-checkbox
              v-model="permissionForm.permissions"
              value="roles:assign"
              class="permission-item"
            >
              分配权限
            </el-checkbox>
            <el-checkbox
              v-model="permissionForm.permissions"
              value="roles:edit"
              class="permission-item"
            >
              编辑
            </el-checkbox>
          </div>
        </div>

        <div class="permission-section">
          <h4 class="section-title">审计日志</h4>
          <div class="permission-options">
            <el-checkbox
              v-model="permissionForm.permissions"
              value="audit:view"
              class="permission-item"
            >
              查看日志
            </el-checkbox>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="handlePermissionDialogClose">取消</el-button>
        <el-button type="primary" @click="handleUpdatePermissions"
          >确定</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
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
}

interface PermissionForm {
  permissions: string[]
}

const roles = ref<Role[]>([])

// 弹窗控制
const createDialogVisible = ref(false)
const editDialogVisible = ref(false)
const permissionDialogVisible = ref(false)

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
})

const permissionForm = reactive<PermissionForm>({
  permissions: [],
})

const currentEditRole = ref<Role | null>(null)
const currentPermissionRole = ref<Role | null>(null)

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
}

// 模拟角色数据
const mockRoles: Role[] = [
  {
    id: 1,
    name: '超级管理员',
    description: '拥有系统所有权限',
    permissions: [
      'users:create',
      'users:edit',
      'users:delete',
      'roles:create',
      'roles:assign',
      'roles:edit',
      'audit:view',
    ],
  },
  {
    id: 2,
    name: '管理员',
    description: '拥有用户和角色管理权限',
    permissions: [
      'users:create',
      'users:edit',
      'roles:create',
      'roles:assign',
      'audit:view',
    ],
  },
  {
    id: 3,
    name: '普通用户',
    description: '只能查看用户信息',
    permissions: [],
  },
]

// 获取权限文本
const getPermissionText = (permission: string) => {
  const permissionMap: Record<string, string> = {
    'users:create': '创建用户',
    'users:edit': '禁用/启用',
    'users:delete': '删除',
    'roles:create': '创建角色',
    'roles:assign': '分配权限',
    'roles:edit': '编辑',
    'audit:view': '查看日志',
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

// 编辑角色名称
const handleEditRole = (role: Role) => {
  currentEditRole.value = role
  editForm.name = role.name
  editDialogVisible.value = true
}

// 分配权限
const handleAssignPermissions = (role: Role) => {
  currentPermissionRole.value = role
  permissionForm.permissions = [...role.permissions]
  permissionDialogVisible.value = true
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

// 更新角色名称
const handleUpdateRoleName = async () => {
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
          ...existingRole,
          name: editForm.name,
        }
        ElMessage.success('更新角色名称成功')
        handleEditDialogClose()
      }
    }
  } catch (error) {
    console.error('更新角色名称失败:', error)
  }
}

// 更新权限
const handleUpdatePermissions = async () => {
  if (!currentPermissionRole.value) return

  try {
    const roleIndex = roles.value.findIndex(
      r => r.id === currentPermissionRole.value!.id
    )
    if (roleIndex > -1) {
      const existingRole = roles.value[roleIndex]
      if (existingRole) {
        roles.value[roleIndex] = {
          ...existingRole,
          permissions: [...permissionForm.permissions],
        }
        ElMessage.success('更新权限成功')
        handlePermissionDialogClose()
      }
    }
  } catch (error) {
    console.error('更新权限失败:', error)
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
  })
}

// 关闭权限分配弹窗
const handlePermissionDialogClose = () => {
  permissionDialogVisible.value = false
  currentPermissionRole.value = null
  Object.assign(permissionForm, {
    permissions: [],
  })
}

onMounted(() => {
  loadRoles()
})
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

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

.permission-assignment {
  padding: 0;
}

.permission-section {
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
}

.section-title {
  margin: 0 0 16px 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.permission-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.permission-item {
  margin: 0 !important;
  padding-left: 16px;

  :deep(.el-checkbox__label) {
    font-size: 14px;
    color: #606266;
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
</style>
