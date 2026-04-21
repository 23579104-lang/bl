<template>
  <div class="compute-view">
    <!-- 页面标题 -->
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">隐私计算引擎</h1>
        <p class="page-subtitle">安全多方数据协作计算平台</p>
      </div>
      <button class="btn-create" @click="showModal = true">
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        新建任务
      </button>
    </header>

    <!-- 计算类型卡片 -->
    <section class="section">
      <h2 class="section-title">计算模式</h2>
      <div class="card-grid">
        <article v-for="(card, index) in computeModes" :key="index" class="compute-card" :style="{ '--accent': card.accent }">
          <div class="card-icon-wrap">
            <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(card.icon)"></svg>
          </div>
          <h3 class="card-title">{{ card.title }}</h3>
          <p class="card-desc">{{ card.desc }}</p>
          <div class="card-tags">
            <span v-for="tag in card.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
        </article>
      </div>
    </section>

    <!-- 任务列表 -->
    <section class="section">
      <div class="section-header">
        <h2 class="section-title">计算任务</h2>
        <div class="filter-tabs">
          <button v-for="tab in tabs" :key="tab.value" 
                  :class="['tab', { active: activeTab === tab.value }]"
                  @click="activeTab = tab.value">
            {{ tab.label }}
          </button>
        </div>
      </div>
      <div class="task-list">
        <article v-for="task in filteredTasks" :key="task.id" class="task-card" @click="goToDetail(task.id)">
          <div class="task-main">
            <div class="task-icon" :style="{ background: task.iconBg }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(task.icon)"></svg>
            </div>
            <div class="task-info">
              <h3 class="task-name">{{ task.name }}</h3>
              <p class="task-meta">
                <span class="task-id">#{{ task.id }}</span>
                <span class="separator">·</span>
                <span>{{ task.engine }}</span>
                <span class="separator">·</span>
                <span>{{ task.createTime }}</span>
              </p>
            </div>
          </div>
          <div class="task-status">
            <div class="status-badge" :class="task.statusType">
              <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" v-html="getSafeIcon(task.statusIcon)"></svg>
              {{ task.status }}
            </div>
            <div class="task-progress">
              <div class="progress-bar">
                <div class="progress-fill" :class="task.progressType" :style="{ width: task.progress + '%' }"></div>
              </div>
              <span class="progress-text">{{ task.progress }}%</span>
            </div>
          </div>
          <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </article>
      </div>
    </section>

    <!-- 新建任务弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showModal" class="modal-mask" @click.self="showModal = false">
          <Transition name="modal-pop" appear>
            <div class="modal-box" v-if="showModal">
              <!-- 头部 -->
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">新建计算任务</h3>
                </div>
                <button class="modal-close" @click="showModal = false" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <!-- 表单 -->
              <div class="modal-form">
                <div class="form-item">
                  <label class="form-label">任务名称</label>
                  <input type="text" v-model="form.taskName" class="form-input" placeholder="输入任务名称">
                </div>

                <div class="form-item">
                  <label class="form-label">任务类型</label>
                  <div class="select-box">
                    <select v-model="form.computeType" class="form-select">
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
                  <label class="form-label">算法类型</label>
                  <div class="select-box">
                    <select v-model="form.algorithm" class="form-select">
                      <option value="">请选择</option>
                      <option value="predict">产量预测</option>
                      <option value="evaluate">风险评估</option>
                      <option value="statistics">联合统计</option>
                      <option value="modeling">联合建模</option>
                    </select>
                  </div>
                </div>

                <div class="form-item">
                  <label class="form-label">计算引擎</label>
                  <div class="select-box">
                    <select v-model="form.engine" class="form-select">
                      <option value="mpc">MPC 多方安全计算</option>
                      <option value="tee">TEE 可信执行环境</option>
                      <option value="fl">联邦学习 FL</option>
                      <option value="psi">隐私集合交集 PSI</option>
                    </select>
                  </div>
                </div>

                <div class="form-item">
                  <label class="form-label">可信节点</label>
                  <div class="select-box">
                    <select v-model="form.node" class="form-select">
                      <option value="hd1">华东0324节点</option>
                      <option value="hn1">华南0325节点</option>
                      <option value="hb1">华北0326节点</option>
                      <option value="xn1">西南0327节点</option>
                    </select>
                  </div>
                </div>

                <div class="form-item">
                  <label class="form-label">智能合约</label>
                  <div class="contract-wrap">
                    <select v-model="form.contract" class="form-select" @change="onContractChange">
                      <option value="default">TDS-Default-v2.1</option>
                      <option value="secure">TDS-Secure-v1.8</option>
                      <option value="custom">自定义合约</option>
                    </select>
                    <div v-if="showUpload" class="upload-section">
                      <input type="file" ref="contractFile" class="file-input" accept=".sol,.wasm,.txt,text/plain,application/x-sol" @change="onFileSelect">
                      <div v-if="!uploadedFile" class="upload-trigger" @click="$refs.contractFile.click()">
                        <span>上传合约文件</span>
                      </div>
                      <div v-else class="file-info-compact">
                        <span class="file-name">{{ uploadedFile.name }}</span>
                        <div class="file-actions">
                          <span class="file-size">{{ formatFileSize(uploadedFile.size) }}</span>
                          <button class="file-btn" @click.stop="showPreview = true">预览</button>
                          <button class="file-btn" @click.stop="uploadedFile = null; $refs.contractFile.value = ''">删除</button>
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
                                  <line x1="18" y1="6" x2="6" y2="18"/>
                                  <line x1="6" y1="6" x2="18" y2="18"/>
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
                <button class="btn-cancel" @click="showModal = false">取消</button>
                <button class="btn-submit" @click="handleSubmit">执行任务</button>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { secureGetItem, secureSetItem, sanitizeSvg, cleanSensitiveData } from '@/utils/security'

