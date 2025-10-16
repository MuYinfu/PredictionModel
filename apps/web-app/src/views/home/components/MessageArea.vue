<template>
  <div class="middle">
    <div class="middle-content">
      <!-- 消息区 -->
      <div class="message-area">
        <!-- 文件识别区域 -->
        <div
          v-if="showFileUpload && uploadedFiles.length > 0"
          class="file-identify"
        >
          <div class="identify-text">仅识别附件中的文字</div>
          <div class="file-list">
            <div v-for="file in uploadedFiles" :key="file.id" class="file-item">
              <div class="file-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                  />
                  <polyline points="14,2 14,8 20,8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10,9 9,9 8,9" />
                </svg>
              </div>
              <div class="file-info">
                <div class="file-name">{{ file.original_name }}</div>
                <div class="file-size" :class="{ error: file.error_message }">
                  {{
                    file.error_message
                      ? file.error_message || '上传失败'
                      : `${formatFileSize(file.file_size)}`
                  }}
                </div>
              </div>
              <div
                class="close"
                :class="{ 'always-visible': file.error_message }"
                @click="removeFile(file.id)"
              >
                <img
                  v-if="file.error_message"
                  src="../../../assets/image/close-error.png"
                  alt=""
                />
                <img v-else src="../../../assets/image/close.png" alt="" />
              </div>
            </div>
          </div>
        </div>

        <!-- 输入框 -->
        <div class="input-box">
          <textarea
            v-model="inputContent"
            placeholder="给Nami发送消息"
            rows="2"
            @keydown="handleKeyDown"
          ></textarea>
        </div>

        <!-- 底部按钮区 -->
        <div class="bottom-actions display-flex justify-content-between">
          <el-tooltip placement="top">
            <template #content> 先思考后回答，解决推理问题</template>
            <div
              class="think-btn display-flex align-items-center justify-content-center"
              :class="{ selected: isThinkingActive }"
              @click="toggleThinking"
            >
              <div class="display-flex align-items-center">
                <div class="icon">
                  <img
                    v-if="isThinkingActive"
                    src="../../../assets/image/sdsk-a.png"
                    alt=""
                  />
                  <img v-else src="../../../assets/image/sdsk.png" alt="" />
                </div>
                <div>深度思考</div>
              </div>
            </div>
          </el-tooltip>

          <div class="display-flex align-items-center">
            <!-- 文件上传 -->
            <el-tooltip v-if="showFileUpload" placement="top">
              <template #content>
                上传附件（仅识别文字） 最多50个，每个100MB，支持各类文档和图片
              </template>
              <div class="at" @click="triggerFileUpload">
                <img src="../../../assets/image/aite.png" alt="" />
                <input
                  ref="fileInput"
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.gif"
                  style="display: none"
                  @change="handleFileUpload"
                />
              </div>
            </el-tooltip>

            <!-- 消息发送/终止 -->
            <div class="send-btn" @click="handleSendOrStop">
              <!-- AI正在回复时显示终止按钮 -->
              <el-tooltip v-if="props.isStreaming" placement="top">
                <template #content>终止对话</template>
                <div class="stop-btn">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <rect x="6" y="6" width="12" height="12" rx="2" ry="2" />
                  </svg>
                </div>
              </el-tooltip>
              <!-- 未加载时显示发送按钮 -->
              <template v-else>
                <el-tooltip
                  v-if="!inputContent.length || hasErrorFiles"
                  placement="top"
                >
                  <template #content>
                    {{
                      hasErrorFiles ? '请删除异常文件再发送' : '请输入你的问题'
                    }}
                  </template>
                  <div>
                    <img src="../../../assets/image/shangchuan.png" alt="" />
                  </div>
                </el-tooltip>
                <img
                  v-else
                  src="../../../assets/image/shangchuan-a.png"
                  alt=""
                />
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { uploadFiles } from '@/api/chat'
import type { ChatFile } from '@/types/chat'

// 文件接口定义
interface UploadedFile {
  id: string
  original_name: string // 原始文件名
  saved_name?: string // 保存的文件名
  save_path?: string // 上传后的文件路径
  file_size: number // 文件大小
  content_type: string // 文件类型
  error_message?: string // 上传错误信息，存在则表示上传失败
  originalFile?: File // 前端使用的原始文件对象
}

// Props
const props = defineProps<{
  showFileUpload?: boolean
  isLoading?: boolean
  isStreaming?: boolean
}>()

// Emits
const emit = defineEmits<{
  sendMessage: [message: string, files?: ChatFile[], think?: number]
  stopMessage: []
}>()

