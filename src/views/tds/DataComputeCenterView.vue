<template>
  <div class="compute-center-view">
    <!-- 页面标题 -->
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">可信计算中心</h1>
        <p class="page-subtitle">整合多方数据进行可信计算，产出高价值数据资产</p>
      </div>
      <div class="header-actions">
        <button class="btn-create" @click="handleNewTask">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          <span>创建计算任务</span>
        </button>
      </div>
    </header>

    <!-- 统计概览 -->
    <section class="section">
      <div class="stats-grid stats-grid-3">
        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap my-assets">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.myAssets }}</span>
              <span class="stat-label">我的资产</span>
            </div>
          </div>
          <div class="stat-detail">
            <div class="stat-progress">
              <div class="progress-info">
                <span>可用算力</span>
                <span>{{ stats.availablePower }}%</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: stats.availablePower + '%' }"></div>
              </div>
            </div>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap applying">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.applying }}</span>
              <span class="stat-label">申请中</span>
            </div>
          </div>
          <div class="stat-detail">
            <span class="stat-desc">授权 pending</span>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap completed">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.completed }}</span>
              <span class="stat-label">计算完成</span>
            </div>
          </div>
          <div class="stat-detail">
            <span class="stat-desc">新产品产出 {{ stats.newProducts }}</span>
          </div>
        </article>
      </div>
    </section>

    <!-- 主内容区 -->
    <section class="section main-content">
      <!-- 左侧：计算任务 -->
      <div class="task-area">
        <div class="task-header">
          <h3>计算任务</h3>
          <div class="task-tabs">
            <button
              v-for="tab in taskTabs"
              :key="tab.value"
              :class="['task-tab', { active: activeTaskTab === tab.value }]"
              @click="activeTaskTab = tab.value"
            >
              {{ tab.label }}
              <span class="tab-count" v-if="tab.count">{{ tab.count }}</span>
            </button>
          </div>
        </div>

        <!-- 任务列表 -->
        <div class="task-list">
          <article v-for="task in filteredTasks" :key="task.id" class="task-card" @click="showTaskDetail(task)">
            <div class="task-header-row">
              <div class="task-icon" :style="{ background: task.iconBg }">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(task.icon)"></svg>
              </div>
              <div class="task-info">
                <h4>{{ task.name }}</h4>
                <p class="task-meta">
                  <span>#{{ task.id }}</span>
                  <span class="separator">·</span>
                  <span>{{ task.createTime }}</span>
                </p>
              </div>
              <span class="status-badge" :class="task.statusClass">
                <svg class="status-dot" viewBox="0 0 24 24" fill="currentColor"></svg>
                {{ task.status }}
              </span>
            </div>

            <div class="task-progress" v-if="task.status === '运行中'">
              <div class="progress-info">
                <span>计算进度</span>
                <span>{{ task.progress }}%</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: task.progress + '%' }"></div>
              </div>
            </div>

            <div class="task-assets">
              <span class="assets-label">参与资产:</span>
              <div class="assets-tags">
                <span v-for="(asset, index) in task.assets.slice(0, 3)" :key="index" class="asset-tag">
                  {{ asset }}
                </span>
                <span v-if="task.assets.length > 3" class="asset-tag more">
                  +{{ task.assets.length - 3 }}
                </span>
              </div>
            </div>

            <div class="task-footer">
              <div class="task-stats">
                <span class="stat-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="4" y="4" width="16" height="16" rx="2"/>
                    <rect x="9" y="9" width="6" height="6"/>
                  </svg>
                  {{ task.algorithm }}
                </span>
                <span class="stat-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                  {{ task.duration }}
                </span>
              </div>
              <div class="task-actions">
                <button class="action-btn" @click.stop="showTaskLog(task)">日志</button>
                <button class="action-btn primary" @click.stop="viewTaskResult(task)" v-if="task.status === '已完成'">查看结果</button>
                <button class="action-btn danger" @click.stop="stopTask(task)" v-if="task.status === '运行中'">停止</button>
              </div>
            </div>
          </article>

          <!-- 空状态 -->
          <div class="empty-state" v-if="filteredTasks.length === 0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="4" y="4" width="16" height="16" rx="2"/>
              <rect x="9" y="9" width="6" height="6"/>
              <line x1="9" y1="1" x2="9" y2="4"/>
              <line x1="15" y1="1" x2="15" y2="4"/>
              <line x1="9" y1="20" x2="9" y2="23"/>
              <line x1="15" y1="20" x2="15" y2="23"/>
              <line x1="20" y1="9" x2="23" y2="9"/>
              <line x1="20" y1="14" x2="23" y2="14"/>
              <line x1="1" y1="9" x2="4" y2="9"/>
              <line x1="1" y1="14" x2="4" y2="14"/>
            </svg>
            <p>暂无计算任务</p>
            <button class="empty-btn" @click="handleNewTask">创建第一个任务</button>
          </div>
        </div>
      </div>


    </section>

    <!-- 创建任务弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showCreateModal" class="modal-mask" @click.self="showCreateModal = false">
          <Transition name="modal-pop" appear>
            <div class="modal-box" v-if="showCreateModal">
              <!-- 头部 -->
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">创建计算任务</h3>
                </div>
                <button class="modal-close-btn" @click="showCreateModal = false" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <!-- 表单 -->
              <div class="modal-form">
                <div class="form-item">
                  <label class="form-label">任务名称 <span class="required">*</span></label>
                  <input type="text" v-model="createForm.taskName" class="form-input" placeholder="输入任务名称">
                </div>

                <div class="form-item">
                  <label class="form-label">任务类型 <span class="required">*</span></label>
                  <div class="select-box">
                    <select v-model="createForm.computeType" class="form-select">
                      <option value="">请选择</option>
                      <option value="mining">矿业</option>
                      <option value="medical">医疗健康</option>
                      <option value="finance">金融风控</option>
                      <option value="energy">能源电力</option>
                      <option value="manufacturing">制造业</option>
                      <option value="retail">零售物流</option>
                    </select>
                  </div>
                </div>

                <div class="form-item">
                  <label class="form-label">算法类型 <span class="required">*</span></label>
                  <div class="option-list">
                    <div
                      v-for="opt in algorithmOptions"
                      :key="opt.value"
                      :class="['option-chip', { active: createForm.algorithm === opt.value }]"
                      @click="createForm.algorithm = opt.value"
                    >
                      {{ opt.label }}
                    </div>
                  </div>
                </div>

                <div class="form-item">
                  <label class="form-label">计算引擎 <span class="required">*</span></label>
                  <div class="option-list">
                    <div
                      v-for="opt in engineOptions"
                      :key="opt.value"
                      :class="['option-chip', { active: createForm.engine === opt.value }]"
                      @click="createForm.engine = opt.value"
                    >
                      {{ opt.label }}
                    </div>
                  </div>
                </div>

                <div class="form-item">
                  <label class="form-label">可信节点 <span class="required">*</span></label>
                  <div class="select-box">
                    <select v-model="createForm.node" class="form-select">
                      <option value="">请选择</option>
                      <option value="hd1">华东0324节点</option>
                      <option value="hn1">华南0325节点</option>
                      <option value="hb1">华北0326节点</option>
                      <option value="xn1">西南0327节点</option>
                    </select>
                  </div>
                </div>

                <div class="form-item">
                  <label class="form-label">智能合约 <span class="required">*</span></label>
                  <div class="contract-wrap">
                    <select v-model="createForm.contract" class="form-select" @change="onContractChange">
                      <option value="">请选择</option>
                      <option value="default">TDS-Default-v2.1</option>
                      <option value="secure">TDS-Secure-v1.8</option>
                      <option value="custom">自定义合约</option>
                    </select>
                    <div v-if="showUpload" class="upload-section">
                      <input type="file" ref="contractFileInput" class="file-input" accept=".sol,.wasm,.txt,text/plain,application/x-sol" @change="onFileSelect">
                      <div v-if="!uploadedFile" class="upload-trigger" @click="$refs.contractFileInput.click()">
                        <span>上传合约文件</span>
                      </div>
                      <div v-else class="file-info-compact">
                        <span class="file-name">{{ uploadedFile.name }}</span>
                        <div class="file-actions">
                          <span class="file-size">{{ formatFileSize(uploadedFile.size) }}</span>
                          <button class="file-btn" @click.stop="showPreview = true">预览</button>
                          <button class="file-btn" @click.stop="uploadedFile = null; $refs.contractFileInput.value = ''">删除</button>
                        </div>
                      </div>
                    </div>
                    <!-- 文件预览模态框 -->
                    <Teleport to="body">
                      <Transition name="fade">
                        <div v-if="showPreview && fileContent" class="preview-modal">
                          <div class="preview-box">
                            <div class="preview-head">
                              <span class="preview-title">{{ uploadedFile?.name }}</span>
                              <button class="preview-close" @click="showPreview = false">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                                </svg>
                              </button>
                            </div>
                            <div class="preview-content">
                              <pre>{{ fileContent }}</pre>
                            </div>
                          </div>
                        </div>
                      </Transition>
                    </Teleport>
                  </div>
                </div>
              </div>

              <!-- 底部 -->
              <div class="modal-foot">
                <button class="btn-cancel" @click="showCreateModal = false">取消</button>
                <button class="btn-submit" :disabled="!isFormValid" @click="handleCreateTask">执行任务</button>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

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
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { sanitizeSvg } from '@/utils/security'
import { DataFlowService } from '@/services/dataFlowService'
import { COMPUTE_TASK_STATUS } from '@/db/database'

