<template>
  <div class="datav-screen">
    <!-- 返回按钮 -->
    <button class="back-btn" @click="$router.push('/data-asset/center')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M15 18l-6-6 6-6"/>
      </svg>
      返回管理后台
    </button>

    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="grid-lines"></div>
      <div class="glow-orb orb-1"></div>
      <div class="glow-orb orb-2"></div>
    </div>

    <!-- 顶部标题栏 -->
    <header class="datav-header">
      <div class="header-left-decoration"></div>
      <h1 class="main-title">
        <svg class="title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
        </svg>
        BORA资产链管中心大屏
      </h1>
      <div class="header-time">
        <span class="time-value">{{ currentTime }}</span>
        <span class="time-date">{{ currentDate }}</span>
      </div>
      <div class="header-right-decoration"></div>
    </header>

    <!-- 主要内容区域 -->
    <main class="datav-content">
      <!-- 第一行：核心指标卡片 -->
      <section class="row row-1">
        <!-- 资产总数 -->
        <div class="datav-card core-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">资产总数</span>
            <span class="card-subtitle">DATA ASSETS</span>
          </div>
          <div class="card-body">
            <div class="big-number">
              <span class="number">{{ stats.total }}</span>
              <span class="unit">个</span>
            </div>
            <div class="trend-info up">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="18 15 12 9 6 15"/>
              </svg>
              <span>+{{ stats.newToday }} 今日新增</span>
            </div>
          </div>
          <div class="card-chart">
            <div class="mini-bar-chart">
              <div v-for="(val, i) in [65, 78, 82, 70, 88, 95, 92, 100]" :key="i" 
                   class="bar" :style="{ height: val + '%' }"></div>
            </div>
          </div>
        </div>

        <!-- 总数据量 -->
        <div class="datav-card core-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">总数据量</span>
            <span class="card-subtitle">TOTAL SIZE</span>
          </div>
          <div class="card-body">
            <div class="big-number">
              <span class="number">{{ stats.totalSize }}</span>
              <span class="unit">GB</span>
            </div>
            <div class="trend-info neutral">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
              </svg>
              <span>近30天</span>
            </div>
          </div>
          <div class="card-chart">
            <div class="progress-ring">
              <svg viewBox="0 0 100 100">
                <circle class="ring-bg" cx="50" cy="50" r="40"/>
                <circle class="ring-fill" cx="50" cy="50" r="40" 
                        :stroke-dasharray="251.2" 
                        :stroke-dashoffset="251.2 * (1 - 0.72)"/>
              </svg>
              <span class="ring-text">72%</span>
            </div>
          </div>
        </div>

        <!-- 安全云存储 -->
        <div class="datav-card core-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">安全云存储</span>
            <span class="card-subtitle">STORAGE</span>
          </div>
          <div class="card-body">
            <div class="big-number">
              <span class="number small">{{ storageStats.usedSpace }}</span>
              <span class="unit">/ {{ storageStats.totalSpace }}</span>
            </div>
            <div class="storage-bar">
              <div class="bar-track">
                <div class="bar-fill" :style="{ width: storageStats.usagePercent + '%' }"></div>
              </div>
              <span class="bar-percent">{{ storageStats.usagePercent }}%</span>
            </div>
          </div>
          <div class="card-footer">
            <div class="stat-mini">
              <span class="stat-mini-label">剩余</span>
              <span class="stat-mini-value">{{ storageStats.freeSpace }}</span>
            </div>
            <div class="stat-mini">
              <span class="stat-mini-label">使用率</span>
              <span class="stat-mini-value highlight">{{ storageStats.usagePercent }}%</span>
            </div>
          </div>
        </div>

        <!-- 今日处理 -->
        <div class="datav-card core-card highlight-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">今日处理</span>
            <span class="card-subtitle">TODAY PROCESS</span>
          </div>
          <div class="card-body">
            <div class="big-number">
              <span class="number">{{ stats.desensitized }}</span>
              <span class="unit">条</span>
            </div>
            <div class="sub-stats">
              <span>脱敏率 {{ stats.desensitizedRate }}%</span>
            </div>
          </div>
          <div class="pulse-ring"></div>
        </div>
      </section>

      <!-- 第二行：资产分布 + 阶段进度 -->
      <section class="row row-2">
        <!-- 资产类型分布 -->
        <div class="datav-card chart-card distribution-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">资产类型分布</span>
            <span class="card-subtitle">DISTRIBUTION</span>
          </div>
          <div class="card-body chart-body">
            <div class="pie-chart-container">
              <div class="pie-chart">
                <svg viewBox="0 0 100 100">
                  <circle v-for="(segment, i) in pieSegments" :key="i"
                          class="pie-segment" cx="50" cy="50" r="40"
                          :stroke="segment.color"
                          :stroke-dasharray="segment.dashArray"
                          :stroke-dashoffset="segment.offset"
                          :style="{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }"/>
                </svg>
                <div class="pie-center">
                  <span class="pie-total">{{ stats.total }}</span>
                  <span class="pie-label">总数</span>
                </div>
              </div>
            </div>
            <div class="legend-list">
              <div v-for="item in distribution" :key="item.type" class="legend-item">
                <span class="legend-dot" :style="{ background: item.color }"></span>
                <span class="legend-name">{{ item.type }}</span>
                <span class="legend-value">{{ item.count }}</span>
                <span class="legend-percent">{{ item.percent }}%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 五阶段处理进度 -->
        <div class="datav-card chart-card pipeline-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">数据处理流水线</span>
            <span class="card-subtitle">PROCESSING PIPELINE</span>
          </div>
          <div class="card-body pipeline-body">
            <div class="pipeline-steps">
              <div v-for="(step, i) in processingPipeline" :key="i" class="pipeline-step" :class="step.state">
                <div class="step-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" v-html="getSafeIcon(step.icon)"></svg>
                </div>
                <div class="step-content">
                  <span class="step-name">{{ step.name }}</span>
                  <div class="step-progress">
                    <div class="progress-bar">
                      <div class="progress-fill" :style="{ width: step.progress + '%' }"></div>
                    </div>
                    <span class="progress-text">{{ step.progress }}%</span>
                  </div>
                </div>
                <span class="step-count">{{ step.count }} 项</span>
              </div>
              <div class="pipeline-connector">
                <div class="connector-line"></div>
                <div class="connector-arrow"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 处理状态统计 -->
        <div class="datav-card chart-card status-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">处理状态统计</span>
            <span class="card-subtitle">STATUS</span>
          </div>
          <div class="card-body status-body">
            <div v-for="item in processingStats" :key="item.name" class="status-row">
              <div class="status-info">
                <span class="status-dot" :style="{ background: item.color }"></span>
                <span class="status-name">{{ item.name }}</span>
              </div>
              <div class="status-bar-wrap">
                <div class="status-bar">
                  <div class="status-bar-fill" :style="{ width: item.percent + '%', background: item.color }"></div>
                </div>
              </div>
              <span class="status-value">{{ item.count }}</span>
              <span class="status-percent">{{ item.percent }}%</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 第三行：资产列表 + 快捷入口 -->
      <section class="row row-3">
        <!-- 资产列表 -->
        <div class="datav-card list-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">数据资产列表</span>
            <span class="card-subtitle">ASSET LIST</span>
            <span class="card-count">共 {{ filteredData.length }} 条</span>
          </div>
          <div class="card-body list-body">
            <div class="list-header-row">
              <span>资产名称</span>
              <span>类型</span>
              <span>数据量</span>
              <span>敏感度</span>
              <span>状态</span>
            </div>
            <div class="list-content">
              <div v-for="item in topAssets" :key="item.id" class="list-row">
                <div class="cell-name">
                  <div class="asset-icon" :style="{ background: item.iconBg }">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(item.icon)"></svg>
                  </div>
                  <span class="asset-name" :title="item.name">{{ item.name }}</span>
                </div>
                <span class="cell-type">{{ item.type }}</span>
                <span class="cell-size">{{ item.size }}</span>
                <span class="cell-sensitivity" :class="'level-' + getSensitivityLevel(item.sensitivity)">
                  {{ item.sensitivity }}
                </span>
                <span class="cell-status" :class="item.statusType">
                  <span class="status-dot-small"></span>
                  {{ item.status }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 快捷入口 -->
        <div class="datav-card shortcuts-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">数据接入方式</span>
            <span class="card-subtitle">QUICK ACCESS</span>
          </div>
          <div class="card-body shortcuts-body">
            <div v-for="mode in importModes" :key="mode.type" class="shortcut-item" :style="{ '--accent': mode.accent }">
              <div class="shortcut-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(mode.icon)"></svg>
              </div>
              <span class="shortcut-title">{{ mode.title }}</span>
              <span class="shortcut-desc">{{ mode.desc.split('，')[0] }}</span>
            </div>
          </div>
        </div>

        <!-- 系统状态 -->
        <div class="datav-card system-card">
          <div class="card-corner tl"></div>
          <div class="card-corner tr"></div>
          <div class="card-corner bl"></div>
          <div class="card-corner br"></div>
          <div class="card-header">
            <span class="card-title">系统状态</span>
            <span class="card-subtitle">SYSTEM</span>
          </div>
          <div class="card-body system-body">
            <div class="system-item">
              <div class="system-indicator online"></div>
              <span class="system-label">数据库</span>
              <span class="system-status">在线</span>
            </div>
            <div class="system-item">
              <div class="system-indicator online"></div>
              <span class="system-label">区块链节点</span>
              <span class="system-status">在线</span>
            </div>
            <div class="system-item">
              <div class="system-indicator online"></div>
              <span class="system-label">隐私计算引擎</span>
              <span class="system-status">空闲</span>
            </div>
            <div class="system-item">
              <div class="system-indicator warning"></div>
              <span class="system-label">数据同步服务</span>
              <span class="system-status">同步中</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { sanitizeSvg } from '@/utils/security'

// 安全渲染SVG（XSS防护）
const getSafeIcon = (icon) => {
  return sanitizeSvg(icon) || ''
}

// 当前时间
const currentTime = ref('')
const currentDate = ref('')
let timeInterval = null

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  currentDate.value = now.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' })
}