const router = useRouter()
const STORAGE_KEY = 'compute_tasks'

// 从localStorage读取任务数据（安全版本）
const loadTasks = () => {
  try {
    const saved = secureGetItem(STORAGE_KEY)
    if (saved) {
      return saved
    }
  } catch (e) {
    console.warn('读取本地存储失败:', e)
  }
  return null
}

// 保存任务数据到localStorage（安全版本）
const saveTasks = (tasksData) => {
  try {
    // 脱敏敏感数据后再存储
    const sanitized = cleanSensitiveData(tasksData)
    secureSetItem(STORAGE_KEY, sanitized)
  } catch (e) {
    console.warn('保存本地存储失败:', e)
  }
}

// 安全渲染SVG（XSS防护）
const getSafeIcon = (icon) => {
  return sanitizeSvg(icon) || ''
}

const activeTab = ref('all')
const showModal = ref(false)
const showUpload = ref(false)
const uploadedFile = ref(null)
const showPreview = ref(false)
const fileContent = ref('')

const form = ref({
  taskName: '',
  computeType: '',
  algorithm: '',
  engine: 'mpc',
  node: 'hd1',
  contract: 'default'
})

// 尝试从本地存储加载数据，否则使用默认数据
const savedTasks = loadTasks()
const tasks = ref(savedTasks || [
  {
    id: '00829',
    name: '矿区开采预测计算',
    engine: 'MPC',
    status: '进行中',
    statusType: 'running',
    statusIcon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    progress: 75,
    progressType: 'running',
    icon: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    iconBg: 'linear-gradient(135deg, #E8EDF3 0%, #D4DCE8 100%)',
    createTime: '2026-04-07 10:30'
  },
  {
    id: '00830',
    name: '金融联合风控建模',
    engine: '联邦学习',
    status: '等待中',
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    progress: 15,
    progressType: 'pending',
    icon: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',
    iconBg: 'linear-gradient(135deg, #EDE8F3 0%, #D8D0E8 100%)',
    createTime: '2026-04-08 09:15'
  },
  {
    id: '00828',
    name: '医疗数据分析',
    engine: '联邦学习',
    status: '已完成',
    statusType: 'done',
    statusIcon: '<polyline points="20 6 9 17 4 12"/>',
    progress: 100,
    progressType: 'done',
    icon: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    iconBg: 'linear-gradient(135deg, #E8F3ED 0%, #D0E8D8 100%)',
    createTime: '2026-04-06 14:20'
  },
  {
    id: '00827',
    name: '能源消耗联合统计',
    engine: 'TEE',
    status: '失败',
    statusType: 'failed',
    statusIcon: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    progress: 45,
    progressType: 'failed',
    icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    iconBg: 'linear-gradient(135deg, #F3E8E8 0%, #E8D0D0 100%)',
    createTime: '2026-04-05 16:45'
  },
  {
    id: '00826',
    name: '供应链金融评估',
    engine: 'MPC',
    status: '已完成',
    statusType: 'done',
    statusIcon: '<polyline points="20 6 9 17 4 12"/>',
    progress: 100,
    progressType: 'done',
    icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    iconBg: 'linear-gradient(135deg, #E8F3ED 0%, #D0E8D8 100%)',
    createTime: '2026-04-04 11:30'
  },
])