const router = useRouter()
const route = useRoute()

// 安全渲染SVG（XSS防护）
const getSafeIcon = (icon) => {
  return sanitizeSvg(icon) || ''
}

// ========== 统计数据 ==========
const stats = ref({
  myAssets: 28,
  availablePower: 80,
  applying: 5,
  completed: 12,
  newProducts: 3
})

// ========== 任务Tab ==========
const taskTabs = ref([
  { label: '全部', value: 'all', count: 5 },
  { label: '运行中', value: 'running', count: 2 },
  { label: '已完成', value: 'completed', count: 2 },
  { label: '失败', value: 'failed', count: 1 }
])
const activeTaskTab = ref('all')

// ========== 任务列表 ==========
const tasks = ref([
  {
    id: 'T20240001',
    name: '跨域数据融合分析',
    status: '运行中',
    statusClass: 'status-running',
    progress: 67,
    icon: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>',
    iconBg: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
    assets: ['电力消费数据', '用户行为分析数据', '交通流量数据'],
    algorithm: '联邦学习',
    duration: '约 25 秒',
    createTime: '2026-04-20 14:30',
    engine: 'FL'
  },
  {
    id: 'T20240002',
    name: '用户画像模型训练',
    status: '已完成',
    statusClass: 'status-completed',
    progress: 100,
    icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    assets: ['用户行为分析数据', '医疗健康档案数据'],
    algorithm: '联合建模',
    duration: '25.555 秒',
    createTime: '2026-04-19 09:00',
    engine: 'FL'
  },
  {
    id: 'T20240003',
    name: '能源消耗联合统计',
    status: '失败',
    statusClass: 'status-failed',
    progress: 45,
    icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    iconBg: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
    assets: ['电力消费数据', '天气气象数据'],
    algorithm: '联合统计',
    duration: '25 秒',
    createTime: '2026-04-18 16:45',
    engine: 'TEE'
  },
  {
    id: 'T20240004',
    name: '能源消耗预测',
    status: '运行中',
    statusClass: 'status-running',
    progress: 34,
    icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    iconBg: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    assets: ['电力消费数据', '天气气象数据'],
    algorithm: '时序预测',
    duration: '约 25 秒',
    createTime: '2026-04-25 10:00',
    engine: 'FL'
  },
  {
    id: 'T20240005',
    name: '跨域数据融合分析（异常归档）',
    status: '已完成',
    statusClass: 'status-completed',
    progress: 100,
    icon: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>',
    iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
    assets: ['电力消费数据', '用户行为分析数据', '天气气象数据'],
    algorithm: '联邦学习',
    duration: '25.555 秒',
    createTime: '2026-04-20 14:30',
    engine: 'FL'
  }
])

