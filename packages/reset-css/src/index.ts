/**
 * @ai/reset-css
 * Modern CSS reset and normalize styles for consistent cross-browser rendering
 */

// CSS文件路径导出，供应用程序导入使用
export const resetCssPath = './reset.css'
export const normalizeCssPath = './normalize.css'

// 样式类型定义
export interface ResetCssOptions {
  /** 是否使用现代reset样式 */
  useReset?: boolean
  /** 是否使用normalize样式 */
  useNormalize?: boolean
}

// 默认配置
export const defaultOptions: ResetCssOptions = {
  useReset: true,
  useNormalize: false,
}

// 工具函数：获取推荐的样式配置
export const getRecommendedConfig = (
  type: 'modern' | 'compatible' = 'modern'
): ResetCssOptions => {
  switch (type) {
    case 'modern':
      return {
        useReset: true,
        useNormalize: false,
      }
    case 'compatible':
      return {
        useReset: false,
        useNormalize: true,
      }
    default:
      return defaultOptions
  }
}

// 样式说明
export const styleDescriptions = {
  reset: {
    name: 'Modern CSS Reset',
    description: '现代化的CSS重置样式，移除所有默认样式，提供干净的起点',
    features: [
      '完全移除默认margin和padding',
      '统一box-sizing为border-box',
      '优化字体渲染',
      '响应式图片处理',
      '无障碍访问优化',
      '支持用户偏好设置（如减少动画）',
    ],
    useCase: '适用于需要完全自定义样式的现代Web应用',
  },
  normalize: {
    name: 'Modern Normalize',
    description:
      '基于normalize.css的现代化版本，保留有用的默认样式并确保跨浏览器一致性',
    features: [
      '保留有用的默认样式',
      '修复浏览器差异',
      '改进表单元素样式',
      '优化排版显示',
      '现代字体栈',
    ],
    useCase: '适用于需要保留部分浏览器默认样式的项目',
  },
}

// 版本信息
export const version = '1.0.0'

// 导出所有内容
export default {
  resetCssPath,
  normalizeCssPath,
  defaultOptions,
  getRecommendedConfig,
  styleDescriptions,
  version,
}