// 统计数据
const stats = ref({
  total: 12,
  newToday: 4,
  desensitized: 6,
  desensitizedRate: 50,
  totalSize: '276.5'
})

// 存储统计
const storageStats = ref({
  totalSpace: '5.0 TB',
  usedSpace: '275.5 GB',
  freeSpace: '4.7 TB',
  usagePercent: 54
})

// 资产分布
const distribution = ref([
  { type: '结构化数据', count: 6, percent: 50, color: '#3B82F6' },
  { type: '非结构化数据', count: 1, percent: 8, color: '#10B981' },
  { type: 'API数据', count: 3, percent: 25, color: '#8B5CF6' },
  { type: 'IoT数据', count: 3, percent: 17, color: '#F59E0B' }
])

// 处理状态
const processingStats = ref([
  { name: '已脱敏', count: 5, percent: 42, color: '#10B981' },
  { name: '待脱敏', count: 4, percent: 33, color: '#F59E0B' },
  { name: '治理中', count: 3, percent: 25, color: '#3B82F6' }
])

// 处理流水线
const processingPipeline = ref([
  { name: '数据采集', progress: 100, count: 12, state: 'completed', icon: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>' },
  { name: '质量检测', progress: 75, count: 9, state: 'active', icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/>' },
  { name: '数据治理', progress: 58, count: 7, state: 'active', icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
  { name: '数据标注', progress: 42, count: 5, state: 'pending', icon: '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>' },
  { name: '数字通证', progress: 25, count: 3, state: 'pending', icon: '<circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 100 4h4a2 2 0 110 4H8"/><path d="M12 18V6"/>' }
])

// 数据接入方式
const importModes = [
  {
    type: 'file',
    title: '文件上传',
    desc: '拖拽上传 Excel、CSV、JSON',
    icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    accent: '#3B82F6'
  },
  {
    type: 'database',
    title: '数据库导入',
    desc: 'MySQL、Oracle 等数据库',
    icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    accent: '#10B981'
  },
  {
    type: 'api',
    title: 'API接入',
    desc: 'REST、GraphQL 接口',
    icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    accent: '#8B5CF6'
  },
  {
    type: 'iot',
    title: 'IoT连接',
    desc: 'MQTT、Modbus 物联网',
    icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    accent: '#F59E0B'
  }
]

// 资产数据（简化版）
const allAssets = ref([
  { id: '10000001', name: '矿区地层结构数据', type: '结构化数据', provider: '华东能源集团', size: '2.5GB', sensitivity: '高', status: '已脱敏', statusType: 'done', icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', iconBg: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)' },
  { id: '10000002', name: '财务报表数据集', type: '结构化数据', provider: '某会计师事务所', size: '856MB', sensitivity: '极高', status: '待脱敏', statusType: 'pending', icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)' },
  { id: '10000003', name: '客户影像档案', type: '非结构化数据', provider: '某电信运营商', size: '15.8GB', sensitivity: '极高', status: '治理中', statusType: 'running', icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
  { id: '10000004', name: '金融风控数据集', type: '结构化数据', provider: '某商业银行', size: '5.8GB', sensitivity: '极高', status: '已脱敏', statusType: 'done', icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', iconBg: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)' },
  { id: '10000005', name: '医疗病历数据库', type: '结构化数据', provider: '某三甲医院', size: '12.3GB', sensitivity: '极高', status: '已脱敏', statusType: 'done', icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', iconBg: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' },
  { id: '10000006', name: '物流追踪数据', type: '结构化数据', provider: '某快递公司', size: '3.2GB', sensitivity: '低', status: '待脱敏', statusType: 'pending', icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>', iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' }
])

const filteredData = computed(() => allAssets.value)
const topAssets = computed(() => allAssets.value.slice(0, 6))

// 计算饼图数据
const pieSegments = computed(() => {
  const total = distribution.value.reduce((sum, d) => sum + d.count, 0)
  const circumference = 2 * Math.PI * 40
  let currentOffset = 0
  
  return distribution.value.map(d => {
    const percent = d.count / total
    const dashLength = circumference * percent
    const segment = {
      color: d.color,
      dashArray: `${dashLength} ${circumference - dashLength}`,
      offset: -currentOffset
    }
    currentOffset += dashLength
    return segment
  })
})

// 获取敏感度等级
const getSensitivityLevel = (level) => {
  const map = { '极高': 'high', '高': 'medium', '中': 'low', '低': 'safe' }
  return map[level] || 'safe'
}

// 生命周期
onMounted(() => {
  updateTime()
  timeInterval = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  if (timeInterval) clearInterval(timeInterval)
})
</script>

<style scoped>
/* 变量 */
.datav-screen {
  --primary: #3B82F6;
  --primary-light: #60A5FA;
  --primary-dark: #1D4ED8;
  --cyan: #06B6D4;
  --purple: #8B5CF6;
  --success: #10B981;
  --warning: #F59E0B;
  --danger: #EF4444;
  --bg-dark: #0F172A;
  --bg-card: #1E293B;
  --bg-card-hover: #334155;
  --border: #334155;
  --text-primary: #F1F5F9;
  --text-secondary: #94A3B8;
  --text-muted: #64748B;
}

/* 返回按钮 */
.back-btn {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(30, 41, 59, 0.9);
  border: 1px solid var(--primary);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.back-btn:hover {
  background: rgba(59, 130, 246, 0.2);
  transform: translateX(-4px);
}

.back-btn svg {
  width: 18px;
  height: 18px;
}

/* 基础布局 */
.datav-screen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--bg-dark);
  color: var(--text-primary);
  font-family: 'Inter', 'SF Pro Display', -apple-system, sans-serif;
  overflow: hidden;
  z-index: 100;
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.grid-lines {
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(59, 130, 246, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(59, 130, 246, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
}

.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
}

.orb-1 {
  width: 400px;
  height: 400px;
  background: var(--primary);
  top: -100px;
  right: -100px;
}

.orb-2 {
  width: 300px;
  height: 300px;
  background: var(--purple);
  bottom: -50px;
  left: -50px;
}

/* 顶部标题栏 */
.datav-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 40px;
  background: linear-gradient(180deg, rgba(30, 41, 59, 0.9) 0%, transparent 100%);
  position: relative;
  z-index: 10;
}

.header-left-decoration,
.header-right-decoration {
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--primary), transparent);
  opacity: 0.5;
}

.header-left-decoration {
  background: linear-gradient(90deg, transparent, var(--primary));
}

.header-right-decoration {
  background: linear-gradient(90deg, var(--primary), transparent);
}

.main-title {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 2px;
  color: var(--text-primary);
  text-shadow: 0 0 30px rgba(59, 130, 246, 0.5);
  margin: 0;
  padding: 0 40px;
}

.title-icon {
  width: 36px;
  height: 36px;
  color: var(--primary);
  filter: drop-shadow(0 0 10px rgba(59, 130, 246, 0.5));
}

.header-time {
  text-align: right;
  position: absolute;
  right: 40px;
}

.time-value {
  display: block;
  font-size: 24px;
  font-weight: 600;
  font-family: 'SF Mono', monospace;
  color: var(--primary-light);
}

.time-date {
  font-size: 12px;
  color: var(--text-muted);
}

/* 主要内容 */
.datav-content {
  padding: 0 30px 30px;
  height: calc(100vh - 100px);
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

.row {
  display: grid;
  gap: 20px;
}

.row-1 {
  grid-template-columns: repeat(4, 1fr);
  flex-shrink: 0;
}

.row-2 {
  grid-template-columns: 1fr 1.5fr 1fr;
  flex: 1;
  min-height: 0;
}

.row-3 {
  grid-template-columns: 2fr 1fr 1fr;
  flex: 1;
  min-height: 0;
}

/* 卡片基础样式 */
.datav-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
  position: relative;
  transition: all 0.3s ease;
}

.datav-card:hover {
  background: var(--bg-card-hover);
  border-color: var(--primary);
  box-shadow: 0 0 30px rgba(59, 130, 246, 0.1);
}

/* 卡片边角装饰 */
.card-corner {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 2px solid var(--primary);
  opacity: 0.6;
}

.card-corner.tl { top: -1px; left: -1px; border-right: none; border-bottom: none; border-radius: 12px 0 0 0; }
.card-corner.tr { top: -1px; right: -1px; border-left: none; border-bottom: none; border-radius: 0 12px 0 0; }
.card-corner.bl { bottom: -1px; left: -1px; border-right: none; border-top: none; border-radius: 0 0 0 12px; }
.card-corner.br { bottom: -1px; right: -1px; border-left: none; border-top: none; border-radius: 0 0 12px 0; }

.card-header {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.card-subtitle {
  font-size: 10px;
  color: var(--text-muted);
  letter-spacing: 1px;
}

.card-count {
  margin-left: auto;
  font-size: 12px;
  color: var(--text-secondary);
}

/* 核心指标卡片 */
.core-card .card-body {
  margin-bottom: 16px;
}

.big-number {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 8px;
}

.big-number .number {
  font-size: 42px;
  font-weight: 700;
  color: var(--primary-light);
  font-family: 'SF Pro Display', sans-serif;
  line-height: 1;
  text-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
}

.big-number .number.small {
  font-size: 32px;
}

.big-number .unit {
  font-size: 16px;
  color: var(--text-secondary);
}

.trend-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.trend-info svg {
  width: 16px;
  height: 16px;
}

.trend-info.up {
  color: var(--success);
}

.trend-info.neutral {
  color: var(--text-muted);
}

/* 迷你柱状图 */
.mini-bar-chart {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 50px;
}

.mini-bar-chart .bar {
  flex: 1;
  background: linear-gradient(180deg, var(--primary) 0%, var(--primary-dark) 100%);
  border-radius: 2px;
  transition: all 0.3s ease;
}

.mini-bar-chart .bar:hover {
  background: var(--primary-light);
  transform: scaleY(1.1);
  transform-origin: bottom;
}

/* 环形进度 */
.progress-ring {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto;
}

.progress-ring svg {
  transform: rotate(-90deg);
}

.ring-bg {
  fill: none;
  stroke: var(--border);
  stroke-width: 8;
}

.ring-fill {
  fill: none;
  stroke: var(--primary);
  stroke-width: 8;
  stroke-linecap: round;
  transition: stroke-dashoffset 1s ease;
}

.ring-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

/* 存储条 */
.storage-bar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bar-track {
  flex: 1;
  height: 8px;
  background: var(--border);
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--success), var(--cyan));
  border-radius: 4px;
  transition: width 1s ease;
}

.bar-percent {
  font-size: 14px;
  font-weight: 600;
  color: var(--success);
  min-width: 40px;
  text-align: right;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.stat-mini {
  text-align: center;
}

.stat-mini-label {
  display: block;
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.stat-mini-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
}

.stat-mini-value.highlight {
  color: var(--success);
}

/* 高亮卡片 */
.highlight-card {
  background: linear-gradient(135deg, var(--bg-card) 0%, rgba(59, 130, 246, 0.1) 100%);
}

.pulse-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100px;
  height: 100px;
  border: 2px solid var(--primary);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: pulse 2s infinite;
  pointer-events: none;
}

@keyframes pulse {
  0% { transform: translate(-50%, -50%) scale(0.8); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
}

/* 饼图 */
.chart-card .chart-body {
  display: flex;
  align-items: center;
  gap: 20px;
  height: calc(100% - 40px);
}

.pie-chart-container {
  flex-shrink: 0;
}

.pie-chart {
  width: 140px;
  height: 140px;
  position: relative;
}

.pie-chart svg {
  width: 100%;
  height: 100%;
}

.pie-segment {
  fill: none;
  stroke-width: 20;
  transition: all 0.5s ease;
}

.pie-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.pie-total {
  display: block;
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
}

.pie-label {
  font-size: 11px;
  color: var(--text-muted);
}

.legend-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 6px;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}

.legend-name {
  flex: 1;
  font-size: 13px;
  color: var(--text-secondary);
}

.legend-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.legend-percent {
  font-size: 12px;
  color: var(--text-muted);
  min-width: 40px;
  text-align: right;
}

/* 流水线 */
.pipeline-body {
  height: calc(100% - 40px);
  display: flex;
  align-items: center;
}

.pipeline-steps {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.pipeline-step {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  border: 1px solid var(--border);
  position: relative;
}

.pipeline-step.completed {
  border-color: var(--success);
  background: rgba(16, 185, 129, 0.1);
}

.pipeline-step.active {
  border-color: var(--primary);
  background: rgba(59, 130, 246, 0.1);
}

.step-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary);
  border-radius: 6px;
}