const filteredTasks = computed(() => {
  if (activeTab.value === 'all') return tasks.value
  if (activeTab.value === 'running') return tasks.value.filter(t => t.status === '进行中' || t.status === '等待中')
  if (activeTab.value === 'done') return tasks.value.filter(t => t.status === '已完成')
  if (activeTab.value === 'failed') return tasks.value.filter(t => t.status === '失败')
  return tasks.value
})

const onContractChange = () => {
  showUpload.value = form.value.contract === 'custom'
  if (form.value.contract !== 'custom') {
    uploadedFile.value = null
  }
}

const onFileSelect = (e) => {
  const file = e.target.files[0]
  if (file) {
    uploadedFile.value = file
    fileContent.value = ''
    // 读取文件内容用于预览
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

const handleSubmit = () => {
  const engineMap = {
    mpc: 'MPC',
    tee: 'TEE',
    fl: '联邦学习',
    psi: 'PSI'
  }
  const typeMap = {
    mining: '矿业',
    medical: '医疗健康',
    finance: '金融风控',
    energy: '能源电力',
    manufacturing: '制造业',
    retail: '零售物流'
  }
  const typeName = form.value.computeType ? typeMap[form.value.computeType] || form.value.computeType : '未分类'

  const newTask = {
    id: String(831 + tasks.value.length).padStart(5, '0'),
    name: form.value.taskName || `新建计算任务-${typeName}`,
    engine: engineMap[form.value.engine] || 'MPC',
    status: '等待中',
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    progress: 0,
    progressType: 'pending',
    icon: '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>',
    iconBg: 'linear-gradient(135deg, #E5E7EB 0%, #D1D5DB 100%)',
    createTime: new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-')
  }

  tasks.value.unshift(newTask)
  saveTasks(tasks.value) // 保存到本地存储
  showModal.value = false
  activeTab.value = 'all'

  // 重置表单
  form.value.taskName = ''
  form.value.computeType = ''
  form.value.algorithm = ''
  form.value.engine = 'mpc'
  form.value.node = 'hd1'
  form.value.contract = 'default'
  uploadedFile.value = null
  showUpload.value = false
  showPreview.value = false
  fileContent.value = ''
}

const tabs = [
  { label: '全部', value: 'all' },
  { label: '进行中', value: 'running' },
  { label: '已完成', value: 'done' },
  { label: '失败', value: 'failed' }
]

const computeModes = [
  {
    title: '联邦学习',
    desc: '分布式机器学习，多方协同训练模型，保护原始数据不出域',
    icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    tags: ['隐私保护', '模型共享'],
    accent: '#8B9DC3'
  },
  {
    title: '安全多方计算',
    desc: 'MPC 加密协议，密态下完成联合统计与计算',
    icon: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    tags: ['端到端加密', '零知识证明'],
    accent: '#9CAF88'
  },
  {
    title: '可信执行环境',
    desc: 'TEE 硬件级隔离执行环境，海量数据安全运算',
    icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    tags: ['硬件隔离', '高安全'],
    accent: '#C3A6A6'
  },
  {
    title: '隐私集合求交',
    desc: 'PSI 高效计算双方交集，身份数据脱敏处理',
    icon: '<circle cx="9" cy="7" r="4"/><circle cx="17" cy="7" r="3"/><path d="M12 14v-2"/>',
    tags: ['交集计算', '身份保护'],
    accent: '#A6C3C9'
  }
]



const goToDetail = (taskId) => {
  router.push(`/task/${taskId}`)
}
</script>

<style scoped>
/* 莫兰迪色系变量 */
.compute-view {
  --color-primary: #6B7B8C;
  --color-accent: #8B9DC3;
  --color-bg: #F7F8FA;
  --color-card: #FFFFFF;
  --color-border: #E8EAEE;
  --color-text: #3D4551;
  --color-text-light: #8A9199;
  --color-success: #8FAE8B;
  --color-warning: #C4A98C;
  --color-danger: #C49A9A;
  --color-info: #8B9DC3;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.08);
  --shadow-modal: 0 20px 60px rgba(0, 0, 0, 0.15);
  --radius: 8px;
  --radius-lg: 12px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  color: var(--color-text);
  line-height: 1.5;
  background: var(--color-bg);
  min-height: 100vh;
  padding: 24px 32px;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.5px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--color-text-light);
}

.btn-create {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #2563EB;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 20px;
}

.btn-create:hover {
  background: #1D4ED8;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-icon {
  width: 16px;
  height: 16px;
}

/* 区块 */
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
  margin-bottom: 16px;
}