// ========== 筛选任务 ==========
const filteredTasks = computed(() => {
  if (activeTaskTab.value === 'all') {
    return tasks.value
  }
  if (activeTaskTab.value === 'running') {
    return tasks.value.filter(t => t.status === '运行中')
  }
  if (activeTaskTab.value === 'failed') {
    return tasks.value.filter(t => t.status === '失败')
  }
  return tasks.value.filter(t => t.status === '已完成')
})

// ========== 任务操作 ==========

const showTaskDetail = (task) => {
  router.push(`/data-compute-center/compute/task/${task.id}`)
}

const showTaskLog = (task) => {
  console.log('查看任务日志', task)
}

const viewTaskResult = (task) => {
  router.push(`/data-compute-center/compute/task/${task.id}`)
}

const stopTask = (task) => {
  openConfirmModal(`确定要停止任务「${task.name}」吗？停止后计算结果将无法保存。`, async () => {
    task.status = '已停止'
    task.statusClass = 'status-stopped'
    task.progress = 0
    // 同步到数据库
    try {
      await DataFlowService.updateComputeTask(task.id, {
        status: '已停止',
        statusType: COMPUTE_TASK_STATUS.STOPPED,
        progress: 0
      })
    } catch (e) {
      console.warn('[可信计算] 更新任务状态失败:', e)
    }
    updateTabCounts()
  })
}

