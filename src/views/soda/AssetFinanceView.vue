<template>
  <div class="asset-finance-view">
    <!-- 页面标题 -->
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">SODA资产金融中心</h1>
        <p class="page-subtitle">为已挂牌数据资产提供金融能力</p>
      </div>
    </header>

    <!-- 统计概览 -->
    <section class="section">
      <div class="stats-grid stats-grid-5">
        <!-- 卡片一：总数据 -->
        <article class="stat-card stat-card-overview">
          <div class="stat-card-header">
            <div class="stat-icon-wrap overview">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ overviewStats.totalCount }}</span>
              <span class="stat-label">总资产</span>
            </div>
          </div>
          <div class="stat-detail">
            <span class="stat-status done">已评级 {{ overviewStats.ratedCount }}</span>
            <span class="stat-status processing">未评级 {{ overviewStats.unratedCount }}</span>
          </div>
        </article>

        <!-- 卡片二：入表资产 -->
        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap intangible">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
                <rect x="9" y="3" width="6" height="4" rx="1"/>
                <path d="M9 14l2 2 4-4"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ tableStats.totalValue }}</span>
              <span class="stat-label">入表资产</span>
            </div>
          </div>
          <div class="stat-detail">
            <span class="stat-status done">已入表 {{ tableStats.doneCount }}</span>
            <span class="stat-status processing">进行中 {{ tableStats.processingCount }}</span>
          </div>
        </article>

        <!-- 卡片三：融资规模 -->
        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap financing">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <line x1="2" y1="10" x2="22" y2="10"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ financingStats.totalAmount }}</span>
              <span class="stat-label">融资规模</span>
            </div>
          </div>
          <div class="stat-detail">
            <span class="stat-status done">已完成 {{ financingStats.doneCount }}</span>
            <span class="stat-status processing">进行中 {{ financingStats.processingCount }}</span>
          </div>
        </article>

        <!-- 卡片四：信托计划 -->
        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap trust">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ trustStats.totalScale }}</span>
              <span class="stat-label">信托计划</span>
            </div>
          </div>
          <div class="stat-detail">
            <span class="stat-status done">已运行 {{ trustStats.doneCount }}</span>
            <span class="stat-status processing">筹备中 {{ trustStats.processingCount }}</span>
          </div>
        </article>

        <!-- 卡片五：保险授信 -->
        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap insurance">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                <path d="M12 8v4l3 3"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ insuranceStats.totalCoverage }}</span>
              <span class="stat-label">保险授信</span>
            </div>
          </div>
          <div class="stat-detail">
            <span class="stat-status done">已生效 {{ insuranceStats.doneCount }}</span>
            <span class="stat-status processing">进行中 {{ insuranceStats.processingCount }}</span>
          </div>
        </article>
      </div>
    </section>

    <!-- 业务Tab切换 -->
    <section class="section">
      <div class="section-header">
        <h2 class="section-title">金融资产</h2>
        <span class="result-count">共 {{ currentFilteredData.length }} 条</span>
      </div>

      <!-- 类型筛选和搜索 -->
      <FilterSearchBar
        v-model="activeTab"
        v-model:searchKeyword="searchKeyword"
        :tabs="businessTabs"
        placeholder="搜索资产名称..."
        @reset="handleReset"
      />

      <!-- 待评级 -->
      <div v-if="activeTab === 'pendingRating'" class="product-grid">
        <div v-if="currentFilteredData.length === 0" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/>
            <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
            <line x1="12" y1="12" x2="12" y2="16"/>
            <line x1="10" y1="14" x2="14" y2="14"/>
          </svg>
          <span>暂无待评级业务数据</span>
        </div>
        <article v-for="item in currentFilteredData" :key="item.id" class="product-card" @click="viewPendingRatingDetail(item)">
          <div class="card-top">
            <span class="type-tag">{{ item.category }}</span>
            <span class="status-badge" :class="item.statusClass">{{ item.status }}</span>
          </div>
          <h3 class="product-name">{{ item.assetName }}</h3>
          <div class="card-meta-row">
            <span class="card-meta-item token-id-text">TokenID：&nbsp{{ item.assetId }}</span>
          </div>
          <div class="card-meta-row">
            <span class="card-meta-item">数据规模：&nbsp{{ item.dataSize || '-' }}</span>
          </div>
          <div class="card-footer">
            <button class="action-btn primary" @click.stop="viewPendingRatingDetail(item)">{{ item.status === '评级中' ? '查看进度' : '发起评级' }}</button>
          </div>
        </article>
      </div>

      <!-- 资产评级 -->
      <div v-if="activeTab === 'rating'" class="product-grid">
        <div v-if="currentFilteredData.length === 0" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/>
            <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
            <line x1="12" y1="12" x2="12" y2="16"/>
            <line x1="10" y1="14" x2="14" y2="14"/>
          </svg>
          <span>暂无资产评级业务数据</span>
        </div>
        <article v-for="item in currentFilteredData" :key="item.id" class="product-card" @click="viewRatingDetail(item)">
          <div class="card-top">
            <span class="type-tag" :class="item.typeClass">{{ item.category }}</span>
            <span v-if="item.ratingLevel" class="rating-level-badge" :class="getRatingLevelClass(item.ratingLevel)">{{ item.ratingLevel }}</span>
            <span v-else class="status-badge status-pending">评级中</span>
          </div>
          <h3 class="product-name">{{ item.assetName }}</h3>
          <div class="card-meta-row">
            <span class="card-meta-item label-text">评级机构：</span>
            <span class="card-meta-item">{{ item.ratingAgency || '评级中' }}</span>
          </div>
          <div class="card-meta-row">
            <span class="card-meta-item label-text">资产评分：</span>
            <span class="card-meta-item score-text">{{ item.ratingScore ? item.ratingScore + '分' : '-' }}</span>
          </div>
          <div class="card-meta-row">
            <span class="card-meta-item label-text">评级时间：</span>
            <span class="card-meta-item date-text">{{ item.ratingDate || '-' }}</span>
          </div>
          <div class="card-footer">
            <button class="action-btn primary" @click.stop="viewRatingDetail(item)">{{ item.status === '评级中' ? '查看进度' : '查看详情' }}</button>
          </div>
        </article>
      </div>

      <!-- 金融化应用 -->
      <div v-if="activeTab === 'finance'" class="product-grid">
        <div v-if="currentFilteredData.length === 0" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/>
            <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
            <line x1="12" y1="12" x2="12" y2="16"/>
            <line x1="10" y1="14" x2="14" y2="14"/>
          </svg>
          <span>暂无金融化应用业务数据</span>
        </div>
        <article v-for="item in currentFilteredData" :key="item.id" class="product-card finance-app-card" @click="item.handler(item)">
          <div class="card-top">
            <h3 class="product-name">{{ item.name }}</h3>
            <span v-if="item.ratingLevel" class="rating-level-badge" :class="getRatingLevelClass(item.ratingLevel)">{{ item.ratingLevel }}</span>
          </div>
          <div class="finance-app-status-flex">
            <div class="finance-app-status-item">
              <span class="fa-type-label">数据入表</span>
              <span :class="['fa-status', item.tableEntryStatus]">{{ item.tableEntryText }}</span>
            </div>
            <div class="finance-app-status-item">
              <span class="fa-type-label">质押融资</span>
              <span :class="['fa-status', item.pledgeStatus]">{{ item.pledgeText }}</span>
            </div>
            <div class="finance-app-status-item">
              <span class="fa-type-label">信托服务</span>
              <span :class="['fa-status', item.trustStatus]">{{ item.trustText }}</span>
            </div>
            <div class="finance-app-status-item">
              <span class="fa-type-label">保险授信</span>
              <span :class="['fa-status', item.insuranceStatus]">{{ item.insuranceText }}</span>
            </div>
          </div>
          <div class="card-footer">
            <button class="action-btn primary" @click.stop="item.handler(item)">查看详情</button>
          </div>
        </article>
      </div>
    </section>

    <!-- 全局确认弹窗 -->
    <Teleport to="body">
      <div class="modal-overlay confirm-modal-overlay" v-if="showConfirmModal" @click.self="closeConfirmModal">
        <div class="confirm-modal">
          <div class="confirm-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <p class="confirm-message">{{ confirmMessage }}</p>
          <div class="confirm-actions">
            <button class="confirm-cancel" @click="closeConfirmModal">取消</button>
            <button class="confirm-delete" @click="handleConfirm">确认</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { FilterSearchBar } from '@/components/common'
