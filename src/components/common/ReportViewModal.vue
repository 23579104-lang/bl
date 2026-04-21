<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="visible" class="modal-mask" @click.self="handleClose">
        <Transition name="modal-pop" appear>
          <div class="modal-box report-view-modal-box" v-if="visible">
            <div class="modal-head">
              <div class="modal-head-left">
                <span class="modal-dot"></span>
                <h3 class="modal-head-title">{{ title }}</h3>
              </div>
              <button class="modal-close" @click="handleClose" aria-label="关闭">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div class="modal-form">
              <!-- 多文件目录列表 -->
              <div class="rv-file-toc" v-if="files.length > 1">
                <div
                  v-for="(file, index) in files"
                  :key="index"
                  class="rv-toc-item"
                  :class="{ active: activeIndex === index }"
                  @click="activeIndex = index"
                >
                  <div class="rv-toc-icon" :class="getFileIconClass(file)">
                    <svg v-if="getFileType(file) === 'pdf'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    <svg v-else-if="getFileType(file) === 'image'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <span class="rv-toc-name">{{ file.name }}</span>
                  <span class="rv-toc-size" v-if="file.size">{{ file.size }}</span>
                </div>
              </div>

              <!-- 文件信息卡片 -->
              <div class="rv-info-card" v-if="activeFile || previewType === 'css'">
                <div class="rv-info-main">
                  <span class="rv-file-name">{{ previewType === 'css' ? title : activeFile?.name }}</span>
                  <button class="rv-download-single-btn" @click="handleDownload" title="下载">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    <span>下载</span>
                  </button>
                </div>
                <div class="rv-info-meta" v-if="metaItems.length">
                  <span class="rv-meta-item" v-for="(m, i) in metaItems" :key="i">
                    <span class="rv-meta-label">{{ m.label }}</span>
                    <span class="rv-meta-value" :class="{ mono: m.mono }">{{ m.value }}</span>
                  </span>
                </div>

                <!-- 文件内容预览区域 -->
                <div class="rv-preview-area">
                  <div v-if="previewType === 'css'" class="rv-css-preview" v-html="htmlContent"></div>
                  <template v-else-if="activeFile">
                    <div v-if="getFileType(activeFile) === 'pdf'" class="rv-pdf-preview">
                      <iframe v-if="activeFile?.url" :src="activeFile.url" class="rv-pdf-iframe"></iframe>
                      <div v-else class="rv-pdf-placeholder">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                          <polyline points="14 2 14 8 20 8"/>
                        </svg>
                        <p>PDF 文档预览</p>
                        <span class="rv-file-size" v-if="activeFile?.size">{{ activeFile.size }}</span>
                      </div>
                    </div>
                    <div v-else-if="getFileType(activeFile) === 'image'" class="rv-image-preview">
                      <img :src="activeFile?.url" :alt="activeFile?.name" />
                    </div>
                    <div v-else class="rv-unsupported">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                      </svg>
                      <p>该文件格式暂不支持在线预览</p>
                    </div>
                  </template>
                </div>
              </div>
            </div>
            <div class="modal-foot">
              <button class="btn-cancel" @click="handleClose">关闭</button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '查看报告' },
  previewType: { type: String, default: 'file' }, // 'file' | 'css'
  htmlContent: { type: String, default: '' },
  files: {
    type: Array,
    default: () => []
    // 每个文件对象: { name, type, size, url, fileNo, issuer, issueDate }
  }
})

const emit = defineEmits(['update:visible', 'close', 'download'])

const activeIndex = ref(0)

const activeFile = computed(() => props.files[activeIndex.value] || null)

const metaItems = computed(() => {
  const items = []
  const file = activeFile.value
  if (file?.fileNo) items.push({ label: '文件编号', value: file.fileNo, mono: true })
  if (file?.issuer) items.push({ label: '出具机构', value: file.issuer })
  if (file?.issueDate) items.push({ label: '出具日期', value: file.issueDate })
  return items
})

// 切换文件列表时重置选中索引
watch(() => props.files, () => {
  activeIndex.value = 0
})

// 弹窗关闭时重置
watch(() => props.visible, (val) => {
  if (val) {
    activeIndex.value = 0
  }
})

const getFileType = (file) => {
  if (!file) return 'unknown'
  if (file.type === 'pdf' || file.name?.endsWith('.pdf')) return 'pdf'
  if (file.type === 'image' || /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(file.name || '')) return 'image'
  return 'unknown'
}

