<template>
  <div class="cert-preview-overlay" v-if="visible" @click.self="handleClose">
    <div class="cert-preview-card">
      <div class="cert-preview-header">
        <span class="cert-preview-title">数据资产权属证书</span>
        <button class="cert-preview-close" @click="handleClose">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="cert-preview-body">
        <!-- CSS结构的证书 -->
        <div class="certificate-container">
          <div class="certificate-wrapper">
            <img src="/images/zsmd.png" alt="证书背景" class="certificate-bg" />
            <div class="certificate-content">
              <!-- 顶部标题区 -->
              <div class="cert-header">
                <h1 class="cert-title">数据产权存证证书</h1>
                <div class="cert-no">登记编号：{{ certificateNo }}</div>
              </div>
              
              <!-- 中间内容区 -->
              <div class="cert-body">
                <div class="cert-item">
                  <span class="cert-label">登记主体</span>
                  <span class="cert-value">{{ certificateData.companyName || '数联智信科技有限公司' }}</span>
                </div>
                <div class="cert-item">
                  <span class="cert-label">统一信用代码</span>
                  <span class="cert-value">{{ certificateData.creditCode || '91110108MA7L2X9B3K' }}</span>
                </div>
                <div class="cert-item">
                  <span class="cert-label">数据名称</span>
                  <span class="cert-value">{{ certificateData.assetName || '数据资产' }}</span>
                </div>
                <div class="cert-item">
                  <span class="cert-label">数据来源</span>
                  <span class="cert-value">{{ certificateData.dataSource || '未知' }}</span>
                </div>
                <div class="cert-item">
                  <span class="cert-label">存证哈希</span>
                  <span class="cert-value">{{ certificateData.evidenceHash || evidenceHash }}</span>
                </div>
                <div class="cert-item">
                  <span class="cert-label">存证时间</span>
                  <span class="cert-value">{{ certificateData.evidenceTime || currentTime }}</span>
                </div>
                <div class="cert-item">
                  <span class="cert-label">发证单位</span>
                  <span class="cert-value">{{ certificateData.issuer || '智元数联(上海)科技有限公司' }}</span>
                </div>
              </div>
              
              <!-- 底部区域 -->
              <div class="cert-footer">
                <div class="cert-qr-section">
                  <div class="cert-qr-code">
                    <img src="/images/ewm.png" alt="二维码" />
                  </div>
                  <span class="saoma">扫码查看更多信息</span>
                </div>
                <div class="cert-stamp">
                  <div class="gongzhang1">发证时间：{{ (certificateData.evidenceTime || currentTime).split(' ')[0] }}</div>
                  <div class="gongzhang2">{{ certificateData.blockchainName || '星继链网 Bisyn' }}</div>
                  <img class="cert-seal" src="/images/z1.png" alt="印章" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="cert-preview-footer">
        <button class="btn-cert-cancel" @click="handleClose">关闭</button>
        <button class="btn-cert-dl" @click="handleDownload">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          下载证书
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  certificateData: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:visible', 'close', 'download'])

// 证书编号
const certificateNo = computed(() => {
  if (props.certificateData.certificateNo) {
    return props.certificateData.certificateNo
  }
  const now = new Date()
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `DATA-${dateStr}-${randomStr}`
})

// 存证哈希
const evidenceHash = computed(() => {
  return '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6)
})

// 当前时间
const currentTime = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
})

const handleClose = () => {
  emit('update:visible', false)
  emit('close')
}

const handleDownload = () => {
  emit('download', props.certificateData)
}
</script>

<style scoped>
/* ========== 证书预览弹窗 ========== */
.cert-preview-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cert-preview-card {
  width: 640px;
  max-height: 80vh;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.cert-preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.cert-preview-title {
  font-size: 14px;
  font-weight: 600;
  color: #262626;
}

.cert-preview-close {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  color: #9CA3AF;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.cert-preview-close:hover {
  background: #f5f5f5;
  color: #262626;
}

.cert-preview-close svg {
  width: 16px;
  height: 16px;
}

.cert-preview-body {
  padding: 10px;
  overflow-y: auto;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.cert-preview-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 20px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}

.btn-cert-cancel {
  padding: 6px 16px;
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 13px;
  color: #595959;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cert-cancel:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.btn-cert-dl {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  background: #52C41A;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  color: #fff;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.btn-cert-dl:hover {
  background: #73d13d;
}

.btn-cert-dl svg {
  width: 14px;
  height: 14px;
}
</style>

<!-- 引用全局证书样式 -->
<style>
@import '../../styles/components.css';
</style>