import { DataFlowService } from '@/services/dataFlowService'
import { SODA_STATUS } from '@/db/database'

const route = useRoute()
const router = useRouter()

// ========== 核心统计（动态计算） ==========

// 解析估值字符串为数值（万）
const parseValuation = (val) => {
  if (!val) return 0
  if (typeof val === 'number') return val
  const str = String(val).replace(/,/g, '')
  if (str.includes('亿')) return parseFloat(str) * 10000
  if (str.includes('万')) return parseFloat(str)
  return parseFloat(str) || 0
}

// 格式化金额（万 → 可读字符串）
const formatAmount = (wan) => {
  if (wan >= 10000) return (wan / 10000).toFixed(2) + '亿'
  return wan.toFixed(0) + '万'
}

// 卡片一：总数据（已评级 = 资产评级 + 金融化应用）
const overviewStats = computed(() => {
  const ratedCount = ratingData.value.length + financeData.value.length
  const unratedCount = pendingRatingData.value.length
  const total = ratedCount + unratedCount
  return {
    totalCount: total + '条',
    ratedCount,
    unratedCount
  }
})

// 卡片二：入表资产
const tableStats = computed(() => {
  const totalWan = tableData.value.reduce((sum, d) => sum + parseValuation(d.amount), 0)
  const doneCount = tableData.value.filter(d => d.status === '已入表').length
  const processingCount = tableData.value.filter(d => ['审核中', '待提交'].includes(d.status)).length
  return {
    totalValue: formatAmount(totalWan),
    doneCount,
    processingCount
  }
})

// 卡片三：融资规模
const financingStats = computed(() => {
  const totalWan = financingData.value.reduce((sum, d) => sum + parseValuation(d.amount), 0)
  const doneCount = financingData.value.filter(d => ['融资中', '已还款'].includes(d.status)).length
  const processingCount = financingData.value.filter(d => ['审批中', '权利公示中'].includes(d.status)).length
  return {
    totalAmount: formatAmount(totalWan),
    doneCount,
    processingCount
  }
})

// 卡片四：信托计划
const trustStats = computed(() => {
  const totalWan = trustData.value.reduce((sum, d) => sum + parseValuation(d.scale), 0)
  const doneCount = trustData.value.filter(d => d.status === '运行中').length
  const processingCount = trustData.value.filter(d => d.status === '筹备中').length
  return {
    totalScale: formatAmount(totalWan),
    doneCount,
    processingCount
  }
})

// 卡片五：保险授信
const insuranceStats = computed(() => {
  const totalWan = insuranceData.value.reduce((sum, d) => sum + parseValuation(d.coverage), 0)
  const doneCount = insuranceData.value.filter(d => d.status === '生效中').length
  const processingCount = insuranceData.value.filter(d => ['续保中', '审核中'].includes(d.status)).length
  return {
    totalCoverage: formatAmount(totalWan),
    doneCount,
    processingCount
  }
})

// ========== Tab配置 ==========
const businessTabs = ref([
  {
    label: '待评级',
    value: 'pendingRating',
    count: 3,
    icon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'
  },
  {
    label: '资产评级',
    value: 'rating',
    count: 6,
    icon: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>'
  },
  {
    label: '金融化应用',
    value: 'finance',
    count: 0,
    icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'
  }
])
const activeTab = ref('pendingRating')
const searchKeyword = ref('')

// ========== 搜索和过滤 ==========

// 各Tab的搜索过滤计算属性
const filteredPendingRatingData = computed(() => {
  if (!searchKeyword.value) return pendingRatingData.value
  return pendingRatingData.value.filter(item => item.assetName.includes(searchKeyword.value))
})

const filteredRatingData = computed(() => {
  if (!searchKeyword.value) return ratingData.value
  return ratingData.value.filter(item => item.assetName.includes(searchKeyword.value))
})

const filteredFinanceData = computed(() => {
  if (!searchKeyword.value) return financeData.value
  return financeData.value.filter(item => (item.name || '').includes(searchKeyword.value))
})

// 当前Tab对应的过滤后数据
const currentFilteredData = computed(() => {
  switch (activeTab.value) {
    case 'pendingRating': return filteredPendingRatingData.value
    case 'rating': return filteredRatingData.value
    case 'finance': return filteredFinanceData.value
    default: return []
  }
})

const handleReset = () => {
  searchKeyword.value = ''
  activeTab.value = 'pendingRating'
}

// ========== 待评级数据 ==========
const pendingRatingData = ref([
  {
    id: 2,
    assetName: '物流运输-轨迹数据产品',
    assetId: 'P20240006',
    category: '物流数据',
    typeClass: 'type-pending',
    valuation: '4500万',
    source: '北京国际大数据交易所',
    applyDate: '2024-03-28',
    status: '待评级',
    statusClass: 'status-draft',
    description: '全国物流运输车辆轨迹实时数据，支持路径优化分析',
    dataSize: '1.8GB',
    dataQuality: '良好',
    complianceStatus: '已通过合规审查'
  },
  {
    id: 3,
    assetName: '农业科技-土壤检测数据',
    assetId: 'P20240007',
    category: '农业数据',
    typeClass: 'type-pending',
    valuation: '1800万',
    source: '深圳数据交易所',
    applyDate: '2024-04-01',
    status: '待评级',
    statusClass: 'status-draft',
    description: '覆盖主要农业产区的土壤养分、酸碱度等检测数据',
    dataSize: '8.7TB',
    dataQuality: '优秀',
    complianceStatus: '合规审查中'
  }
])

