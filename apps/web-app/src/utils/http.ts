import {
  createRequest,
  type AxiosResponse,
  type ResponseData,
} from '@ai/request'
import { localStorage } from '@ai/cache'
import router from '@/router'
import { ElMessage } from 'element-plus'

/**
 * 创建自定义HTTP实例，集成authManager
 * 使用@ai/request的回调机制实现自定义认证和错误处理
 */

// 创建http实例，使用回调配置
const http: ReturnType<typeof createRequest> = createRequest({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/',
  timeout: 10000,

  // 自定义获取token的方法
  getToken: () => localStorage.get('token'),

  // 自定义token设置（可以添加更多逻辑，如token格式化等）
  onSetToken: (config, token) => {
    if (token) {
      // 使用Authorization头部进行认证
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },

  // 请求开始时的回调（显示loading）
  onRequestStart: config => {
    if (config.showLoading) {
      // 这里可以触发全局loading状态
      console.log('请求开始，显示loading...')
      // 例如：store.commit('setLoading', true);
    }
  },

  // 请求结束时的回调（隐藏loading）
  onRequestEnd: config => {
    if (config.showLoading) {
      // 这里可以隐藏全局loading状态
      console.log('请求结束，隐藏loading...')
      // 例如：store.commit('setLoading', false);
    }
  },

  // 响应成功时的回调（可以添加全局的成功处理逻辑）
  onResponseSuccess: <T>(
    response: AxiosResponse<ResponseData<T>>
  ): T | undefined => {
    // 可以在这里添加全局的响应处理逻辑
    // 例如：记录日志、统计等
    // console.log('请求成功:', response.config)
    // console.log('响应数据:', response)
    // 处理blob类型响应（文件下载）
    if (response.status === 200 && response.config.responseType === 'blob') {
      // 对于blob类型，直接返回undefined让默认处理器处理
      return undefined
    }

    // 处理普通JSON响应
    if (
      response.status === 200 &&
      response.data &&
      typeof response.data === 'object' &&
      'code' in response.data &&
      (response.data.code === 200 || response.data.code === 0)
    ) {
      if ((response.data as ResponseData<T>).data) {
        return (response.data as ResponseData<T>).data
      } else {
        return {} as T
      }
    } else if (
      response.data &&
      typeof response.data === 'object' &&
      'message' in response.data
    ) {
      ElMessage.error((response.data as ResponseData<T>).message)
    } else if (
      response.status === 200 &&
      response.config.responseType === 'stream'
    ) {
      return response.data
    }

    // 返回undefined表示使用默认处理
    return undefined
  },

  // 自定义错误处理
  onResponseError: (error: unknown) => {
    // 处理401未授权错误
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number } }
      if (axiosError.response?.status === 401) {
        // 清除登录状态
        localStorage.remove('token')
        // 重定向到登录页
        router.push('/login')
      }
    }
    return Promise.reject(error)
  },
})

// HttpRequest类现在已经包含patch方法

export default http
