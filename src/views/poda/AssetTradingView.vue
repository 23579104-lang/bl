<template>
  <div class="asset-trading-view">
    <!-- 页面标题 -->
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">PODA资产权证中心</h1>
        <p class="page-subtitle">数据资产登记-挂牌全流程管理</p>
      </div>
    </header>

    <!-- 统计卡片 -->
    <section class="section">
      <div class="stats-grid stats-grid-6">
        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap total">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.total }}</span>
              <span class="stat-label">全部资产</span>
            </div>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap unregistered">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/>
                <line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.unregistered }}</span>
              <span class="stat-label">未登记</span>
            </div>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap registering">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.registering }}</span>
              <span class="stat-label">登记中</span>
            </div>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap certifying">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.certifying }}</span>
              <span class="stat-label">共证中</span>
            </div>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap pending-list">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.pendingList }}</span>
              <span class="stat-label">待挂牌</span>
            </div>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap listed">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="9" cy="21" r="1"/>
                <circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.listed }}</span>
              <span class="stat-label">已挂牌</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 资产列表 -->
    <section class="section">
      <div class="section-header">
              <h2 class="section-title">数字资产</h2>
              <span class="result-count">共 {{ filteredData.length }} 条</span>
            </div>

      <!-- 筛选和搜索 -->
      <div class="section">
        <FilterSearchBar
          v-model="activeTab"
          v-model:searchKeyword="searchKeyword"
          :tabs="tabs"
          placeholder="搜索产品名称..."
          @reset="handleReset"
        />

        <!-- 产品列表 - 卡片横向排列 -->
        <div class="product-grid">
          <article v-for="item in filteredData" :key="item.id" class="product-card" @click="showDetail(item)">
            <div class="card-top">
              <span class="type-tag">{{ item.category }}</span>
              <div class="status-badge" :class="getStatusType(item.status)">{{ item.status }}</div>
            </div>
            <h3 class="product-name">{{ item.name }}</h3>
            <div class="card-meta-row">
              <span class="card-meta-item token-id-text">TokenID：&nbsp{{ item.tokenId }}</span>
            </div>
            <div class="card-meta-row">
              <span class="card-meta-item">数据规模：&nbsp{{ item.dataSize || '-' }}</span>
            </div>
            <div class="card-footer">
              <button class="action-btn primary" @click.stop="showDetail(item)">{{ item.status === '未登记' ? '登记资产' : '查看详情' }}</button>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 全局确认弹窗 -->
    <ConfirmModal
      v-model:visible="showConfirmModal"
      :message="confirmMessage"
      type="warning"
      confirm-text="确认"
      @confirm="handleConfirm"
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { sanitizeSvg } from '@/utils/security'
import { ConfirmModal, FilterSearchBar } from '@/components/common'
import { DataFlowService } from '@/services/dataFlowService'
import { PODA_STATUS } from '@/db/database'

const router = useRouter()
const route = useRoute()

// 安全渲染SVG（XSS防护）
const getSafeIcon = (icon) => {
  return sanitizeSvg(icon) || ''
}

// ========== 统计数据 ==========
const stats = computed(() => ({
  total: productList.value.length,
  unregistered: productList.value.filter(p => p.status === '未登记').length,
  registering: productList.value.filter(p => p.status === '登记中').length,
  certifying: productList.value.filter(p => p.status === '共证中').length,
  pendingList: productList.value.filter(p => p.status === '待挂牌').length,
  listed: productList.value.filter(p => p.status === '已挂牌').length
}))

// ========== 筛选标签 ==========
const tabs = ref([
  { label: '全部', value: 'all', count: 0 },
  { label: '未登记', value: 'unregistered', count: 0 },
  { label: '登记中', value: 'registering', count: 0 },
  { label: '共证中', value: 'certifying', count: 0 },
  { label: '待挂牌', value: 'pendingList', count: 0 },
  { label: '已挂牌', value: 'listed', count: 0 }
])
const activeTab = ref('all')
const searchKeyword = ref('')

// ========== PODA状态到中文映射 ==========
const podaStatusMap = {
  [PODA_STATUS.UNREGISTERED]: '未登记',
  [PODA_STATUS.REGISTERING]: '登记中',
  [PODA_STATUS.CERTIFYING]: '共证中',
  [PODA_STATUS.PENDING_LIST]: '待挂牌',
  [PODA_STATUS.LISTED]: '已挂牌'
}

const handleReset = () => {
  searchKeyword.value = ''
  activeTab.value = 'all'
}

// ========== 更新标签统计 ==========
const updateTabs = () => {
  tabs.value[0].count = productList.value.length
  tabs.value[1].count = productList.value.filter(p => p.status === '未登记').length
  tabs.value[2].count = productList.value.filter(p => p.status === '登记中').length
  tabs.value[3].count = productList.value.filter(p => p.status === '共证中').length
  tabs.value[4].count = productList.value.filter(p => p.status === '待挂牌').length
  tabs.value[5].count = productList.value.filter(p => p.status === '已挂牌').length
}