// ========== 资产评级数据 ==========
const ratingData = ref([
  {
    id: 1,
    assetName: '华东能源-电力消费数据产品',
    assetId: 'P20240001',
    category: '能源数据',
    typeClass: 'type-energy',
    ratingLevel: 'AAA',
    ratingScore: 92,
    ratingAgency: '中诚信国际',
    valuation: '5000万',
    ratingDate: '2024-02-20',
    status: '已评级',
    statusClass: 'status-success',
    validUntil: '2025-02-20',
    marketLiquidity: '优秀',
    dataCompleteness: '95%',
    riskLevel: '低',
    // 多机构评级结果（含进行中）
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'AAA', ratingScore: 92, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 23, security: 22, quality: 18, value: 17, ownership: 10 } },
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'AA', ratingScore: 86, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 21, security: 21, quality: 17, value: 16, ownership: 9 } },
      { id: 'dagong', name: '大公国际', status: 'processing' }
    ],
    radarScores: { compliance: 23, security: 22, quality: 18, value: 17, ownership: 10 }
  },
  {
    id: 2,
    assetName: '医疗健康-患者画像数据',
    assetId: 'P20240003',
    category: '医疗数据',
    typeClass: 'type-medical',
    ratingLevel: 'AA',
    ratingScore: 85,
    ratingAgency: '联合资信',
    valuation: '1.2亿',
    ratingDate: '2024-03-10',
    status: '已评级',
    statusClass: 'status-success',
    validUntil: '2025-03-10',
    marketLiquidity: '良好',
    dataCompleteness: '92%',
    riskLevel: '中低',
    // 单机构评级结果
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'AA', ratingScore: 85, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 21, security: 20, quality: 17, value: 16, ownership: 9 } }
    ],
    radarScores: { compliance: 21, security: 20, quality: 17, value: 16, ownership: 9 }
  },
  {
    id: 3,
    assetName: '智慧城市-交通流量数据',
    assetId: 'P20240002',
    category: '交通数据',
    typeClass: 'type-transport',
    ratingLevel: 'A',
    ratingScore: 78,
    ratingAgency: '中诚信国际',
    valuation: '8000万',
    ratingDate: '2024-03-15',
    status: '已评级',
    statusClass: 'status-success',
    validUntil: '2025-03-15',
    marketLiquidity: '良好',
    dataCompleteness: '88%',
    riskLevel: '中低',
    // 多机构评级结果（含进行中）
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'A', ratingScore: 78, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 19, security: 18, quality: 15, value: 14, ownership: 8 } },
      { id: 'dongfangjincheng', name: '东方金诚', status: 'completed', ratingLevel: 'A', ratingScore: 76, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 7 } },
      { id: 'dagong', name: '大公国际', status: 'processing' }
    ],
    radarScores: { compliance: 19, security: 18, quality: 15, value: 14, ownership: 8 }
  },
  {
    id: 4,
    assetName: '金融科技-消费信贷数据',
    assetId: 'P20240004',
    category: '金融数据',
    typeClass: 'type-finance',
    ratingLevel: 'BBB',
    ratingScore: 68,
    ratingAgency: '大公国际',
    valuation: '2亿',
    ratingDate: '2024-03-18',
    status: '已评级',
    statusClass: 'status-success',
    validUntil: '2025-03-18',
    marketLiquidity: '一般',
    dataCompleteness: '82%',
    riskLevel: '中',
    // 单机构评级结果
    ratingProviders: [
      { id: 'dagong', name: '大公国际', status: 'completed', ratingLevel: 'BBB', ratingScore: 68, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 } }
    ],
    radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 }
  },
  {
    id: 5,
    assetName: '环保监测-水质检测数据',
    assetId: 'P20240006',
    category: '环保数据',
    typeClass: 'type-pending',
    ratingLevel: 'BB',
    ratingScore: 55,
    ratingAgency: '东方金诚',
    valuation: '1500万',
    ratingDate: '2024-04-02',
    status: '已评级',
    statusClass: 'status-success',
    validUntil: '2025-04-02',
    marketLiquidity: '较差',
    dataCompleteness: '70%',
    riskLevel: '高',
    // 多机构评级结果
    ratingProviders: [
      { id: 'dongfangjincheng', name: '东方金诚', status: 'completed', ratingLevel: 'BB', ratingScore: 55, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 12, security: 11, quality: 9, value: 10, ownership: 6 } },
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'B', ratingScore: 48, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 10, security: 10, quality: 8, value: 9, ownership: 5 } }
    ],
    radarScores: { compliance: 12, security: 11, quality: 9, value: 10, ownership: 6 }
  },
  // 已评级数据
  {
    id: 6,
    assetName: '智能制造-产线监控数据',
    assetId: 'P20240008',
    category: '工业数据',
    typeClass: 'type-industry',
    ratingLevel: 'BBB',
    ratingScore: 72,
    ratingAgency: '东方金诚',
    valuation: '4000万',
    ratingDate: '2024-04-10',
    status: '已评级',
    statusClass: 'status-success',
    source: '广州数据交易所',
    description: '工业产线设备运行监控数据，支持预测性维护',
    dataSize: '2000万条',
    dataQuality: '良好',
    complianceStatus: '已通过合规审查',
    ratingProviders: [
      { id: 'dongfangjincheng', name: '东方金诚', status: 'completed', ratingLevel: 'BBB', ratingScore: 72, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 } }
    ],
    radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 }
  },
  {
    id: 7,
    assetName: '零售电商-用户行为分析',
    assetId: 'P20240005',
    category: '商业数据',
    typeClass: 'type-commerce',
    ratingLevel: 'BBB',
    ratingScore: 70,
    ratingAgency: '联合资信',
    valuation: '3000万',
    ratingDate: '2024-04-08',
    status: '已评级',
    statusClass: 'status-success',
    source: '上海数据交易所',
    description: '基于用户浏览、购买、评价等行为数据构建的用户画像产品',
    dataSize: '1500万条',
    dataQuality: '优秀',
    complianceStatus: '已通过合规审查',
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'BBB', ratingScore: 70, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 16, security: 15, quality: 14, value: 13, ownership: 8 } }
    ],
    radarScores: { compliance: 16, security: 15, quality: 14, value: 13, ownership: 8 }
  }
])