// ========== 确认弹窗 ==========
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

const handleConfirm = () => {
  if (confirmCallback.value) {
    confirmCallback.value()
  }
  closeConfirmModal()
}

// ========== 操作方法 ==========
const handleNewTask = () => {
  showCreateModal.value = true
}

// ========== 新建任务弹窗 ==========
const showCreateModal = ref(false)
const showUpload = ref(false)
const uploadedFile = ref(null)
const showPreview = ref(false)
const fileContent = ref('')
const contractFileInput = ref(null)

// 表单必填项校验
const isFormValid = computed(() => {
  const f = createForm.value
  return !!(f.taskName && f.computeType && f.algorithm && f.engine && f.node && f.contract)
})

const algorithmOptions = [
  { value: 'predict', label: '产量预测' },
  { value: 'evaluate', label: '风险评估' },
  { value: 'statistics', label: '联合统计' },
  { value: 'modeling', label: '联合建模' }
]

const engineOptions = [
  { value: 'mpc', label: 'MPC 多方安全计算' },
  { value: 'tee', label: 'TEE 可信执行环境' },
  { value: 'fl', label: '联邦学习 FL' },
  { value: 'psi', label: '隐私集合交集 PSI' }
]

const createForm = ref({
  taskName: '',
  computeType: '',
  algorithm: '',
  engine: '',
  node: '',
  contract: ''
})

const onContractChange = () => {
  showUpload.value = createForm.value.contract === 'custom'
  if (createForm.value.contract !== 'custom') {
    uploadedFile.value = null
  }
}

const onFileSelect = (e) => {
  const file = e.target.files[0]
  if (file) {
    uploadedFile.value = file
    fileContent.value = ''
    const reader = new FileReader()
    reader.onload = (event) => {
      fileContent.value = event.target.result
    }
    reader.readAsText(file)
  }
}

