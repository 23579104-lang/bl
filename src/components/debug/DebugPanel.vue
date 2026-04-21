<template>
  <div class="debug-panel" :class="{ minimized: isMinimized }">
    <!-- 头部 -->
    <div class="panel-header" @click="toggleMinimize">
      <span class="title">🔧 数据库调试面板</span>
      <div class="header-actions">
        <button @click.stop="refreshData" class="btn-icon" title="刷新数据">⟳</button>
        <button @click.stop="toggleMinimize" class="btn-icon">{{ isMinimized ? '□' : '−' }}</button>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="panel-content" v-show="!isMinimized">
      <!-- 标签页 -->
      <div class="tabs">
        <button
          v-for="table in tables"
          :key="table.name"
          :class="{ active: activeTable === table.name }"
          @click="activeTable = table.name"
        >
          {{ table.label }}
          <span class="badge">{{ table.count }}</span>
        </button>
      </div>

      <!-- 数据表格 -->
      <div class="data-section">
        <div class="table-header">
          <h4>{{ currentTableInfo?.label }}</h4>
          <div class="table-actions">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索..."
              class="search-input"
            />
          </div>
        </div>

        <div class="table-container">
          <table v-if="currentData.length > 0">
            <thead>
              <tr>
                <th v-for="col in currentTableInfo?.columns" :key="col.key">{{ col.label }}</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in filteredData" :key="row.id">
                <td v-for="col in currentTableInfo?.columns" :key="col.key">
                  <span v-if="col.type === 'status'" :class="getStatusClass(row[col.key])">
                    {{ row[col.key] }}
                  </span>
                  <span v-else-if="col.type === 'date'">
                    {{ formatDate(row[col.key]) }}
                  </span>
                  <span v-else>{{ row[col.key] ?? '-' }}</span>
                </td>
                <td class="actions">
                  <button @click="editRow(row)" class="btn-edit">编辑</button>
                  <button @click="deleteRow(row)" class="btn-delete">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无数据</div>
        </div>
      </div>

      <!-- 快捷操作 -->
      <div class="quick-actions">
        <h4>⚡ 快捷操作</h4>
        <div class="action-buttons">
          <button @click="completeAllStages" class="btn-action btn-blue">完成所有阶段</button>
          <button @click="resetAllStages" class="btn-action btn-yellow">重置所有阶段</button>
          <button @click="simulateProcessing" class="btn-action btn-purple">模拟处理中</button>
          <button @click="clearAllTables" class="btn-action btn-red">清空所有数据</button>
          <button @click="reseedData" class="btn-action btn-green">重新初始化数据</button>
        </div>
      </div>

      <!-- 编辑弹窗 -->
      <div v-if="editingRow" class="edit-modal">
        <div class="modal-content">
          <h3>编辑记录 #{{ editingRow.id }}</h3>
          <div class="form-group" v-for="col in currentTableInfo?.columns" :key="col.key">
            <label>{{ col.label }}</label>
            <select v-if="col.type === 'status'" v-model="editingRow[col.key]">
              <option value="pending">pending</option>
              <option value="processing">processing</option>
              <option value="completed">completed</option>
              <option value="failed">failed</option>
              <option value="skipped">skipped</option>
            </select>
            <input
              v-else-if="col.type === 'number'"
              v-model.number="editingRow[col.key]"
              type="number"
            />
            <input v-else v-model="editingRow[col.key]" type="text" />
          </div>
          <div class="modal-actions">
            <button @click="cancelEdit" class="btn-cancel">取消</button>
            <button @click="saveEdit" class="btn-save">保存</button>
          </div>
        </div>
      </div>

      <!-- 日志 -->
      <div class="log-section">
        <h4>📝 操作日志</h4>
        <div class="logs">
          <div
            v-for="(log, index) in logs"
            :key="index"
            :class="['log-item', log.type]"
          >
            <span class="log-time">{{ log.time }}</span>
            <span class="log-message">{{ log.message }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { db, ASSET_STATUS, PROCESS_STATE, initializeSeedData, clearAllData } from '@/db'

// 状态
const isMinimized = ref(false)
const activeTable = ref('dataAssets')
const searchQuery = ref('')
const editingRow = ref(null)
const logs = ref([])

// 表配置
const tables = ref([
  {
    name: 'dataAssets',
    label: '数据资产',
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'name', label: '名称' },
      { key: 'status', label: '状态', type: 'status' },
      { key: 'stage', label: '阶段' },
      { key: 'provider', label: '提供者' },
      { key: 'category', label: '分类' },
      { key: 'type', label: '类型' },
      { key: 'sensitivity', label: '敏感度' },
      { key: 'createdAt', label: '创建时间', type: 'date' }
    ]
  },
  {
    name: 'processingSteps',
    label: '处理步骤',
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'assetId', label: '资产ID' },
      { key: 'stepType', label: '阶段类型' },
      { key: 'state', label: '状态', type: 'status' },
      { key: 'progress', label: '进度', type: 'number' },
      { key: 'startedAt', label: '开始时间', type: 'date' },
      { key: 'completedAt', label: '完成时间', type: 'date' }
    ]
  },
  {
    name: 'tasks',
    label: '任务',
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'assetId', label: '资产ID' },
      { key: 'type', label: '类型' },
      { key: 'status', label: '状态', type: 'status' },
      { key: 'priority', label: '优先级', type: 'number' },
      { key: 'createdAt', label: '创建时间', type: 'date' }
    ]
  },
  {
    name: 'operationLogs',
    label: '操作日志',
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'userId', label: '用户ID' },
      { key: 'assetId', label: '资产ID' },
      { key: 'action', label: '操作' },
      { key: 'module', label: '模块' },
      { key: 'createdAt', label: '时间', type: 'date' }
    ]
  }
])