// ========== 入表数据（金融化应用独立资产，与资产评级不重叠） ==========
const tableData = ref([
  {
    id: 1,
    assetName: '通信科技-5G基站运营数据',
    assetId: 'F20240001',
    ratingLevel: 'AAA',
    tableType: '无形资产',
    typeClass: 'type-intangible',
    amount: '6000万',
    reportType: '资产负债表',
    tableDate: '2024-03-15',
    status: '已入表',
    statusClass: 'status-success',
    accountingStandard: '企业会计准则',
    amortizationPeriod: '10年',
    residualValue: '600万',
    auditor: '普华永道',
    auditDate: '2024-03-10'
  },
  {
    id: 2,
    assetName: '教育培训-在线学习行为数据',
    assetId: 'F20240002',
    ratingLevel: 'AA',
    tableType: '数据资产',
    typeClass: 'type-asset',
    amount: '1.5亿',
    reportType: '利润表',
    tableDate: '2024-03-20',
    status: '审核中',
    statusClass: 'status-pending',
    accountingStandard: '企业会计准则',
    amortizationPeriod: '5年',
    residualValue: '1500万',
    auditor: '德勤',
    expectedAuditDate: '2024-04-05'
  },
  {
    id: 3,
    assetName: '新能源-光伏发电监测数据',
    assetId: 'F20240003',
    ratingLevel: 'A',
    tableType: '无形资产',
    typeClass: 'type-intangible',
    amount: '9000万',
    reportType: '资产负债表',
    tableDate: '2024-02-28',
    status: '已入表',
    statusClass: 'status-success',
    accountingStandard: '企业会计准则',
    amortizationPeriod: '8年',
    residualValue: '900万',
    auditor: '毕马威',
    auditDate: '2024-02-20'
  },
  {
    id: 4,
    assetName: '房地产-商业地产交易数据',
    assetId: 'F20240004',
    ratingLevel: 'BBB+',
    tableType: '数据资产',
    typeClass: 'type-asset',
    amount: '3500万',
    reportType: '经营表',
    tableDate: '2024-03-25',
    status: '审核中',
    statusClass: 'status-pending',
    accountingStandard: '企业会计准则',
    amortizationPeriod: '6年',
    residualValue: '350万',
    auditor: '普华永道',
    expectedAuditDate: '2024-04-15'
  },
  {
    id: 5,
    assetName: '文旅消费-景区客流数据',
    assetId: 'F20240005',
    ratingLevel: 'BBB',
    tableType: '数据资产',
    typeClass: 'type-asset',
    amount: '2800万',
    reportType: '经营表',
    tableDate: '2024-04-12',
    status: '审核中',
    statusClass: 'status-pending',
    accountingStandard: '企业会计准则',
    amortizationPeriod: '7年',
    residualValue: '280万',
    auditor: '安永',
    expectedAuditDate: '2024-04-25'
  },
  // 场景：评级不够，四类全部未完成/被拒绝
  {
    id: 6,
    assetName: '餐饮服务-食品安全检测数据',
    assetId: 'F20240006',
    ratingLevel: 'BB',
    tableType: '数据资产',
    typeClass: 'type-asset',
    amount: '1200万',
    reportType: '经营表',
    tableDate: '',
    status: '待提交',
    statusClass: 'status-draft',
    accountingStandard: '企业会计准则',
    amortizationPeriod: '5年',
    residualValue: '120万',
    preparer: '餐饮事业部'
  }
])

// ========== 质押融资数据（金融化应用独立资产，与资产评级不重叠） ==========
const financingData = ref([
  {
    id: 1,
    assetName: '通信科技-5G基站运营数据',
    ratingLevel: 'AAA',
    icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
    pledgeRate: '70%',
    term: '12个月',
    status: '融资中',
    statusClass: 'status-financing',
    amount: '4200万',
    valuation: '6000万',
    rate: '4.5%',
    institution: '浦发银行',
    applyDate: '2024-03-10',
    repaymentMethod: '按月付息到期还本',
    nextPaymentDate: '2024-04-10',
    progressPercent: 25,
    totalInterest: '189万'
  },
  {
    id: 2,
    assetName: '教育培训-在线学习行为数据',
    ratingLevel: 'AA',
    icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    iconBg: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    pledgeRate: '65%',
    term: '6个月',
    status: '权利公示中',
    statusClass: 'status-pending',
    amount: '9750万',
    valuation: '1.5亿',
    rate: '4.8%',
    institution: '招商银行',
    applyDate: '2024-03-15',
    expectedPublishDate: '2024-04-15',
    publishInstitution: '动产融资统一登记公示系统',
    publishProgress: '等待公示'
  },
  {
    id: 3,
    assetName: '新能源-光伏发电监测数据',
    ratingLevel: 'A',
    icon: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    pledgeRate: '60%',
    term: '12个月',
    status: '审批中',
    statusClass: 'status-pending',
    amount: '5400万',
    valuation: '9000万',
    rate: '5.5%',
    institution: '兴业银行',
    applyDate: '2024-03-22',
    expectedApprovalDate: '2024-04-05',
    reviewer: '风控部',
    reviewProgress: '资料审核中'
  },
  // 场景4：不予受理（评级不够）
  {
    id: 4,
    assetName: '餐饮服务-食品安全检测数据',
    ratingLevel: 'BB',
    icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    iconBg: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
    pledgeRate: '0%',
    term: '-',
    status: '已拒绝',
    statusClass: 'status-rejected',
    amount: '0',
    valuation: '1200万',
    rate: '-',
    institution: '工商银行',
    applyDate: '2024-04-01',
    rejectReason: '信用评级BB，未达到质押融资门槛（需BBB及以上）'
  },
  {
    id: 5,
    assetName: '房地产-商业地产交易数据',
    ratingLevel: 'BBB+',
    icon: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    iconBg: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
    pledgeRate: '55%',
    term: '12个月',
    status: '融资中',
    statusClass: 'status-pending',
    amount: '1925万',
    valuation: '3500万',
    rate: '5.0%',
    institution: '建设银行',
    applyDate: '2024-03-25',
    expectedFundingDate: '2024-04-25',
    fundingProgress: '60%'
  },
  {
    id: 6,
    assetName: '文旅消费-景区客流数据',
    ratingLevel: 'BBB',
    icon: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    iconBg: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
    pledgeRate: '50%',
    term: '18个月',
    status: '审批中',
    statusClass: 'status-pending',
    amount: '1400万',
    valuation: '2800万',
    rate: '5.5%',
    institution: '交通银行',
    applyDate: '2024-04-05',
    expectedApprovalDate: '2024-04-20',
    reviewer: '风控部',
    reviewProgress: '尽调审核中'
  }
])

// ========== 信托数据（金融化应用独立资产，与资产评级不重叠） ==========
const trustData = ref([
  {
    id: 1,
    planName: '通信数据收益权信托计划001',
    assetName: '通信科技-5G基站运营数据',
    ratingLevel: 'AAA',
    trustee: '中信信托',
    status: '运行中',
    statusClass: 'status-running',
    scale: '6000万',
    assets: '3个资产包',
    term: '24个月',
    progress: 45,
    createDate: '2023-06-15',
    expectedReturn: '7.5%',
    investors: 12,
    nextDistributionDate: '2024-06-15',
    accumulatedIncome: '2025万',
    riskLevel: '中等风险'
  },
  {
    id: 2,
    planName: '教育数据保全信托计划002',
    assetName: '教育培训-在线学习行为数据',
    ratingLevel: 'AA',
    trustee: '平安信托',
    status: '筹备中',
    statusClass: 'status-preparing',
    scale: '1.5亿',
    assets: '2个资产包',
    term: '12个月',
    progress: 0,
    createDate: '2024-03-20',
    expectedReturn: '6.8%',
    expectedLaunchDate: '2024-04-20',
    preparationProgress: '产品备案中',
    targetInvestors: 8
  },
  {
    id: 3,
    planName: '餐饮数据信托计划003',
    assetName: '餐饮服务-食品安全检测数据',
    ratingLevel: 'BB',
    trustee: '中融信托',
    status: '已拒绝',
    statusClass: 'status-rejected',
    scale: '1200万',
    assets: '1个资产包',
    term: '12个月',
    progress: 0,
    createDate: '2024-03-25',
    rejectReason: '资产评级未达信托门槛（需BBB及以上）',
    riskLevel: '高风险'
  },
  {
    id: 4,
    planName: '新能源数据信托计划004',
    assetName: '新能源-光伏发电监测数据',
    ratingLevel: 'A',
    trustee: '华润信托',
    status: '筹备中',
    statusClass: 'status-preparing',
    scale: '9000万',
    assets: '2个资产包',
    term: '18个月',
    progress: 0,
    createDate: '2024-04-01',
    expectedReturn: '6.5%',
    expectedLaunchDate: '2024-05-15',
    preparationProgress: '方案设计中',
    targetInvestors: 10
  },
  {
    id: 5,
    planName: '房地产数据信托计划005',
    assetName: '房地产-商业地产交易数据',
    ratingLevel: 'BBB+',
    trustee: '外贸信托',
    status: '筹备中',
    statusClass: 'status-preparing',
    scale: '3500万',
    assets: '1个资产包',
    term: '12个月',
    progress: 0,
    createDate: '2024-04-08',
    expectedReturn: '6.0%',
    expectedLaunchDate: '2024-05-20',
    preparationProgress: '合规审查中',
    targetInvestors: 6
  },
  {
    id: 6,
    planName: '文旅数据信托计划006',
    assetName: '文旅消费-景区客流数据',
    ratingLevel: 'BBB',
    trustee: '中粮信托',
    status: '筹备中',
    statusClass: 'status-preparing',
    scale: '2800万',
    assets: '1个资产包',
    term: '12个月',
    progress: 0,
    createDate: '2024-04-10',
    expectedReturn: '5.8%',
    expectedLaunchDate: '2024-05-25',
    preparationProgress: '产品设计中',
    targetInvestors: 5
  }
])

