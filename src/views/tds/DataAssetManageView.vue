<template>
  <div class="asset-manage-view">
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">数据资产管理</h1>
        <p class="page-subtitle">数据产品轻量化管理中心</p>
      </div>
    </header>

    <!-- Tab 切换 - 使用通用筛选组件样式 -->
    <FilterSearchBar
      v-model="activeTab"
      v-model:searchKeyword="searchKeyword"
      :tabs="filterTabs"
      placeholder="搜索资产名称..."
      @reset="handleReset"
    />

    <!-- 我持有的资产 -->
    <section class="section" v-if="activeTab === 'mine'">
      <div class="asset-list">
        <div v-for="asset in filteredMyAssets" :key="asset.id" class="asset-item">
          <div class="asset-icon" :style="{ background: asset.iconBg }">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(asset.icon)"></svg>
          </div>
          <div class="asset-info">
            <span class="asset-name">{{ asset.name }}</span>
            <span class="asset-meta">{{ asset.size }} · {{ asset.type }}</span>
          </div>
          <div class="asset-status available">可用</div>
        </div>
      </div>
      <!-- 空状态 -->
      <div class="empty-state" v-if="filteredMyAssets.length === 0">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
        </svg>
        <p>暂无持有的资产</p>
      </div>
    </section>

    <!-- 申请的他人资产 -->
    <section class="section" v-if="activeTab === 'applied'">
      <div class="asset-list">
        <div v-for="asset in filteredAppliedAssets" :key="asset.id" class="asset-item">
          <div class="asset-icon" :style="{ background: asset.iconBg }">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(asset.icon)"></svg>
          </div>
          <div class="asset-info">
            <span class="asset-name">{{ asset.name }}</span>
            <span class="asset-meta">{{ asset.owner }}</span>
          </div>
          <div :class="['asset-status', asset.statusClass]">{{ asset.status }}</div>
        </div>
      </div>
      <!-- 空状态 -->
      <div class="empty-state" v-if="filteredAppliedAssets.length === 0">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        <p>暂无申请的他人资产</p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { sanitizeSvg } from '@/utils/security'
import { FilterSearchBar } from '@/components/common'
import { DataFlowService } from '@/services/dataFlowService'

const getSafeIcon = (icon) => sanitizeSvg(icon) || ''

// Tab - 使用通用筛选组件的格式
const filterTabs = [
  { label: '我持有的资产', value: 'mine', count: 0 },
  { label: '申请的他人资产', value: 'applied', count: 0 }
]
const activeTab = ref('mine')
const searchKeyword = ref('')

const handleReset = () => {
  activeTab.value = 'mine'
  searchKeyword.value = ''
}

// 我持有的资产
const myAssets = ref([
  {
    id: 'A001',
    name: '电力消费数据',
    size: '1200万条',
    type: '能源数据',
    icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    iconBg: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)'
  },
  {
    id: 'A002',
    name: '用户行为分析数据',
    size: '860万条',
    type: '商业数据',
    icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    iconBg: 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)'
  },
  {
    id: 'A003',
    name: '金融交易记录数据',
    size: '512万条',
    type: '金融数据',
    icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)'
  },
  {
    id: 'A004',
    name: '医疗健康档案数据',
    size: '64万条',
    type: '医疗数据',
    icon: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
  }
])

// 申请的他人资产
const appliedAssets = ref([
  {
    id: 'B001',
    name: '城市交通流量数据',
    owner: '智慧城市公司',
    icon: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    iconBg: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
    status: '审批中',
    statusClass: 'status-pending'
  },
  {
    id: 'B002',
    name: '天气气象数据',
    owner: '气象数据中心',
    icon: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
    iconBg: 'linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)',
    status: '已授权',
    statusClass: 'status-authorized'
  }
])

// ====== 从数据库加载流转过来的持有资产 ======
onMounted(async () => {
  try {
    const dbAssets = await DataFlowService.getHeldAssets()
    if (dbAssets.length > 0) {
      const existingNames = new Set(myAssets.value.map(a => a.name))
      const newItems = dbAssets
        .filter(d => !existingNames.has(d.name))
        .map(d => ({
          id: `HELD-${d.id}`,
          name: d.name,
          size: d.size,
          type: d.type,
          icon: d.icon,
          iconBg: d.iconBg
        }))
      myAssets.value = [...newItems, ...myAssets.value]
    }
  } catch (e) {
    console.warn('[数据流转] 从数据库加载持有资产失败:', e)
  }
  // 更新tab count
  filterTabs[0].count = myAssets.value.length
  filterTabs[1].count = appliedAssets.value.length
})

// 搜索过滤
const filteredMyAssets = computed(() => {
  if (!searchKeyword.value) return myAssets.value
  const kw = searchKeyword.value.toLowerCase()
  return myAssets.value.filter(a => a.name.toLowerCase().includes(kw) || a.type.toLowerCase().includes(kw))
})

const filteredAppliedAssets = computed(() => {
  if (!searchKeyword.value) return appliedAssets.value
  const kw = searchKeyword.value.toLowerCase()
  return appliedAssets.value.filter(a => a.name.toLowerCase().includes(kw) || a.owner.toLowerCase().includes(kw))
})
</script>

<style scoped>

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}


.section-title{
    font-size: 22px;
    font-weight: 600;
    color: var(--color-text);
    margin: 0;
}

.asset-manage-view {
  width: 100%;
}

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

.section {
  margin-bottom: 20px;
}

/* ========== 资产列表 ========== */
.asset-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.asset-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border: 1px solid #E8EAEE;
  border-radius: 10px;
  transition: all 0.15s;
}

.asset-item:hover {
  border-color: #8B9DC3;
  box-shadow: 0 2px 8px rgba(139,157,195,0.08);
}

.asset-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.asset-icon svg {
  width: 20px;
  height: 20px;
  color: #fff;
}

.asset-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.asset-name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.asset-meta {
  font-size: 12px;
  color: #9CA3AF;
  margin-top: 2px;
}

.asset-status {
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  flex-shrink: 0;
}

.asset-status.available {
  background: #F0FDF4;
  color: #16A34A;
}

.asset-status.status-pending {
  background: #FEF3C7;
  color: #D97706;
}

.asset-status.status-authorized {
  background: #F0FDF4;
  color: #16A34A;
}

/* ========== 空状态 ========== */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #9CA3AF;
}

.empty-state svg {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}
</style>
