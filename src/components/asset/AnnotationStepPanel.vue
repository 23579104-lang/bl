<template>
  <div class="annotation-step-panel">
    <div class="panel-header-simple">
      <h3 class="panel-title">
        数据标注
        <span :class="['panel-status-badge', state]">{{ stateLabel }}</span>
      </h3>
      <span class="panel-desc" v-if="state === 'completed'">已完成数据标注与归档</span>
    </div>

    <div class="panel-body-compact annotation-panel">
      <!-- 已完成状态 -->
      <template v-if="state === 'completed'">
        <!-- 总览统计 -->
        <div class="annotation-summary">
          <div class="annotation-stats">
            <div class="annotation-stat-card">
              <div class="stat-icon annotate">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </div>
              <div class="stat-info">
                <span class="stat-num">128</span>
                <span class="stat-name">标注数量</span>
              </div>
            </div>
            <div class="annotation-stat-card">
              <div class="stat-icon verify">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
              <div class="stat-info">
                <span class="stat-num">99.8%</span>
                <span class="stat-name">标注准确率</span>
              </div>
            </div>
            <div class="annotation-stat-card">
              <div class="stat-icon category">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7h16M4 12h16M4 17h10"/></svg>
              </div>
              <div class="stat-info">
                <span class="stat-num">{{ selectedDataCategory || '-' }}</span>
                <span class="stat-name">数据分类</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 一、算法标注结果 -->
        <div class="anno-step-section">
          <div class="section-subtitle-row">
            <h4 class="section-subtitle">算法标注结果</h4>
            <span class="step-done-badge">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              已完成
            </span>
          </div>
          <div class="algo-result-card">
            <div class="algo-result-header">
              <div class="algo-method-tags">
                <span class="algo-method-tag">算法校验</span>
                <span class="algo-method-tag">自动标注</span>
              </div>
            </div>
            <div class="algo-result-stats">
              <div class="algo-stat-item">
                <span class="algo-stat-num">128</span>
                <span class="algo-stat-label">标注总数</span>
              </div>
              <div class="algo-stat-item">
                <span class="algo-stat-num pass">126</span>
                <span class="algo-stat-label">正确标注</span>
              </div>
              <div class="algo-stat-item">
                <span class="algo-stat-num warn">2</span>
                <span class="algo-stat-label">待修正</span>
              </div>
              <div class="algo-stat-item">
                <span class="algo-stat-num pass">0</span>
                <span class="algo-stat-label">遗留错误</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 二、人工复核 -->
        <div class="anno-step-section">
          <div class="section-subtitle-row">
            <h4 class="section-subtitle">人工复核</h4>
            <span class="step-done-badge" v-if="reviewDone">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              已完成
            </span>
          </div>

          <!-- 复核列表 -->
          <template v-if="!reviewDone">
            <div class="review-list">
              <div v-for="field in reviewFields" :key="field.name" :class="['review-field-item', { corrected: field.corrected }]">
                <div class="review-field-main">
                  <span class="review-field-name">{{ field.name }}</span>
                  <span class="review-field-type">{{ field.type }}</span>
                </div>
                <div class="review-field-mid">
                  <div class="review-algo-tag">
                    <span class="algo-label">算法标注</span>
                    <span class="algo-attr-tags">
                      <span v-for="attr in field.algoAttrs" :key="attr" class="attr-tag">{{ attr }}</span>
                    </span>
                  </div>
                  <svg class="review-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="9 6 15 12 9 18"/></svg>
                  <div class="review-manual-tag">
                    <span class="manual-label">人工标注</span>
                    <span class="manual-attr-tags" v-if="field.manualAttrs?.length">
                      <span v-for="attr in field.manualAttrs" :key="attr" class="attr-tag manual">{{ attr }}</span>
                    </span>
                    <span class="manual-empty" v-else>未修改</span>
                  </div>
                </div>
                <div class="review-field-right">
                  <button class="btn-review" @click="openReviewPicker(field.name)">
                    {{ field.manualAttrs?.length ? '修改标注' : '复核标注' }}
                  </button>
                  <span v-if="field.corrected" class="corrected-badge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                </div>
              </div>
            </div>
            <button class="btn-step-action" @click="confirmReview">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="20 6 9 17 4 12"/></svg>
              确认复核无误
            </button>
          </template>

          <!-- 复核完成 -->
          <div class="review-done-card" v-else>
            <div class="review-done-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div class="review-done-text">
              <span class="done-title">人工复核完成</span>
              <span class="done-desc">已对 {{ reviewFields.length }} 个字段完成人工复核，修正 {{ correctedCount }} 项标注偏差</span>
            </div>
          </div>
        </div>

        <!-- 三、数据分类与场景设置 -->
        <div class="anno-step-section" v-if="reviewDone">
          <div class="section-subtitle-row">
            <h4 class="section-subtitle">数据分类与场景设置</h4>
            <span class="step-done-badge" v-if="classifyDone">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              已完成
            </span>
          </div>

          <template v-if="!classifyDone">
            <div class="classify-form">
              <div class="form-row">
                <label class="form-label">数据分类<span class="required-star">*</span></label>
                <div class="form-select-wrap">
                  <select class="form-select" v-model="selectedDataCategory">
                    <option value="" disabled>请选择数据分类</option>
                    <option v-for="cat in dataCategoryOptions" :key="cat" :value="cat">{{ cat }}</option>
                  </select>
                  <svg class="select-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                </div>
              </div>
              <div class="form-row">
                <label class="form-label">应用场景<span class="required-star">*</span></label>
                <div class="form-multi-select-wrap">
                  <div class="form-multi-select">
                    <div v-for="scene in sceneOptions" :key="scene"
                      :class="['scene-option', { selected: selectedScenes.includes(scene) }]"
                      @click="toggleScene(scene)">
                      <div class="scene-check">
                        <svg v-if="selectedScenes.includes(scene)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                      </div>
                      <span>{{ scene }}</span>
                      <button v-if="!presetScenes.includes(scene)" class="scene-remove-btn" @click.stop="removeCustomScene(scene)">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    </div>
                  </div>
                  <div class="scene-add-row">
                    <input class="scene-add-input" v-model="customSceneInput" placeholder="自定义场景名称" @keyup.enter="addCustomScene" />
                    <button class="btn-scene-add" @click="addCustomScene" :disabled="!customSceneInput.trim()">添加</button>
                  </div>
                </div>
              </div>
            </div>
            <button class="btn-step-action" :disabled="!selectedDataCategory || selectedScenes.length === 0" @click="confirmClassify">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="20 6 9 17 4 12"/></svg>
              确认设置
            </button>
          </template>

          <!-- 分类完成展示 -->
          <div class="classify-done-card" v-else>
            <div class="classify-done-row">
              <div class="classify-done-item">
                <span class="classify-label">数据分类</span>
                <span class="classify-value">{{ selectedDataCategory }}</span>
              </div>
              <div class="classify-done-item">
                <span class="classify-label">应用场景</span>
                <div class="classify-scene-tags">
                  <span v-for="scene in selectedScenes" :key="scene" class="scene-done-tag">{{ scene }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 标注归档信息 -->
        <div class="anno-step-section" v-if="classifyDone">
          <div class="section-subtitle-row">
            <h4 class="section-subtitle">标注归档信息</h4>
          </div>
          <div class="qa-report-card">
            <div class="report-header">
              <span class="report-title">标注报告</span>
              <span class="report-date">生成于 {{ archiveTime }}</span>
            </div>
            <div class="report-content">
              <div class="report-item">
                <span class="report-label">标注方式</span>
                <span class="report-value">算法自动 + 人工复核</span>
              </div>
              <div class="report-item">
                <span class="report-label">标注时间</span>
                <span class="report-value">{{ archiveTime }}</span>
              </div>
              <div class="report-item">
                <span class="report-label">标准版本</span>
                <span class="report-value">TDS-ANNO-v2.1</span>
              </div>
              <div class="report-item">
                <span class="report-label">区块链网络</span>
                <span class="report-value">{{ blockchain.chainName || '星继链网' }}</span>
              </div>
              <div class="report-item">
                <span class="report-label">标注结论</span>
                <span class="report-value pass">已完成</span>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 进行中状态 -->
      <template v-else-if="state === 'active'">
        <div class="active-progress-card">
          <div class="progress-icon">
            <div class="spinner-ring"></div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </div>
          <div class="progress-info">
            <span class="progress-label">{{ annotateStepLabel }}</span>
            <div class="progress-bar-container">
              <div class="progress-bar-track">
                <div class="progress-bar-fill" :style="{ width: progress + '%' }"></div>
              </div>
              <span class="progress-percent">{{ progress }}%</span>
            </div>
            <div class="progress-sim-data" v-if="progress > 10">
              <div class="sim-data-item">
                <span class="sim-label">当前阶段</span>
                <span class="sim-value">{{ annotateSimData.phase }}</span>
              </div>
              <div class="sim-data-item">
                <span class="sim-label">已标注字段</span>
                <span class="sim-value">{{ annotateSimData.annotatedFields }}/{{ annotateSimData.totalFields }}</span>
              </div>
              <div class="sim-data-item">
                <span class="sim-label">校验方式</span>
                <span class="sim-value">{{ annotateSimData.method }}</span>
              </div>
              <div class="sim-data-item">
                <span class="sim-label">当前准确率</span>
                <span class="sim-value">{{ annotateSimData.accuracy }}%</span>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 待处理状态 -->
      <template v-else>
        <div class="pending-content">
          <span class="pending-text">数据标注让数据资产形成 "可直接使用的高价值数据资源"</span>
          <div class="pending-rules">
            <span class="rule-tag">算法校验</span>
            <span class="rule-tag">自动标注</span>
            <span class="rule-tag">人工复核</span>
          </div>
          <button class="btn btn-start-step" :disabled="!prevStepCompleted" @click="!prevStepCompleted ? null : $emit('start')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            开始标注
          </button>
          <p v-if="!prevStepCompleted" class="step-hint">请先完成上一步骤「数据治理」</p>
        </div>
      </template>

      <div class="action-row" v-if="state === 'completed'">
        <button class="btn btn-primary" v-if="hasNext" :disabled="!canGoNext" @click="canGoNext && $emit('next')">
          下一步
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
        <p v-if="hasNext && !canGoNext" class="step-hint">{{ nextHintMessage }}</p>
      </div>
    </div>

    <!-- 人工复核标注弹窗 -->
    <div class="review-picker-overlay" v-if="reviewPickerVisible" @click.self="reviewPickerVisible = false">
      <div class="review-picker-card">
        <div class="review-picker-header">
          <span class="review-picker-title">人工标注 — {{ reviewPickerField }}</span>
          <button class="review-picker-close" @click="reviewPickerVisible = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="review-picker-body">
          <div class="review-picker-algo">
            <span class="picker-section-label">算法标注结果</span>
            <div class="picker-algo-tags">
              <span v-for="attr in reviewPickerAlgoAttrs" :key="attr" class="attr-tag dim">{{ attr }}</span>
            </div>
          </div>
          <div class="review-picker-manual">
            <span class="picker-section-label">人工标注调整</span>
            <div class="picker-attr-list">
              <div v-for="attr in reviewSuggestedAttrs" :key="attr"
                :class="['picker-attr-option', { selected: reviewSelectedAttrs.includes(attr) }]"
                @click="toggleReviewAttr(attr)">
                <div class="picker-attr-check">
                  <svg v-if="reviewSelectedAttrs.includes(attr)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                </div>
                <span>{{ attr }}</span>
              </div>
            </div>
            <div class="picker-custom-row">
              <input class="picker-custom-input" v-model="reviewCustomInput" placeholder="自定义标注" @keyup.enter="addReviewCustomAttr" />
              <button class="btn-picker-add" @click="addReviewCustomAttr" :disabled="!reviewCustomInput.trim()">添加</button>
            </div>
            <div class="picker-custom-tags" v-if="reviewCustomAttrs.length">
              <span v-for="attr in reviewCustomAttrs" :key="attr" class="custom-attr-tag" @click="removeReviewCustomAttr(attr)">
                {{ attr }}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </span>
            </div>
          </div>
        </div>
        <div class="review-picker-footer">
          <button class="btn-attr-cancel" @click="reviewPickerVisible = false">取消</button>
          <button class="btn-attr-confirm" @click="confirmReviewPicker">确认标注</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, reactive, watch } from 'vue'

