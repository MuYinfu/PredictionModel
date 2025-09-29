<template>
  <div class="content">
    <div class="top">
      <div v-if="isCollapsed" class="actions">
        <div class="ys" @click="handleToggle">
          <img src="../../../assets/image/ys.png" alt="" />
        </div>
        <div class="xx">
          <img src="../../../assets/image/xx.png" alt="" />
        </div>
      </div>
      <div
        class="model"
        :style="{ left: isCollapsed ? '90px' : '0px' }"
        @click="toggleDropdown"
      >
        <div class="selected">
          {{ selectedModel.name }}
          <svg
            class="arrow"
            :class="{ 'arrow-up': isDropdownOpen }"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7 10L12 15L17 10"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
        <div v-show="isDropdownOpen" class="list">
          <div
            v-for="model in modelList"
            :key="model.id"
            class="list-item"
            :class="{ active: model.id === selectedModel.id }"
            @click.stop="selectModel(model)"
          >
            <span class="model-name">{{ model.name }}</span>
            <svg
              v-if="model.id === selectedModel.id"
              class="check-icon"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20 6L9 17L4 12"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
      <div class="title">纳米技术的定义与应用解析</div>
    </div>

    <div class="middel">
      <div class="middel-content">
        <div class="logo-info">
          <img src="../../../assets/image/logo.svg" alt="" class="logo" />
          <span>您好，纳米专家</span>
        </div>

        <!-- 消息区 -->
        <div class="message-area">
          <!-- 文件识别区域 -->
          <div class="file-identify">
            <div class="identify-text">仅识别附件中的文字</div>
            <div class="file-list">
              <div>
                <div class="file-item">
                  <div class="file-icon"></div>
                  <div class="file-info">
                    <div class="file-name">文档名称.xlsx</div>
                    <div class="file-size">XLSX 2.56MB</div>
                  </div>
                  <div class="close">
                    <img src="../../../assets/image/close.png" alt="" />
                  </div>
                </div>
              </div>
              <div>
                <div class="file-item">
                  <div class="file-icon"></div>
                  <div class="file-info">
                    <div class="file-name">未提取到文字</div>
                    <div class="file-size error">未提取到文字</div>
                  </div>
                  <div class="close">
                    <img src="../../../assets/image/close-error.png" alt="" />
                  </div>
                </div>
              </div>
              <div>
                <div class="file-item">
                  <div class="file-icon"></div>
                  <div class="file-info">
                    <div class="file-name">文档名称.xlsx</div>
                    <div class="file-size">XLSX 2.56MB</div>
                  </div>
                  <div class="close">
                    <img src="../../../assets/image/close.png" alt="" />
                  </div>
                </div>
              </div>
              <div>
                <div class="file-item">
                  <div class="file-icon"></div>
                  <div class="file-info">
                    <div class="file-name">未提取到文字</div>
                    <div class="file-size error">未提取到文字</div>
                  </div>
                  <div class="close">
                    <img src="../../../assets/image/close.png" alt="" />
                  </div>
                </div>
              </div>
              <div>
                <div class="file-item">
                  <div class="file-icon"></div>
                  <div class="file-info">
                    <div class="file-name">文档名称.xlsx</div>
                    <div class="file-size">XLSX 2.56MB</div>
                  </div>
                  <div class="close">
                    <img src="../../../assets/image/close.png" alt="" />
                  </div>
                </div>
              </div>
              <div>
                <div class="file-item">
                  <div class="file-icon"></div>
                  <div class="file-info">
                    <div class="file-name">未提取到文字</div>
                    <div class="file-size error">未提取到文字</div>
                  </div>
                  <div class="close">
                    <img src="../../../assets/image/close.png" alt="" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- 输入框 -->
          <div class="input-box">
            <textarea placeholder="给Nami发送消息" rows="2"></textarea>
          </div>

          <!-- 底部按钮区 -->
          <div class="bottom-actions display-flex justify-content-between">
            <el-tooltip placement="top">
              <template #content> 先思考后回答，解决推理问题</template>
              <div
                class="think-btn display-flex align-items-center justify-content-center"
              >
                <div class="display-flex align-items-center">
                  <div class="icon">
                    <img src="../../../assets/image/sdsk-s.png" alt="" />
                  </div>
                  <div>深度思考</div>
                </div>
              </div>
            </el-tooltip>

            <div class="display-flex align-items-center">
              <el-tooltip placement="top">
                <template #content>
                  上传附件（仅识别文字）
                  最多50个，每个100MB，支持各类文档和图片</template
                >
                <div class="at">
                  <img src="../../../assets/image/aite.png" alt="" />
                </div>
              </el-tooltip>

              <div class="upload">
                <!-- <img src="../../../assets/image/shangchuan.png" alt="" /> -->
                <img src="../../../assets/image/shangchuan-l.png" alt="" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