// ========== 保险数据（金融化应用独立资产，与资产评级不重叠） ==========
const insuranceData = ref([
  {
    id: 1,
    assetName: '通信科技-5G基站运营数据',
    ratingLevel: 'AAA',
    insuranceType: '数据安全险',
    typeClass: 'type-security',
    typeIcon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    status: '生效中',
    statusClass: 'status-active',
    policyNo: 'DSI-2024-001',
    insurer: '太平洋保险',
    coverage: '6000万',
    premium: '18万/年',
    expireDate: '2025-03-15',
    deductibles: '10万',
    claimsCount: 0,
    insuredAmount: '6000万',
    coverageScope: '数据泄露、数据损坏、网络攻击'
  },
  {
    id: 2,
    assetName: '教育培训-在线学习行为数据',
    ratingLevel: 'AA',
    insuranceType: '数据泄露险',
    typeClass: 'type-leak',
    typeIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    status: '生效中',
    statusClass: 'status-active',
    policyNo: 'DLI-2024-002',
    insurer: '人保财险',
    coverage: '1.5亿',
    premium: '45万/年',
    expireDate: '2025-02-28',
    deductibles: '5万',
    claimsCount: 1,
    lastClaimDate: '2024-01-15',
    claimAmount: '20万',
    coverageScope: '数据泄露、个人信息泄露'
  },
  // 场景4：不予受理（评级不够）
  {
    id: 3,
    assetName: '餐饮服务-食品安全检测数据',
    ratingLevel: 'BB',
    insuranceType: '数据价值险',
    typeClass: 'type-value',
    typeIcon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    status: '已拒绝',
    statusClass: 'status-rejected',
    policyNo: '-',
    insurer: '太平洋保险',
    coverage: '0',
    premium: '-',
    expireDate: '-',
    deductibles: '-',
    claimsCount: 0,
    rejectReason: '资产评级BB，不符合承保条件（需BBB及以上）',
    coverageScope: '-'
  },
  {
    id: 4,
    assetName: '新能源-光伏发电监测数据',
    ratingLevel: 'A',
    insuranceType: '数据安全险',
    typeClass: 'type-security',
    typeIcon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    status: '生效中',
    statusClass: 'status-active',
    policyNo: 'DSI-2024-003',
    insurer: '中国人寿',
    coverage: '9000万',
    premium: '28万/年',
    expireDate: '2025-04-01',
    deductibles: '10万',
    claimsCount: 0,
    coverageScope: '数据安全、数据损坏'
  },
  {
    id: 5,
    assetName: '房地产-商业地产交易数据',
    ratingLevel: 'BBB+',
    insuranceType: '数据价值险',
    typeClass: 'type-value',
    typeIcon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    status: '生效中',
    statusClass: 'status-active',
    policyNo: 'DVI-2024-005',
    insurer: '平安保险',
    coverage: '3500万',
    premium: '12万/年',
    expireDate: '2025-03-14',
    deductibles: '8万',
    claimsCount: 0,
    coverageScope: '数据价值贬损、市场风险'
  },
  {
    id: 6,
    assetName: '文旅消费-景区客流数据',
    ratingLevel: 'BBB',
    insuranceType: '数据泄露险',
    typeClass: 'type-leak',
    typeIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    status: '生效中',
    statusClass: 'status-active',
    policyNo: 'DLI-2024-004',
    insurer: '新华保险',
    coverage: '2800万',
    premium: '9万/年',
    expireDate: '2025-04-08',
    deductibles: '5万',
    claimsCount: 0,
    coverageScope: '数据泄露、消费数据安全'
  }
])

// ========== 弹窗相关 ==========
const showConfirmModal = ref(false)
const confirmMessage = ref('')
const confirmCallback = ref(null)

const closeConfirmModal = () => {
  showConfirmModal.value = false
  confirmMessage.value = ''
  confirmCallback.value = null
}

const handleConfirm = () => {
  if (confirmCallback.value) {
    confirmCallback.value()
  }
  closeConfirmModal()
}

const viewFinancingDetail = (item) => {
  router.push({ path: `/asset-finance/detail/${item.id}`, query: { type: '质押融资' } })
}

const viewTrustDetail = (item) => {
  router.push({ path: `/asset-finance/detail/${item.id}`, query: { type: '信托服务' } })
}

const viewInsuranceDetail = (item) => {
  router.push({ path: `/asset-finance/detail/${item.id}`, query: { type: '保险授信' } })
}

const viewFinanceAppDetail = (item) => {
  router.push({ path: `/asset-finance/detail/${item.rawId}`, query: { type: item.rawType } })
}

const viewPendingRatingDetail = (item) => {
  router.push({ path: `/asset-finance/detail/${item.id}`, query: { type: '待评级' } })
}

const viewRatingDetail = (item) => {
  router.push({ path: `/asset-finance/detail/${item.id}`, query: { type: '资产评级' } })
}

// 投资级评级列表（BBB及以上可进入金融化应用）
const INVESTMENT_GRADES = ['AAA', 'AA', 'A', 'BBB+', 'BBB']