const props = defineProps({
  state: { type: String, default: 'pending' },
  progress: { type: Number, default: 0 },
  blockchain: { type: Object, default: () => ({}) },
  hasNext: { type: Boolean, default: false },
  prevStepCompleted: { type: Boolean, default: false }
})

defineEmits(['next', 'start'])

const stateLabel = computed(() => {
  const labels = { completed: '已完成', active: '进行中', pending: '等待中' }
  return labels[props.state] || '未知'
})

// ========== 进行中：标注进度模拟 ==========
const annotateStepLabel = computed(() => {
  const p = props.progress
  if (p < 15) return '正在初始化标注引擎...'
  if (p < 30) return '正在执行算法校验...'
  if (p < 55) return '正在进行自动标注...'
  if (p < 75) return '正在执行分类识别...'
  if (p < 90) return '正在校验标注结果...'
  return '标注完成'
})

const annotateSimData = reactive({
  phase: '-',
  annotatedFields: 0,
  totalFields: 128,
  method: '-',
  accuracy: 0
})

watch(() => props.progress, (val) => {
  if (val < 15) { annotateSimData.phase = '引擎初始化'; annotateSimData.method = '-' }
  else if (val < 30) { annotateSimData.phase = '算法校验'; annotateSimData.method = '规则引擎' }
  else if (val < 55) { annotateSimData.phase = '自动标注'; annotateSimData.method = 'NLP+规则' }
  else if (val < 75) { annotateSimData.phase = '分类识别'; annotateSimData.method = '分类模型' }
  else { annotateSimData.phase = '结果校验'; annotateSimData.method = '交叉验证' }
  annotateSimData.annotatedFields = Math.floor(val / 100 * annotateSimData.totalFields)
  annotateSimData.accuracy = val > 30 ? Math.min(99.8, 95 + val * 0.05).toFixed(1) : 0
})