interface Model {
  id: string
  name: string
}

// 接收 props
defineProps({
  isCollapsed: {
    type: Boolean,
    default: false,
  },
})

// 定义 emits
const emit = defineEmits<{
  'toggle-sidebar': []
}>()

// 处理点击事件
const handleToggle = () => {
  emit('toggle-sidebar')
}

const modelList: Model[] = [
  { id: 'deepseek-v3', name: 'DeepSeek-V3' },
  { id: 'doubao-7b', name: '豆包 - 7B' },
  { id: 'qwen-32b', name: 'Qwen - 32B' },
  { id: 'nami-predict', name: 'Nami预测模型' },
]

const selectedModel = ref<Model>(modelList[0])
const isDropdownOpen = ref(false)

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value
}

const selectModel = (model: Model) => {
  selectedModel.value = model
  isDropdownOpen.value = false
}

const closeDropdown = (event: Event) => {
  const target = event.target as HTMLElement
  if (!target.closest('.model')) {
    isDropdownOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', closeDropdown)
})

onUnmounted(() => {
  document.removeEventListener('click', closeDropdown)
})
</script>
<style lang="scss" scoped>
.top {
  display: flex;
  position: relative;
  height: 66px;
  line-height: 66px;

  .actions {
    position: absolute;
    top: 12px;
    left: 0px;
    width: 80px;
    height: 42px;
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid #eeeeee;
    display: flex;
    justify-content: center;
    align-items: center;

    .ys {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      margin-right: 2px;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;

      &:hover {
        background: #f1f3f5;
      }

      img {
        width: 18px;
      }
    }

    .xx {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;

      &:hover {
        background: #f1f3f5;
      }

      img {
        width: 18px;
      }
    }
  }

  .model {
    position: absolute;
    top: 50%;
    left: 90px;
    cursor: pointer;
    user-select: none;
    min-width: 130px;
    border-radius: 16px;
    height: 32px;
    transform: translate(0, -50%);

    &:hover {
      background: #f1f3f5;
    }

    .selected {
      padding: 0px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      font-weight: 500;
      color: #111111;
      line-height: 1.5;
      height: 32px;
      line-height: 32px;

      .arrow {
        width: 16px;
        height: 16px;
        color: #6b7280;
        transition: transform 0.2s ease;
        flex-shrink: 0;
        margin-left: 8px;

        &.arrow-up {
          transform: rotate(180deg);
        }
      }
    }

    .list {
      width: 156px;
      height: 160px;
      background: #ffffff;
      box-shadow: 0px 0px 9px 1px rgba(153, 153, 153, 0.1);
      border-radius: 12px;
      border: 1px solid #eeeeee;

      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      z-index: 10;
      margin-top: 4px;
      overflow: hidden;
      padding: 7px;
      box-sizing: border-box;

      .list-item {
        width: 142px;
        height: 34px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
        padding: 0 13px;

        &:hover {
          background-color: #f9fafb;
        }

        &.active {
          background-color: #f3f4f6;
          font-weight: 500;
        }

        .model-name {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-weight: 400;
          font-size: 14px;
          color: #111111;
          flex: 1;
        }

        .check-icon {
          width: 16px;
          height: 16px;
          color: #10b981;
          flex-shrink: 0;
        }
      }
    }

    &:hover {
      border-color: #d1d5db;
    }
  }

  .title {
    font-weight: 500;
    font-size: 16px;
    color: #111111;
    width: 100%;
    text-align: center;
  }
}

.middel {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  .middel-content {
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
    }

    .message-area {
      width: 778px;
      background: #ffffff;
      box-shadow: 0px 0px 9px 1px rgba(153, 153, 153, 0.1);
      border-radius: 23px;
      border: 1px solid #eeeeee;
      margin: 32px auto;
      padding: 13px;
      box-sizing: border-box;

      .file-identify {
        .identify-text {
          font-weight: 400;
          font-size: 12px;
          color: #666666;
        }

        .file-list {
          margin-top: 10px;
          overflow-y: hidden;
          overflow-x: auto;
          white-space: nowrap;
          scrollbar-width: none;
          display: flex;
          justify-content: start;

          .file-item {
            width: 181px;
            height: 57px;
            background: #ffffff;
            border-radius: 12px;
            border: 1px solid #eeeeee;
            margin-right: 8px;
            display: flex;
            align-items: center;
            position: relative;
            cursor: pointer;
            transition: background-color 0.2s ease-in-out;

            &:hover {
              background-color: rgba(255, 255, 255, 0.08);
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
            }
          }
        }
      }

      .input-box {
        width: 100%;
        margin-top: 20px;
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

        .upload {
          width: 34px;
          cursor: pointer;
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