// ========== 金融化应用数据（按资产聚合，四类同时展示） ==========
// 注意：金融化应用使用独立资产数据，不与资产评级(ratingData)重叠
const financeData = computed(() => {
  // 收集所有资产名称，去重
  const assetMap = new Map()

  // 入表数据
  tableData.value.forEach(item => {
    const key = item.assetName
    const ratingLevel = item.ratingLevel || ''
    // 跳过非投资级（BB/B评级不应出现在金融化应用列表）
    if (ratingLevel && !INVESTMENT_GRADES.includes(ratingLevel)) return
    if (!assetMap.has(key)) {
      assetMap.set(key, { name: key, ratingLevel, tableEntry: null, pledge: null, trust: null, insurance: null })
    }
    const entry = assetMap.get(key)
    if (item.status === '已入表') {
      entry.tableEntry = { status: 'completed', text: '已完成' }
    } else if (item.status === '审核中') {
      entry.tableEntry = { status: 'processing', text: `${item.auditor || '审计机构'}受理中` }
    } else if (item.status === '已拒绝') {
      entry.tableEntry = { status: 'rejected', text: '不予受理' }
    } else {
      entry.tableEntry = { status: 'pending', text: '未完成' }
    }
  })

  // 质押融资数据
  financingData.value.forEach(item => {
    const key = item.assetName
    const ratingLevel = item.ratingLevel || ''
    // 跳过非投资级
    if (ratingLevel && !INVESTMENT_GRADES.includes(ratingLevel)) return
    if (!assetMap.has(key)) {
      assetMap.set(key, { name: key, ratingLevel, tableEntry: null, pledge: null, trust: null, insurance: null })
    }
    const entry = assetMap.get(key)
    if (item.status === '已还款') {
      entry.pledge = { status: 'completed', text: `已完成·融资金额${item.amount}` }
    } else if (item.status === '融资中' || item.status === '审批中') {
      entry.pledge = { status: 'processing', text: `${item.institution}受理中` }
    } else if (item.status === '权利公示中') {
      entry.pledge = { status: 'processing', text: '权利公示中' }
    } else if (item.status === '已拒绝') {
      entry.pledge = { status: 'rejected', text: '不予受理' }
    } else {
      entry.pledge = { status: 'pending', text: '未完成' }
    }
  })

  // 信托数据
  trustData.value.forEach(item => {
    const key = item.assetName || item.planName
    const ratingLevel = item.ratingLevel || ''
    // 跳过非投资级
    if (ratingLevel && !INVESTMENT_GRADES.includes(ratingLevel)) return
    if (!assetMap.has(key)) {
      assetMap.set(key, { name: key, ratingLevel, tableEntry: null, pledge: null, trust: null, insurance: null })
    }
    const entry = assetMap.get(key)
    if (item.status === '运行中') {
      entry.trust = { status: 'completed', text: `已完成·信托评估${item.scale}` }
    } else if (item.status === '筹备中') {
      entry.trust = { status: 'processing', text: `${item.trustee}受理中` }
    } else if (item.status === '已拒绝') {
      entry.trust = { status: 'rejected', text: '不予受理' }
    } else {
      entry.trust = { status: 'pending', text: '未完成' }
    }
  })

  // 保险数据
  insuranceData.value.forEach(item => {
    const key = item.assetName
    const ratingLevel = item.ratingLevel || ''
    // 跳过非投资级
    if (ratingLevel && !INVESTMENT_GRADES.includes(ratingLevel)) return
    if (!assetMap.has(key)) {
      assetMap.set(key, { name: key, ratingLevel, tableEntry: null, pledge: null, trust: null, insurance: null })
    }
    const entry = assetMap.get(key)
    if (item.status === '生效中') {
      entry.insurance = { status: 'completed', text: `已完成·授信额度${item.coverage}` }
    } else if (item.status === '已到期') {
      entry.insurance = { status: 'processing', text: `${item.insurer}续保中` }
    } else if (item.status === '已拒绝') {
      entry.insurance = { status: 'rejected', text: '不予受理' }
    } else {
      entry.insurance = { status: 'pending', text: '未完成' }
    }
  })

  return Array.from(assetMap.values()).map(item => {
    // 确定路由目标：优先取有实际数据（非pending）的类型
    const routeTarget = getRouteTargetForItem(item)
    return {
      id: 'fa-' + item.name,
      name: item.name,
      ratingLevel: item.ratingLevel,
      tableEntryStatus: item.tableEntry?.status || 'pending',
      tableEntryText: item.tableEntry?.text || '未完成',
      pledgeStatus: item.pledge?.status || 'pending',
      pledgeText: item.pledge?.text || '未完成',
      trustStatus: item.trust?.status || 'pending',
      trustText: item.trust?.text || '未完成',
      insuranceStatus: item.insurance?.status || 'pending',
      insuranceText: item.insurance?.text || '未完成',
      rawId: routeTarget.id,
      rawType: routeTarget.type,
      handler: viewFinanceAppDetail
    }
  })

  // 辅助函数：确定路由目标（id + businessType）
  function getRouteTargetForItem(item) {
    // 优先级：信托 > 保险 > 融资 > 入表
    if (item.trust && item.trust.status !== 'pending') {
      const t = trustData.value.find(d => (d.assetName || d.planName) === item.name)
      if (t) return { id: t.id, type: '信托服务' }
    }
    if (item.insurance && item.insurance.status !== 'pending') {
      const t = insuranceData.value.find(d => d.assetName === item.name)
      if (t) return { id: t.id, type: '保险授信' }
    }
    if (item.pledge && item.pledge.status !== 'pending') {
      const t = financingData.value.find(d => d.assetName === item.name)
      if (t) return { id: t.id, type: '质押融资' }
    }
    if (item.tableEntry) {
      const t = tableData.value.find(d => d.assetName === item.name)
      if (t) return { id: t.id, type: '入表管理' }
    }
    // 兜底：取入表数据
    const t = tableData.value.find(d => d.assetName === item.name)
    if (t) return { id: t.id, type: '入表管理' }
    return { id: 1, type: '入表管理' }
  }
})

// 辅助函数：评级等级样式
const getRatingLevelClass = (level) => {
  if (!level) return ''
  if (['AAA', 'AA', 'A'].includes(level)) return 'level-high'
  if (['BBB', 'BB', 'B'].includes(level)) return 'level-mid'
  return 'level-low'
}

// 动态更新tab计数
const tabs = businessTabs.value
watch([pendingRatingData, ratingData, financeData], () => {
  tabs[0].count = pendingRatingData.value.length
  tabs[1].count = ratingData.value.length
  tabs[2].count = financeData.value.length
}, { immediate: true })