// ========== 步骤二：人工复核 ==========
const reviewFields = reactive([
  { name: 'user_id', type: 'VARCHAR', algoAttrs: ['唯一标识', '主键'], manualAttrs: [], corrected: false },
  { name: 'username', type: 'VARCHAR', algoAttrs: ['个人基础信息', '可识别信息'], manualAttrs: [], corrected: false },
  { name: 'age', type: 'INT', algoAttrs: ['个人基础信息', '数值型'], manualAttrs: [], corrected: false },
  { name: 'phone', type: 'VARCHAR', algoAttrs: ['个人基础信息', '需脱敏'], manualAttrs: [], corrected: false },
  { name: 'consume_amount', type: 'DECIMAL', algoAttrs: ['消费数据', '数值型', '价值指标'], manualAttrs: [], corrected: false },
  { name: 'consume_time', type: 'DATETIME', algoAttrs: ['消费数据', '时间戳'], manualAttrs: [], corrected: false },
  { name: 'consume_scene', type: 'VARCHAR', algoAttrs: ['消费数据', '枚举型'], manualAttrs: [], corrected: false },
  { name: 'pay_method', type: 'VARCHAR', algoAttrs: ['消费数据', '枚举型'], manualAttrs: [], corrected: false },
  { name: 'behavior_type', type: 'VARCHAR', algoAttrs: ['行为数据', '枚举型'], manualAttrs: [], corrected: false },
  { name: 'frequency', type: 'INT', algoAttrs: ['行为数据', '数值型', '统计指标'], manualAttrs: [], corrected: false },
  { name: 'trade_amount', type: 'DECIMAL', algoAttrs: ['交易数据', '数值型', '价值指标'], manualAttrs: [], corrected: false },
  { name: 'trade_time', type: 'DATETIME', algoAttrs: ['交易数据', '时间戳'], manualAttrs: [], corrected: false },
  { name: 'credit_score', type: 'INT', algoAttrs: ['金融数据', '评估指标'], manualAttrs: [], corrected: false },
  { name: 'risk_level', type: 'VARCHAR', algoAttrs: ['金融数据', '枚举型'], manualAttrs: [], corrected: false }
])