.section-header .section-title {
  margin-bottom: 0;
}

/* 计算模式卡片 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.compute-card {
  background: var(--color-card);
  border-radius: var(--radius-lg);
  padding: 20px;
  border: 1px solid var(--color-border);
  transition: all 0.25s ease;
  cursor: pointer;
}

.compute-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
  border-color: var(--accent);
}

.card-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: var(--radius);
  background: linear-gradient(135deg, var(--accent) 0%, color-mix(in srgb, var(--accent) 70%, white) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  opacity: 0.9;
}

.compute-card:hover .card-icon-wrap {
  opacity: 1;
}

.card-icon {
  width: 20px;
  height: 20px;
  color: white;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 6px;
}

.card-desc {
  font-size: 13px;
  color: var(--color-text-light);
  line-height: 1.5;
  margin-bottom: 12px;
}

.card-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag {
  font-size: 11px;
  padding: 3px 8px;
  background: var(--color-bg);
  color: var(--color-text-light);
  border-radius: 4px;
}

/* 筛选标签 */
.filter-tabs {
  display: flex;
  gap: 4px;
  background: var(--color-bg);
  padding: 4px;
  border-radius: var(--radius);
}

.tab {
  padding: 6px 14px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-light);
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab:hover {
  color: var(--color-text);
}

.tab.active {
  color: var(--color-text);
  background: var(--color-card);
  box-shadow: var(--shadow-sm);
}

/* 任务列表 */
.task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-card {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px 20px;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.2s ease;
}

.task-card:hover {
  border-color: var(--color-accent);
  box-shadow: var(--shadow-md);
  transform: translateX(4px);
}

.task-main {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  min-width: 0;
}

.task-icon {
  width: 42px;
  height: 42px;
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.task-icon svg {
  width: 20px;
  height: 20px;
  color: var(--color-text);
}

.task-info {
  min-width: 0;
}

.task-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.task-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--color-text-light);
}

.task-id {
  font-family: 'SF Mono', Monaco, monospace;
}

.separator {
  opacity: 0.5;
}

.task-status {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  min-width: 140px;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 20px;
}

.status-badge.running {
  background: rgba(196, 169, 140, 0.15);
  color: #A68B6A;
}

.status-badge.pending {
  background: rgba(107, 123, 140, 0.1);
  color: var(--color-text-light);
}

.status-badge.done {
  background: rgba(143, 174, 139, 0.15);
  color: #6E8E6C;
}

.status-badge.failed {
  background: rgba(196, 154, 154, 0.15);
  color: #A67A7A;
}

.status-icon {
  width: 12px;
  height: 12px;
}

.task-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.progress-bar {
  flex: 1;
  height: 4px;
  background: var(--color-bg);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.4s ease;
}