// 数据
const dataAssets = ref([])
const processingSteps = ref([])
const tasks = ref([])
const operationLogs = ref([])

// 计算属性
const currentTableInfo = computed(() => tables.value.find(t => t.name === activeTable.value))

const currentData = computed(() => {
  switch (activeTable.value) {
    case 'dataAssets': return dataAssets.value
    case 'processingSteps': return processingSteps.value
    case 'tasks': return tasks.value
    case 'operationLogs': return operationLogs.value
    default: return []
  }
})

const filteredData = computed(() => {
  if (!searchQuery.value) return currentData.value
  const query = searchQuery.value.toLowerCase()
  return currentData.value.filter(row =>
    Object.values(row).some(v =>
      String(v).toLowerCase().includes(query)
    )
  )
})

// 更新各表计数
const updateTableCounts = () => {
  tables.value.forEach(table => {
    switch (table.name) {
      case 'dataAssets': table.count = dataAssets.value.length; break
      case 'processingSteps': table.count = processingSteps.value.length; break
      case 'tasks': table.count = tasks.value.length; break
      case 'operationLogs': table.count = operationLogs.value.length; break
    }
  })
}

// 加载数据
const loadData = async () => {
  try {
    dataAssets.value = await db.dataAssets.toArray()
    processingSteps.value = await db.processingSteps.toArray()
    tasks.value = await db.tasks.toArray()
    operationLogs.value = await db.operationLogs.toArray()
    updateTableCounts()
    addLog('success', `已加载 ${dataAssets.value.length} 条资产数据`)
  } catch (error) {
    addLog('error', `加载数据失败: ${error.message}`)
  }
}

// 刷新
const refreshData = async () => {
  addLog('info', '正在刷新数据...')
  await loadData()
}

// 切换展开/收起
const toggleMinimize = () => {
  isMinimized.value = !isMinimized.value
}

// 编辑行
const editRow = (row) => {
  editingRow.value = { ...row }
}

const cancelEdit = () => {
  editingRow.value = null
}