const correctedCount = computed(() => reviewFields.filter(f => f.corrected).length)
const reviewDone = ref(false)

const confirmReview = () => {
  reviewDone.value = true
}

// 复核弹窗
const reviewPickerVisible = ref(false)
const reviewPickerField = ref('')
const reviewPickerAlgoAttrs = ref([])
const reviewSelectedAttrs = ref([])
const reviewCustomAttrs = ref([])
const reviewCustomInput = ref('')

const reviewFieldAttrMap = {
  'user_id': ['唯一标识', '主键', '不可为空', '关联键'],
  'username': ['个人基础信息', '可识别信息', '需脱敏', '文本型'],
  'age': ['个人基础信息', '数值型', '范围0-150', '统计指标'],
  'phone': ['个人基础信息', '可识别信息', '需脱敏', '联系方式'],
  'consume_amount': ['消费数据', '数值型', '价值指标', '统计指标'],
  'consume_time': ['消费数据', '时间戳', '时效性指标', '时间属性'],
  'consume_scene': ['消费数据', '枚举型', '分类属性', '场景标签'],
  'pay_method': ['消费数据', '枚举型', '分类属性', '支付标签'],
  'behavior_type': ['行为数据', '枚举型', '分类属性', '行为标签'],
  'frequency': ['行为数据', '数值型', '统计指标', '行为频次'],
  'trade_amount': ['交易数据', '数值型', '价值指标', '统计指标'],
  'trade_time': ['交易数据', '时间戳', '时效性指标', '时间属性'],
  'credit_score': ['金融数据', '数值型', '评估指标', '风险属性'],
  'risk_level': ['金融数据', '枚举型', '评估指标', '风险属性']
}

const reviewSuggestedAttrs = computed(() => {
  return reviewFieldAttrMap[reviewPickerField.value] || ['唯一标识', '数值型', '分类属性', '时间属性', '关联属性', '评估指标', '需脱敏']
})

const openReviewPicker = (fieldName) => {
  const field = reviewFields.find(f => f.name === fieldName)
  if (!field) return
  reviewPickerField.value = fieldName
  reviewPickerAlgoAttrs.value = [...field.algoAttrs]
  reviewSelectedAttrs.value = [...(field.manualAttrs?.length ? field.manualAttrs : field.algoAttrs)]
  reviewCustomAttrs.value = []
  reviewCustomInput.value = ''
  reviewPickerVisible.value = true
}

const toggleReviewAttr = (attr) => {
  const idx = reviewSelectedAttrs.value.indexOf(attr)
  if (idx >= 0) reviewSelectedAttrs.value.splice(idx, 1)
  else reviewSelectedAttrs.value.push(attr)
}

