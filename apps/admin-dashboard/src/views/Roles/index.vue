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

      <el-table v-loading="loading" :data="roles" style="width: 100%" border>
        <el-table-column
          prop="name"
          label="角色名称"
          min-width="180"
          align="left"
        />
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

      <!-- 分页 -->
      <div class="pagination-wrapper">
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
        <el-form-item label="权限配置" prop="node_ids">
          <div class="permission-assignment">
            <div class="permission-section">
              <h4 class="section-title">用户管理</h4>
              <div class="permission-options">
                <el-checkbox
                  v-model="createForm.node_ids"
                  :value="11"
                  class="permission-item"
                >
                  创建用户
                </el-checkbox>
                <el-checkbox
                  v-model="createForm.node_ids"
                  :value="12"
                  class="permission-item"
                >
                  禁用/启用
                </el-checkbox>
                <el-checkbox
                  v-model="createForm.node_ids"
                  :value="13"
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
                  v-model="createForm.node_ids"
                  :value="21"
                  class="permission-item"
                >
                  创建角色
                </el-checkbox>
                <el-checkbox
                  v-model="createForm.node_ids"
                  :value="22"
                  class="permission-item"
                >
                  分配权限
                </el-checkbox>
                <el-checkbox
                  v-model="createForm.node_ids"
                  :value="77"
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
                  v-model="createForm.node_ids"
                  :value="31"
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
              v-model="permissionForm.node_ids"
              :value="11"
              class="permission-item"
            >
              创建用户
            </el-checkbox>
            <el-checkbox
              v-model="permissionForm.node_ids"
              :value="12"
              class="permission-item"
            >
              禁用/启用
            </el-checkbox>
            <el-checkbox
              v-model="permissionForm.node_ids"
              :value="13"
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
              v-model="permissionForm.node_ids"
              :value="21"
              class="permission-item"
            >
              创建角色
            </el-checkbox>
            <el-checkbox
              v-model="permissionForm.node_ids"
              :value="22"
              class="permission-item"
            >
              分配权限
            </el-checkbox>
            <el-checkbox
              v-model="permissionForm.node_ids"
              :value="77"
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
              v-model="permissionForm.node_ids"
              :value="31"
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
import {
  roleList,
  roleSave,
  roleAdd,
  roleUpdate,
  getRoleDetail,
} from '@/api/role'
import type {
  Role,
  AddRoleReq,
  SaveRoleReq,
  UpdateRoleReq,
  RoleListParams,
} from '@/types/role'

interface CreateForm {
  name: string
  node_ids: number[]
}

interface EditForm {
  name: string
}

interface PermissionForm {
  node_ids: number[]
}

const roles = ref<Role[]>([])
const loading = ref(false)
const total = ref(0)

// 分页参数
const pagination = reactive({
  page: 1,
  page_size: 10,
})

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
  node_ids: [],
})

const editForm = reactive<EditForm>({
  name: '',
})

const permissionForm = reactive<PermissionForm>({
  node_ids: [],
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

// 加载角色数据
const loadRoles = () => {
  loading.value = true

  const params: RoleListParams = {
    page: pagination.page,
    page_size: pagination.page_size,
  }
  roleList(params)
    .then(res => {
      roles.value = res.list

      total.value = res.num || (roles.value ? roles.value.length : 0)
    })
    .finally(() => {
      loading.value = false
    })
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
const handleAssignPermissions = async (role: Role) => {
  currentPermissionRole.value = role
  permissionDialogVisible.value = true

  // 调用API获取角色详情，包含权限节点
  try {
    const roleDetail = await getRoleDetail({ id: role.id })
    permissionForm.node_ids = [...(roleDetail.node_ids || [])]
  } catch (error) {
    console.error('获取角色详情失败:', error)
    ElMessage.error('获取角色权限信息失败')
    // 如果API调用失败，使用空数组作为默认值
    permissionForm.node_ids = []
  }
}

// 创建角色
const handleCreateRole = async () => {
  if (!createFormRef.value) return
  createFormRef.value.validate(valid => {
    if (valid) {
      const addRoleReq: AddRoleReq = {
        name: createForm.name,
        node_ids: [...createForm.node_ids],
      }

      roleAdd(addRoleReq).then(() => {
        ElMessage.success('创建角色成功')
        handleCreateDialogClose()
        loadRoles()
      })
    }
  })
}

// 更新角色名称
const handleUpdateRoleName = async () => {
  if (!editFormRef.value || !currentEditRole.value) return

  const roleToUpdate = currentEditRole.value
  editFormRef.value.validate(valid => {
    if (valid) {
      const saveData: SaveRoleReq = {
        id: roleToUpdate.id,
        name: editForm.name,
      }
      roleSave(saveData).then(() => {
        ElMessage.success('更新角色名称成功')
        handleEditDialogClose()
        loadRoles()
      })
    }
  })
}

// 更新权限
const handleUpdatePermissions = async () => {
  if (!currentPermissionRole.value) return
  const updateRoleReq: UpdateRoleReq = {
    id: currentPermissionRole.value.id,
    node_ids: [...permissionForm.node_ids],
  }
  roleUpdate(updateRoleReq).then(() => {
    ElMessage.success('更新权限成功')
    handlePermissionDialogClose()
  })
}

// 关闭创建弹窗
const handleCreateDialogClose = () => {
  createDialogVisible.value = false
  createFormRef.value?.resetFields()
  Object.assign(createForm, {
    name: '',
    node_ids: [],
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
    node_ids: [],
  })
}

// 分页大小改变
const handleSizeChange = (size: number) => {
  pagination.page_size = size
  pagination.page = 1
  loadRoles()
}

// 当前页改变
const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadRoles()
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

  .pagination-wrapper {
    @include pagination-style;
    margin-top: 16px;
    display: flex;
    justify-content: center;
  }
}

.permission-assignment {
  padding: 0;
  padding-top: 8px;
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