const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const engineMap = { mpc: 'MPC', tee: 'TEE', fl: '联邦学习', psi: 'PSI' }
const algorithmMap = { predict: '产量预测', evaluate: '风险评估', statistics: '联合统计', modeling: '联合建模' }
const nodeMap = { hd1: '华东0324节点', hn1: '华南0325节点', hb1: '华北0326节点', xn1: '西南0327节点' }
const contractMap = { default: 'TDS-Default-v2.1', secure: 'TDS-Secure-v1.8', custom: '自定义合约' }

const handleCreateTask = async () => {
  const form = createForm.value
  // 必填项校验
  if (!form.taskName || !form.computeType || !form.algorithm || !form.engine || !form.node || !form.contract) {
    return
  }

  const engineName = engineMap[form.engine] || 'MPC'
  const algorithmName = algorithmMap[form.algorithm] || '联合统计'
  const nodeName = nodeMap[form.node] || '华东0324节点'
  const contractName = contractMap[form.contract] || 'TDS-Default-v2.1'
  const computeTypeName = { mining: '矿业', medical: '医疗健康', finance: '金融风控', energy: '能源电力', manufacturing: '制造业', retail: '零售物流' }[form.computeType] || '未分类'

  // 先保存到数据库，获取DB自增ID
  let dbId = null
  try {
    dbId = await DataFlowService.createComputeTask({
      name: form.taskName,
      status: '等待中',
      statusType: COMPUTE_TASK_STATUS.PENDING,
      computeType: computeTypeName,
      algorithm: algorithmName,
      engine: engineName,
      node: nodeName,
      contract: contractName,
      icon: '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>',
      iconBg: 'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)',
      assets: ['电力消费数据', '用户行为分析数据']
    })
  } catch (e) {
    console.warn('[可信计算] 保存任务到数据库失败:', e)
  }

  // 使用DB ID作为内存任务的ID，确保一致
  const newTask = {
    id: dbId ? String(dbId) : 'T' + Date.now().toString().slice(-8),
    name: form.taskName,
    status: '等待中',
    statusClass: 'status-pending',
    progress: 0,
    icon: '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>',
    iconBg: 'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)',
    assets: ['电力消费数据', '用户行为分析数据'],
    algorithm: algorithmName,
    duration: '等待执行',
    createTime: new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-'),
    engine: engineName,
    computeType: computeTypeName,
    node: nodeName,
    contract: contractName,
    _fromDB: true
  }

  tasks.value.unshift(newTask)
  showCreateModal.value = false

  // 重置表单
  createForm.value = { taskName: '', computeType: '', algorithm: '', engine: '', node: '', contract: '' }
  uploadedFile.value = null
  showUpload.value = false
  showPreview.value = false
  fileContent.value = ''

  updateTabCounts()
}

// ========== 从数据库加载任务 & Tab计数 ==========
const updateTabCounts = () => {
  const all = tasks.value
  taskTabs.value = [
    { label: '全部', value: 'all', count: all.length },
    { label: '运行中', value: 'running', count: all.filter(t => t.status === '运行中').length },
    { label: '已完成', value: 'completed', count: all.filter(t => t.status === '已完成').length },
    { label: '失败', value: 'failed', count: all.filter(t => t.status === '失败').length }
  ]
}