const addReviewCustomAttr = () => {
  const val = reviewCustomInput.value.trim()
  if (val && !reviewSelectedAttrs.value.includes(val) && !reviewCustomAttrs.value.includes(val)) {
    reviewCustomAttrs.value.push(val)
    reviewSelectedAttrs.value.push(val)
    reviewCustomInput.value = ''
  }
}

const removeReviewCustomAttr = (attr) => {
  reviewCustomAttrs.value = reviewCustomAttrs.value.filter(a => a !== attr)
  reviewSelectedAttrs.value = reviewSelectedAttrs.value.filter(a => a !== attr)
}

const confirmReviewPicker = () => {
  const field = reviewFields.find(f => f.name === reviewPickerField.value)
  if (!field) return
  const isModified = JSON.stringify([...reviewSelectedAttrs.value].sort()) !== JSON.stringify([...field.algoAttrs].sort())
  field.manualAttrs = [...reviewSelectedAttrs.value]
  field.corrected = isModified
  reviewPickerVisible.value = false
}

// ========== 步骤三：数据分类与场景设置 ==========
const dataCategoryOptions = [
  '个人基础信息', '行为偏好数据', '消费数据',
  '金融行业数据', '医疗行业数据', '交易数据',
  '地理位置数据', '社交关系数据'
]

const presetScenes = [
  '精准营销', '风控评估', '用户画像',
  '信用评估', '数据交易', '行业分析',
  '智能推荐', '合规审计'
]

const sceneOptions = ref([...presetScenes])

const selectedDataCategory = ref('')
const selectedScenes = ref([])
const classifyDone = ref(false)

const customSceneInput = ref('')

const toggleScene = (scene) => {
  const idx = selectedScenes.value.indexOf(scene)
  if (idx >= 0) selectedScenes.value.splice(idx, 1)
  else selectedScenes.value.push(scene)
}

const addCustomScene = () => {
  const val = customSceneInput.value.trim()
  if (val && !sceneOptions.value.includes(val)) {
    sceneOptions.value.push(val)
    selectedScenes.value.push(val)
    customSceneInput.value = ''
  }
}

const removeCustomScene = (scene) => {
  sceneOptions.value = sceneOptions.value.filter(s => s !== scene)
  selectedScenes.value = selectedScenes.value.filter(s => s !== scene)
}

const confirmClassify = () => {
  if (selectedDataCategory.value && selectedScenes.value.length > 0) {
    classifyDone.value = true
  }
}

// 下一步判断：确认复核无误 + 已选择数据分类 + 已选择应用场景
const canGoNext = computed(() => {
  return reviewDone.value && selectedDataCategory.value && selectedScenes.value.length > 0
})

const nextHintMessage = computed(() => {
  if (!reviewDone.value) return '请先完成人工复核确认'
  if (!selectedDataCategory.value) return '请选择数据分类'
  if (selectedScenes.value.length === 0) return '请选择应用场景'
  return ''
})

// ========== 归档时间 ==========
const archiveTime = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
})
</script>

