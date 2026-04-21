<template>
  <div class="data-preview-panel">
    <!-- 动态卡片：发布到数据产品市场 -->
    <div class="market-card" v-if="steps.length > 0">
      <!-- 通证未完成：提示状态 -->
      <template v-if="!isTokenCompleted">
        <div class="market-card-locked">
          <div class="locked-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0110 0v4"/>
            </svg>
          </div>
          <div class="locked-text">
            <span class="locked-title">发布到数据产品市场</span>
            <span class="locked-desc">数字通证铸造完成后可发布到数据产品市场</span>
          </div>
        </div>
      </template>

      <!-- 通证已完成：未提交状态 -->
      <template v-else-if="!isSubmitted">
        <div class="market-card-form">
          <div class="form-card-header">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
            </svg>
            <span>发布到数据产品市场</span>
          </div>
          <div class="form-card-body">
            <!-- 设置价格 -->
            <div class="form-row">
              <span class="form-label">设置价格</span>
              <div class="form-options">
                <button
                  v-for="opt in priceOptions"
                  :key="opt"
                  :class="['form-opt-btn', { active: selectedPrice === opt }]"
                  @click="selectedPrice = opt"
                >{{ opt }}</button>
              </div>
            </div>
            <!-- 联系方式 -->
            <div class="form-row">
              <span class="form-label">联系方式</span>
              <input
                type="text"
                v-model="contactInfo"
                placeholder="请输入联系方式"
                class="form-input"
              />
            </div>
          </div>
          <div class="form-card-footer">
            <button class="submit-market-btn" @click="handleSubmit" :disabled="!canSubmit">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 2L11 13"/>
                <path d="M22 2L15 22L11 13L2 9L22 2Z"/>
              </svg>
              提交数据产品
            </button>
          </div>
        </div>
      </template>

      <!-- 通证已完成：已提交状态 -->
      <template v-else>
        <div class="market-card-submitted">
          <div class="submitted-header">
            <div class="submitted-badge">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              <span>已提交到数据产品市场</span>
            </div>
          </div>
          <div class="submitted-info">
            <div class="submitted-row">
              <span class="submitted-label">设置价格</span>
              <span class="submitted-value">{{ submittedData.price }}</span>
            </div>
            <div class="submitted-row">
              <span class="submitted-label">联系方式</span>
              <span class="submitted-value">{{ submittedData.contact }}</span>
            </div>
            <div class="submitted-row">
              <span class="submitted-label">提交时间</span>
              <span class="submitted-value">{{ submittedData.time }}</span>
            </div>
          </div>
          <div class="submitted-footer">
            <button class="withdraw-btn" @click="handleWithdraw">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M3 12a9 9 0 1018 0 9 9 0 00-18 0z"/>
                <path d="M9 12h6"/>
              </svg>
              撤回数据产品
            </button>
          </div>
        </div>
      </template>
    </div>

    <div class="panel-header">
      <h3 class="panel-title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
        数据预览
      </h3>
      <button v-if="data.length > 0" class="preview-btn" @click="$emit('preview')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        查看更多
      </button>
    </div>

    <div class="preview-content">
      <!-- 空状态：采集前 -->
      <div v-if="data.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        </div>
        <span class="empty-title">暂无数据</span>
        <span class="empty-desc">完成数据采集后，数据预览将在此显示</span>
      </div>

      <!-- 采集加载中状态 -->
      <div v-else-if="isStreaming" class="streaming-state">
        <div class="streaming-header">
          <span class="streaming-dot"></span>
          <span>数据读取中...</span>
        </div>
      </div>

      <!-- 有数据：表格展示 -->
      <div v-else class="preview-table-wrapper">
        <table class="preview-table">
          <thead>
            <tr>
              <th v-for="col in columns" :key="col">{{ col }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, idx) in displayData" :key="idx"
                class="data-row"
                :class="{ 'row-enter': idx < visibleRowCount }">
              <td v-for="col in columns" :key="col">{{ row[col] || '-' }}</td>
            </tr>
          </tbody>
        </table>
        <div v-if="data.length > displayData.length" class="more-hint">
          还有 {{ data.length - displayData.length }} 条数据
        </div>
      </div>
    </div>

    <div class="panel-footer" v-if="data.length > 0">
      <span class="record-count">共 {{ data.length }} 条记录</span>
      <span v-if="lastUpdateTime" class="update-time">{{ lastUpdateTime }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  columns: { type: Array, default: () => [] },
  data: { type: Array, default: () => [] },
  isStreaming: { type: Boolean, default: false },
  lastUpdateTime: { type: String, default: '' },
  steps: { type: Array, default: () => [] }
})