// 移除聊天功能，现在由ChatContainer组件单独处理

// 响应式数据
const inputContent = ref('')
const isThinkingActive = ref(false)
const fileInput = ref<HTMLInputElement>()
const uploadedFiles = ref<UploadedFile[]>([])

// 计算属性
const hasErrorFiles = computed(() => {
  return uploadedFiles.value.some(file => file.error_message)
})

// 方法
const toggleThinking = () => {
  isThinkingActive.value = !isThinkingActive.value
}

const triggerFileUpload = () => {
  fileInput.value?.click()
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    const fileArray = Array.from(files)

    // 添加文件到列表（先显示上传中状态）
    const newFiles: UploadedFile[] = []
    for (const file of fileArray) {
      const fileId =
        Date.now().toString() + Math.random().toString(36).substr(2, 9)
      const newFile: UploadedFile = {
        id: fileId,
        original_name: file.name,
        file_size: file.size,
        content_type: file.type,
        originalFile: file,
      }
      uploadedFiles.value.push(newFile)
      newFiles.push(newFile)
    }

    // 调用真实的上传API
    try {
      const uploadResponse = await uploadFiles(fileArray)

      // 更新文件列表，处理上传结果
      uploadResponse.uploads.forEach((uploadedFile, index) => {
        if (newFiles[index]) {
          if (uploadedFile.error_message) {
            // 如果有错误信息，设置错误信息
            newFiles[index].error_message = uploadedFile.error_message
          } else {
            // 上传成功，更新文件信息
            newFiles[index].saved_name = uploadedFile.saved_name
            newFiles[index].save_path = uploadedFile.save_path
            newFiles[index].file_size = uploadedFile.file_size
            newFiles[index].content_type = uploadedFile.content_type
          }
        }
      })

      console.log('文件上传处理完成:', uploadResponse)
    } catch (error) {
      console.error('文件上传失败:', error)
      // 标记所有文件为错误状态
      newFiles.forEach(file => {
        file.error_message = '网络错误或服务器异常'
      })
    }

    // 清空input
    if (target) {
      target.value = ''
    }
  }
}

const removeFile = (fileId: string) => {
  uploadedFiles.value = uploadedFiles.value.filter(file => file.id !== fileId)
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (props.isStreaming) {
    return
  }
  // 按回车键发送消息（不按Shift键）
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault() // 阻止默认的换行行为
    sendMessage()
  }
}

const handleSendOrStop = () => {
  if (props.isStreaming) {
    // 如果AI正在回复，发送停止事件
    emit('stopMessage')
  } else {
    // 如果AI未在回复，发送消息
    sendMessage()
  }
}

const sendMessage = () => {
  // 如果有错误文件，不允许发送
  if (hasErrorFiles.value) {
    return
  }

  const messageContent = inputContent.value.trim()
  const attachedFiles = uploadedFiles.value.filter(file => !file.error_message)

  // 将本地文件结构映射为 ChatFile，仅保留上传成功的文件
  const chatFiles: ChatFile[] = attachedFiles
    .filter(f => !!f.save_path && !!f.saved_name)
    .map(f => ({
      id: f.id,
      original_name: f.original_name,
      saved_name: f.saved_name as string,
      save_path: f.save_path as string,
      file_size: f.file_size,
      content_type: f.content_type,
      error_message: f.error_message,
      originalFile: f.originalFile,
    }))

  // 必须有文本内容或文件才能发送
  if (messageContent || chatFiles.length > 0) {
    // 将文件和文本作为一条组合消息发送
    emit(
      'sendMessage',
      messageContent,
      chatFiles.length > 0 ? chatFiles : undefined,
      isThinkingActive.value ? 1 : 0
    )

    // 清空输入内容和文件列表
    inputContent.value = ''
    uploadedFiles.value = []
  }
}
</script>

