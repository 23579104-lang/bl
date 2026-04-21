<template>
  <div class="dashboard-workspace">
    <!-- 页面标题区 -->
    <div class="workspace-header">
      <div class="header-left">
        <h1 class="page-title">工作台</h1>
        <p class="page-subtitle">统一管理您的数据资产全生命周期</p>
      </div>
      <div class="header-right">
        <span class="current-date">{{ currentDate }}</span>
        <button class="btn-goto-screen" @click="gotoScreen">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
          前往大屏
        </button>
      </div>
    </div>

    <!-- 第一部分：全局数据概览 + 企业信息 -->
    <div class="top-row">
      <div class="overview-section">
        <h2 class="section-title">全局数据概览</h2>
        <div class="overview-bar">
          <div v-for="(item, i) in overviewItems" :key="i" class="overview-item">
            <div class="overview-row1">
              <div class="overview-icon" :style="{ background: item.iconBg }">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" :stroke="item.iconColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path v-for="(p, pi) in item.iconPath" :key="pi" :d="p"/>
                </svg>
              </div>
              <div class="overview-info">
                <span class="overview-value">{{ item.value }}</span>
                <span class="overview-label">{{ item.label }}</span>
              </div>
            </div>
            <div class="overview-row2">
              <div class="overview-chart">
                <svg class="sparkline" :viewBox="`0 0 ${item.sparkData.length * 10} 32`" preserveAspectRatio="none">
                  <polyline
                    :points="item.sparkData.map((v, si) => `${si * 10},${32 - v}`).join(' ')"
                    fill="none"
                    :stroke="item.trend > 0 ? '#10B981' : item.trend < 0 ? '#EF4444' : '#9CA3AF'"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>
              <div class="overview-trend" :class="item.trend > 0 ? 'up' : item.trend < 0 ? 'down' : 'flat'">
                <svg v-if="item.trend !== 0" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path :d="item.trend > 0 ? 'M18 15l-6-6-6 6' : 'M6 9l6 6 6-6'"/></svg>
                <span>{{ item.trend > 0 ? '+' : '' }}{{ item.trend }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="company-card">
        <div class="company-row">
          <div class="company-logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5"/>
            </svg>
          </div>
          <div class="company-main">
            <h3 class="company-name">华东数科集团有限公司</h3>
            <div class="company-detail">
              <!-- <span class="detail-label">企业信用代码</span> -->
              <span class="detail-value">91310000MA1FL8X72K</span>
            </div>
          </div>
        </div>
        <div class="company-chain">
          <span class="detail-label">区块链地址</span>
          <span class="detail-value chain-addr">0x7a3b...f92e4d</span>
        </div>
      </div>
    </div>

    <!-- 四大模块卡片 -->
    <div class="module-grid">
      <router-link
        v-for="(mod, index) in modules"
        :key="mod.key"
        :to="mod.route"
        class="module-card"
        :class="[`module-card-${index + 1}`]"
      >
        <div class="card-top">
          <div :class="['card-icon-wrap', `icon-${mod.theme}`]">
            <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path v-for="(path, i) in mod.iconPaths" :key="i" :d="path"/>
            </svg>
          </div>
          <span v-if="mod.badge" class="card-badge">{{ mod.badge }}</span>
        </div>

        <h3 class="card-title">{{ mod.name }}</h3>
        <p class="card-desc">{{ mod.desc }}</p>

        <!-- 核心指标 -->
        <div class="card-metrics">
          <div v-for="(m, mi) in mod.metrics" :key="mi" class="metric-item">
            <span class="metric-label">{{ m.label }}</span>
            <span class="metric-value" :class="m.valueClass || ''">{{ m.value }}</span>
          </div>
        </div>

        <!-- 子功能标签 -->
        <div class="card-tags">
          <span v-for="(tag, ti) in mod.tags" :key="ti" class="mini-tag" :class="`tag-${mod.theme}`">{{ tag }}</span>
        </div>

        <div class="card-action">
          <span>进入模块</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </div>
      </router-link>
    </div>

    <!-- 底部双栏 -->
    <div class="bottom-row">
      <!-- 可信授权管理 -->
      <div class="panel-block">
        <div class="panel-head">
          <h3 class="panel-heading">可信授权处理</h3>
          <span class="auth-pending-count">{{ authList.length }} 条待处理</span>
        </div>
        <div class="auth-list">
          <div v-for="(auth, ai) in authList" :key="ai" class="auth-item">
            <div class="auth-row1">
              <div class="auth-row1-left">
                <div class="auth-icon-wrap">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366F1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                    <path d="M14 2v6h6"/>
                  </svg>
                </div>
                <span class="auth-data-name">{{ auth.dataName }}</span>
              </div>
              <div class="auth-actions">
                <button class="auth-btn auth-approve" @click.stop="handleApprove(auth.id)">授权</button>
                <button class="auth-btn auth-reject" @click.stop="handleReject(auth.id)">拒绝</button>
              </div>
            </div>
            <div class="auth-row2">
              <div class="auth-field">
                <span class="auth-field-label">申请方</span>
                <span class="auth-field-value">{{ auth.applicant }}</span>
              </div>
              <div class="auth-field">
                <span class="auth-field-label">申请时间</span>
                <span class="auth-field-value">{{ auth.time }}</span>
              </div>
              <div class="auth-field">
                <span class="auth-field-label">申请用途</span>
                <span class="auth-field-value">{{ auth.purpose }}</span>
              </div>
              <div class="auth-field">
                <span class="auth-field-label">调用权限</span>
                <span class="auth-field-value">{{ auth.permission }}</span>
              </div>
              <div class="auth-field">
                <span class="auth-field-label">调用次数</span>
                <span class="auth-field-value">{{ auth.callCount }} 次</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 最近操作记录 -->
      <div class="panel-block">
        <div class="panel-head">
          <h3 class="panel-heading">最近操作记录</h3>
          <button class="panel-more-btn">查看全部</button>
        </div>
        <div class="activity-list">
          <div v-for="(act, ai) in recentActivities" :key="ai" class="activity-item">
            <div class="act-dot" :class="act.dotType"></div>
            <div class="act-body">
              <p class="act-text"><strong>{{ act.title }}</strong> {{ act.desc }}</p>
              <span class="act-time">{{ act.time }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const now = new Date()
const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const currentDate = computed(() => {
  const m = now.getMonth() + 1
  const d = now.getDate()
  return `${now.getFullYear()}年${m}月${d}日 ${weekDays[now.getDay()]}`
})

// ========== 可信授权处理：随机生成 & 定时刷新 ==========
const authItemPool = [
  { dataName: '华东能源电力消耗数据', applicant: '南方电网有限公司', purpose: '电力需求预测分析', permission: '只读访问', callCount: 120 },
  { dataName: '医疗健康就诊记录', applicant: '平安健康科技公司', purpose: '疾病趋势建模', permission: '脱敏读取', callCount: 85 },
  { dataName: '智慧城市交通流量', applicant: '高德软件有限公司', purpose: '路况智能调度', permission: '只读访问', callCount: 200 },
  { dataName: '金融交易风险数据', applicant: '蚂蚁集团科技有限公司', purpose: '信用评分优化', permission: '脱敏读取', callCount: 150 },
  { dataName: '环保监测碳排放数据', applicant: '中碳绿色科技公司', purpose: '碳足迹追踪分析', permission: '只读访问', callCount: 60 },
  { dataName: '智能制造产线数据', applicant: '海尔智家股份有限公司', purpose: '产能预测优化', permission: '只读访问', callCount: 95 },
  { dataName: '零售电商消费行为', applicant: '京东科技有限公司', purpose: '用户画像构建', permission: '脱敏读取', callCount: 180 },
  { dataName: '通信科技用户画像', applicant: '中国移动通信集团', purpose: '5G网络优化', permission: '只读访问', callCount: 300 },
  { dataName: '新能源发电预测数据', applicant: '隆基绿能科技公司', purpose: '光伏发电量预测', permission: '只读访问', callCount: 75 },
  { dataName: '教育培训学习行为', applicant: '网易有道信息技术', purpose: '个性化推荐优化', permission: '脱敏读取', callCount: 110 },
  { dataName: '房地产交易评估数据', applicant: '贝壳找房科技有限公司', purpose: '房价趋势建模', permission: '只读访问', callCount: 45 },
  { dataName: '文旅消费出行数据', applicant: '携程计算机技术公司', purpose: '旅游需求预测', permission: '脱敏读取', callCount: 130 },
  { dataName: '餐饮服务供应链数据', applicant: '美团科技有限公司', purpose: '配送效率优化', permission: '只读访问', callCount: 220 }
]

const formatDate = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const generateAuthList = () => {
  const count = Math.floor(Math.random() * 3) + 3 // 3~5条
  const shuffled = [...authItemPool].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count).map((item, i) => ({
    id: Date.now() + i,
    ...item,
    time: formatDate(new Date(Date.now() - Math.random() * 7 * 86400000)) // 最近7天内随机日期
  }))
}

const authList = ref(generateAuthList())
let authRefreshTimer = null

const refreshAuthList = () => {
  authList.value = generateAuthList()
}

// 授权操作
const handleApprove = (authId) => {
  authList.value = authList.value.filter(a => a.id !== authId)
}

// 拒绝操作
const handleReject = (authId) => {
  authList.value = authList.value.filter(a => a.id !== authId)
}

onMounted(() => {
  authRefreshTimer = setInterval(refreshAuthList, 5 * 60 * 1000) // 每5分钟刷新
})

onUnmounted(() => {
  if (authRefreshTimer) {
    clearInterval(authRefreshTimer)
    authRefreshTimer = null
  }
})

const gotoScreen = () => {
  window.open('/big-screen', '_blank')
}

// 四大核心模块
const modules = [
  {
    key: 'bora',
    name: 'BORA 资产链管中心',
    desc: '数据资产的接入、治理、评级与存证全流程管理',
    theme: 'blue',
    route: '/data-asset/center',
    badge: null,
    iconPaths: [
      'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z',
      'M14 2v6h6',
      'M16 13H8',
      'M16 17H8',
      'M10 9H8'
    ],
    metrics: [
      { label: '资产总数', value: '7' },
      { label: '已完成评级', value: '5', valueClass: 'text-green-600' },
      { label: '进行中', value: '2', valueClass: 'text-blue-600' }
    ],
    tags: ['数据采集', '质量检测', '合规治理', '区块链存证']
  },
  {
    key: 'poda',
    name: 'PODA 资产权证中心',
    desc: '数据产品挂牌、权证发行与资产交易流转',
    theme: 'indigo',
    route: '/asset-trading',
    badge: null,
    iconPaths: [
      'M21 12V7H5a2 2 0 010-4h14v4',
      'M3 5v14a2 2 0 002 2h16v-5',
      'M18 12a2 2 0 100 4 2 2 0 000-4z'
    ],
    metrics: [
      { label: '挂牌产品', value: '3' },
      { label: '权证发行', value: '3', valueClass: 'text-indigo-600' },
      { label: '累计交易', value: '¥86万', valueClass: 'text-gray-800' }
    ],
    tags: ['产品挂牌', '权证发行', '交易撮合']
  },
  {
    key: 'soda',
    name: 'SODA 资产金融中心',
    desc: '基于数据资产的融资、证券化与金融服务',
    theme: 'amber',
    route: '/asset-finance',
    badge: null,
    iconPaths: [
      'M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6'
    ],
    metrics: [
      { label: '融资项目', value: '2' },
      { label: '融资金额', value: '¥320万', valueClass: 'text-amber-700' },
      { label: '金融机构', value: '3家' }
    ],
    tags: ['质押融资', '资产证券化', '信托计划']
  },
  {
    key: 'tds',
    name: 'TDS 数据计算中心',
    desc: '数据产品发布、可信计算任务与算力调度',
    theme: 'emerald',
    route: '/data-compute-center/product-market',
    badge: 'NEW',
    iconPaths: [
      'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z',
      'M22 6l-10 7L2 6'
    ],
    metrics: [
      { label: '数据产品', value: '5' },
      { label: '计算任务', value: '2', valueClass: 'text-emerald-600' },
      { label: '可用节点', value: '4/4' }
    ],
    tags: ['产品市场', '可信计算', '资产管理']
  }
]

// 全局概览数据
const overviewItems = [
  {
    label: '数据资产总数',
    value: '12',
    iconBg: '#EEF2FF',
    iconColor: '#4F46E5',
    trend: 20,
    iconPath: ['M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5'],
    sparkData: [8, 12, 10, 16, 14, 20, 18, 24, 22, 28]
  },
  {
    label: '已通证资产',
    value: '3',
    iconBg: '#D1FAE5',
    iconColor: '#059669',
    trend: 0,
    iconPath: ['M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'],
    sparkData: [15, 15, 14, 15, 15, 14, 15, 14, 15, 15]
  },
  {
    label: '本月交易额',
    value: '¥86万',
    iconBg: '#FEF3C7',
    iconColor: '#D97706',
    trend: 15,
    iconPath: ['M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6'],
    sparkData: [10, 14, 12, 18, 16, 22, 20, 26, 24, 30]
  },
  {
    label: '可信节点',
    value: '4/4',
    iconBg: '#EDE9FE',
    iconColor: '#7C3AED',
    trend: 0,
    iconPath: ['M5 12h14M12 5l7 7-7 7'],
    sparkData: [20, 20, 19, 20, 20, 20, 19, 20, 20, 20]
  }
]

// 最近操作记录
const recentActivities = [
  { title: '华东能源数据集', desc: '完成了步骤「区块链存证」', time: '5分钟前', dotType: 'done' },
  { title: '智慧城市交通数据', desc: '开始了步骤「数据脱敏」', time: '30分钟前', dotType: 'running' },
  { title: '医疗健康档案数据', desc: '更新了资产评级结果为 A级', time: '1小时前', dotType: 'done' },
  { title: '零售电商消费行为', desc: '在 PODA 中心完成挂牌', time: '2小时前', dotType: 'done' },
  { title: '通信科技用户画像', desc: '在 SODA 中心发起融资申请', time: '3小时前', dotType: 'info' }
]
</script>

<style scoped>
/* ========== 工作台容器 ========== */
.dashboard-workspace {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* ========== 页面标题 ========== */
.workspace-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
  line-height: 1.3;
}

.page-subtitle {
  margin: 0.25rem 0 0;
  font-size: 0.875rem;
  color: #6B7280;
}

.current-date {
  font-size: 0.8125rem;
  color: #9CA3AF;
  padding: 0.35rem 0.75rem;
  border-radius: 6px;
  background: #F9FAFB;
  border: 1px solid #F3F4F6;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.btn-goto-screen {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0.45rem 1rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #4F46E5;
  background: linear-gradient(135deg, #EEF2FF, #E0E7FF);
  border: 1px solid #C7D2FE;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.btn-goto-screen:hover {
  background: linear-gradient(135deg, #E0E7FF, #C7D2FE);
  border-color: #A5B4FC;
  box-shadow: 0 2px 8px rgba(79, 70, 229, 0.15);
}

/* ========== 四大模块网格 ========== */
.module-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
}

@media (max-width: 1200px) {
  .module-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.module-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 12px;
  text-decoration: none;
  transition: all 0.25s ease;
  overflow: hidden;
}

.module-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  border-color: #D1D5DB;
}

.module-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  opacity: 0;
  transition: opacity 0.25s ease;
}