<style scoped>
.annotation-step-panel { display: block; }
.panel-header-simple {
  display: flex; flex-direction: row;
  align-items: center; justify-content: space-between;
  margin-bottom: 16px;
}
.panel-title {
  font-size: 16px; font-weight: 600; color: #262626;
  display: flex; align-items: center; gap: 10px;
}
.panel-status-badge { font-size: 12px; padding: 2px 8px; border-radius: 10px; font-weight: normal; }
.panel-status-badge.completed { background: #f6ffed; color: #52C41A; }
.panel-status-badge.active { background: #e6f7ff; color: #1890ff; }
.panel-status-badge.pending { background: #f5f5f5; color: #8c8c8c; }
.panel-desc { font-size: 13px; color: #8c8c8c; }
.panel-body-compact { padding: 0; }

/* ========== 总览统计 ========== */
.annotation-summary { margin-bottom: 16px; }
.annotation-stats { display: flex; gap: 16px; }
.annotation-stat-card {
  flex: 1; display: flex; align-items: center; gap: 12px;
  padding: 16px; background: #fafafa; border-radius: 10px;
}
.stat-icon { width: 40px; height: 40px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
.stat-icon.annotate { background: #f9f0ff; color: #722ED1; }
.stat-icon.verify { background: #f6ffed; color: #52C41A; }
.stat-icon.category { background: #e6f7ff; color: #1890FF; }
.stat-icon svg { width: 20px; height: 20px; }
.stat-info { display: flex; flex-direction: column; }
.stat-num { font-size: 20px; font-weight: 700; color: #262626; }
.stat-name { font-size: 12px; color: #8c8c8c; }

/* ========== 步骤区段 ========== */
.anno-step-section { margin-top: 20px; padding-top: 16px; border-top: 1px dashed #e8eaee; }
.anno-step-section:first-of-type { margin-top: 0; padding-top: 0; border-top: none; }

.section-subtitle-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.section-subtitle-row .section-subtitle { margin-bottom: 0; }
.section-subtitle { font-size: 14px; font-weight: 500; color: #262626; margin: 0; }
.step-done-badge {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 3px 10px; background: #f6ffed; color: #52C41A;
  border-radius: 4px; font-size: 12px; font-weight: 500;
}
.step-done-badge svg { width: 14px; height: 14px; }

/* ========== 步骤一：算法标注结果 ========== */
.algo-result-card {
  padding: 16px; background: #f9f0ff; border-radius: 10px;
}
.algo-result-header { margin-bottom: 12px; }
.algo-method-tags { display: flex; gap: 8px; }
.algo-method-tag {
  padding: 3px 10px; background: #fff; border-radius: 4px;
  font-size: 12px; color: #722ED1; font-weight: 500;
}
.algo-result-stats { display: flex; gap: 80px; }
.algo-stat-item { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.algo-stat-num { font-size: 20px; font-weight: 700; color: #262626; }
.algo-stat-num.pass { color: #52C41A; }
.algo-stat-num.warn { color: #FA8C16; }
.algo-stat-label { font-size: 11px; color: #8c8c8c; }

/* ========== 步骤二：人工复核 ========== */
.review-list { display: flex; flex-direction: column; gap: 8px; }
.review-field-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 14px; background: #ffffff; border: 1px solid #f0f0f0;
  border-radius: 8px; transition: all 0.2s; gap: 12px;
}
.review-field-item.corrected { border-color: #d3adf7; background: #fdf8ff; }
.review-field-main { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.review-field-name { font-size: 13px; font-weight: 500; color: #262626; }
.review-field-type { font-size: 11px; padding: 1px 6px; background: #f0f0f0; border-radius: 3px; color: #8c8c8c; }
.review-field-mid { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.review-algo-tag, .review-manual-tag { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.algo-label { font-size: 11px; color: #8c8c8c; white-space: nowrap; }
.manual-label { font-size: 11px; color: #722ED1; white-space: nowrap; }
.algo-attr-tags, .manual-attr-tags { display: flex; flex-wrap: wrap; gap: 3px; }
.attr-tag { font-size: 11px; padding: 1px 6px; background: #f0f0f0; color: #595959; border-radius: 3px; }
.attr-tag.manual { background: #f9f0ff; color: #722ED1; }
.attr-tag.dim { background: #e6e6e6; color: #8c8c8c; }
.manual-empty { font-size: 11px; color: #bfbfbf; }
.review-arrow { width: 16px; height: 16px; color: #d9d9d9; flex-shrink: 0; }
.review-field-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.btn-review {
  padding: 4px 10px; background: #fff; border: 1px solid #722ED1;
  border-radius: 5px; font-size: 12px; color: #722ED1;
  cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.btn-review:hover { background: #f9f0ff; }
.corrected-badge {
  width: 20px; height: 20px; background: #52C41A; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}
.corrected-badge svg { width: 12px; height: 12px; color: #fff; }

.review-done-card {
  display: flex; align-items: center; gap: 14px; padding: 16px;
  background: linear-gradient(135deg, #f6ffed 0%, #f9f0ff 100%);
  border-radius: 10px;
}
.review-done-icon {
  width: 40px; height: 40px; background: #52C41A; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.review-done-icon svg { width: 20px; height: 20px; color: #fff; }
.review-done-text { display: flex; flex-direction: column; gap: 2px; }
.done-title { font-size: 14px; font-weight: 500; color: #262626; }
.done-desc { font-size: 12px; color: #8c8c8c; line-height: 1.6; }

/* ========== 复核标注弹窗 ========== */
.review-picker-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 1000;
  display: flex; align-items: center; justify-content: center;
}
.review-picker-card {
  width: 440px; max-height: 80vh; background: #fff; border-radius: 10px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.15); display: flex; flex-direction: column; overflow: hidden;
}
.review-picker-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid #f0f0f0;
}
.review-picker-title { font-size: 14px; font-weight: 600; color: #262626; }
.review-picker-close {
  width: 28px; height: 28px; border: none; background: transparent;
  border-radius: 6px; cursor: pointer; color: #9CA3AF;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.review-picker-close:hover { background: #f5f5f5; color: #262626; }
.review-picker-close svg { width: 16px; height: 16px; }
.review-picker-body { padding: 16px 20px; overflow-y: auto; flex: 1; }
.picker-section-label { font-size: 12px; color: #8c8c8c; margin-bottom: 8px; font-weight: 500; display: block; }
.review-picker-algo { margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px dashed #f0f0f0; }
.picker-algo-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.picker-attr-list { display: flex; flex-wrap: wrap; gap: 8px; }
.picker-attr-option {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 6px 12px; border: 1px solid #f0f0f0; border-radius: 6px;
  cursor: pointer; transition: all 0.2s; font-size: 13px; color: #595959;
}
.picker-attr-option:hover { border-color: #d9d9d9; background: #fafafa; }
.picker-attr-option.selected { border-color: #722ED1; background: #f9f0ff; color: #722ED1; }
.picker-attr-check {
  width: 16px; height: 16px; border: 1.5px solid #d9d9d9; border-radius: 3px;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.picker-attr-option.selected .picker-attr-check { border-color: #722ED1; background: #722ED1; }
.picker-attr-check svg { width: 12px; height: 12px; color: #fff; }
.picker-custom-row { display: flex; gap: 8px; margin-top: 12px; }
.picker-custom-input {
  flex: 1; padding: 6px 12px; border: 1px solid #d9d9d9; border-radius: 6px;
  font-size: 13px; outline: none; transition: border-color 0.2s;
}
.picker-custom-input:focus { border-color: #722ED1; }
.btn-picker-add {
  padding: 6px 14px; background: #722ED1; border: none; border-radius: 6px;
  font-size: 13px; color: #fff; cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.btn-picker-add:hover { background: #9254DE; }
.btn-picker-add:disabled { opacity: 0.45; cursor: not-allowed; }
.picker-custom-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.custom-attr-tag {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 10px; background: #f9f0ff; border-radius: 4px;
  font-size: 12px; color: #722ED1; cursor: pointer; transition: all 0.2s;
}
.custom-attr-tag:hover { background: #efdbff; }
.custom-attr-tag svg { width: 12px; height: 12px; }
.review-picker-footer {
  display: flex; align-items: center; justify-content: flex-end; gap: 10px;
  padding: 14px 20px; border-top: 1px solid #f0f0f0; background: #fafafa;
}
.btn-attr-cancel {
  padding: 6px 16px; background: #fff; border: 1px solid #d9d9d9;
  border-radius: 6px; font-size: 13px; color: #595959; cursor: pointer; transition: all 0.2s;
}
.btn-attr-cancel:hover { border-color: #722ED1; color: #722ED1; }
.btn-attr-confirm {
  padding: 6px 16px; background: #722ED1; border: none; border-radius: 6px;
  font-size: 13px; color: #fff; cursor: pointer; transition: all 0.2s; font-weight: 500;
}
.btn-attr-confirm:hover { background: #9254DE; }

/* ========== 步骤三：数据分类与场景设置 ========== */
.classify-form { display: flex; flex-direction: column; gap: 16px; }
.form-row { display: flex; align-items: flex-start; gap: 12px; }
.form-label {
  width: 70px; font-size: 13px; font-weight: 500; color: #262626;
  line-height: 36px; flex-shrink: 0; text-align: right;
}
.form-select-wrap { position: relative; flex: 1; }
.form-select {
  width: 100%; height: 36px; padding: 0 32px 0 12px;
  border: 1px solid #d9d9d9; border-radius: 6px; font-size: 13px;
  color: #262626; background: #fff; outline: none; appearance: none;
  cursor: pointer; transition: border-color 0.2s;
}
.form-select:focus { border-color: #722ED1; }
.select-arrow {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: #bfbfbf; pointer-events: none;
}
.form-multi-select-wrap { flex: 1; }
.form-multi-select { display: flex; flex-wrap: wrap; gap: 8px; }
.scene-option {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 6px 12px; border: 1px solid #f0f0f0; border-radius: 6px;
  cursor: pointer; transition: all 0.2s; font-size: 13px; color: #595959;
  position: relative;
}
.scene-option:hover { border-color: #d9d9d9; background: #fafafa; }
.scene-option.selected { border-color: #722ED1; background: #f9f0ff; color: #722ED1; }
.scene-check {
  width: 16px; height: 16px; border: 1.5px solid #d9d9d9; border-radius: 3px;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.scene-option.selected .scene-check { border-color: #722ED1; background: #722ED1; }
.scene-check svg { width: 12px; height: 12px; color: #fff; }
.scene-remove-btn {
  width: 16px; height: 16px; border: none; background: transparent;
  border-radius: 3px; cursor: pointer; color: #bfbfbf;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
  margin-left: 2px; padding: 0;
}
.scene-remove-btn:hover { color: #ff4d4f; background: #fff1f0; }
.scene-remove-btn svg { width: 10px; height: 10px; }
.scene-add-row { display: flex; gap: 8px; margin-top: 10px; }
.scene-add-input {
  flex: 1; padding: 6px 12px; border: 1px solid #d9d9d9; border-radius: 6px;
  font-size: 13px; outline: none; transition: border-color 0.2s;
}
.scene-add-input:focus { border-color: #722ED1; }
.btn-scene-add {
  padding: 6px 14px; background: #722ED1; border: none; border-radius: 6px;
  font-size: 13px; color: #fff; cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.btn-scene-add:hover { background: #9254DE; }
.btn-scene-add:disabled { opacity: 0.45; cursor: not-allowed; }

.classify-done-card {
  padding: 16px; background: #f9f0ff; border-radius: 10px;
}
.classify-done-row { display: flex; flex-direction: column; gap: 12px; }
.classify-done-item { display: flex; align-items: flex-start; gap: 8px; }
.classify-label { font-size: 12px; color: #8c8c8c; min-width: 60px; line-height: 24px; }
.classify-value { font-size: 13px; font-weight: 500; color: #262626; line-height: 24px; }
.classify-scene-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.scene-done-tag {
  padding: 3px 10px; background: #fff; border-radius: 4px;
  font-size: 12px; color: #722ED1; font-weight: 500;
}

/* ========== 归档报告卡片 ========== */
.qa-report-card {
  background: #f9f9f9; border-radius: 10px; padding: 16px;
}
.report-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.report-title { font-size: 14px; font-weight: 500; color: #262626; }
.report-date { font-size: 12px; color: #8c8c8c; }
.report-content { display: flex; flex-direction: column; gap: 8px; }
.report-item { display: flex; justify-content: space-between; }
.report-label { font-size: 13px; color: #8c8c8c; }
.report-value { font-size: 13px; color: #262626; }
.report-value.pass { color: #52C41A; font-weight: 500; }

/* ========== 通用按钮 ========== */
.btn-step-action {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 20px; margin-top: 12px;
  background: linear-gradient(135deg, #722ED1 0%, #9254DE 100%);
  border: none; border-radius: 8px; font-size: 13px; font-weight: 500;
  color: #fff; cursor: pointer; transition: all 0.2s;
}
.btn-step-action:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(114,46,209,0.3); }
.btn-step-action:disabled { opacity: 0.45; cursor: not-allowed; filter: none; transform: none; box-shadow: none; }
.btn-step-action svg { width: 14px; height: 14px; }

.action-row { display: flex; gap: 12px; margin-top: 20px; justify-content: center; }
.btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px; }
.btn-primary { background: #1890ff; border: 1px solid #1890ff; color: #fff; }
.btn-primary:hover { background: #40a9ff; }
.btn-primary:disabled { opacity: 0.45; cursor: not-allowed; background: #1890ff; border-color: #1890ff; }
.btn svg { width: 16px; height: 16px; }

/* ========== 进行中/待处理/通用 ========== */
.active-progress-card {
  display: flex; gap: 16px; padding: 20px;
  background: linear-gradient(135deg, #f9f0ff 0%, #f0f7ff 100%); border-radius: 12px;
}
.progress-icon { width: 48px; height: 48px; position: relative; }
.spinner-ring {
  position: absolute; inset: 0; border: 3px solid #e8d5ff; border-top-color: #722ED1;
  border-radius: 50%; animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.progress-icon svg { position: absolute; inset: 0; margin: auto; width: 24px; height: 24px; color: #722ED1; }
.progress-info { flex: 1; }
.progress-label { font-size: 14px; font-weight: 500; color: #262626; }
.progress-bar-container { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.progress-bar-track { flex: 1; height: 8px; background: #e8d5ff; border-radius: 4px; overflow: hidden; }
.progress-bar-fill { height: 100%; background: linear-gradient(90deg, #722ED1, #9254DE); border-radius: 4px; transition: width 0.3s; }
.progress-percent { font-size: 14px; font-weight: 600; color: #722ED1; min-width: 40px; }
.progress-sim-data {
  display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px;
  margin-top: 14px; padding-top: 14px; border-top: 1px dashed #d3adf7;
}
.sim-data-item { display: flex; align-items: center; gap: 6px; min-width: 0; }
.sim-label { font-size: 11px; color: #8c8c8c; white-space: nowrap; flex-shrink: 0; }
.sim-value { font-size: 11px; color: #262626; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.pending-content { text-align: center; padding: 32px 20px; }
.pending-text { font-size: 15px; color: #2563EB; display: block; margin-bottom: 16px; }
.pending-rules { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; margin-bottom: 160px; }
.rule-tag { font-size: 12px; padding: 4px 10px; background: #f5f5f5; border-radius: 4px; color: #595959; }
.btn-start-step {
  background: #2563EB;
  border: none; color: #fff; padding: 8px 16px; border-radius: 8px;
  font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.2s;
  display: inline-flex; align-items: center; gap: 8px;
}
.btn-start-step:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(24,144,255,0.3); }
.btn-start-step:disabled { opacity: 0.45; cursor: not-allowed; filter: none; transform: none; box-shadow: none; }
.btn-start-step svg { width: 16px; height: 16px; }
.step-hint { font-size: 14px; color: #999; margin-top: 10px; }
.required-star { color: #ff4d4f; margin-left: 2px; }
</style>
