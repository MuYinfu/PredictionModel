<template>
  <div class="login">
    <div class="logo">
      <img src="../../assets/image/logo.svg" />
    </div>

    <div class="form">
      <div class="title">账号登录</div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @submit.prevent="handleLogin"
      >
        <el-form-item prop="username" class="form-item">
          <el-input
            v-model="loginForm.username"
            placeholder="system"
            size="large"
            class="custom-input"
          >
            <template #prefix>
              <div class="input-icon user">
                <img src="../../assets/image/user.png" alt="" />
              </div>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item prop="password" class="form-item">
          <el-input
            ref="passwordInputRef"
            v-model="loginForm.password"
            :type="passwordType"
            placeholder="请输入密码"
            size="large"
            class="custom-input"
            @keyup.enter="handleLogin"
          >
            <template #prefix>
              <div class="input-icon password">
                <img src="../../assets/image/password.png" alt="" />
              </div>
            </template>

            <template #suffix>
              <div class="input-icon e">
                <img
                  v-if="passwordType === 'password'"
                  src="../../assets/image/e.png"
                  alt=""
                  @click="togglePasswordVisibility"
                />
                <img
                  v-if="passwordType === 'text'"
                  src="../../assets/image/e2.png"
                  alt=""
                  @click="togglePasswordVisibility"
                />
              </div>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item class="form-item">
          <el-button
            type="primary"
            size="large"
            class="login-button"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick } from 'vue'
import { login } from '@/api/auth'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const router = useRouter()

const userStore = useUserStore()
// 表单引用
const loginFormRef = ref<FormInstance>()
const passwordInputRef = ref()

// 加载状态
const loading = ref(false)

// 表单数据
const loginForm = reactive({
  username: 'qin_admin',
  password: '123',
})

let passwordType = ref('password')

// 密码显示切换方法
const togglePasswordVisibility = async () => {
  // 通过ref获取密码输入框的input元素
  const passwordInputElement = passwordInputRef.value?.input as HTMLInputElement

  if (!passwordInputElement) return

  // 确保输入框处于聚焦状态，这样才能准确获取光标位置
  passwordInputElement.focus()

  // 保存当前光标位置
  const cursorPosition = passwordInputElement.selectionStart || 0

  // 切换密码类型
  passwordType.value = passwordType.value === 'password' ? 'text' : 'password'

  // 等待DOM更新
  await nextTick()

  // 使用setTimeout确保DOM完全更新后再设置光标位置
  setTimeout(() => {
    const newPasswordInputElement = passwordInputRef.value
      ?.input as HTMLInputElement

    if (newPasswordInputElement) {
      // 聚焦并设置光标位置
      newPasswordInputElement.focus()
      newPasswordInputElement.setSelectionRange(cursorPosition, cursorPosition)
    }
  }, 0)
}

// 表单验证规则
const loginRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    {
      min: 2,
      max: 20,
      message: '用户名长度在 2 到 20 个字符',
      trigger: 'blur',
    },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    // {
    //   min: 6,
    //   max: 20,
    //   message: '密码长度在 6 到 20 个字符',
    //   trigger: 'blur',
    // },
  ],
}

// 登录处理函数
const handleLogin = () => {
  if (!loginFormRef.value) return

  loginFormRef.value.validate((valid: boolean) => {
    if (valid) {
      loading.value = true

      login(loginForm)
        .then(res => {
          userStore.login({
            token: res.token,
            username: res.username,
            role_name: res.role_name,
            role_id: res.role_id,
            node_ids: res.node_ids,
          })
          ElMessage.success('登录成功！')
          // 跳转到仪表盘
          router.push('/')
        })
        .finally(() => {
          loading.value = false
        })
    }
  })
}
</script>
<style scoped lang="scss">
.login {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  flex-direction: column;
  background: #f5f5f5;

  .logo {
    width: 102px;
    height: 40px;
    margin-bottom: 27px;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  .form {
    width: 435px;
    background: #ffffff;
    box-shadow: 0px 0px 18px 2px rgba(153, 153, 153, 0.1);
    border-radius: 20px;
    border: 1px solid #dddddd;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px 38px 50px;
    box-sizing: border-box;

    .title {
      font-weight: 500;
      font-size: 15px;
      color: #111111;
      margin-bottom: 24px;
    }

    .login-form {
      width: 100%;
      max-width: 360px;

      .form-item {
        margin-bottom: 21px;

        &:last-child {
          margin-bottom: 0;
          margin-top: 10px;
        }

        :deep(.el-form-item__content) {
          margin-left: 0 !important;
        }

        :deep(.el-form-item__error) {
          padding-top: 4px;
        }

        .user {
          width: 15px;
        }

        .password {
          width: 14px;
        }

        .e {
          width: 22px;
          cursor: pointer;
        }
      }

      .custom-input {
        height: 50px;

        :deep(.el-input__wrapper) {
          border-radius: 8px;
          border: 1px solid #dddddd;
          box-shadow: none;
          padding: 0 15px;
          background: #ffffff;
          transition: all 0.3s ease;

          &:hover {
            border-color: #536af5;
          }

          &.is-focus {
            border-color: #536af5;
          }

          // 验证失败状态
          &.is-error {
            border-color: #e63946 !important;

            &:hover {
              border-color: #e63946 !important;
            }

            &.is-focus {
              border-color: #e63946 !important;
            }
          }
        }

        :deep(.el-input__inner) {
          height: 46px;
          line-height: 46px;
          font-size: 14px;
          color: #333333;
          font-weight: 400;

          &::placeholder {
            color: #999999;
            font-weight: 400;
          }
        }

        // 密码输入框特殊样式
        &:has(.el-input--password) {
          :deep(.el-input__wrapper) {
            border-color: #dddddd;

            &:hover {
              border-color: #536af5;
            }

            &.is-focus {
              border-color: #536af5;
            }

            // 密码框验证失败状态
            &.is-error {
              border-color: #e63946 !important;

              &:hover {
                border-color: #e63946 !important;
              }

              &.is-focus {
                border-color: #e63946 !important;
              }
            }
          }

          .input-icon {
            color: #999999;
          }
        }
      }

      // 表单项验证失败状态
      .form-item {
        &.is-error {
          .custom-input {
            :deep(.el-input__wrapper) {
              border-color: #e63946 !important;

              &:hover {
                border-color: #e63946 !important;
              }

              &.is-focus {
                border-color: #e63946 !important;
              }
            }
          }
        }

        :deep(.el-form-item__error) {
          font-size: 12px;
          padding-top: 4px;
        }
      }

      .login-button {
        width: 100%;
        height: 44px;
        background: #546bf6;
        border-radius: 8px;
        border: none;
        font-weight: 400;
        font-size: 14px;
        color: #ffffff;
        cursor: pointer;
      }
    }
  }
}
</style>