.step-icon svg {
  width: 18px;
  height: 18px;
  color: white;
}

.pipeline-step.completed .step-icon {
  background: var(--success);
}

.pipeline-step.pending .step-icon {
  background: var(--text-muted);
}

.step-content {
  flex: 1;
}

.step-name {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.step-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-bar {
  flex: 1;
  height: 4px;
  background: var(--border);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 2px;
  transition: width 0.5s ease;
}

.pipeline-step.completed .progress-fill {
  background: var(--success);
}

.progress-text {
  font-size: 11px;
  color: var(--text-muted);
  min-width: 30px;
}

.step-count {
  font-size: 11px;
  color: var(--text-muted);
}

.pipeline-connector {
  position: relative;
  width: 20px;
  flex-shrink: 0;
}

.connector-line {
  width: 100%;
  height: 2px;
  background: var(--border);
}

.connector-arrow {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  border: 4px solid transparent;
  border-left-color: var(--border);
}

/* 状态统计 */
.status-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: calc(100% - 40px);
  justify-content: center;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 70px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-name {
  font-size: 13px;
  color: var(--text-secondary);
}

.status-bar-wrap {
  flex: 1;
}

.status-bar {
  height: 8px;
  background: var(--border);
  border-radius: 4px;
  overflow: hidden;
}

.status-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 1s ease;
}