// 初始化时从数据库加载 SODA 种子数据
onMounted(async () => {
  // ====== 新增：从数据库加载SODA流转过来的待评级数据 ======
  try {
    const dbAssets = await DataFlowService.getSodaAssets()
    if (dbAssets.length > 0) {
      // 将DB数据转为待评级格式，合并到pendingRatingData
      const dbPendingItems = dbAssets
        .filter(a => a.status === SODA_STATUS.PENDING_RATING)
        .map(a => ({
          id: a.id,
          assetName: a.assetName,
          assetId: a.assetId,
          category: a.category || '未分类',
          typeClass: 'type-pending',
          valuation: '估值待定',
          source: '数据流转',
          applyDate: new Date(a.createdAt).toLocaleDateString('zh-CN'),
          status: '待评级',
          statusClass: 'status-draft',
          description: `从PODA权证中心流转过来的挂牌资产，TokenID: ${a.assetId}`,
          dataSize: a.dataSize || '-',
          dataQuality: '待评估',
          complianceStatus: '流转资产'
        }))

      // DB中评级完成的数据，加入评级列表
      const dbRatedItems = dbAssets
        .filter(a => a.ratingLevel)
        .map(a => ({
          id: a.id,
          assetName: a.assetName,
          assetId: a.assetId,
          category: a.category || '未分类',
          typeClass: 'type-energy',
          ratingLevel: a.ratingLevel,
          ratingScore: a.ratingScore,
          ratingAgency: a.ratingAgency || '评级机构',
          valuation: '估值待定',
          ratingDate: new Date(a.updatedAt).toLocaleDateString('zh-CN'),
          status: '已评级',
          statusClass: 'status-success',
          validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString('zh-CN'),
          marketLiquidity: a.status === SODA_STATUS.FINANCE_READY ? '良好' : '一般',
          dataCompleteness: '85%',
          riskLevel: ['AAA', 'AA', 'A'].includes(a.ratingLevel) ? '低' : '中',
          ratingResult: a.ratingResult
        }))

      // ====== 新增：投资级（AAA/AA/A/BBB）评级完成的数据 → 流转到金融化应用 ======
      const INVESTMENT_GRADES_LOCAL = ['AAA', 'AA', 'A', 'BBB+', 'BBB']
      const dbFinanceAssets = dbAssets
        .filter(a => a.status === SODA_STATUS.FINANCE_READY && a.ratingLevel && INVESTMENT_GRADES_LOCAL.includes(a.ratingLevel))

      // 将DB数据转为各金融类型条目（入表/融资/信托/保险），根据 financeStates 映射状态
      const dbFinanceTableItems = []
      const dbFinancingItems = []
      const dbTrustItems = []
      const dbInsuranceItems = []

      dbFinanceAssets.forEach(a => {
        const fs = a.financeStates || {}
        const baseInfo = {
          id: a.id,
          assetName: a.assetName,
          assetId: a.assetId,
          ratingLevel: a.ratingLevel,
          ratingScore: a.ratingScore,
          ratingAgency: a.ratingAgency || '评级机构',
          source: '数据流转',
          processingMethod: '评级流转'
        }

        // 入表管理
        const tableState = fs['入表管理']
        let tableStatus = '待提交'
        if (tableState?.completed) tableStatus = '已入表'
        else if (tableState?.state === 'processing') tableStatus = '审核中'
        dbFinanceTableItems.push({
          ...baseInfo,
          tableType: '无形资产',
          typeClass: 'type-intangible',
          amount: '估值待定',
          reportType: '资产负债表',
          tableDate: new Date(a.updatedAt).toLocaleDateString('zh-CN'),
          status: tableStatus,
          statusClass: tableStatus === '已入表' ? 'status-success' : tableStatus === '审核中' ? 'status-processing' : 'status-pending',
          accountingStandard: '企业会计准则',
          amortizationPeriod: '-',
          residualValue: '-'
        })

        // 质押融资
        const pledgeState = fs['质押融资']
        let pledgeStatus = '待提交'
        if (pledgeState?.completed) pledgeStatus = '已还款'
        else if (pledgeState?.state === 'processing') pledgeStatus = '审批中'
        dbFinancingItems.push({
          ...baseInfo,
          icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
          iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
          financingType: '数据资产质押融资',
          amount: '估值待定',
          financingDate: new Date(a.updatedAt).toLocaleDateString('zh-CN'),
          status: pledgeStatus,
          statusClass: pledgeStatus === '已还款' ? 'status-success' : pledgeStatus === '审批中' ? 'status-processing' : 'status-pending',
          institution: '待选择',
          reviewProgress: pledgeStatus === '审批中' ? '审批中' : '待提交'
        })

        // 信托服务
        const trustState = fs['信托服务']
        let trustStatus = '待提交'
        if (trustState?.completed) trustStatus = '运行中'
        else if (trustState?.state === 'processing') trustStatus = '筹备中'
        dbTrustItems.push({
          ...baseInfo,
          planName: a.assetName + '收益权信托计划',
          icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
          iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
          trustType: '数据资产信托',
          amount: '估值待定',
          trustDate: new Date(a.updatedAt).toLocaleDateString('zh-CN'),
          status: trustStatus,
          statusClass: trustStatus === '运行中' ? 'status-success' : trustStatus === '筹备中' ? 'status-processing' : 'status-pending',
          trustee: '待选择',
          targetInvestors: 5
        })

        // 保险授信
        const insuranceState = fs['保险授信']
        let insuranceStatus = '待提交'
        if (insuranceState?.completed) insuranceStatus = '生效中'
        else if (insuranceState?.state === 'processing') insuranceStatus = '已到期'
        dbInsuranceItems.push({
          ...baseInfo,
          icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
          iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
          insuranceType: '数据资产保险',
          coverage: '待定',
          premium: '-',
          expireDate: '-',
          status: insuranceStatus,
          statusClass: insuranceStatus === '生效中' ? 'status-success' : insuranceStatus === '已到期' ? 'status-processing' : 'status-pending',
          insurer: '待选择'
        })
      })

      // 合并：DB数据追加到原有mock数据前面
      if (dbPendingItems.length > 0) {
        const existingIds = new Set(pendingRatingData.value.map(d => d.assetName))
        const newItems = dbPendingItems.filter(d => !existingIds.has(d.assetName))
        pendingRatingData.value = [...newItems, ...pendingRatingData.value]
      }
      if (dbRatedItems.length > 0) {
        const existingIds = new Set(ratingData.value.map(d => d.assetName))
        const newItems = dbRatedItems.filter(d => !existingIds.has(d.assetName))
        ratingData.value = [...newItems, ...ratingData.value]
      }
      // 将投资级数据合并到 tableData（金融化应用-入表管理）
      if (dbFinanceTableItems.length > 0) {
        const existingNames = new Set(tableData.value.map(d => d.assetName))
        const newItems = dbFinanceTableItems.filter(d => !existingNames.has(d.assetName))
        tableData.value = [...newItems, ...tableData.value]
      }
      // 将投资级数据合并到 financingData（质押融资）
      if (dbFinancingItems.length > 0) {
        const existingNames = new Set(financingData.value.map(d => d.assetName))
        const newItems = dbFinancingItems.filter(d => !existingNames.has(d.assetName))
        financingData.value = [...newItems, ...financingData.value]
      }
      // 将投资级数据合并到 trustData（信托服务）
      if (dbTrustItems.length > 0) {
        const existingNames = new Set(trustData.value.map(d => (d.assetName || d.planName)))
        const newItems = dbTrustItems.filter(d => !existingNames.has(d.assetName))
        trustData.value = [...newItems, ...trustData.value]
      }
      // 将投资级数据合并到 insuranceData（保险授信）
      if (dbInsuranceItems.length > 0) {
        const existingNames = new Set(insuranceData.value.map(d => d.assetName))
        const newItems = dbInsuranceItems.filter(d => !existingNames.has(d.assetName))
        insuranceData.value = [...newItems, ...insuranceData.value]
      }
    }
  } catch (e) {
    console.warn('[数据流转] 从数据库加载SODA数据失败:', e)
  }
})