const saveEdit = async () => {
  if (!editingRow.value) return
  try {
    await db[activeTable.value].update(editingRow.value.id, editingRow.value)
    addLog('success', `已更新 #${editingRow.value.id}`)
    await loadData()
    editingRow.value = null
  } catch (error) {
    addLog('error', `保存失败: ${error.message}`)
  }
}

// 删除行
const deleteRow = async (row) => {
  if (!confirm(`确定要删除 #${row.id} 吗？`)) return
  try {
    await db[activeTable.value].delete(row.id)
    addLog('success', `已删除 #${row.id}`)
    await loadData()
  } catch (error) {
    addLog('error', `删除失败: ${error.message}`)
  }
}

// 快捷操作：完成所有阶段
const completeAllStages = async () => {
  try {
    await db.processingSteps.toCollection().modify({
      state: 'completed',
      progress: 100,
      completedAt: new Date()
    })
    addLog('success', '已将所有处理阶段标记为完成')
    await loadData()
  } catch (error) {
    addLog('error', `操作失败: ${error.message}`)
  }
}

// 快捷操作：重置所有阶段
const resetAllStages = async () => {
  try {
    await db.processingSteps.toCollection().modify({
      state: 'pending',
      progress: 0,
      startedAt: null,
      completedAt: null
    })
    addLog('success', '已重置所有处理阶段为待处理')
    await loadData()
  } catch (error) {
    addLog('error', `操作失败: ${error.message}`)
  }
}

// 快捷操作：模拟处理中
const simulateProcessing = async () => {
  try {
    const steps = await db.processingSteps.toArray()
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i]
      if (step.state === 'pending') {
        await db.processingSteps.update(step.id, {
          state: 'processing',
          progress: Math.floor(Math.random() * 80) + 10,
          startedAt: new Date()
        })
        break
      }
    }
    addLog('success', '已模拟开始一个处理步骤')
    await loadData()
  } catch (error) {
    addLog('error', `操作失败: ${error.message}`)
  }
}

// 清空所有数据
const clearAllTables = async () => {
  if (!confirm('确定要清空所有数据吗？此操作不可恢复！')) return
  try {
    await clearAllData(db)
    addLog('warning', '已清空所有表数据')
    await loadData()
  } catch (error) {
    addLog('error', `操作失败: ${error.message}`)
  }
}

// 重新初始化数据
const reseedData = async () => {
  try {
    await clearAllData(db)
    await initializeSeedData()
    addLog('success', '已重新初始化数据')
    await loadData()
  } catch (error) {
    addLog('error', `操作失败: ${error.message}`)
  }
}

// 工具函数
const formatDate = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleString('zh-CN')
}

const getStatusClass = (status) => {
  const map = {
    pending: 'status-pending',
    processing: 'status-processing',
    completed: 'status-completed',
    failed: 'status-failed',
    skipped: 'status-skipped',
    draft: 'status-pending',
    approved: 'status-completed',
    rejected: 'status-failed',
    active: 'status-completed'
  }
  return map[status] || ''
}

const addLog = (type, message) => {
  const now = new Date()
  const time = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  logs.value.unshift({ type, message, time })
  if (logs.value.length > 20) logs.value.pop()
}

// 初始化
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.debug-panel {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 800px;
  max-height: 80vh;
  background: #1e1e2e;
  color: #cdd6f4;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  z-index: 9999;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 13px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.debug-panel.minimized {
  width: 200px;
  max-height: 48px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #181825;
  cursor: pointer;
  user-select: none;
}

.panel-header .title {
  font-weight: 600;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  width: 24px;
  height: 24px;
  border: none;
  background: #313244;
  color: #cdd6f4;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-icon:hover {
  background: #45475a;
}

.panel-content {
  max-height: calc(80vh - 48px);
  overflow-y: auto;
  padding: 16px;
}

/* 标签页 */
.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 16px;
  border-bottom: 1px solid #313244;
  padding-bottom: 8px;
}