<style lang="scss" scoped>
.middle {
  width: 100%;
  overflow-x: hidden;

  .middle-content {
    .logo-info {
      .logo {
        width: 76px;
        margin-right: 10px;
        display: inline-block;
      }
      font-weight: 500;
      font-size: 24px;
      color: #111111;
      vertical-align: bottom;
      text-align: center;
      margin-bottom: 32px;
    }

    .message-area {
      // 桌面端：考虑侧边栏宽度(260px) + 内容区padding(24px) + 安全边距(32px)
      width: min(778px, calc(100vw - 316px));
      background: #ffffff;
      border-radius: 16px;
      border: 1px solid #eeeeee;
      margin: 0 auto;
      padding: 20px;
      box-sizing: border-box;

      @media (max-width: 1200px) {
        width: min(720px, calc(100vw - 300px));
        border-radius: 15px;
        padding: 19px;
      }

      @media (max-width: 1024px) {
        width: min(680px, calc(100vw - 280px));
        border-radius: 14px;
        padding: 18px;
      }

      @media (max-width: 768px) {
        // 移动端：侧边栏为浮层，不占用空间，只考虑内容区padding(16px) + 安全边距(24px)
        width: min(640px, calc(100vw - 40px));
        margin: 0 auto;
        border-radius: 12px;
        padding: 16px;
      }

      @media (max-width: 640px) {
        width: min(580px, calc(100vw - 32px));
        border-radius: 10px;
        padding: 14px;
      }

      @media (max-width: 480px) {
        width: min(420px, calc(100vw - 24px));
        border-radius: 8px;
        padding: 12px;
      }

      @media (max-width: 360px) {
        width: calc(100vw - 16px);
        border-radius: 6px;
        padding: 10px;
      }

      .file-identify {
        margin-bottom: 20px;
        .identify-text {
          font-weight: 400;
          font-size: 12px;
          color: #666666;
        }

        .file-list {
          margin-top: 10px;
          overflow-x: auto;
          overflow-y: hidden;
          display: flex;
          flex-wrap: nowrap;
          gap: 8px;

          // 隐藏滚动条但保持滚动功能
          scrollbar-width: none; // Firefox
          -ms-overflow-style: none; // IE 和 Edge

          // Webkit 浏览器 (Chrome, Safari)
          &::-webkit-scrollbar {
            display: none;
          }

          .file-item {
            width: 180px;
            flex-shrink: 0;
            height: 57px;
            background: #ffffff;
            border-radius: 12px;
            border: 1px solid #eeeeee;
            display: flex;
            align-items: center;
            position: relative;
            cursor: pointer;
            transition: all 0.2s ease-in-out;

            &:hover {
              background-color: #f8f9fa;
              border-color: #d1d5db;

              .close {
                opacity: 1;
                visibility: visible;
              }
            }

            .file-icon {
              width: 23px;
              height: 29px;
              margin-right: 10px;
              margin-left: 10px;
            }

            .file-name {
              font-weight: 400;
              font-size: 14px;
              color: #111111;
              max-width: 108px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            .file-size {
              margin-top: 7px;
              font-weight: 400;
              font-size: 12px;
              color: #999999;
              max-width: 108px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;

              &.error {
                color: #d83025;
              }
            }

            .close {
              position: absolute;
              top: 3px;
              right: 3px;
              width: 15px;
              height: 14px;
              opacity: 0;
              visibility: hidden;
              transition: all 0.2s ease-in-out;
              cursor: pointer;

              &:hover {
                transform: scale(1.1);
              }

              &.always-visible {
                opacity: 1;
                visibility: visible;
              }
            }
          }
        }
      }

      .input-box {
        width: 100%;
        textarea {
          width: 100%;
          font-size: inherit;
          line-height: inherit;
          padding-bottom: 0;
          padding-top: var(--input-padding-top);
          min-height: calc(var(--line-height) * 2 + var(--input-padding-top));
          font-family: inherit;
          display: block;
          box-sizing: border-box;
          word-break: break-word;
          white-space: pre-wrap;
          border: none;
          margin: 0;
          overflow: auto;
          scrollbar-width: none;
          resize: none;

          &:focus {
            outline: none;
          }
        }
      }

      .bottom-actions {
        height: 34px;

        .think-btn {
          width: 102px;
          height: 34px;
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #eeeeee;
          font-weight: 400;
          font-size: 14px;
          color: #111111;
          cursor: pointer;

          .icon {
            width: 15px;
            margin-right: 5px;
          }

          &.selected {
            background: #e5ecfc;
            border: 1px solid #ced8fb;
            color: #546af5;
          }
        }

        .at {
          width: 16px;
          margin-right: 17px;
          cursor: pointer;
        }

        .send-btn {
          width: 34px;
          cursor: pointer;
        }

        .stop-btn {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #ff4757;
          color: white;
          cursor: pointer;
          transition: all 0.2s ease;

          &:hover {
            background: #ff3742;
          }

          svg {
            width: 18px;
            height: 18px;
          }
        }
      }
    }
  }
}

.display-flex {
  display: flex;
}

.justify-content-center {
  justify-content: center;
}

.justify-content-between {
  justify-content: space-between;
}

.align-items-center {
  align-items: center;
}

.flex-direction-column {
  flex-direction: column;
}
</style>