const emit = defineEmits(['preview', 'submitMarket', 'withdrawMarket'])

const displayData = computed(() => props.data.slice(0, 8))

// ========== 动态卡片逻辑 ==========

// 判断数字通证步骤是否已完成
const isTokenCompleted = computed(() => {
  const tokenStep = props.steps.find(s => s.title === '数字通证')
  return tokenStep?.state === 'completed'
})

// 提交状态
const isSubmitted = ref(false)
const submittedData = ref({})

// 表单数据
const priceOptions = ['免费', '面议']
const selectedPrice = ref('')
const contactInfo = ref('')

const canSubmit = computed(() => {
  return selectedPrice.value && contactInfo.value.trim()
})

const handleSubmit = () => {
  if (!canSubmit.value) return
  const now = new Date()
  const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  submittedData.value = {
    price: selectedPrice.value,
    contact: contactInfo.value,
    time: timeStr
  }
  isSubmitted.value = true
  emit('submitMarket', submittedData.value)
}

const handleWithdraw = () => {
  isSubmitted.value = false
  submittedData.value = {}
  selectedPrice.value = ''
  contactInfo.value = ''
  emit('withdrawMarket')
}

// 当 steps 变化且通证未完成时，重置提交状态
watch(() => props.steps, () => {
  if (!isTokenCompleted.value) {
    isSubmitted.value = false
    submittedData.value = {}
    selectedPrice.value = ''
    contactInfo.value = ''
  }
}, { deep: true })

// 逐行显示动画
const visibleRowCount = ref(0)
let rowTimer = null

watch(() => props.data, (newVal) => {
  if (newVal.length > 0 && visibleRowCount.value === 0) {
    visibleRowCount.value = 0
    clearInterval(rowTimer)
    rowTimer = setInterval(() => {
      if (visibleRowCount.value < displayData.value.length) {
        visibleRowCount.value++
      } else {
        clearInterval(rowTimer)
      }
    }, 120)
  } else if (newVal.length === 0) {
    visibleRowCount.value = 0
    clearInterval(rowTimer)
  }
}, { immediate: true })
</script>