.tabs button {
  padding: 8px 16px;
  border: none;
  background: transparent;
  color: #6c7086;
  cursor: pointer;
  border-radius: 6px 6px 0 0;
  font-size: 12px;
  transition: all 0.2s;
}

.tabs button:hover {
  background: #313244;
  color: #cdd6f4;
}

.tabs button.active {
  background: #313244;
  color: #89b4fa;
}

.tabs button .badge {
  margin-left: 6px;
  padding: 2px 6px;
  background: #45475a;
  border-radius: 10px;
  font-size: 10px;
}

/* 数据表格 */
.data-section {
  margin-bottom: 16px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.table-header h4 {
  margin: 0;
  color: #89b4fa;
}

.search-input {
  padding: 6px 12px;
  border: 1px solid #313244;
  background: #11111b;
  color: #cdd6f4;
  border-radius: 6px;
  font-size: 12px;
  width: 200px;
}

.search-input:focus {
  outline: none;
  border-color: #89b4fa;
}

.table-container {
  background: #11111b;
  border-radius: 8px;
  overflow: hidden;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #313244;
  font-size: 12px;
}

th {
  background: #181825;
  color: #89b4fa;
  font-weight: 500;
}

tr:hover {
  background: #1e1e2e;
}

.actions {
  white-space: nowrap;
}

.btn-edit, .btn-delete {
  padding: 4px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 11px;
  margin-right: 4px;
}

.btn-edit {
  background: #89b4fa;
  color: #11111b;
}

.btn-delete {
  background: #f38ba8;
  color: #11111b;
}

.empty-state {
  padding: 40px;
  text-align: center;
  color: #6c7086;
}

/* 状态样式 */
.status-pending { color: #f9e2af; }
.status-processing { color: #89b4fa; }
.status-completed { color: #a6e3a1; }
.status-failed { color: #f38ba8; }
.status-skipped { color: #6c7086; }

/* 快捷操作 */
.quick-actions {
  margin-bottom: 16px;
}

.quick-actions h4 {
  margin: 0 0 12px 0;
  color: #f5c2e7;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.btn-action {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-blue { background: #89b4fa; color: #11111b; }
.btn-yellow { background: #f9e2af; color: #11111b; }
.btn-purple { background: #cba6f7; color: #11111b; }
.btn-red { background: #f38ba8; color: #11111b; }
.btn-green { background: #a6e3a1; color: #11111b; }

.btn-action:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* 编辑弹窗 */
.edit-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.modal-content {
  background: #1e1e2e;
  padding: 24px;
  border-radius: 12px;
  width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-content h3 {
  margin: 0 0 20px 0;
  color: #89b4fa;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  color: #cdd6f4;
  font-size: 12px;
}

.form-group input, .form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #313244;
  background: #11111b;
  color: #cdd6f4;
  border-radius: 6px;
  font-size: 13px;
}

.form-group input:focus, .form-group select:focus {
  outline: none;
  border-color: #89b4fa;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}

.btn-cancel, .btn-save {
  padding: 10px 24px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
}

.btn-cancel {
  background: #313244;
  color: #cdd6f4;
}

.btn-save {
  background: #89b4fa;
  color: #11111b;
}

/* 日志 */
.log-section {
  border-top: 1px solid #313244;
  padding-top: 16px;
}

.log-section h4 {
  margin: 0 0 12px 0;
  color: #fab387;
}

.logs {
  background: #11111b;
  border-radius: 8px;
  max-height: 150px;
  overflow-y: auto;
}

.log-item {
  padding: 8px 12px;
  font-size: 11px;
  display: flex;
  gap: 12px;
  border-bottom: 1px solid #1e1e2e;
}

.log-item:last-child {
  border-bottom: none;
}

.log-time {
  color: #6c7086;
}

.log-item.success .log-message { color: #a6e3a1; }
.log-item.error .log-message { color: #f38ba8; }
.log-item.warning .log-message { color: #f9e2af; }
.log-item.info .log-message { color: #89b4fa; }
</style>