const loadTasksFromDB = async () => {
  try {
    const dbTasks = await DataFlowService.getComputeTasks()
    console.log('[可信计算] DB中的任务数量:', dbTasks.length)
    if (dbTasks.length > 0) {
      const dbItems = dbTasks.map(t => {
        const statusMap = {
          [COMPUTE_TASK_STATUS.PENDING]: { status: '等待中', statusClass: 'status-pending' },
          [COMPUTE_TASK_STATUS.RUNNING]: { status: '运行中', statusClass: 'status-running' },
          [COMPUTE_TASK_STATUS.DONE]: { status: '已完成', statusClass: 'status-completed' },
          [COMPUTE_TASK_STATUS.FAILED]: { status: '失败', statusClass: 'status-failed' },
          [COMPUTE_TASK_STATUS.STOPPED]: { status: '已停止', statusClass: 'status-stopped' }
        }
        const s = statusMap[t.statusType] || { status: '等待中', statusClass: 'status-pending' }
        return {
          id: String(t.id),
          name: t.name,
          status: s.status,
          statusClass: s.statusClass,
          progress: t.progress || 0,
          icon: t.icon || '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>',
          iconBg: t.iconBg || 'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)',
          assets: t.assets || [],
          algorithm: t.algorithm || '',
          duration: t.statusType === COMPUTE_TASK_STATUS.DONE ? '25.555 秒' : (t.statusType === COMPUTE_TASK_STATUS.RUNNING ? '约 25 秒' : '等待执行'),
          createTime: t.createdAt ? new Date(t.createdAt).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-') : '',
          engine: t.engine || '',
          computeType: t.computeType || '',
          node: t.node || '',
          contract: t.contract || '',
          _fromDB: true
        }
      })
      const dbIds = new Set(dbItems.map(t => t.id))
      const staticItems = tasks.value.filter(t => !dbIds.has(t.id) && !t._fromDB)
      tasks.value = [...dbItems, ...staticItems]
    } else {
      // DB为空时，清除已有的_fromDB标记（它们下次不会再出现）
      tasks.value = tasks.value.filter(t => !t._fromDB)
    }
  } catch (e) {
    console.warn('[可信计算] 从数据库加载任务失败:', e)
  }
  updateTabCounts()
}

onMounted(() => {
  loadTasksFromDB()
})

// 从详情页返回时刷新数据
watch(() => route.path, (newPath) => {
  if (newPath === '/data-compute-center/compute') {
    loadTasksFromDB()
  }
})
</script>

<style scoped>
.compute-center-view {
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
  margin-bottom: 24px;
}

.stats-grid {
  display: grid;
  gap: 16px;
}

.stats-grid-3 {
  grid-template-columns: repeat(3, 1fr);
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
  margin-bottom: 16px;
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

.stat-icon-wrap.my-assets {
  background: linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%);
  color: #2563EB;
}

.stat-icon-wrap.applying {
  background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);
  color: #D97706;
}

.stat-icon-wrap.completed {
  background: linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%);
  color: #059669;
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
  padding-top: 14px;
  border-top: 1px solid var(--color-border);
}

.stat-progress {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--color-text-light);
}

.progress-bar {
  height: 6px;
  background: #E5E7EB;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3B82F6 0%, #60A5FA 100%);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.stat-desc {
  font-size: 13px;
  color: var(--color-text-light);
}

/* ========== 主内容区 ========== */
.main-content {
  margin-bottom: 0;
}

/* ========== 任务区 ========== */
/* .task-area {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 20px;
} */

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.task-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}

.task-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--color-bg);
  border-radius: 8px;
}

.task-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: transparent;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  color: var(--color-text-light);
  cursor: pointer;
  transition: all 0.2s;
}

.task-tab:hover {
  color: var(--color-text);
}