.module-card:hover::before {
  opacity: 1;
}

.module-card-1::before { background: linear-gradient(90deg, #3B82F6, #60A5FA); }
.module-card-2::before { background: linear-gradient(90deg, #6366F1, #818CF8); }
.module-card-3::before { background: linear-gradient(90deg, #F59E0B, #FBBF24); }
.module-card-4::before { background: linear-gradient(90deg, #10B981, #34D399); }

/* 卡片顶部 */
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.card-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon-wrap .card-icon {
  width: 22px;
  height: 22px;
}

.icon-blue    { background: #EFF6FF; color: #2563EB; }
.icon-indigo  { background: #EEF2FF; color: #4F46E5; }
.icon-amber   { background: #FFFBEB; color: #D97706; }
.icon-emerald { background: #ECFDF5; color: #059669; }

.card-badge {
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 2px 7px;
  border-radius: 4px;
  background: linear-gradient(135deg, #6366F1, #8B5CF6);
  color: white;
}

/* 卡片文字 */
.card-title {
  margin: 0 0 0.35rem;
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  line-height: 1.35;
}

.card-desc {
  margin: 0 0 1rem;
  font-size: 0.78rem;
  color: #9CA3AF;
  line-height: 1.45;
}

/* 指标 */
.card-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  padding: 0.85rem 0;
  border-top: 1px solid #F3F4F6;
  border-bottom: 1px solid #F3F4F6;
  margin-bottom: 0.85rem;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;
}

.metric-label {
  font-size: 0.6875rem;
  color: #9CA3AF;
}

.metric-value {
  font-size: 0.95rem;
  font-weight: 700;
  color: #374151;
}

/* 标签 */
.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: auto;
  padding-bottom: 0.75rem;
}

.mini-tag {
  font-size: 0.6875rem;
  padding: 2px 7px;
  border-radius: 4px;
  font-weight: 500;
  line-height: 1.5;
}

.tag-blue    { background: #EFF6FF; color: #2563EB; }
.tag-indigo  { background: #EEF2FF; color: #4F46E5; }
.tag-amber   { background: #FFFBEB; color: #D97706; }
.tag-emerald { background: #ECFDF5; color: #059669; }

/* 进入按钮 */
.card-action {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #6366F1;
  opacity: 0;
  transition: opacity 0.2s ease, gap 0.2s ease;
}

.module-card:hover .card-action {
  opacity: 1;
  gap: 0.5rem;
}

/* ========== 第一部分：概览 + 企业信息 ========== */
.top-row {
  display: flex;
  gap: 1.25rem;
  align-items: stretch;
}

.overview-section {
  flex: 0 0 70%;
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 12px;
  padding: 1.25rem 1.5rem;
}

.company-card {
  flex: 0 0 calc(30% - 1.25rem);
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.25rem;
}

.company-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.company-logo {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: #EEF2FF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.company-main {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.company-name {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #111827;
  line-height: 1.3;
}

.company-detail {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.detail-label {
  font-size: 12px;
  color: #9CA3AF;
}

.detail-value {
  font-size: 14px;
  /* font-weight: 600; */
  color: #374151;
  font-family: 'SF Mono', 'Monaco', 'Menlo', 'Consolas', monospace;
  letter-spacing: 0.3px;
}

.company-chain {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: #F9FAFB;
  border-radius: 8px;
  gap: 0.75rem;
}

.chain-addr {
  color: #6366F1;
  cursor: pointer;
  transition: color 0.15s;
  font-size: 0.8125rem;
  font-weight: 600;
  font-family: 'SF Mono', 'Monaco', 'Menlo', 'Consolas', monospace;
  letter-spacing: 0.3px;
}

.chain-addr:hover {
  color: #4F46E5;
}

/* ========== 全局概览 ========== */

.section-title {
  margin: 0 0 1rem;
  font-size: 0.9375rem;
  font-weight: 600;
  color: #374151;
}

.overview-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
}

.overview-item {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.15rem 1.25rem;
  border-radius: 10px;
  background: #FAFBFC;
  transition: background 0.2s;
}

.overview-item:hover {
  background: #F3F4F6;
}

/* 第一行：左图标 + 右(数据/标签) */
.overview-row1 {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.overview-icon {
  width: 40px;
  height: 40px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.overview-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.overview-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  line-height: 1.2;
}

.overview-label {
  font-size: 0.75rem;
  color: #9CA3AF;
}

/* 第二行：左图表 + 右趋势 */
.overview-row2 {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem;
}

.overview-chart {
  flex: 1;
  min-width: 0;
}

.sparkline {
  width: 100%;
  height: 32px;
}

.overview-trend {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 7px;
  border-radius: 5px;
  flex-shrink: 0;
}

.overview-trend.up {
  color: #059669;
  background: #ECFDF5;
}

.overview-trend.down {
  color: #DC2626;
  background: #FEF2F2;
}

.overview-trend.flat {
  color: #9CA3AF;
  background: #F3F4F6;
}

/* ========== 底部双栏 ========== */
.bottom-row {
  display: grid;
  grid-template-columns: 7fr 3fr;
  gap: 1.25rem;
}

/* ========== 面板通用 ========== */
.panel-block {
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 12px;
  overflow: hidden;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #F3F4F6;
}

.panel-heading {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
}

.panel-more-btn {
  font-size: 0.75rem;
  font-weight: 500;
  color: #6366F1;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  transition: background 0.15s;
}

.panel-more-btn:hover {
  background: #EEF2FF;
}

.auth-pending-count {
  font-size: 0.75rem;
  font-weight: 500;
  color: #F59E0B;
  background: #FFFBEB;
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
}

/* ========== 可信授权管理 ========== */
.auth-list {
  padding: 0.5rem 1.25rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.auth-item {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  border-radius: 8px;
  border: 1px solid #F3F4F6;
  transition: border-color 0.15s, background 0.15s;
}

.auth-item:hover {
  background: #FAFBFC;
  border-color: #E5E7EB;
}

/* 上行：图标 + 名称 + 操作按钮 */
.auth-row1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.auth-row1-left {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.auth-icon-wrap {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #EEF2FF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.auth-data-name {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #111827;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.auth-actions {
  display: flex;
  gap: 0.4rem;
  flex-shrink: 0;
}

/* 下行：5 个字段 */
.auth-row2 {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.5rem;
  /* padding-left: 2.75rem; */
}

.auth-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.auth-field-label {
  font-size: 0.6875rem;
  color: #9CA3AF;
  line-height: 1.3;
}

.auth-field-value {
  font-size: 0.75rem;
  font-weight: 500;
  color: #374151;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.auth-btn {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.3rem 0.85rem;
  border-radius: 5px;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  line-height: 1.4;
}

.auth-approve {
  color: #059669;
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
}

.auth-approve:hover {
  background: #D1FAE5;
  border-color: #6EE7B7;
}

.auth-reject {
  color: #DC2626;
  background: #FEF2F2;
  border: 1px solid #FECACA;
}

.auth-reject:hover {
  background: #FEE2E2;
  border-color: #FCA5A5;
}

/* ========== 操作列表 ========== */
.activity-list {
  padding: 0.5rem 1.25rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.65rem 0.5rem;
  border-radius: 8px;
  transition: background 0.15s;
}

.activity-item:hover {
  background: #F9FAFB;
}

.act-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 0.42rem;
}

.act-dot.done    { background: #10B981; }
.act-dot.running { background: #3B82F6; }
.act-dot.info    { background: #F59E0B; }

.act-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.act-text {
  margin: 0;
  font-size: 0.8125rem;
  color: #4B5563;
  line-height: 1.4;
}

.act-text strong {
  color: #111827;
  font-weight: 600;
}

.act-time {
  font-size: 0.6875rem;
  color: #D1D5DB;
}
</style>