// ========== 产品列表 ==========
const productList = ref([])

// 加载数据：从 Dexie 数据库读取 PODA 产品列表
const loadProducts = async () => {
  try {
    const dbProducts = await DataFlowService.getPodaProducts()
    productList.value = dbProducts.map(p => ({
      ...p,
      status: podaStatusMap[p.status] || p.status || '未登记',
      icon: p.icon || '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
      iconBg: p.iconBg || 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
      category: p.category || '未分类',
      tokenId: p.tokenId || '#TK' + String(p.id).padStart(7, '0'),
      valuation: p.valuation || '估值待定',
      dataSize: p.dataSize || '-'
    }))
  } catch (e) {
    console.warn('从数据库加载PODA数据失败:', e)
    productList.value = []
  }
  updateTabs()
}

onMounted(() => {
  loadProducts()
})

// 当从详情页返回时重新加载数据
watch(() => route.path, (newPath) => {
  if (newPath && !newPath.includes('/detail/')) {
    loadProducts()
  }
})
const filteredData = computed(() => {
  let data = productList.value

  if (activeTab.value !== 'all') {
    const tabMap = {
      'unregistered': '未登记',
      'registering': '登记中',
      'certifying': '共证中',
      'pendingList': '待挂牌',
      'listed': '已挂牌'
    }
    data = data.filter(item => item.status === tabMap[activeTab.value])
  }

  if (searchKeyword.value) {
    data = data.filter(item =>
      item.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  return data
})

// ========== 状态显示 ==========
const getStatusType = (status) => {
  const typeMap = {
    '未登记': 'status-unregistered',
    '登记中': 'status-registering',
    '共证中': 'status-certifying',
    '待挂牌': 'status-pending-list',
    '已挂牌': 'status-listed'
  }
  return typeMap[status] || 'status-default'
}

const getStatusIcon = (status) => {
  const iconMap = {
    '未登记': '<circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/>',
    '登记中': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    '共证中': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    '已挂牌': '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>'
  }
  return iconMap[status] || ''
}

// ========== 弹窗相关 ==========
const showConfirmModal = ref(false)
const confirmMessage = ref('')
const confirmCallback = ref(null)

const openConfirmModal = (message, callback) => {
  confirmMessage.value = message
  confirmCallback.value = callback
  showConfirmModal.value = true
}

const closeConfirmModal = () => {
  showConfirmModal.value = false
  confirmMessage.value = ''
  confirmCallback.value = null
}

// ConfirmModal 组件会自动关闭弹窗，这里只需要执行回调
const handleConfirm = () => {
  if (confirmCallback.value) {
    confirmCallback.value()
  }
  closeConfirmModal()
}

// ========== 详情跳转 ==========
const showDetail = (item) => {
  router.push(`/asset-trading/detail/${item.id}`)
}

</script>

<style scoped>
.asset-trading-view {
  --color-primary: #3B82F6;
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-danger: #EF4444;
  --color-card: #FFFFFF;
  --color-border: #E5E7EB;
  --color-text: #1F2937;
  --color-text-light: #6B7280;
  --color-bg: #F9FAFB;

  min-height: 100%;
}

/* ========== 页面头部 ========== */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}

.page-subtitle {
  font-size: 14px;
  color: var(--color-text-light);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn-create {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.25s ease;
}

.btn-create:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35);
}

.btn-create svg {
  width: 18px;
  height: 18px;
}

/* ========== 统计卡片 ========== */
.section {
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
}

.result-count {
  font-size: 13px;
  color: var(--color-text-light);
}

.stats-grid {
  display: grid;
  gap: 16px;
}

.stats-grid-5 {
  grid-template-columns: repeat(5, 1fr);
}

.stats-grid-6 {
  grid-template-columns: repeat(6, 1fr);
}

.stat-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 20px;
}

.stat-card-header {
  display: flex;
  align-items: center;
  gap: 14px;
}

.stat-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon-wrap svg {
  width: 24px;
  height: 24px;
}

.stat-icon-wrap.total {
  background: linear-gradient(135deg, #E0E7FF 0%, #C7D2FE 100%);
  color: #4F46E5;
}

.stat-icon-wrap.unregistered {
  background: linear-gradient(135deg, #F3F4F6 0%, #E5E7EB 100%);
  color: #6B7280;
}

.stat-icon-wrap.registering {
  background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);
  color: #D97706;
}

.stat-icon-wrap.certifying {
  background: linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%);
  color: #2563EB;
}

.stat-icon-wrap.pending-list {
  background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);
  color: #B45309;
}

.stat-icon-wrap.listed {
  background: linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%);
  color: #059669;
}

