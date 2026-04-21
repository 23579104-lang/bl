<template>
  <div class="auth-view">
    <!-- 授权列表页 -->
    <template v-if="!currentAuthId">
      <!-- 统计卡片 -->
      <div class="grid grid-cols-4 gap-4 mb-6">
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p class="text-sm text-gray-500 mb-2">授权总数</p>
          <p class="text-3xl font-bold text-gray-800">{{ totalCount }}</p>
        </div>
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p class="text-sm text-gray-500 mb-2">待授权</p>
          <p class="text-3xl font-bold text-yellow-600">{{ pendingCount }}</p>
        </div>
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p class="text-sm text-gray-500 mb-2">有效授权</p>
          <p class="text-3xl font-bold text-green-600">{{ authorizedCount }}</p>
        </div>
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p class="text-sm text-gray-500 mb-2">已冻结</p>
          <p class="text-3xl font-bold text-red-600">{{ frozenCount }}</p>
        </div>
      </div>

      <!-- 授权列表 -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 class="text-base font-semibold text-gray-800 mb-4">授权列表</h3>
        
        <!-- 类型筛选和搜索 -->
        <div class="filter-search-bar">
          <div class="type-filter">
            <button 
              v-for="tab in authTabs" 
              :key="tab.value"
              :class="['filter-btn', { active: authActiveTab === tab.value }]"
              @click="authActiveTab = tab.value"
            >
              {{ tab.label }}
              <span class="filter-count">{{ tab.count }}</span>
            </button>
          </div>
          <div class="inline-search-wrap">
            <div class="inline-search-box">
              <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input 
                type="text" 
                v-model="authSearchKeyword" 
                placeholder="搜索数据名称..." 
                class="inline-search-input"
              >
            </div>
            <button class="inline-search-btn" @click="handleSearch">搜索</button>
            <button class="inline-reset-btn" @click="handleReset">重置</button>
          </div>
        </div>

        <!-- 表格 -->
        <table class="w-full">
          <thead>
            <tr class="bg-gray-50">
              <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">数据名称</th>
              <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">授权方</th>
              <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">使用方</th>
              <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">有效期</th>
              <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">调用次数</th>
              <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">状态</th>
              <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredAuthList" :key="item.id" class="border-b border-gray-100 hover:bg-gray-50 cursor-pointer" @click="goToDetail(item)">
              <td class="px-4 py-3 text-sm text-gray-800">{{ item.dataName }}</td>
              <td class="px-4 py-3 text-sm text-gray-600">{{ item.provider }}</td>
              <td class="px-4 py-3 text-sm text-gray-600">{{ item.consumer }}</td>
              <td class="px-4 py-3 text-sm text-gray-600">{{ item.expiryDate }}</td>
              <td class="px-4 py-3 text-sm text-gray-600">{{ item.calls }}</td>
              <td class="px-4 py-3">
                <span :class="['px-2 py-1 rounded-full text-xs font-medium', item.statusClass]">{{ item.status }}</span>
              </td>
              <td class="px-4 py-3" @click.stop>
                <button 
                  class="px-3 py-1 text-sm border rounded transition-colors"
                  :class="item.statusValue === 'pending' ? 'text-blue-500 border-blue-200 hover:bg-blue-50' : 'text-gray-500 border-gray-200 hover:bg-gray-50'"
                  @click="goToDetail(item)"
                >
                  {{ item.statusValue === 'pending' ? '审批' : '详情' }}
                </button>
              </td>
            </tr>
            <tr v-if="filteredAuthList.length === 0">
              <td colspan="7" class="px-4 py-8 text-center text-gray-400">
                <div class="flex flex-col items-center gap-2">
                  <svg class="w-10 h-10 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                  </svg>
                  <span>暂无授权记录</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- 授权详情页 -->
    <template v-else>
      <div class="auth-detail-page">
        <!-- 详情内容 -->
        <div class="detail-content">
          <!-- 下部分：左侧申请内容+隐私策略(60%) + 右侧基本信息(40%) -->
          <div class="detail-bottom">
            <!-- 左侧：申请内容 + 隐私保护策略 -->
            <div class="detail-left">
              <!-- 申请内容 -->
              <div class="detail-card">
                <div class="card-header">
                  <h3 class="card-title">申请内容</h3>
                </div>
                <div class="card-body">
                  <!-- 申请用途 -->
                  <div class="content-section">
                    <h4 class="section-label">申请用途</h4>
                    <div class="usage-box">
                      <div class="usage-type">
                        <span class="type-dot"></span>
                        {{ selectedAuth?.usageType }}
                      </div>
                      <p class="usage-desc">{{ selectedAuth?.usage }}</p>
                    </div>
                  </div>

                  <!-- 申请调用权限 -->
                  <div class="content-section">
                    <h4 class="section-label">申请调用权限</h4>
                    <div class="permission-list">
                      <div class="permission-item" v-for="perm in selectedAuth?.permissions" :key="perm.name" :class="{ granted: perm.granted }">
                        <span class="perm-check">
                          <svg v-if="perm.granted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"/>
                            <line x1="6" y1="6" x2="18" y2="18"/>
                          </svg>
                        </span>
                        <div class="perm-content">
                          <span class="perm-name">{{ perm.name }}</span>
                          <span class="perm-desc">{{ perm.desc }}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 附加说明 -->
                  <div class="content-section">
                    <h4 class="section-label">附加说明</h4>
                    <div class="note-box">
                      {{ selectedAuth?.note }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- 隐私保护策略 -->
              <div class="detail-card">
                <div class="card-header">
                  <h3 class="card-title">隐私保护策略（根据授权类型自动匹配）</h3>
                </div>
                <div class="card-body">
                  <div class="strategy-info">
                    <div class="strategy-row">
                      <span class="strategy-label">授权类型</span>
                      <span class="strategy-value">{{ selectedAuth?.authType }}</span>
                    </div>
                    <div class="strategy-row">
                      <span class="strategy-label">适用引擎</span>
                      <span class="strategy-value">{{ selectedAuth?.engines }}</span>
                    </div>
                  </div>
                  <div class="strategy-list">
                    <div class="strategy-item" v-for="strategy in selectedAuth?.strategies" :key="strategy">
                      <span class="strategy-check">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      </span>
                      <span class="strategy-text">{{ strategy }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 右侧：基本信息 -->
            <div class="detail-right">
              <div class="detail-card">
                <div class="card-header">
                  <h3 class="card-title">基本信息</h3>
                </div>
                <div class="card-body">
                  <div class="info-grid-two">
                    <div class="info-item">
                      <span class="info-label">申请企业</span>
                      <span class="info-value">{{ selectedAuth?.consumer }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">申请时间</span>
                      <span class="info-value">{{ selectedAuth?.applyTime }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">目标资产</span>
                      <span class="info-value">{{ selectedAuth?.dataName }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">数据提供方</span>
                      <span class="info-value">{{ selectedAuth?.provider }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">授权状态</span>
                      <span class="info-value" :class="['status-' + selectedAuth?.statusValue]">{{ selectedAuth?.status }}</span>
                    </div>
                    <div class="info-item" v-if="selectedAuth?.statusValue !== 'pending'">
                      <span class="info-label">授权有效期</span>
                      <span class="info-value">{{ selectedAuth?.expiryDate }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 操作按钮 - 仅待授权状态显示 -->
          <div class="action-card" v-if="selectedAuth?.statusValue === 'pending'">
            <div class="action-buttons">
              <button class="btn-reject" @click="handleReject">拒绝</button>
              <button class="btn-approve" @click="handleApprove">同意授权</button>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// 当前查看的授权ID
const currentAuthId = ref(route.query.id || null)

// 当前选中的授权
const selectedAuth = computed(() => {
  if (!currentAuthId.value) return null
  return authList.value.find(i => i.id === Number(currentAuthId.value))
})

// 监听路由变化
watch(() => route.query.id, (newId) => {
  currentAuthId.value = newId || null
})

// 授权Tab配置
const authTabs = ref([
  { label: '全部', value: 'all', count: 0 },
  { label: '已授权', value: 'authorized', count: 0 },
  { label: '待授权', value: 'pending', count: 0 },
  { label: '已拒绝', value: 'rejected', count: 0 },
  { label: '已冻结', value: 'frozen', count: 0 }
])

// 当前激活的授权Tab
const authActiveTab = ref('all')

// 搜索关键词
const authSearchKeyword = ref('')

// 原始授权列表数据
const authList = ref([
  { 
    id: 1, 
    dataName: '矿区地层结构数据', 
    provider: '华东能源集团', 
    consumer: '地质研究院', 
    expiryDate: '2026-04-15', 
    applyTime: '2026-04-01 09:30',
    calls: '3/10', 
    status: '已授权', 
    statusValue: 'authorized', 
    statusClass: 'status-authorized',
    authType: '授权使用',
    usageType: '联合建模',
    usage: '用于矿区安全监测和地质结构分析，支持矿业生产决策，计划在30天内完成模型训练和验证工作。',
    permissions: [
      { name: '数据查询', desc: '可以查看数据的统计摘要信息', granted: true },
      { name: '计算调用', desc: '可在隐私计算环境中进行联合计算', granted: true },
      { name: '结果导出', desc: '可获取计算结果的聚合报告', granted: false }
    ],
    fields: [
      { name: '企业基本信息', desc: '企业名称、成立日期、注册资本', granted: true },
      { name: '年度财务报表', desc: '营收、利润、资产负债', granted: true },
      { name: '纳税记录', desc: '近3年纳税额、纳税评级', granted: true },
      { name: '司法诉讼记录', desc: '是否有未结案诉讼', granted: true }
    ],
    note: '本项目用于构建中小企业信贷违约预测模型，计划在30天内完成模型训练和验证工作，确保模型精度达到预期标准后投入实际应用。',
    engines: '联邦学习(FL) / 安全多方计算(MPC)',
    strategies: [
      '原始数据不出域',
      '仅交换加密后的中间结果',
      '差分隐私保护 (ε=1.0)',
      '全程审计可追溯',
      '授权到期自动失效 (30天)'
    ]
  },
  { 
    id: 2, 
    dataName: '金融风控数据', 
    provider: '某银行', 
    consumer: '某科技有限公司', 
    expiryDate: '2026-05-01', 
    applyTime: '2026-04-13 10:30',
    calls: '0/50', 
    status: '待授权', 
    statusValue: 'pending', 
    statusClass: 'status-pending',
    authType: '授权使用',
    usageType: '联合建模',
    usage: '用于多方数据协同训练模型，构建企业信用评估体系。',
    permissions: [
      { name: '数据查询', desc: '可以查看数据的统计摘要信息', granted: true },
      { name: '计算调用', desc: '可在隐私计算环境中进行联合计算', granted: true },
      { name: '结果导出', desc: '可获取计算结果的聚合报告', granted: true }
    ],
    fields: [
      { name: '企业基本信息', desc: '企业名称、成立日期、注册资本', granted: true },
      { name: '年度财务报表', desc: '营收、利润、资产负债', granted: true },
      { name: '纳税记录', desc: '近3年纳税额、纳税评级', granted: true },
      { name: '司法诉讼记录', desc: '是否有未结案诉讼', granted: false }
    ],
    note: '本项目用于构建中小企业信贷违约预测模型，计划在30天内完成模型训练和验证工作。',
    engines: '联邦学习(FL) / 安全多方计算(MPC)',
    strategies: [
      '原始数据不出域',
      '仅交换加密后的中间结果',
      '差分隐私保护 (ε=1.0)',
      '全程审计可追溯',
      '授权到期自动失效 (30天)'
    ]
  },
  { 
    id: 3, 
    dataName: '医疗病历数据', 
    provider: '某医院', 
    consumer: '医学研究院', 
    expiryDate: '2026-03-20', 
    applyTime: '2026-03-01 14:20',
    calls: '15/20', 
    status: '已冻结', 
    statusValue: 'frozen', 
    statusClass: 'status-frozen',
    authType: '受限访问',
    usageType: '数据分析',
    usage: '用于医学研究和临床数据分析，支持医学科研项目。',
    permissions: [
      { name: '数据查询', desc: '可以查看数据的统计摘要信息', granted: true },
      { name: '计算调用', desc: '可在隐私计算环境中进行联合计算', granted: false },
      { name: '结果导出', desc: '可获取计算结果的聚合报告', granted: false }
    ],
    fields: [
      { name: '患者基本信息', desc: '年龄、性别、基本病史', granted: true },
      { name: '检验报告', desc: '血液、尿液等检验结果', granted: true }
    ],
    note: '用于医学影像分析和疾病预测研究项目。',
    engines: '安全多方计算(MPC)',
    strategies: [
      '原始数据不出域',
      '仅交换加密后的中间结果',
      '差分隐私保护 (ε=0.5)',
      '全程审计可追溯',
      '授权到期自动失效 (60天)'
    ]
  },
  { 
    id: 4, 
    dataName: '气象观测数据', 
    provider: '气象局', 
    consumer: '农业科技公司', 
    expiryDate: '2026-06-01', 
    applyTime: '2026-04-05 08:45',
    calls: '0/20', 
    status: '已拒绝', 
    statusValue: 'rejected', 
    statusClass: 'status-rejected',
    authType: '公开数据',
    usageType: '数据共享',
    usage: '用于农业气象服务和种植决策支持。',
    permissions: [
      { name: '数据查询', desc: '可以查看数据的统计摘要信息', granted: true },
      { name: '计算调用', desc: '可在隐私计算环境中进行联合计算', granted: false },
      { name: '结果导出', desc: '可获取计算结果的聚合报告', granted: false }
    ],
    fields: [
      { name: '气象数据', desc: '温度、湿度、降水量', granted: true }
    ],
    note: '用于农业种植指导和产量预测分析。',
    engines: '联邦学习(FL)',
    strategies: [
      '原始数据不出域',
      '差分隐私保护 (ε=2.0)',
      '全程审计可追溯'
    ]
  },
  { 
    id: 5, 
    dataName: '物流轨迹数据', 
    provider: '物流公司', 
    consumer: '电商平台', 
    expiryDate: '2026-07-01', 
    applyTime: '2026-04-08 11:15',
    calls: '8/15', 
    status: '已授权', 
    statusValue: 'authorized', 
    statusClass: 'status-authorized',
    authType: '授权使用',
    usageType: '联合分析',
    usage: '用于物流配送优化和时效预测分析。',
    permissions: [
      { name: '数据查询', desc: '可以查看数据的统计摘要信息', granted: true },
      { name: '计算调用', desc: '可在隐私计算环境中进行联合计算', granted: true },
      { name: '结果导出', desc: '可获取计算结果的聚合报告', granted: true }
    ],
    fields: [
      { name: '物流轨迹', desc: '配送路线、时间节点', granted: true },
      { name: '时效数据', desc: '配送时效、延误情况', granted: true }
    ],
    note: '用于优化配送网络和提升客户满意度。',
    engines: '联邦学习(FL) / 安全多方计算(MPC)',
    strategies: [
      '原始数据不出域',
      '仅交换加密后的中间结果',
      '差分隐私保护 (ε=1.0)',
      '全程审计可追溯',
      '授权到期自动失效 (90天)'
    ]
  },
  { 
    id: 6, 
    dataName: '用户行为数据', 
    provider: '互联网公司', 
    consumer: '数据智能公司', 
    expiryDate: '2026-05-15', 
    applyTime: '2026-04-11 16:00',
    calls: '0/30', 
    status: '待授权', 
    statusValue: 'pending', 
    statusClass: 'status-pending',
    authType: '授权使用',
    usageType: '联合建模',
    usage: '用于用户画像分析和精准营销研究。',
    permissions: [
      { name: '数据查询', desc: '可以查看数据的统计摘要信息', granted: true },
      { name: '计算调用', desc: '可在隐私计算环境中进行联合计算', granted: true },
      { name: '结果导出', desc: '可获取计算结果的聚合报告', granted: false }
    ],
    fields: [
      { name: '用户行为', desc: '浏览、点击、购买行为', granted: true },
      { name: '用户画像', desc: '标签、偏好、消费能力', granted: true }
    ],
    note: '用于构建用户画像系统，提升营销精准度。',
    engines: '联邦学习(FL)',
    strategies: [
      '原始数据不出域',
      '仅交换加密后的中间结果',
      '差分隐私保护 (ε=1.0)',
      '全程审计可追溯',
      '授权到期自动失效 (45天)'
    ]
  }
])

// 计算统计数据
const totalCount = computed(() => authList.value.length)
const pendingCount = computed(() => authList.value.filter(i => i.statusValue === 'pending').length)
const authorizedCount = computed(() => authList.value.filter(i => i.statusValue === 'authorized').length)
const frozenCount = computed(() => authList.value.filter(i => i.statusValue === 'frozen').length)

// 根据Tab和搜索过滤授权列表
const filteredAuthList = computed(() => {
  let result = authList.value
  
  if (authActiveTab.value !== 'all') {
    result = result.filter(item => item.statusValue === authActiveTab.value)
  }
  
  if (authSearchKeyword.value) {
    const keyword = authSearchKeyword.value.toLowerCase()
    result = result.filter(item => 
      item.dataName.toLowerCase().includes(keyword) ||
      item.provider.toLowerCase().includes(keyword) ||
      item.consumer.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

// 更新Tab计数
const updateAuthTabCounts = () => {
  authTabs.value.forEach(tab => {
    if (tab.value === 'all') {
      tab.count = authList.value.length
    } else {
      tab.count = authList.value.filter(item => item.statusValue === tab.value).length
    }
  })
}

updateAuthTabCounts()

// 跳转到详情页
const goToDetail = (item) => {
  currentAuthId.value = item.id
  router.push({ query: { id: item.id } })
}

// 返回列表（与全局 header 返回按钮行为一致）
const goBack = () => {
  currentAuthId.value = null
  router.push({ query: {} })
}

// 批准授权
const handleApprove = () => {
  const item = authList.value.find(i => i.id === selectedAuth.value?.id)
  if (item) {
    item.status = '已授权'
    item.statusValue = 'authorized'
    item.statusClass = 'status-authorized'
    updateAuthTabCounts()
  }
}

// 拒绝授权
const handleReject = () => {
  const item = authList.value.find(i => i.id === selectedAuth.value?.id)
  if (item) {
    item.status = '已拒绝'
    item.statusValue = 'rejected'
    item.statusClass = 'status-rejected'
    updateAuthTabCounts()
    goBack()
  }
}

// 搜索
const handleSearch = () => {}

// 重置
const handleReset = () => {
  authSearchKeyword.value = ''
  authActiveTab.value = 'all'
}
</script>

<style scoped>
/* 状态标签颜色 */
.status-authorized {
  background: #DCFCE7;
  color: #166534;
}
.status-pending {
  background: #FEF9C3;
  color: #854D0E;
}
.status-rejected {
  background: #FEE2E2;
  color: #991B1B;
}
.status-frozen {
  background: #F3F4F6;
  color: #6B7280;
}

/* 类型筛选和搜索栏 */
.filter-search-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.type-filter {
  display: flex;
  gap: 8px;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-light);
  background: #8b9dc3;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  color: #374151;
  border-color: #9CA3AF;
  background: #F9FAFB;
}

.filter-btn.active {
  color: white;
  background: #8b9dc3;
  border-color: #8b9dc3;
}

.filter-count {
  padding: 2px 6px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 10px;
}


.inline-search-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.inline-search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 280px;
  padding: 8px 14px;
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.inline-search-box:focus-within {
  border-color: #3B82F6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.inline-search-box .search-icon {
  width: 16px;
  height: 16px;
  color: #9CA3AF;
  flex-shrink: 0;
}

.inline-search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #374151;
  outline: none;
}

.inline-search-input::placeholder {
  color: #9CA3AF;
}

.inline-search-btn,
.inline-reset-btn {
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.inline-search-btn {
  color: white;
  background: #3B82F6;
  border: 1px solid #3B82F6;
}

.inline-search-btn:hover {
  background: #2563EB;
  border-color: #2563EB;
}

.inline-reset-btn {
  color: #6B7280;
  background: white;
  border: 1px solid #E5E7EB;
}

.inline-reset-btn:hover {
  background: #F9FAFB;
  border-color: #D1D5DB;
}

/* ========== 授权详情页样式 ========== */
.auth-detail-page {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 140px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 详情内容 */
.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 100px;
}

/* 详情页下部分：左右分栏 */
.detail-bottom {
  display: flex;
  gap: 20px;
}

.detail-left {
  flex: 7;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-right {
  flex: 3;
}

/* 详情卡片 */
.detail-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #E5E7EB;
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  background: #F9FAFB;
  border-bottom: 1px solid #E5E7EB;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #1F2937;
}

.card-body {
  padding: 20px;
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

/* 基本信息网格：一行2个，排成3行 */
.info-grid-two {
  display: grid;
  /* grid-template-columns: repeat(2, 1fr); */
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-label {
  font-size: 13px;
  color: #6B7280;
}

.info-value {
  font-size: 14px;
  font-weight: 500;
  color: #1F2937;
}

.info-value.auth-type {
  color: #3B82F6;
  font-weight: 600;
}

/* 内容区块 */
.content-section {
  margin-bottom: 20px;
}

.content-section:last-child {
  margin-bottom: 0;
}

.section-label {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 10px;
}

/* 用途盒子 */
.usage-box {
  background: #F9FAFB;
  border-radius: 8px;
  padding: 12px 16px;
}

.usage-type {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #1F2937;
  margin-bottom: 6px;
}

.type-dot {
  width: 8px;
  height: 8px;
  background: #3B82F6;
  border-radius: 50%;
}

.usage-desc {
  font-size: 13px;
  color: #6B7280;
  line-height: 1.6;
  margin-left: 16px;
}

/* 权限列表 */
.permission-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.permission-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: #F9FAFB;
  border-radius: 8px;
  border: 1px solid #E5E7EB;
}

.permission-item.granted {
  background: #F0FDF4;
  border-color: #86EFAC;
}

.perm-check {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  flex-shrink: 0;
}

.permission-item.granted .perm-check {
  background: #10B981;
  color: white;
}

.permission-item:not(.granted) .perm-check {
  background: #FEE2E2;
  color: #EF4444;
}

.perm-check svg {
  width: 12px;
  height: 12px;
}

.perm-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.perm-name {
  font-size: 14px;
  font-weight: 500;
  color: #1F2937;
}

.perm-desc {
  font-size: 12px;
  color: #6B7280;
}

/* 字段列表 */
.field-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 12px;
  background: #F9FAFB;
  border-radius: 6px;
  border: 1px solid #E5E7EB;
}

.field-item.granted {
  background: #F0FDF4;
  border-color: #86EFAC;
}

.field-check {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.field-item.granted .field-check {
  color: #10B981;
}

.field-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.field-name {
  font-size: 13px;
  font-weight: 500;
  color: #1F2937;
}

.field-desc {
  font-size: 12px;
  color: #6B7280;
}

/* 备注盒子 */
.note-box {
  background: #FFFBEB;
  border: 1px solid #FCD34D;
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 13px;
  color: #92400E;
  line-height: 1.6;
}

/* 隐私保护策略 */
.strategy-info {
  display: flex;
  gap: 40px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #E5E7EB;
}

.strategy-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.strategy-label {
  font-size: 12px;
  color: #6B7280;
}

.strategy-value {
  font-size: 14px;
  font-weight: 500;
  color: #1F2937;
}

.strategy-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.strategy-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: #F0FDF4;
  border-radius: 6px;
}

.strategy-check {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #10B981;
  border-radius: 4px;
  color: white;
  flex-shrink: 0;
}

.strategy-check svg {
  width: 10px;
  height: 10px;
}

.strategy-text {
  font-size: 13px;
  color: #065F46;
}

/* 操作卡片 - 固定底部 */
.action-card {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  border-top: 1px solid #E5E7EB;
  padding: 16px 24px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 100;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.action-buttons button {
  padding: 10px 32px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-reject {
  background: white;
  color: #EF4444;
  border: 1px solid #EF4444;
}

.btn-reject:hover {
  background: #FEF2F2;
}

.btn-approve {
  background: #10B981;
  color: white;
  border: 1px solid #10B981;
}

.btn-approve:hover {
  background: #059669;
  border-color: #059669;
}

.btn-freeze {
  background: #F59E0B;
  color: white;
  border: 1px solid #F59E0B;
}

.btn-freeze:hover {
  background: #D97706;
  border-color: #D97706;
}

.btn-unfreeze {
  background: #10B981;
  color: white;
  border: 1px solid #10B981;
}

.btn-unfreeze:hover {
  background: #059669;
  border-color: #059669;
}
</style>
