<template>
  <div class="collection-step-panel">
    <div class="panel-header-simple">
      <h3 class="panel-title">
        数据采集
        <span :class="['panel-status-badge', collectionPhase]">{{ phaseLabel }}</span>
      </h3>
    </div>

    <div class="panel-body-compact collection-panel">
      <!-- ====== 阶段一：待采集 ====== -->
      <template v-if="collectionPhase === 'pending'">
        <div class="collection-sub-step">
          <div class="pending-content">
          <span class="pending-text">多模态全方位获取多源数据形成原始数据池</span>
          <div class="pending-rules">
            <span class="rule-tag">多源数据获取</span>
            <span class="rule-tag">数据来源合法</span>
            <span class="rule-tag">原始数据留痕</span>
          </div>
          </div>
          <div class="collection-source-selector">
            <div v-for="mode in modeList" :key="mode.type" class="col-source-type-card" @click="$emit('add-source', mode.type)">
              <div class="col-source-icon" :style="{ background: mode.color }">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(mode.icon)"></svg>
              </div>
              <span class="col-source-name">{{ mode.name }}</span>
            </div>
          </div>
        </div>

        <!-- 已接入数据源列表 -->
        <div class="collection-source-section" v-if="sources.length > 0">
          <div class="source-list-header">
            <h4 class="section-subtitle">已接入数据源 <span class="source-count">{{ sources.length }}</span></h4>
          </div>
          <div class="source-list">
            <div v-for="(src, idx) in sources" :key="idx" class="source-item" @click="$emit('view-source', src, idx)">
              <div class="source-item-main">
                <div class="source-info">
                  <div class="source-type-badge" :style="{ background: getSourceColor(src.mode) }">
                  {{ getSourceName(src.mode) }}</div>
                  <span class="source-name">{{ src.name }}</span>
                </div>
                <span class="source-meta">{{ src.meta }}</span>
              </div>
              <div class="source-actions">
                <button class="view-btn" @click.stop="$emit('view-source', src, idx)" title="查看数据">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
                <button class="del-btn" @click.stop="$emit('remove-source', src, idx)" title="删除">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                </button>
              </div>
            </div>
          </div>

          <!-- 存证进行中进度卡片 -->
          <div class="certify-progress-card" v-if="certifying">
            <div class="certify-progress-icon">
              <div class="spinner-ring"></div>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
            </div>
            <div class="certify-progress-info">
              <span class="certify-progress-label">{{ certifyStepLabel }}</span>
              <div class="certify-progress-bar-wrap">
                <div class="certify-progress-bar-track">
                  <div class="certify-progress-bar-fill" :style="{ width: certifyProgress + '%' }"></div>
                </div>
                <span class="certify-progress-percent">{{ certifyProgress }}%</span>
              </div>
              <!-- 模拟数据 -->
              <div class="certify-sim-data">
                <div class="sim-data-item">
                  <span class="sim-label">数据哈希</span>
                  <span class="sim-value hash">{{ certifySimData.dataHash }}</span>
                </div>
                <div class="sim-data-item">
                  <span class="sim-label">区块高度</span>
                  <span class="sim-value">#{{ certifySimData.blockHeight }}</span>
                </div>
                <div class="sim-data-item">
                  <span class="sim-label">确认节点</span>
                  <span class="sim-value">{{ certifySimData.nodeCount }}/{{ certifySimData.totalNodes }}</span>
                </div>
                <div class="sim-data-item">
                  <span class="sim-label">默克尔根</span>
                  <span class="sim-value hash">{{ certifySimData.merkleRoot }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 发起存证按钮 -->
          <div class="collection-start-certify" v-if="sources.length >= 1 && !certifying">
            <div class="certify-ready-info">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
              <span>已接入 {{ sources.length }} 条数据源，可发起存证</span>
            </div>
            <button class="btn-start-certify" @click="handleCertify">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
              发起存证
            </button>
          </div>
        </div>
        <div v-else class="collection-empty-hint">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
          <span class="step-hint">暂无数据源，请选择接入方式添加</span>
        </div>
      </template>

      <!-- ====== 阶段二：采集中 ====== -->
      <template v-else-if="collectionPhase === 'collecting'">
        <!-- 已接入数据源列表（只读） -->
        <div class="collection-source-section">
          <div class="source-list-header">
            <h4 class="section-subtitle">已接入数据源 <span class="source-count">{{ sources.length }}</span></h4>
          </div>
          <div class="source-list">
            <div v-for="(src, idx) in sources" :key="idx" class="source-item">
              <div class="source-item-main">
                <div class="source-type-badge" :style="{ background: getSourceColor(src.mode) }">
                  {{ getSourceName(src.mode) }}
                </div>
                <div class="source-info">
                  <span class="source-name">{{ src.name }}</span>
                  <span class="source-meta">{{ src.meta }}</span>
                </div>
                <div class="cs-status collecting">已接入</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 存证进行中进度卡片 -->
        <div class="certify-progress-card" v-if="certifying">
          <div class="certify-progress-icon">
            <div class="spinner-ring"></div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
          </div>
          <div class="certify-progress-info">
            <span class="certify-progress-label">{{ certifyStepLabel }}</span>
            <div class="certify-progress-bar-wrap">
              <div class="certify-progress-bar-track">
                <div class="certify-progress-bar-fill" :style="{ width: certifyProgress + '%' }"></div>
              </div>
              <span class="certify-progress-percent">{{ certifyProgress }}%</span>
            </div>
            <div class="certify-sim-data">
              <div class="sim-data-item">
                <span class="sim-label">数据哈希</span>
                <span class="sim-value hash">{{ certifySimData.dataHash }}</span>
              </div>
              <div class="sim-data-item">
                <span class="sim-label">区块高度</span>
                <span class="sim-value">#{{ certifySimData.blockHeight }}</span>
              </div>
              <div class="sim-data-item">
                <span class="sim-label">确认节点</span>
                <span class="sim-value">{{ certifySimData.nodeCount }}/{{ certifySimData.totalNodes }}</span>
              </div>
              <div class="sim-data-item">
                <span class="sim-label">默克尔根</span>
                <span class="sim-value hash">{{ certifySimData.merkleRoot }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 发起存证区域 -->
        <div class="certify-action-area" v-if="!certifying">
          <div class="certify-info">
            <div class="certify-icon-wrap">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
            </div>
            <div class="certify-text">
              <span class="certify-title">数据源已就绪</span>
              <span class="certify-desc">已接入 {{ sources.length }} 条数据源，可发起存证上链</span>
            </div>
          </div>
          <button class="btn-certify" @click="handleCertify" :disabled="certifying">
            <template v-if="certifying">
              <div class="btn-spinner"></div>
              存证中...
            </template>
            <template v-else>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
              发起存证
            </template>
          </button>
        </div>
      </template>

      <!-- ====== 阶段三：采集完成 ====== -->
      <template v-else-if="collectionPhase === 'completed'">
        <div class="collection-summary-section">
          <h4 class="section-subtitle">已接入数据源</h4>
          <div class="source-list" v-if="sources.length > 0">
            <div v-for="(src, idx) in sources.filter(Boolean)" :key="idx" class="source-item certified">
              <div class="source-item-main">
                <div class="source-info">
                  <div class="source-type-badge" :style="{ background: getSourceColor(src.mode) }">
                  {{ getSourceName(src.mode) }}</div>
                  <span class="source-name">{{ src.name }}</span>
                </div>
                <span class="source-meta">{{ src.meta }}</span>
              </div>
              <div class="source-actions">
                <button class="view-btn" @click.stop="$emit('view-source', src, idx)" title="查看数据">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
                <button class="del-btn" @click.stop="$emit('remove-source', src, idx)" title="删除">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                </button>
              </div>
              <!-- <div class="cs-status done">已存证</div> -->
              <!-- 存证标注信息 -->
              <div class="source-certify-info" v-if="src && src.certified">
                <div class="certify-field">
                  <span class="certify-label">数据哈希：</span>
                  <span class="certify-value hash">{{ src.dataHash || '-' }}</span>
                </div>
                <div class="certify-field">
                  <span class="certify-label">交易哈希：</span>
                  <span class="certify-value hash">{{ src.txHash || '-' }}</span>
                </div>
                <div class="certify-field">
                  <span class="certify-label">区块高度：</span>
                  <span class="certify-value">#{{ src.blockHeight || '-' }}</span>
                </div>
                <div class="certify-field">
                  <span class="certify-label">存证时间：</span>
                  <span class="certify-value">{{ src.certifyTime || '-' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 基础统计 -->
        <div class="stats-row stats-row-sm">
          <div class="stat-card">
            <span class="stat-value">{{ size }}</span>
            <span class="stat-label">数据量级</span>
          </div>
          <div class="stat-card">
            <span class="stat-value">{{ rows || 0 }}</span>
            <span class="stat-label">记录总量</span>
          </div>
        </div>

        <!-- 下一步按钮 -->
        <div class="action-btn-area" v-if="hasNext">
          <button class="btn btn-primary" @click="$emit('next')">
            下一步
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </template>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { sanitizeSvg } from '@/utils/security'

// 安全渲染SVG（XSS防护）
const getSafeIcon = (icon) => {
  return sanitizeSvg(icon) || ''
}

const props = defineProps({
  state: { type: String, default: 'pending' },
  progress: { type: Number, default: 0 },
  size: { type: String, default: '' },
  rows: { type: Number, default: 0 },
  sources: { type: Array, default: () => [] },
  blockchain: { type: Object, default: () => ({}) },
  hasNext: { type: Boolean, default: false }
})

const emit = defineEmits(['add-source', 'next', 'view-source', 'certify', 'remove-source'])

// ====== 三阶段状态管理 ======
// pending -> 待采集, collecting -> 采集中, completed -> 采集完成
const collectionPhase = computed(() => {
  if (props.state === 'completed') return 'completed'
  if (props.state === 'active' || props.state === 'processing') return 'collecting'
  // pending 状态下保持待采集，允许持续添加数据源
  return 'pending'
})

const phaseLabel = computed(() => {
  const labels = { pending: '待采集', collecting: '采集中', completed: '采集完成' }
  return labels[collectionPhase.value] || '未知'
})

// ====== 存证动效 ======
const certifying = ref(false)
const certifyProgress = ref(0)
const certifyStepLabel = ref('')
const certifySimData = ref({
  dataHash: '-',
  blockHeight: '-',
  nodeCount: 0,
  totalNodes: 6,
  merkleRoot: '-'
})

const certifySteps = [
  { threshold: 20, label: '正在计算数据哈希...' },
  { threshold: 45, label: '正在生成默克尔树...' },
  { threshold: 70, label: '正在提交上链交易...' },
  { threshold: 90, label: '等待区块确认...' },
  { threshold: 100, label: '存证完成' }
]

watch(certifyProgress, (val) => {
  for (const step of certifySteps) {
    if (val <= step.threshold) {
      certifyStepLabel.value = step.label
      break
    }
  }
  // 模拟数据随进度更新
  if (val >= 20 && certifySimData.value.dataHash === '-') {
    certifySimData.value.dataHash = '0x' + Math.random().toString(16).slice(2, 10) + '...'
  }
  if (val >= 45 && certifySimData.value.merkleRoot === '-') {
    certifySimData.value.merkleRoot = '0x' + Math.random().toString(16).slice(2, 10) + '...'
  }
  if (val >= 70) {
    certifySimData.value.blockHeight = Math.floor(18234 + val * 10)
    certifySimData.value.nodeCount = Math.min(certifySimData.value.totalNodes, Math.floor(val / 15))
  }
})

const handleCertify = () => {
  if (certifying.value) return
  certifying.value = true
  certifyProgress.value = 0
  certifySimData.value = { dataHash: '-', blockHeight: '-', nodeCount: 0, totalNodes: 6, merkleRoot: '-' }

  const duration = 5000 // 5秒完成
  const interval = 50
  let elapsed = 0

  const timer = setInterval(() => {
    elapsed += interval
    const ratio = elapsed / duration
    certifyProgress.value = Math.min(100, Math.floor(ratio < 0.8 ? ratio * 110 : 80 + (ratio - 0.8) * 100))

    if (elapsed >= duration) {
      clearInterval(timer)
      certifyProgress.value = 100
      certifySimData.value.nodeCount = certifySimData.value.totalNodes
      setTimeout(() => {
        certifying.value = false
        emit('certify')
      }, 500)
    }
  }, interval)
}

const modeList = [
  { type: 'file', name: '文件上传', color: '#1890ff', icon: '<path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"/><polyline points="13 2 13 9 20 9"/>' },
  { type: 'database', name: '数据库导入', color: '#52C41A', icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>' },
  { type: 'api', name: 'API接入', color: '#722ED1', icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>' },
  { type: 'iot', name: 'IoT连接', color: '#FA8C16', icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>' },
  { type: 'agent', name: 'Agent连接', color: '#8B9DC4', icon: '<path d="M12 2a5 5 0 015 5v3a5 5 0 01-10 0V7a5 5 0 015-5z"/><path d="M2 20a10 10 0 0120 0"/>' }
]

// 模式名称映射
const modeNames = { file: '文件上传', database: '数据库导入', api: 'API接入', iot: 'IoT连接', agent: 'Agent连接' }

const getSourceName = (mode) => modeNames[mode] || mode
const getSourceColor = (mode) => ({ file: '#1890ff', database: '#52C41A', api: '#722ED1', iot: '#FA8C16', agent: '#8B9DC4' }[mode] || '#8c8c8c')
</script>

<style scoped>
.collection-step-panel { /* 组件样式 */ }
.panel-header-simple {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-direction:row;
}
.panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  display: flex;
  align-items: center;
  gap: 10px;
}
.panel-status-badge {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: normal;
}
.panel-status-badge.pending { background: #f5f5f5; color: #8c8c8c; }
.panel-status-badge.collecting { background: #e6f7ff; color: #1890ff; }
.panel-status-badge.completed { background: #f6ffed; color: #52C41A; }
.panel-body-compact { padding: 0; position: relative; }

/* ====== 待采集阶段 ====== */
.collection-sub-step { margin-bottom: 16px; }
.pending-content { text-align: center; padding: 32px 20px 10px 20px; }
.pending-text { font-size: 15px; color: #2563EB; display: block; margin-bottom: 16px; }
.pending-rules { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
.rule-tag { font-size: 12px; padding: 4px 10px; background: #f5f5f5; border-radius: 4px; color: #595959; }
.sub-step-header { margin-bottom: 12px; }
.sub-step-title { font-size: 14px; font-weight: 500; color: #262626; }
.sub-step-desc { display: block; font-size: 12px; color: #8c8c8c; margin-top: 4px; }
.collection-source-selector { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
.col-source-type-card {
  padding: 16px 12px; background: #fff; border: 1px solid #f0f0f0;
  border-radius: 10px; cursor: pointer; text-align: center; transition: all 0.2s;
}
.col-source-type-card:hover { border-color: #d9d9d9; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.col-source-icon {
  width: 36px; height: 36px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; margin: 0 auto 8px;
}
.col-source-icon svg { width: 20px; height: 20px; color: #fff; }
.col-source-name { font-size: 12px; color: #595959; }

/* 数据源列表 */
.collection-source-section { margin-top: 4px; }
.source-list-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.section-subtitle { font-size: 13px; font-weight: 500; color: #374151;margin-bottom:8px}
.source-count {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 18px; height: 18px; padding: 0 5px;
  background: #1890ff; color: #fff; border-radius: 9px;
  font-size: 11px; font-weight: 500; margin-left: 6px;
}
.source-list { display: flex; flex-direction: column; gap: 8px; }
.source-item {
  display: flex;
  flex-direction: row;
  padding: 12px;
  background: #fff;
  border: 1px solid #e8eaee;
  border-radius: 8px;
  transition: all 0.2s;
  justify-content:space-between;
  align-items: center;
}
.source-item.certified {
  flex-wrap: wrap;
}
.source-item:not(.certified) { cursor: pointer; }
.source-item:not(.certified):hover { background: #f0f5ff; }
.source-item-main {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
.source-type-badge { font-size: 11px; padding: 2px 6px; border-radius: 4px; color: #fff; white-space: nowrap; }
.source-info { flex: 1; display: flex;gap: 8px; min-width: 0; align-items:center;}
.source-name { font-size: 13px; font-weight: 500; color: #262626; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.source-meta { font-size: 11px; color: #8c8c8c; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.source-actions { display: flex; gap: 4px; }
.view-btn {
  width: 28px; height: 28px; border: none; background: transparent;
  border-radius: 6px; cursor: pointer; color: #8c8c8c;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.view-btn:hover { background: #e6f7ff; color: #1890ff; }
.view-btn svg { width: 16px; height: 16px; }
.del-btn {
  width: 28px; height: 28px; border: none; background: transparent;
  border-radius: 6px; cursor: pointer; color: #8c8c8c;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.del-btn:hover { background: #fff1f0; color: #ff4d4f; }
.del-btn svg { width: 16px; height: 16px; }
.cs-status { font-size: 11px; padding: 2px 8px; border-radius: 4px; white-space: nowrap; }
.cs-status.collecting { background: #e6f7ff; color: #1890ff; }
.cs-status.done { background: #f6ffed; color: #52C41A; }

/* 存证标注信息 */
.source-certify-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px 16px;
  width: 100%;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #e8eaee;
}
.certify-field {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.certify-label {
  font-size: 11px;
  color: #8c8c8c;
  white-space: nowrap;
  flex-shrink: 0;
}
.certify-value {
  font-size: 11px;
  color: #262626;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.certify-value.hash {
  font-family: 'SF Mono', 'Fira Code', monospace;
  color: #1890ff;
}

/* 空状态 */
.collection-empty-hint {
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  padding: 32px 16px; color: #bfbfbf;
}
.collection-empty-hint svg { width: 32px; height: 32px; }
.collection-empty-hint span { font-size: 13px; }

/* 发起存证区域（待采集阶段底部） */
.collection-start-certify {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; margin-top: 16px;
  background: linear-gradient(135deg, #f0f7ff 0%, #e6f7ff 100%);
  border-radius: 10px;
}
.certify-ready-info {
  display: flex; align-items: center; gap: 8px; font-size: 13px; color: #595959;
}
.certify-ready-info svg { width: 18px; height: 18px; color: #1890ff; }
.btn-start-certify {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 16px; background: #1890ff; color: #fff;
  border: none; border-radius: 6px; font-size: 13px; font-weight: 500;
  cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.btn-start-certify:hover { background: #40a9ff; }
.btn-start-certify svg { width: 14px; height: 14px; }

/* 存证进度卡片 */
.certify-progress-card {
  display: flex; gap: 16px; padding: 20px; margin-top: 16px;
  background: linear-gradient(135deg, #f0f7ff 0%, #e6f7ff 100%);
  border-radius: 12px;
}
.certify-progress-icon { width: 48px; height: 48px; position: relative; flex-shrink: 0; }
.certify-progress-icon .spinner-ring {
  position: absolute; inset: 0; border: 3px solid #bae7ff; border-top-color: #1890ff;
  border-radius: 50%; animation: spin 1s linear infinite;
}
.certify-progress-icon svg { position: absolute; inset: 0; margin: auto; width: 24px; height: 24px; color: #1890ff; }
.certify-progress-info { flex: 1; }
.certify-progress-label { font-size: 14px; font-weight: 500; color: #262626; }
.certify-progress-bar-wrap { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.certify-progress-bar-track { flex: 1; height: 8px; background: #bae7ff; border-radius: 4px; overflow: hidden; }
.certify-progress-bar-fill {
  height: 100%; border-radius: 4px; transition: width 0.15s ease;
  background: linear-gradient(90deg, #1890ff, #52C41A);
}
.certify-progress-percent { font-size: 14px; font-weight: 600; color: #1890ff; min-width: 40px; text-align: right; }
.certify-sim-data {
  display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px;
  margin-top: 14px; padding-top: 14px; border-top: 1px dashed #91d5ff;
}
.sim-data-item { display: flex; align-items: center; gap: 6px; min-width: 0; }
.sim-label { font-size: 11px; color: #8c8c8c; white-space: nowrap; flex-shrink: 0; }
.sim-value { font-size: 11px; color: #262626; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sim-value.hash { font-family: 'SF Mono', 'Fira Code', monospace; color: #1890ff; }

/* ====== 采集中阶段 ====== */
.certify-action-area {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px; background: linear-gradient(135deg, #f0f7ff 0%, #e6f7ff 100%);
  border-radius: 10px; margin-top: 16px;
}
.certify-info { display: flex; align-items: center; gap: 12px; }
.certify-icon-wrap {
  width: 40px; height: 40px; background: #fff; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
}
.certify-icon-wrap svg { width: 22px; height: 22px; color: #1890ff; }
.certify-text { display: flex; flex-direction: column; gap: 2px; }
.certify-title { font-size: 14px; font-weight: 500; color: #262626; }
.certify-desc { font-size: 12px; color: #8c8c8c; }

.btn-certify {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 20px; background: #1890ff; color: #fff;
  border: none; border-radius: 6px; font-size: 13px; font-weight: 500;
  cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.btn-certify:hover { background: #40a9ff; }
.btn-certify:disabled { opacity: 0.7; cursor: not-allowed; }
.btn-certify svg { width: 16px; height: 16px; }

/* ====== 采集完成阶段 ====== */
.collection-summary-section { margin-bottom: 16px; }

.stats-row { display: flex; gap: 12px; margin-top: 16px; }
.stats-row-sm .stat-card { flex: 1; padding: 12px; background: #f9f9f9; border-radius: 8px; text-align: center; }
.stat-value { display: block; font-size: 18px; font-weight: 600; color: #262626; }
.stat-label { font-size: 12px; color: #8c8c8c; }

/* 按钮 */
.action-btn-area { margin-top: 20px; display: flex; justify-content: center; }
.btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px; }
.btn-primary { background: #1890ff; border: 1px solid #1890ff; color: #fff; }
.btn-primary:hover { background: #40a9ff; border-color: #40a9ff; }
.btn-primary svg { width: 16px; height: 16px; }

.step-hint { font-size: 14px; color: #999; margin-top: 10px; }

@keyframes spin { to { transform: rotate(360deg); } }
</style>