<style scoped>
.data-preview-panel {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8eaee;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.panel-title {
  font-size: 15px;
  font-weight: 600;
  color: #262626;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}
.panel-title svg { width: 18px; height: 18px; color: #1890ff; }
.preview-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 12px;
  color: #1890ff;
  background: #e6f7ff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}
.preview-btn:hover { background: #bae7ff; }
.preview-btn svg { width: 14px; height: 14px; }
.preview-content { flex: 1; overflow: hidden; }

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #bfbfbf;
}
.empty-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}
.empty-icon svg { width: 28px; height: 28px; color: #d9d9d9; }
.empty-title { font-size: 14px; color: #8c8c8c; margin-bottom: 4px; }
.empty-desc { font-size: 12px; color: #bfbfbf; }

/* 加载中状态 */
.streaming-state {
  padding: 40px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.streaming-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #1890ff;
}
.streaming-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #1890ff;
  animation: pulse-dot 1.2s ease-in-out infinite;
}
@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.8); }
}

/* 表格 */
.preview-table-wrapper { overflow-x: auto; overflow-y: auto; max-height: 340px; }
.preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.preview-table th {
  text-align: left;
  padding: 8px 12px;
  background: #fafafa;
  color: #8c8c8c;
  font-weight: 500;
  white-space: nowrap;
  border-bottom: 1px solid #f0f0f0;
}
.preview-table td {
  padding: 8px 12px;
  color: #595959;
  border-bottom: 1px solid #f5f5f5;
  white-space: nowrap;
}
.preview-table tr:hover td { background: #fafafa; }

/* 逐行进入动画 */
.data-row {
  opacity: 0;
  transform: translateY(8px);
  transition: all 0.35s ease;
}
.data-row.row-enter {
  opacity: 1;
  transform: translateY(0);
}

.more-hint {
  padding: 8px 12px;
  font-size: 12px;
  color: #bfbfbf;
  text-align: center;
  border-top: 1px solid #f5f5f5;
}

.panel-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.record-count { font-size: 12px; color: #8c8c8c; }
.update-time { font-size: 11px; color: #bfbfbf; }

/* ========== 动态卡片：发布到数据产品市场 ========== */
.market-card {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px dashed #E8EAEE;
}

/* 未完成：锁定提示 */
.market-card-locked {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: linear-gradient(135deg, #F9FAFB 0%, #F3F4F6 100%);
  border: 1px solid #E8EAEE;
  border-radius: 10px;
}

.locked-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #E5E7EB;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.locked-icon svg {
  width: 20px;
  height: 20px;
  color: #9CA3AF;
}

.locked-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.locked-title {
  font-size: 13px;
  font-weight: 600;
  color: #6B7280;
}

.locked-desc {
  font-size: 11px;
  color: #9CA3AF;
  line-height: 1.4;
}

/* 已完成：提交表单 */
.market-card-form {
  background: #fff;
  border: 1px solid #E8EAEE;
  border-radius: 10px;
  overflow: hidden;
}

.form-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: linear-gradient(135deg, #EFF6FF 0%, #F0F4FF 100%);
  border-bottom: 1px solid #DBEAFE;
  font-size: 13px;
  font-weight: 600;
  color: #2563EB;
}

.form-card-header svg {
  width: 16px;
  height: 16px;
}

.form-card-body {
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.form-label {
  font-size: 12px;
  font-weight: 500;
  color: #6B7280;
  white-space: nowrap;
  min-width: 56px;
}

.form-options {
  display: flex;
  gap: 16px;
}

.form-opt-btn {
  padding: 6px 20px;
  font-size: 12px;
  font-weight: 500;
  color: #6B7280;
  background: #F9FAFB;
  border: 1px solid #E8EAEE;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.form-opt-btn:hover {
  border-color: #93C5FD;
  color: #2563EB;
}

.form-opt-btn.active {
  color: white;
  background: #3B82F6;
  border-color: #3B82F6;
}

.form-input {
  flex: 1;
  padding: 6px 10px;
  font-size: 12px;
  border: 1px solid #E8EAEE;
  border-radius: 6px;
  outline: none;
  transition: border-color 0.2s;
  color: #1F2937;
}

.form-input:focus {
  border-color: #3B82F6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input::placeholder {
  color: #9CA3AF;
}

.form-card-footer {
  display: flex;
  padding: 10px 16px;
  border-top: 1px solid #F3F4F6;
  flex-direction: column;
  align-items: center;
}

.submit-market-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 50%;
  padding: 7px 0;
  font-size: 13px;
  font-weight: 500;
  color: white;
  background: #3B82F6;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-market-btn:hover:not(:disabled) {
  background: #2563EB;
}

.submit-market-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.submit-market-btn svg {
  width: 14px;
  height: 14px;
}

/* 已提交状态 */
.market-card-submitted {
  background: #fff;
  border: 1px solid #D1FAE5;
  border-radius: 10px;
  overflow: hidden;
}

.submitted-header {
  padding: 12px 16px;
  background: linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%);
  border-bottom: 1px solid #D1FAE5;
}

.submitted-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #16A34A;
}

.submitted-badge svg {
  width: 16px;
  height: 16px;
}

.submitted-info {
  padding: 12px 16px;
}

.submitted-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 8px 0;
  border-bottom: 1px dashed #F3F4F6;
}

.submitted-row:last-child {
  border-bottom: none;
}

.submitted-label {
  font-size: 12px;
  color: #9CA3AF;
}

.submitted-value {
  font-size: 12px;
  color: #1F2937;
  font-weight: 500;
}

.submitted-footer {
  padding: 10px 16px;
  border-top: 1px solid #F3F4F6;
}

.withdraw-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 7px 0;
  font-size: 13px;
  font-weight: 500;
  color: #EF4444;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.withdraw-btn:hover {
  background: #FEE2E2;
  border-color: #FCA5A5;
}

.withdraw-btn svg {
  width: 14px;
  height: 14px;
}
</style>