const getFileIconClass = (file) => {
  const t = getFileType(file)
  if (t === 'pdf') return 'icon-pdf'
  if (t === 'image') return 'icon-img'
  return 'icon-default'
}

const handleClose = () => {
  emit('update:visible', false)
  emit('close')
}

const handleDownload = () => {
  if (props.previewType === 'css') {
    emit('download', null)
    return
  }
  const file = activeFile.value
  if (!file) return
  if (file.url) {
    const link = document.createElement('a')
    link.href = file.url
    link.download = file.name
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
  emit('download', file)
}
</script>

<style scoped>
.report-view-modal-box {
  width: 680px;
  max-height: 1000px;
  display: flex;
  flex-direction: column;
}

/* 文件信息卡片 */
.rv-info-card {
  background: #F9FAFB;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  padding: 16px 20px;
  margin-bottom: 16px;
}
.rv-info-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}
.rv-file-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.rv-file-icon svg { width: 18px; height: 18px; }
.rv-file-icon.icon-pdf { background: #DBEAFE; color: #2563EB; }
.rv-file-icon.icon-img { background: #D1FAE5; color: #059669; }
.rv-file-icon.icon-default { background: #F3F4F6; color: #6B7280; }

.rv-file-name {
  font-size: 15px;
  font-weight: 600;
  color: #1F2937;
  line-height: 1.4;
}

.rv-info-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px dashed #dcdfe6;
}
.rv-meta-item {
  display: flex;
  flex: 1;
  align-items: flex-start;
  flex-direction: column;
  gap: 6px;
}
.rv-meta-label {
  font-size: 12px;
  color: #9CA3AF;
}
.rv-meta-value {
  font-size: 12px;
  color: #6B7280;
}
.rv-meta-value.mono {
  font-family: 'SF Mono', 'Monaco', 'Cascadia Code', monospace;
  font-size: 11px;
}

/* 多文件目录列表 */
.rv-file-toc {
  margin-bottom: 16px;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  overflow: hidden;
}
.rv-toc-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  cursor: pointer;
  transition: all 0.15s;
  border-bottom: 1px solid #F3F4F6;
}
.rv-toc-item:last-child { border-bottom: none; }
.rv-toc-item:hover { background: #F9FAFB; }
.rv-toc-item.active { background: #EFF6FF; }

.rv-toc-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.rv-toc-icon svg { width: 14px; height: 14px; }
.rv-toc-icon.icon-pdf { background: #DBEAFE; color: #2563EB; }
.rv-toc-icon.icon-img { background: #D1FAE5; color: #059669; }
.rv-toc-icon.icon-default { background: #F3F4F6; color: #6B7280; }

.rv-toc-name {
  flex: 1;
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}
.rv-toc-item.active .rv-toc-name { color: #2563EB; }

.rv-toc-size {
  font-size: 12px;
  color: #9CA3AF;
}

/* 文件预览区域 */
.rv-preview-area {
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  overflow: hidden;
  min-height: 300px;
  background: #FAFAFA;
  margin-top: 12px;
}

.rv-pdf-preview {
  width: 100%;
  height: 100%;
  min-height: 300px;
}
.rv-pdf-iframe {
  width: 100%;
  height: 100%;
  min-height: 400px;
  border: none;
}
.rv-pdf-placeholder,
.rv-unsupported {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #9CA3AF;
}
.rv-pdf-placeholder svg,
.rv-unsupported svg {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
  color: #D1D5DB;
}
.rv-pdf-placeholder p,
.rv-unsupported p {
  font-size: 14px;
  margin: 0 0 4px;
}
.rv-file-size {
  font-size: 12px;
  color: #D1D5DB;
}

.rv-image-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  min-height: 300px;
}
.rv-image-preview img {
  max-width: 100%;
  max-height: 500px;
  border-radius: 4px;
}

/* 单文件下载按钮 */
.rv-download-single-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 500;
  color: #2563EB;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
}
.rv-download-single-btn:hover {
  background: #DBEAFE;
  border-color: #93C5FD;
}
.rv-download-single-btn svg {
  width: 13px;
  height: 13px;
}

/* CSS 样式预览 */
.rv-css-preview {
  padding: 10px;
  overflow-y: auto;
  max-height: 60vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
</style>

<!-- 非 scoped 样式，引用全局证书样式供 v-html 渲染使用 -->
<style>
@import '../../styles/components.css';
</style>
