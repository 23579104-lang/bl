<template>
  <div class="auth-manage-view">
    <!-- 页面标题 -->
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">数据资产可信授权</h1>
        <p class="page-subtitle">数据资产访问授权申请审核与管理</p>
      </div>
    </header>

    <!-- 统计卡片 -->
    <section class="stats-row">
      <div class="stat-card" v-for="(s, si) in statsCards" :key="si">
        <div class="stat-icon-wrap" :class="s.cls">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path v-for="(p, pi) in s.iconPath" :key="pi" :d="p"/>
          </svg>
        </div>
        <div class="stat-body">
          <span class="stat-value">{{ s.value }}</span>
          <span class="stat-label">{{ s.label }}</span>
        </div>
      </div>
    </section>

    <!-- 筛选搜索 -->
    <FilterSearchBar
      v-model="activeTab"
      v-model:searchKeyword="searchText"
      :tabs="tabs"
      placeholder="搜索数据名称或申请方"
    />

    <!-- 授权列表 -->
    <div class="auth-table-wrap">
      <table class="auth-table">
        <thead>
          <tr>
            <th>数据名称</th>
            <th>申请方</th>
            <th>申请时间</th>
            <th>申请用途</th>
            <th>调用权限</th>
            <th>调用次数</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredList" :key="item.id">
            <td>
              <div class="data-name-cell">
                <div class="data-icon-sm">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366F1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/>
                  </svg>
                </div>
                <span class="data-name-text">{{ item.dataName }}</span>
              </div>
            </td>
            <td>{{ item.applicant }}</td>
            <td class="td-time">{{ item.time }}</td>
            <td>{{ item.purpose }}</td>
            <td>
              <span class="perm-tag" :class="`perm-${item.permissionType}`">{{ item.permission }}</span>
            </td>
            <td class="td-count">{{ item.callCount }} 次</td>
            <td>
              <span class="status-tag" :class="`status-${item.status}`">
                <span class="status-dot"></span>
                {{ statusLabel(item.status) }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <template v-if="item.status === 'pending'">
                  <button class="act-btn approve" @click="handleAction(item.id, 'approved')">授权</button>
                  <button class="act-btn reject" @click="handleAction(item.id, 'rejected')">拒绝</button>
                </template>
                <template v-else-if="item.status === 'approved'">
                  <button class="act-btn revoke" @click="handleAction(item.id, 'pending')">撤销</button>
                </template>
                <template v-else>
                  <button class="act-btn reapply" @click="handleAction(item.id, 'pending')">重新申请</button>
                </template>
              </div>
            </td>
          </tr>
          <tr v-if="filteredList.length === 0">
            <td colspan="8" class="empty-row">
              <div class="empty-state">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>
                <p>暂无数据</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { FilterSearchBar } from '../components/common'

const activeTab = ref('all')
const searchText = ref('')

// 状态标签
const statusLabel = (status) => {
  const map = { pending: '待授权', approved: '已授权', rejected: '已拒绝' }
  return map[status] || status
}

// 授权列表数据
const authList = ref([
  { id: 1, dataName: '华东能源电力消耗数据', applicant: '南方电网有限公司', time: '2026-04-20', purpose: '电力需求预测分析', permission: '只读访问', permissionType: 'readonly', callCount: 120, status: 'pending' },
  { id: 2, dataName: '医疗健康就诊记录', applicant: '平安健康科技公司', time: '2026-04-19', purpose: '疾病趋势建模', permission: '脱敏读取', permissionType: 'desensitized', callCount: 85, status: 'pending' },
  { id: 3, dataName: '智慧城市交通流量', applicant: '高德软件有限公司', time: '2026-04-18', purpose: '路况智能调度', permission: '只读访问', permissionType: 'readonly', callCount: 200, status: 'pending' },
  { id: 4, dataName: '金融科技交易流水', applicant: '蚂蚁科技集团', time: '2026-04-17', purpose: '风控模型训练', permission: '脱敏读取', permissionType: 'desensitized', callCount: 350, status: 'approved' },
  { id: 5, dataName: '环保监测排放数据', applicant: '生态环境研究院', time: '2026-04-16', purpose: '碳排放分析', permission: '只读访问', permissionType: 'readonly', callCount: 45, status: 'approved' },
  { id: 6, dataName: '智能制造产能数据', applicant: '中车株洲电力', time: '2026-04-15', purpose: '供应链优化', permission: '读写访问', permissionType: 'readwrite', callCount: 180, status: 'approved' },
  { id: 7, dataName: '通信科技用户画像', applicant: '中国移动通信', time: '2026-04-14', purpose: '用户行为分析', permission: '脱敏读取', permissionType: 'desensitized', callCount: 500, status: 'rejected' },
  { id: 8, dataName: '教育培训学习记录', applicant: '好未来教育科技', time: '2026-04-13', purpose: '学情评估分析', permission: '只读访问', permissionType: 'readonly', callCount: 90, status: 'rejected' }
])

// 统计
const statsCards = computed(() => [
  { label: '授权总数', value: authList.value.length, cls: 'icon-total', iconPath: ['M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5'] },
  { label: '待授权', value: authList.value.filter(i => i.status === 'pending').length, cls: 'icon-pending', iconPath: ['M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'] },
  { label: '已授权', value: authList.value.filter(i => i.status === 'approved').length, cls: 'icon-approved', iconPath: ['M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'] },
  { label: '已拒绝', value: authList.value.filter(i => i.status === 'rejected').length, cls: 'icon-rejected', iconPath: ['M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'] }
])

// Tab 数据
const tabs = computed(() => [
  { value: 'all', label: '全部', count: authList.value.length },
  { value: 'pending', label: '待授权', count: authList.value.filter(i => i.status === 'pending').length },
  { value: 'approved', label: '已授权', count: authList.value.filter(i => i.status === 'approved').length },
  { value: 'rejected', label: '已拒绝', count: authList.value.filter(i => i.status === 'rejected').length }
])

// 过滤列表
const filteredList = computed(() => {
  let list = authList.value
  if (activeTab.value !== 'all') {
    list = list.filter(i => i.status === activeTab.value)
  }
  if (searchText.value.trim()) {
    const kw = searchText.value.trim().toLowerCase()
    list = list.filter(i => i.dataName.toLowerCase().includes(kw) || i.applicant.toLowerCase().includes(kw))
  }
  return list
})

// 操作处理
const handleAction = (id, newStatus) => {
  const item = authList.value.find(i => i.id === id)
  if (item) item.status = newStatus
}
</script>

<style scoped>
.auth-manage-view {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* 页面标题 */
.page-header {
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

/* 统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 1rem 1.25rem;
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  flex-direction: row;
}

.stat-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-total    { background: #EEF2FF; color: #4F46E5; }
.icon-pending  { background: #FFFBEB; color: #D97706; }
.icon-approved { background: #ECFDF5; color: #059669; }
.icon-rejected { background: #FEF2F2; color: #DC2626; }

.stat-body {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  line-height: 1.2;
}

.stat-label {
  font-size: 0.75rem;
  color: #9CA3AF;
}

/* 表格 */
.auth-table-wrap {
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  overflow: hidden;
  margin-top: -16px;
}

.auth-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8125rem;
}

.auth-table thead {
  background: #F9FAFB;
}

.auth-table th {
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 600;
  color: #6B7280;
  font-size: 0.75rem;
  border-bottom: 1px solid #E5E7EB;
  white-space: nowrap;
}

.auth-table td {
  padding: 0.85rem 1rem;
  border-bottom: 1px solid #F3F4F6;
  color: #374151;
  vertical-align: middle;
}

.auth-table tbody tr:hover {
  background: #FAFBFC;
}

.auth-table tbody tr:last-child td {
  border-bottom: none;
}

/* 数据名称单元格 */
.data-name-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.data-icon-sm {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: #EEF2FF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.data-name-text {
  font-weight: 600;
  color: #111827;
}

.td-time {
  color: #9CA3AF;
  font-size: 0.75rem;
  white-space: nowrap;
}

.td-count {
  font-weight: 600;
  color: #374151;
}

/* 权限标签 */
.perm-tag {
  display: inline-block;
  font-size: 0.6875rem;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 4px;
}

.perm-readonly     { background: #EFF6FF; color: #2563EB; }
.perm-desensitized  { background: #FFFBEB; color: #D97706; }
.perm-readwrite     { background: #F5F3FF; color: #7C3AED; }

/* 状态标签 */
.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-pending .status-dot  { background: #F59E0B; }
.status-pending              { color: #D97706; }

.status-approved .status-dot { background: #10B981; }
.status-approved             { color: #059669; }

.status-rejected .status-dot { background: #EF4444; }
.status-rejected             { color: #DC2626; }

/* 操作按钮 */
.action-btns {
  display: flex;
  gap: 0.4rem;
}

.act-btn {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.3rem 0.75rem;
  border-radius: 5px;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  line-height: 1.4;
}

.act-btn.approve {
  color: #059669;
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
}
.act-btn.approve:hover { background: #D1FAE5; }

.act-btn.reject {
  color: #DC2626;
  background: #FEF2F2;
  border: 1px solid #FECACA;
}
.act-btn.reject:hover { background: #FEE2E2; }

.act-btn.revoke {
  color: #9CA3AF;
  background: #F3F4F6;
  border: 1px solid #E5E7EB;
}
.act-btn.revoke:hover { background: #E5E7EB; }

.act-btn.reapply {
  color: #4F46E5;
  background: #EEF2FF;
  border: 1px solid #C7D2FE;
}
.act-btn.reapply:hover { background: #E0E7FF; }

/* 空状态 */
.empty-row {
  text-align: center;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2rem 0;
  color: #9CA3AF;
}

.empty-state p {
  margin: 0;
  font-size: 0.8125rem;
}
</style>