.stat-icon-wrap.completed {
  background: linear-gradient(135deg, #EDE9FE 0%, #DDD6FE 100%);
  color: #7C3AED;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: var(--color-text-light);
}

/* ========== 产品列表 - 卡片横向排列 ========== */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.product-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.25s ease;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-card:hover {
  border-color: var(--color-primary);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.type-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  background: #EFF6FF;
  color: #2563EB;
}

.product-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-icon svg {
  width: 22px;
  height: 22px;
  color: white;
}

.product-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-meta-row {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--color-text-light);
}

.card-meta-sep {
  opacity: 0.4;
}

.token-id-text {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 12px;
}

.card-footer {
  margin-top: auto;
  padding-top: 8px;
  /* border-top: 1px dashed #e8eaee; */
  display: flex;
  justify-content: flex-end;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-unregistered {
  background: #F3F4F6;
  color: #6B7280;
}

.status-registering {
  background: #FEF3C7;
  color: #D97706;
}

.status-certifying {
  background: #DBEAFE;
  color: #2563EB;
}

.status-pending-list {
  background: #FEF3C7;
  color: #B45309;
}

.status-listed {
  background: #D1FAE5;
  color: #059669;
}

/* ========== 按钮样式 ========== */
.action-btn {
  padding: 8px;
  width: 100%;
  background: white;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  font-size: 13px;
  color: var(--color-text);
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.action-btn.primary {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.action-btn.primary:hover {
  background: #2563EB;
}

/* ========== 确认弹窗 ========== */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.confirm-modal {
  width: 380px;
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  padding: 28px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: confirmModalIn 0.2s ease-out;
}

@keyframes confirmModalIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.confirm-icon {
  width: 56px;
  height: 56px;
  background: #FEE2E2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.confirm-icon svg {
  width: 28px;
  height: 28px;
  color: #EF4444;
}

.confirm-message {
  font-size: 15px;
  color: var(--color-text);
  text-align: center;
  line-height: 1.6;
  margin: 0 0 24px 0;
  white-space: pre-line;
}

.confirm-actions {
  display: flex;
  gap: 12px;
  width: 100%;
}

.confirm-cancel,
.confirm-delete {
  flex: 1;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.confirm-cancel {
  background: #F3F4F6;
  border: none;
  color: var(--color-text);
}

.confirm-cancel:hover {
  background: #E5E7EB;
}

.confirm-delete {
  background: #EF4444;
  border: none;
  color: white;
}

.confirm-delete:hover {
  background: #DC2626;
}

/* ========== 详情弹窗 ========== */
.detail-modal {
  width: 600px;
  max-height: 80vh;
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  animation: confirmModalIn 0.2s ease-out;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid var(--color-border);
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: #F3F4F6;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #E5E7EB;
}

.modal-close svg {
  width: 18px;
  height: 18px;
  color: var(--color-text);
}

.modal-body {
  padding: 24px;
  overflow-y: auto;
  max-height: calc(80vh - 70px);
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.detail-section h4 {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 14px 0;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: #F9FAFB;
  border-radius: 8px;
}

.detail-label {
  font-size: 12px;
  color: var(--color-text-light);
}

.detail-value {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text);
}

.flow-timeline {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.timeline-item {
  display: flex;
  gap: 14px;
  padding: 12px 0;
  position: relative;
}

.timeline-item:not(:last-child) {
  border-bottom: 1px dashed #E5E7EB;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #D1D5DB;
  flex-shrink: 0;
  margin-top: 3px;
}

.timeline-item.active .timeline-dot {
  background: #3B82F6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
}

.timeline-item.completed .timeline-dot {
  background: #10B981;
}

.timeline-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.timeline-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text);
}

.timeline-item.active .timeline-label {
  color: #2563EB;
}

.timeline-item.completed .timeline-label {
  color: #059669;
}

.timeline-desc {
  font-size: 12px;
  color: var(--color-text-light);
}

/* ========== 响应式 ========== */
@media (max-width: 1200px) {
  .stats-grid-5 {
    grid-template-columns: repeat(3, 1fr);
  }
  .stats-grid-6 {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid-5 {
    grid-template-columns: repeat(2, 1fr);
  }
  .stats-grid-6 {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* ========== 详情弹窗增强 ========== */
.detail-quick-actions {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: center;
}

.quick-action-btn {
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.quick-action-btn.primary {
  background: var(--color-primary);
  color: white;
}

.quick-action-btn.primary:hover {
  background: #2563EB;
}

.cert-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cert-list-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #F9FAFB;
  border-radius: 8px;
}

.cert-list-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cert-list-icon svg {
  width: 18px;
  height: 18px;
  color: #10B981;
}

.cert-list-item.completed .cert-list-icon {
  color: #10B981;
}

.cert-pending-dot {
  width: 12px;
  height: 12px;
  border: 2px solid #D1D5DB;
  border-radius: 50%;
}

.cert-list-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cert-list-label {
  font-size: 14px;
  color: var(--color-text);
}

.cert-list-provider {
  font-size: 12px;
  color: #059669;
}

.cert-list-provider.pending {
  color: #9CA3AF;
}

/* ========== 响应式 ========== */
</style>