.status-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  min-width: 30px;
}

.status-percent {
  font-size: 12px;
  color: var(--text-muted);
  min-width: 40px;
  text-align: right;
}

/* 列表卡片 */
.list-card .list-body {
  height: calc(100% - 50px);
  display: flex;
  flex-direction: column;
}

.list-header-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 0.8fr 0.6fr 0.8fr;
  gap: 12px;
  padding: 10px 12px;
  font-size: 11px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid var(--border);
}

.list-content {
  flex: 1;
  overflow-y: auto;
}

.list-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 0.8fr 0.6fr 0.8fr;
  gap: 12px;
  padding: 12px;
  align-items: center;
  border-bottom: 1px solid rgba(51, 65, 85, 0.5);
  transition: background 0.2s ease;
}

.list-row:hover {
  background: rgba(59, 130, 246, 0.05);
}

.cell-name {
  display: flex;
  align-items: center;
  gap: 10px;
}

.asset-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.asset-icon svg {
  width: 16px;
  height: 16px;
  color: white;
}

.asset-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cell-type, .cell-provider, .cell-size {
  font-size: 12px;
  color: var(--text-secondary);
}

.cell-sensitivity {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  text-align: center;
}

.cell-sensitivity.level-high { background: rgba(239, 68, 68, 0.2); color: #FCA5A5; }
.cell-sensitivity.level-medium { background: rgba(245, 158, 11, 0.2); color: #FCD34D; }
.cell-sensitivity.level-low { background: rgba(59, 130, 246, 0.2); color: #93C5FD; }
.cell-sensitivity.level-safe { background: rgba(16, 185, 129, 0.2); color: #6EE7B7; }

.cell-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.cell-status.done { color: var(--success); }
.cell-status.pending { color: var(--warning); }
.cell-status.running { color: var(--primary); }

.status-dot-small {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

/* 快捷入口 */
.shortcuts-body {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  height: calc(100% - 40px);
}

.shortcut-item {
  padding: 16px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.shortcut-item:hover {
  border-color: var(--accent);
  background: rgba(0, 0, 0, 0.3);
  transform: translateY(-2px);
}

.shortcut-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
}

.shortcut-icon svg {
  width: 20px;
  height: 20px;
  color: white;
}

.shortcut-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.shortcut-desc {
  font-size: 11px;
  color: var(--text-muted);
}

/* 系统状态 */
.system-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: calc(100% - 40px);
  justify-content: center;
}

.system-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.system-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  animation: blink 2s infinite;
}

.system-indicator.online {
  background: var(--success);
  box-shadow: 0 0 10px var(--success);
}

.system-indicator.warning {
  background: var(--warning);
  box-shadow: 0 0 10px var(--warning);
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.system-label {
  flex: 1;
  font-size: 13px;
  color: var(--text-secondary);
}

.system-status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(16, 185, 129, 0.2);
  color: var(--success);
}

/* 滚动条 */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--text-muted);
}

.modal-box {
  background: #FFFFFF;
  border-radius: 10px;
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

</style>