.task-tab.active {
  background: white;
  color: var(--color-primary);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.tab-count {
  padding: 1px 5px;
  background: rgba(0, 0, 0, 0.06);
  border-radius: 4px;
  font-size: 11px;
}

.task-tab.active .tab-count {
  background: rgba(59, 130, 246, 0.1);
  color: var(--color-primary);
}

/* ========== 任务列表 ========== */
.task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.task-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.task-header-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.task-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.task-icon svg {
  width: 20px;
  height: 20px;
  color: white;
}

.task-info {
  flex: 1;
}

.task-info h4 {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 4px 0;
}

.task-meta {
  font-size: 12px;
  color: var(--color-text-light);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.task-meta .separator {
  opacity: 0.5;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-badge.status-running {
  background: #DBEAFE;
  color: #2563EB;
}

.status-badge.status-running .status-dot {
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.status-badge.status-completed {
  background: #D1FAE5;
  color: #059669;
}

.status-badge.status-completed .status-dot {
  background: #059669;
}

.status-badge.status-failed {
  background: #FEE2E2;
  color: #DC2626;
}

.status-badge.status-failed .status-dot {
  background: #DC2626;
}

.status-badge.status-stopped {
  background: #FEE2E2;
  color: #DC2626;
}

.task-progress {
  margin-bottom: 12px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--color-text-light);
  margin-bottom: 6px;
}

.task-assets {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.assets-label {
  font-size: 12px;
  color: var(--color-text-light);
  flex-shrink: 0;
}

.assets-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.asset-tag {
  padding: 3px 8px;
  background: white;
  border-radius: 4px;
  font-size: 11px;
  color: var(--color-text);
}

.asset-tag.more {
  background: #F3F4F6;
  color: var(--color-text-light);
}

.task-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
}

.task-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--color-text-light);
}

.stat-item svg {
  width: 14px;
  height: 14px;
}

.task-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 5px 12px;
  background: white;
  border: 1px solid var(--color-border);
  border-radius: 5px;
  font-size: 12px;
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

.action-btn.danger {
  background: #FEE2E2;
  border-color: #FECACA;
  color: #DC2626;
}

.action-btn.danger:hover {
  background: #FEE2E2;
  border-color: #DC2626;
}

/* ========== 空状态 ========== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  color: var(--color-text-light);
}

.empty-state svg {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state p {
  font-size: 14px;
  margin: 0 0 16px 0;
}

.empty-btn {
  padding: 8px 16px;
  background: var(--color-primary);
  border: none;
  border-radius: 6px;
  font-size: 13px;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.empty-btn:hover {
  background: #2563EB;
}

/* ========== 任务详情弹窗 ========== */
.task-detail-modal {
  width: 560px;
  max-height: 80vh;
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  animation: modalIn 0.2s ease-out;
}

@keyframes modalIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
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
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 12px 0;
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
  background: var(--color-bg);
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

.asset-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.asset-chip {
  padding: 6px 12px;
  background: #DBEAFE;
  border-radius: 6px;
  font-size: 13px;
  color: #2563EB;
}

.result-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: var(--color-bg);
  border-radius: 8px;
}

.result-preview svg {
  width: 40px;
  height: 40px;
  color: var(--color-text-light);
}

.result-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.result-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text);
}

.result-size {
  font-size: 12px;
  color: var(--color-text-light);
}

.download-btn {
  padding: 8px 14px;
  background: var(--color-primary);
  border: none;
  border-radius: 6px;
  font-size: 13px;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.download-btn:hover {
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
  animation: modalIn 0.2s ease-out;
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
  .stats-grid-3 {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid-3 {
    grid-template-columns: 1fr;
  }

  .task-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .task-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .task-actions {
    width: 100%;
  }

  .action-btn {
    flex: 1;
  }
}

/* ========== 必填标记 ========== */
.form-label .required {
  color: #EF4444;
  margin-left: 2px;
  font-weight: 500;
}

/* ========== 选项列表样式（算法类型、计算引擎） ========== */
.option-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.option-chip {
  padding: 6px 16px;
  border: 1px solid #E5E7EB;
  border-radius: 6px;
  font-size: 13px;
  color: #4B5563;
  background: #F9FAFB;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
}

.option-chip:hover {
  border-color: #3B82F6;
  color: #3B82F6;
  background: #EFF6FF;
}

.option-chip.active {
  border-color: #3B82F6;
  color: #fff;
  background: #3B82F6;
}

/* 必填项校验 - 禁用按钮 */
.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