.progress-fill.running {
  background: linear-gradient(90deg, #C4A98C 0%, #D4C4A8 100%);
}

.progress-fill.pending {
  background: var(--color-border);
}

.progress-fill.done {
  background: linear-gradient(90deg, #8FAE8B 0%, #A8C4A5 100%);
}

.progress-fill.failed {
  background: linear-gradient(90deg, #C49A9A 0%, #D4AAAA 100%);
}

.progress-text {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text-light);
  min-width: 32px;
  text-align: right;
}

.arrow-icon {
  width: 18px;
  height: 18px;
  color: var(--color-border);
  transition: all 0.2s ease;
}

.task-card:hover .arrow-icon {
  color: var(--color-accent);
  transform: translateX(2px);
}

/* ========================================
   弹窗样式 - 现代简约轻奢风格
   ======================================== */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-box {
  background: #FFFFFF;
  border-radius: 10px;
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

/* 头部 */
.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #E5E7EB;
}

.modal-head-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-dot {
  width: 8px;
  height: 8px;
  background: #6B7B8C;
  border-radius: 50%;
}

.modal-head-title {
  font-size: 16px;
  font-weight: 600;
  color: #1F2937;
  margin: 0;
}

.modal-close {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #9CA3AF;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: #F3F4F6;
  color: #6B7280;
}

.modal-close svg {
  width: 18px;
  height: 18px;
}

/* 表单 */
.modal-form {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
  flex: 1;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}



.form-label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.form-input,
.form-select {
  width: 100%;
  padding: 10px 14px;
  font-size: 14px;
  font-family: inherit;
  color: #1F2937;
  background: #FFFFFF;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-input:hover,
.form-select:hover {
  border-color: #9CA3AF;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #6B7B8C;
  box-shadow: 0 0 0 3px rgba(107, 123, 140, 0.1);
}

.form-input::placeholder {
  color: #9CA3AF;
}

.select-box {
  position: relative;
}

.form-select {
  appearance: none;
  padding-right: 36px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  cursor: pointer;
}

.upload-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  font-size: 13px;
  font-family: inherit;
  font-weight: 500;
  color: #6B7280;
  background: #F9FAFB;
  border: 1px solid #E5E7EB;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.upload-btn:hover {
  background: #F3F4F6;
  color: #374151;
}

.upload-btn svg {
  width: 16px;
  height: 16px;
}

.contract-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.upload-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-input {
  display: none;
}

.upload-trigger {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  font-size: 13px;
  color: #6B7280;
  background: #F9FAFB;
  border: 1px solid #E5E7EB;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  width: fit-content;
}

.upload-trigger:hover {
  color: #374151;
  border-color: #D1D5DB;
  background: #F3F4F6;
}

.file-info-compact {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 6px;
  font-size: 13px;
}

.file-info-compact .file-name {
  color: #374151;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}

.file-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.file-actions .file-size {
  color: #9CA3AF;
  font-size: 12px;
}

.file-btn {
  padding: 4px 10px;
  font-size: 12px;
  color: #6B7280;
  background: transparent;
  border: 1px solid #E5E7EB;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.file-btn:hover {
  color: #374151;
  background: #F9FAFB;
  border-color: #D1D5DB;
}

/* 文件预览模态框 */
.preview-modal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 40px;
}

.preview-box {
  background: #FFFFFF;
  border-radius: 10px;
  width: 100%;
  max-width: 700px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
}

.preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #E5E7EB;
}

.preview-title {
  font-size: 14px;
  font-weight: 600;
  color: #1F2937;
}

.preview-close {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #9CA3AF;
  transition: all 0.2s ease;
}

.preview-close:hover {
  background: #F3F4F6;
  color: #6B7280;
}

.preview-close svg {
  width: 16px;
  height: 16px;
}

.preview-content {
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
  background: #F9FAFB;
}

.preview-content pre {
  font-family: 'SF Mono', Monaco, 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.6;
  color: #374151;
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 底部 */
.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #E5E7EB;
  background: #FAFAFA;
}

.btn-cancel,
.btn-submit {
  padding: 9px 20px;
  font-size: 14px;
  font-family: inherit;
  font-weight: 500;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel {
  color: #6B7280;
  background: #FFFFFF;
  border: 1px solid #D1D5DB;
}

.btn-cancel:hover {
  background: #F9FAFB;
  color: #374151;
}

.btn-submit {
  color: #FFFFFF;
  background: #374151;
  border: none;
}

.btn-submit:hover {
  background: #1F2937;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* 动画 */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-pop-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-pop-leave-active {
  transition: all 0.2s ease;
}

.modal-pop-enter-from {
  opacity: 0;
  transform: scale(0.95) translateY(-10px);
}

.modal-pop-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* 响应式 */
@media (max-width: 1200px) {
  .card-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .compute-view {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
  }

  .btn-create {
    width: 100%;
    justify-content: center;
  }

  .card-grid {
    grid-template-columns: 1fr;
  }

  .task-card {
    flex-wrap: wrap;
    gap: 14px;
  }

  .task-status {
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }

  .filter-tabs {
    display: none;
  }

  .modal-box {
    max-width: 100%;
    margin: 0;
    border-radius: 16px 16px 0 0;
    max-height: 85vh;
  }

  .modal-mask {
    align-items: flex-end;
    padding: 0;
  }
}
</style>