// 从详情页返回时，重新从 DB 和 localStorage 刷新金融化应用状态
const refreshFinanceStates = async () => {
  try {
    const dbAssets = await DataFlowService.getSodaAssets()
    if (dbAssets.length === 0) return

    const INVESTMENT_GRADES_LOCAL = ['AAA', 'AA', 'A', 'BBB+', 'BBB']

    dbAssets.forEach(a => {
      const fs = a.financeStates || {}
      const numId = a.id

      // 更新入表管理状态
      const tableIdx = tableData.value.findIndex(d => Number(d.id) === numId)
      if (tableIdx >= 0) {
        const tableState = fs['入表管理']
        if (tableState?.completed) tableData.value[tableIdx].status = '已入表'
        else if (tableState?.state === 'processing') tableData.value[tableIdx].status = '审核中'
        else tableData.value[tableIdx].status = '待提交'
      }

      // 更新质押融资状态
      const finIdx = financingData.value.findIndex(d => Number(d.id) === numId)
      if (finIdx >= 0) {
        const pledgeState = fs['质押融资']
        if (pledgeState?.completed) financingData.value[finIdx].status = '已还款'
        else if (pledgeState?.state === 'processing') financingData.value[finIdx].status = '审批中'
        else financingData.value[finIdx].status = '待提交'
      }

      // 更新信托服务状态
      const trustIdx = trustData.value.findIndex(d => Number(d.id) === numId)
      if (trustIdx >= 0) {
        const trustState = fs['信托服务']
        if (trustState?.completed) trustData.value[trustIdx].status = '运行中'
        else if (trustState?.state === 'processing') trustData.value[trustIdx].status = '筹备中'
        else trustData.value[trustIdx].status = '待提交'
      }

      // 更新保险授信状态
      const insIdx = insuranceData.value.findIndex(d => Number(d.id) === numId)
      if (insIdx >= 0) {
        const insuranceState = fs['保险授信']
        if (insuranceState?.completed) insuranceData.value[insIdx].status = '生效中'
        else if (insuranceState?.state === 'processing') insuranceData.value[insIdx].status = '已到期'
        else insuranceData.value[insIdx].status = '待提交'
      }
    })
  } catch (e) {
    console.warn('[数据流转] 刷新金融化状态失败:', e)
  }
}

// 当从详情页返回时刷新数据
watch(() => route.path, (newPath) => {
  if (newPath && newPath.startsWith('/asset-finance') && !newPath.includes('/detail/')) {
    refreshFinanceStates()
  }
})
</script>

<style scoped>
.asset-finance-view {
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

/* ========== 统计卡片 ========== */
.section {
  margin-bottom: 32px;
}

.stats-grid {
  display: grid;
  gap: 16px;
}

.stats-grid-4 {
  grid-template-columns: repeat(4, 1fr);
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
  margin-bottom: 12px;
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

.stat-icon-wrap.intangible {
  background: linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%);
  color: #2563EB;
}

.stat-icon-wrap.financing {
  background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);
  color: #D97706;
}

.stat-icon-wrap.trust {
  background: linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%);
  color: #059669;
}

.stat-icon-wrap.insurance {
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

.stat-detail {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
}

.stat-amount {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-light);
}

/* ========== 5卡片统计 ========== */
.stats-grid-5 {
  grid-template-columns: repeat(5, 1fr);
}

/* 卡片一：总数据 */
.stat-card-overview .stat-value {
  font-size: 24px;
}

/* 卡片状态标签 */
.stat-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
}

.stat-status + .stat-status {
  margin-left: 12px;
}

.stat-status::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.stat-status.done {
  color: #059669;
}

.stat-status.done::before {
  background: #10B981;
}

.stat-status.processing {
  color: #D97706;
}

.stat-status.processing::before {
  background: #F59E0B;
}

/* 图标：overview */
.stat-icon-wrap.overview {
  background: linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%);
  color: #2563EB;
}

/* ========== 业务Tab ========== */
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

/* 空状态 */
.empty-state {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: var(--color-text-light);
}

.empty-state svg {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
  opacity: 0.4;
}

.empty-state span {
  font-size: 14px;
}

/* .tab-count {
  padding: 2px 6px;
  background: rgba(0, 0, 0, 0.06);
  border-radius: 4px;
  font-size: 11px;
} */

/* .tab-btn.active .tab-count {
  background: rgba(59, 130, 246, 0.1);
  color: var(--color-primary);
} */

/* ========== Tab内容区 ========== */
/* ========== 产品卡片（统一） ========== */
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

.card-meta-item.amount-inline {
  font-weight: 600;
  color: var(--color-primary);
}

.card-meta-item.date-text {
  font-size: 12px;
}

.card-meta-item.token-id-text {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 12px;
}

.card-meta-item.rating-level {
  font-weight: 700;
  font-size: 14px;
  color: #F59E0B;
}

.card-footer {
  margin-top: auto;
  padding-top: 8px;
  /* border-top: 1px dashed #e8eaee; */
  display: flex;
  justify-content: flex-end;
}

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

.type-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  background: #EFF6FF;
  color: #2563EB;
}

.type-tag.type-intangible {
  background: #DBEAFE;
  color: #2563EB;
}

.type-tag.type-asset {
  background: #D1FAE5;
  color: #059669;
}

.type-tag.type-financing {
  background: #FEF3C7;
  color: #D97706;
}

.type-tag.type-trust {
  background: #D1FAE5;
  color: #059669;
}

.type-tag.type-security {
  background: #D1FAE5;
  color: #059669;
}

.type-tag.type-leak {
  background: #FEE2E2;
  color: #DC2626;
}

.type-tag.type-value {
  background: #DBEAFE;
  color: #2563EB;
}

.type-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.status-success,
.status-badge.status-active {
  background: #D1FAE5;
  color: #059669;
}

.status-badge.status-pending,
.status-badge.status-financing {
  background: #FEF3C7;
  color: #D97706;
}

.status-badge.status-draft {
  background: #F3F4F6;
  color: #6B7280;
}

.status-badge.status-completed,
.status-badge.status-running {
  background: #D1FAE5;
  color: #059669;
}

.status-badge.status-preparing {
  background: #DBEAFE;
  color: #2563EB;
}

.status-badge.status-expired {
  background: #FEE2E2;
  color: #DC2626;
}
.status-badge.status-rejected {
  background: #FEE2E2;
  color: #DC2626;
}

/* ========== 评级等级徽章 ========== */
.rating-level-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.5px;
}
.rating-level-badge.level-high {
  background: #DBEAFE;
  color: #1D4ED8;
}
.rating-level-badge.level-mid {
  background: #FEF3C7;
  color: #B45309;
}
.rating-level-badge.level-low {
  background: #FEE2E2;
  color: #DC2626;
}

/* ========== 资产评级卡片标签 ========== */
.card-meta-item.label-text {
  color: #9CA3AF;
  font-size: 13px;
}
.card-meta-item.score-text {
  color: #2563EB;
  font-weight: 600;
}

/* ========== 金融化应用卡片（四类状态） ========== */
.finance-app-card {
  grid-column: span 1;
}
.finance-app-card .card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}
.finance-app-card .product-name {
  flex: 1;
  font-size: 15px;
  font-weight: 600;
  color: #1F2937;
  margin: 0;
  line-height: 1.4;
}

.finance-app-status-flex {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.finance-app-status-item {
  display: flex;
    flex: 1;
    flex-direction: row;
    gap: 2px;
    padding: 8px 10px;
    border-radius: 8px;
    background: #F9FAFB;
    border: 1px solid #F3F4F6;
    justify-content: space-between;
}
.fa-type-label {
  font-size: 12px;
  color: #6B7280;
  font-weight: 500;
}
.fa-status {
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
}
.fa-status.completed {
  color: #059669;
}
.fa-status.processing {
  color: #D97706;
}
.fa-status.pending {
  color: #9CA3AF;
}
.fa-status.rejected {
  color: #EF4444;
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

/* ========== 响应式 ========== */
@media (max-width: 1200px) {
  .stats-grid-5 {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid-5 {
    grid-template-columns: 1fr;
  }

  .product-grid {
    grid-template-columns: 1fr;
  }
}
</style>
