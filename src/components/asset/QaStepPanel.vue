<template>
  <div class="qa-step-panel">
    <div class="panel-header-simple">
      <h3 class="panel-title">
        数据治理
        <span :class="['panel-status-badge', state]">{{ stateLabel }}</span>
      </h3>
      <span class="panel-desc" v-if="state === 'completed'">已完成敏感字段识别与数据质量检测</span>
    </div>

    <div class="panel-body-compact qa-panel">
      <!-- 已完成状态 -->
      <template v-if="state === 'completed'">
        <div class="qa-summary">
          <div class="qa-stats">
            <div class="qa-stat-card">
              <div class="stat-icon sensitive">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div class="stat-info">
                <span class="stat-num">{{ sensitiveFieldsList.length }}</span>
                <span class="stat-name">敏感字段</span>
              </div>
            </div>
            <div class="qa-stat-card">
              <div class="stat-icon quality">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
              <div class="stat-info">
                <span class="stat-num">100%</span>
                <span class="stat-name">质检通过</span>
              </div>
            </div>
            <div class="qa-stat-card">
              <div class="stat-icon" :class="allDesensitized ? 'quality' : 'desensitizing'">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <div class="stat-info">
                <span class="stat-num">{{ desensitizedCount }}/{{ sensitiveFieldsList.length }}</span>
                <span class="stat-name">已脱敏</span>
              </div>
            </div>
          </div>

          <div class="sensitive-fields-section">
            <div class="section-subtitle-row">
              <h4 class="section-subtitle">字段识别结果</h4>
              <span class="field-summary-tag">
                共 {{ allFields.length }} 个字段，{{ sensitiveFieldsList.length }} 个敏感字段需脱敏
              </span>
            </div>
            <div class="fields-list">
              <div v-for="field in sortedFields" :key="field.name"
                :class="['field-item', { sensitive: field.sensitive, configured: field.sensitive && fieldRules[field.name], desensitized: field.sensitive && desensitizedFields.includes(field.name) }]">
                <div class="field-main">
                  <div class="field-left">
                    <span :class="['field-type-dot', field.sensitive ? 'dot-sensitive' : 'dot-normal']"></span>
                    <span class="field-name">{{ field.name }}</span>
                    <span class="field-type-tag">{{ field.type }}</span>
                    <span v-if="field.sensitive" :class="['field-sensitive-badge', 'level-' + (field.level || 'L1')]">
                      {{ { L1: 'L1 低敏感', L2: 'L2 中敏感', L3: 'L3 高敏感' }[field.level] || 'L1 低敏感' }}
                    </span>
                    <span v-if="field.sensitive && fieldRules[field.name]" class="field-rule-badge">
                      {{ fieldRules[field.name] }}
                    </span>
                  </div>
                  <div class="field-right">
                    <button v-if="field.sensitive && !fieldRules[field.name] && !desensitizedFields.includes(field.name)"
                      class="btn-set-rule" @click="openRulePicker(field.name)">
                      设置脱敏规则
                    </button>
                    <button v-if="field.sensitive && fieldRules[field.name] && !desensitizedFields.includes(field.name)"
                      class="btn-edit-rule" @click="openRulePicker(field.name)">
                      修改规则
                    </button>
                    <span v-if="field.sensitive && desensitizedFields.includes(field.name)" class="field-done-badge">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      已脱敏
                    </span>
                    <span v-if="!field.sensitive" class="field-no-action">无需脱敏</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 脱敏规则选择器 -->
            <div class="rule-picker-overlay" v-if="rulePickerVisible" @click.self="rulePickerVisible = false">
              <div class="rule-picker-card">
                <div class="rule-picker-header">
                  <span class="rule-picker-title">设置脱敏规则 — {{ rulePickerField }}</span>
                  <button class="rule-picker-close" @click="rulePickerVisible = false">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
                <div class="rule-picker-body">
                  <div v-for="rule in desensitizeRuleOptions" :key="rule.value"
                    :class="['rule-option', { selected: selectedRule === rule.value }]"
                    @click="selectedRule = rule.value">
                    <div class="rule-option-radio">
                      <span class="radio-dot" v-if="selectedRule === rule.value"></span>
                    </div>
                    <div class="rule-option-content">
                      <span class="rule-option-name">{{ rule.label }}</span>
                      <span class="rule-option-desc">{{ rule.desc }}</span>
                      <span class="rule-option-example">{{ rule.example }}</span>
                    </div>
                  </div>
                </div>
                <div class="rule-picker-footer">
                  <button class="btn-rule-cancel" @click="rulePickerVisible = false">取消</button>
                  <button class="btn-rule-confirm" :disabled="!selectedRule" @click="confirmRule">确认规则</button>
                </div>
              </div>
            </div>

            <!-- 执行脱敏区域 -->
            <div class="desensitize-action-area" v-if="allRulesSet && !desensitizing && !allDesensitized">
              <div class="desensitize-info">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <span>已完成 {{ sensitiveFieldsList.length }} 个敏感字段的脱敏规则配置，可执行数据脱敏</span>
              </div>
              <button class="btn-start-desensitize" @click="startDesensitize">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                数据脱敏
              </button>
            </div>

            <!-- 脱敏进度卡片 -->
            <div class="desensitize-progress-card" v-if="desensitizing">
              <div class="desensitize-progress-icon">
                <div class="spinner-ring"></div>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
              <div class="desensitize-progress-info">
                <span class="desensitize-progress-label">{{ desensitizeStepLabel }}</span>
                <div class="desensitize-progress-bar-wrap">
                  <div class="desensitize-progress-bar-track">
                    <div class="desensitize-progress-bar-fill" :style="{ width: desensitizeProgress + '%' }"></div>
                  </div>
                  <span class="desensitize-progress-percent">{{ desensitizeProgress }}%</span>
                </div>
                <div class="desensitize-sim-data">
                  <div class="sim-data-item">
                    <span class="sim-label">当前字段</span>
                    <span class="sim-value">{{ desensitizeSimData.currentField }}</span>
                  </div>
                  <div class="sim-data-item">
                    <span class="sim-label">脱敏规则</span>
                    <span class="sim-value">{{ desensitizeSimData.currentRule }}</span>
                  </div>
                  <div class="sim-data-item">
                    <span class="sim-label">处理记录</span>
                    <span class="sim-value">{{ desensitizeSimData.processedRows }}/{{ desensitizeSimData.totalRows }}</span>
                  </div>
                  <div class="sim-data-item">
                    <span class="sim-label">脱敏算法</span>
                    <span class="sim-value">{{ desensitizeSimData.algorithm }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 全部脱敏完成 -->
            <div class="all-desensitized-card" v-if="allDesensitized">
              <div class="all-done-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div class="all-done-text">
                <span class="done-title">数据脱敏完成</span>
                <span class="done-desc">{{ sensitiveFieldsList.length }} 个敏感字段已全部完成脱敏处理，数据可安全进入下一环节</span>
              </div>
            </div>
          </div>

          <!-- 数据清理区域：脱敏完成后显示 -->
          <div class="data-cleanup-section" v-if="allDesensitized">
            <div class="section-subtitle-row">
              <h4 class="section-subtitle">数据清理</h4>
              <button v-if="!allCleanupDone" class="btn-cleanup-all" @click="startCleanup" :disabled="isCleaningUp">
                <span v-if="isCleaningUp" class="btn-spinner"></span>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                {{ isCleaningUp ? '清理中...' : '执行数据清理' }}
              </button>
              <span v-else class="all-cleanup-done-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                已清理
              </span>
            </div>
            <div class="cleanup-tasks">
              <div v-for="task in cleanupTasks" :key="task.key" :class="['cleanup-task-item', task.status]">
                <div class="task-indicator">
                  <svg v-if="task.status === 'done'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  <span v-else-if="task.status === 'cleaning'" class="task-spinner"></span>
                  <span v-else class="task-pending-dot"></span>
                </div>
                <div class="task-info">
                  <span class="task-name">{{ task.label }}</span>
                  <span class="task-desc">{{ task.desc }}</span>
                </div>
                <span :class="['task-status-tag', task.status]">
                  {{ task.status === 'done' ? '已清理' : task.status === 'cleaning' ? '清理中...' : '待清理' }}
                </span>
              </div>
            </div>
            <div class="cleanup-done-card" v-if="allCleanupDone">
              <div class="cleanup-done-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div class="cleanup-done-text">
                <span class="done-title">数据清理完成</span>
                <span class="done-desc">本地缓存、临时文件、原始明文数据已全部清除，合规数据可安全进入下一环节</span>
              </div>
            </div>
          </div>
        </div>

        <div class="qa-report-card">
          <div class="report-header">
            <span class="report-title">质检报告</span>
            <span class="report-date">生成于 2026-04-15 14:25</span>
          </div>
          <div class="report-content">
            <div class="report-item">
              <span class="report-label">数据类型</span>
              <span class="report-value">结构化数据</span>
            </div>
            <div class="report-item">
              <span class="report-label">质检方法</span>
              <span class="report-value">自动识别 + 人工复核</span>
            </div>
            <div class="report-item">
              <span class="report-label">脱敏状态</span>
              <span :class="['report-value', allDesensitized ? 'pass' : 'warn']">
                {{ allDesensitized ? '已脱敏' : `${desensitizedCount}/${sensitiveFieldsList.length} 已脱敏` }}
              </span>
            </div>
            <div class="report-item">
              <span class="report-label">数据清理</span>
              <span :class="['report-value', allCleanupDone ? 'pass' : 'warn']">
                {{ allCleanupDone ? '已清理' : '待清理' }}
              </span>
            </div>
            <div class="report-item">
              <span class="report-label">质检结论</span>
              <span :class="['report-value', allDesensitized && allCleanupDone ? 'pass' : 'warn']">
                {{ allDesensitized && allCleanupDone ? '合格' : '待脱敏清理' }}
              </span>
            </div>
          </div>
        </div>
      </template>

      <!-- 进行中状态 -->
      <template v-else-if="state === 'active'">
        <div class="active-progress-card">
          <div class="progress-icon">
            <div class="spinner-ring"></div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <div class="progress-info">
            <span class="progress-label">质量检测分析中...</span>
            <div class="progress-bar-container">
              <div class="progress-bar-track">
                <div class="progress-bar-fill" :style="{ width: progress + '%' }"></div>
              </div>
              <span class="progress-percent">{{ progress }}%</span>
            </div>
            <span class="progress-detail">{{ progress < 40 ? '正在识别敏感字段...' : '正在执行质量检测规则...' }}</span>
          </div>
        </div>
      </template>

      <!-- 待处理状态 -->
      <template v-else>
        <div class="pending-content">
          <!-- <div class="pending-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div> -->
          <span class="pending-text">数据治理将对数据资产清洗、融合、脱敏、分级后形式高质量、标准化、合规可用的数据资源</span>
          <div class="pending-rules">
            <span class="rule-tag">数据清洗</span>
            <span class="rule-tag">数据融合</span>
            <span class="rule-tag">数据脱敏</span>
            <span class="rule-tag">数据分级</span>
          </div>
          <button class="btn btn-start-step" :disabled="!prevStepCompleted" @click="!prevStepCompleted ? null : $emit('start')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            开始治理
          </button>
          <p v-if="!prevStepCompleted" class="step-hint">请先完成上一步骤「质量检测」</p>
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
  </div>
</template>

<script setup>
import { computed, ref, reactive, watch } from 'vue'

const props = defineProps({
  state: { type: String, default: 'pending' },
  progress: { type: Number, default: 0 },
  sensitiveFields: { type: Array, default: () => [] },
  hasNext: { type: Boolean, default: false },
  prevStepCompleted: { type: Boolean, default: false }
})

defineEmits(['next', 'preview', 'start'])

const stateLabel = computed(() => {
  const labels = { completed: '已完成', active: '进行中', pending: '等待中' }
  return labels[props.state] || '未知'
})

// ========== 字段列表相关 ==========
// 兼容旧数据：sensitiveFields 可能是字符串数组或对象数组
const allFields = computed(() => {
  return props.sensitiveFields.map(f => {
    if (typeof f === 'string') return { name: f, sensitive: true, type: '未知' }
    return f
  })
})

const sensitiveFieldsList = computed(() => allFields.value.filter(f => f.sensitive))

// 敏感字段置顶排列
const sortedFields = computed(() => {
  return [...allFields.value].sort((a, b) => {
    if (a.sensitive && !b.sensitive) return -1
    if (!a.sensitive && b.sensitive) return 1
    return 0
  })
})

// ========== 脱敏规则设置相关 ==========
const fieldRules = reactive({})  // { fieldName: ruleLabel }
const desensitizedFields = ref([])

const desensitizeRuleOptions = [
  { value: 'hash', label: '哈希脱敏', desc: '使用 SHA-256 不可逆哈希算法替换原始值', example: '张三 → 5a4b3c...' },
  { value: 'mask', label: '部分掩码', desc: '保留部分字符，其余用 * 替代', example: '13812345678 → 138****5678' },
  { value: 'truncate', label: '截断脱敏', desc: '仅保留前几位字符，丢弃其余部分', example: '6222021234567890 → 6222****' },
  { value: 'blur', label: '模糊化', desc: '对数值/坐标进行范围模糊处理', example: '39.9042°N → 39.90**°N' },
  { value: 'generalize', label: '泛化处理', desc: '将精确值替换为区间或分类', example: '月薪 25,000 → 20k-30k' },
  { value: 'replace', label: '替换脱敏', desc: '用固定占位符替换原始内容', example: '北京市朝阳区 → [地址已脱敏]' },
  { value: 'aggregate', label: '聚合脱敏', desc: '将个体数据聚合为统计值', example: '通话记录 → 通话频次统计' }
]

const ruleLabelMap = computed(() => {
  const map = {}
  desensitizeRuleOptions.forEach(r => { map[r.value] = r.label })
  return map
})

// 规则选择器
const rulePickerVisible = ref(false)
const rulePickerField = ref('')
const selectedRule = ref('')

const openRulePicker = (fieldName) => {
  rulePickerField.value = fieldName
  selectedRule.value = fieldRules[fieldName] || ''
  rulePickerVisible.value = true
}

const confirmRule = () => {
  if (selectedRule.value && rulePickerField.value) {
    fieldRules[rulePickerField.value] = selectedRule.value
  }
  rulePickerVisible.value = false
  selectedRule.value = ''
  rulePickerField.value = ''
}

// 是否所有敏感字段都已设置规则
const allRulesSet = computed(() => {
  return sensitiveFieldsList.value.length > 0 &&
    sensitiveFieldsList.value.every(f => fieldRules[f.name])
})

// 是否全部脱敏完成
const allDesensitized = computed(() => {
  return sensitiveFieldsList.value.length > 0 &&
    sensitiveFieldsList.value.every(f => desensitizedFields.value.includes(f.name))
})

const desensitizedCount = computed(() => desensitizedFields.value.length)

// 下一步判断：已设置脱敏规则且已执行脱敏
const canGoNext = computed(() => {
  // 没有敏感字段时无需脱敏，直接可下一步
  if (sensitiveFieldsList.value.length === 0) return true
  return allRulesSet.value && allDesensitized.value
})

const nextHintMessage = computed(() => {
  if (!allRulesSet.value) return '请先为所有敏感字段设置脱敏规则'
  if (!allDesensitized.value) return '请先执行数据脱敏操作'
  return ''
})

// ========== 脱敏执行流程（参考存证交互） ==========
const desensitizing = ref(false)
const desensitizeProgress = ref(0)
const desensitizeStepLabel = ref('')
const desensitizeSimData = reactive({
  currentField: '-',
  currentRule: '-',
  processedRows: 0,
  totalRows: 12846,
  algorithm: '-'
})

const desensitizeSteps = [
  { threshold: 10, label: '正在初始化脱敏引擎...' },
  { threshold: 25, label: '正在读取源数据...' },
  { threshold: 40, label: '正在解析字段结构...' },
  { threshold: 60, label: '正在执行脱敏变换...' },
  { threshold: 80, label: '正在校验脱敏结果...' },
  { threshold: 95, label: '正在写入脱敏数据...' },
  { threshold: 100, label: '脱敏完成' }
]

// 模拟脱敏过程随进度更新
watch(desensitizeProgress, (val) => {
  for (const step of desensitizeSteps) {
    if (val <= step.threshold) {
      desensitizeStepLabel.value = step.label
      break
    }
  }

  const fields = sensitiveFieldsList.value
  const fieldCount = fields.length
  const currentIdx = Math.min(fieldCount - 1, Math.floor(val / (100 / fieldCount)))
  const currentField = fields[currentIdx]

  if (currentField) {
    desensitizeSimData.currentField = currentField.name
    desensitizeSimData.currentRule = fieldRules[currentField.name] ? ruleLabelMap.value[fieldRules[currentField.name]] : '-'
  }

  if (val >= 25) {
    desensitizeSimData.processedRows = Math.floor(val / 100 * desensitizeSimData.totalRows)
  }

  if (val >= 40) {
    const algoMap = { hash: 'SHA-256', mask: 'RegEx Mask', truncate: 'SubStr Trunc', blur: 'Gaussian Blur', generalize: 'Range Mapping', replace: 'Constant Replace', aggregate: 'Statistical Agg' }
    desensitizeSimData.algorithm = currentField ? (algoMap[fieldRules[currentField.name]] || '-') : '-'
  }
})

const startDesensitize = () => {
  if (desensitizing.value) return
  desensitizing.value = true
  desensitizeProgress.value = 0
  Object.assign(desensitizeSimData, { currentField: '-', currentRule: '-', processedRows: 0, totalRows: 12846, algorithm: '-' })

  const duration = 6000
  const interval = 50
  let elapsed = 0

  const timer = setInterval(() => {
    elapsed += interval
    const ratio = elapsed / duration
    desensitizeProgress.value = Math.min(100, Math.floor(ratio < 0.8 ? ratio * 110 : 80 + (ratio - 0.8) * 100))

    if (elapsed >= duration) {
      clearInterval(timer)
      desensitizeProgress.value = 100
      desensitizeSimData.processedRows = desensitizeSimData.totalRows

      // 标记所有敏感字段已脱敏
      sensitiveFieldsList.value.forEach(f => {
        if (!desensitizedFields.value.includes(f.name)) {
          desensitizedFields.value.push(f.name)
        }
      })

      setTimeout(() => {
        desensitizing.value = false
      }, 500)
    }
  }, interval)
}

// ========== 数据清理相关 ==========
const cleanupTasks = reactive([
  { key: 'cache', label: '清除本地缓存', desc: '清理脱敏过程中产生的本地临时缓存数据', status: 'pending' },
  { key: 'temp', label: '清除临时文件', desc: '删除处理过程中生成的临时中间文件', status: 'pending' },
  { key: 'raw', label: '清除原始明文数据', desc: '安全擦除未脱敏的原始明文数据副本', status: 'pending' }
])

const isCleaningUp = ref(false)

const allCleanupDone = computed(() => cleanupTasks.every(t => t.status === 'done'))

const startCleanup = () => {
  isCleaningUp.value = true
  cleanupTasks.forEach((task, i) => {
    setTimeout(() => {
      task.status = 'cleaning'
      setTimeout(() => {
        task.status = 'done'
        if (i === cleanupTasks.length - 1) {
          isCleaningUp.value = false
        }
      }, 1000)
    }, i * 1200)
  })
}
</script>

<style scoped>
.qa-step-panel { display: block; }
.panel-header-simple {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-direction:row;
}
.panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  display: flex;
  align-items: center;
  gap: 10px;
}
.panel-status-badge {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: normal;
}
.panel-status-badge.completed { background: #f6ffed; color: #52C41A; }
.panel-status-badge.active { background: #e6f7ff; color: #1890ff; }
.panel-status-badge.pending { background: #f5f5f5; color: #8c8c8c; }
.panel-desc { font-size: 13px; color: #8c8c8c; }
.panel-body-compact { padding: 0; }
.qa-summary { margin-bottom: 16px; }
.qa-stats { display: flex; gap: 16px; margin-bottom: 16px; }
.qa-stat-card {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #fafafa;
  border-radius: 10px;
}
.stat-icon { width: 40px; height: 40px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
.stat-icon.sensitive { background: #fff2e8; color: #FA541C; }
.stat-icon.quality { background: #f6ffed; color: #52C41A; }
.stat-icon svg { width: 20px; height: 20px; }
.stat-info { display: flex; flex-direction: column; }
.stat-num { font-size: 20px; font-weight: 700; color: #262626; }
.stat-name { font-size: 12px; color: #8c8c8c; }
.section-subtitle { font-size: 14px; font-weight: 500; color: #262626; margin-bottom: 10px; }
.sensitive-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.sensitive-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #fff2e8;
  border: 1px solid #ffbb96;
  border-radius: 6px;
  font-size: 13px;
  color: #d4380d;
}
.sensitive-tag svg { width: 14px; height: 14px; }

/* ========== 字段列表 ========== */
.section-subtitle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.section-subtitle-row .section-subtitle { margin-bottom: 0; }
.field-summary-tag {
  font-size: 12px; color: #8c8c8c; padding: 3px 10px;
  background: #f5f5f5; border-radius: 4px;
}

.fields-list { display: flex; flex-direction: column; gap: 6px; }
.field-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 14px; background: #ffffff; border: 1px solid #f0f0f0;
  border-radius: 8px; transition: all 0.25s;
}
.field-item.sensitive { background: #ffffff; border-color: #ffe7ba; }
.field-item.configured { background: #ffffff; border-color: #ffe58f; }
.field-item.desensitized { background: #ffffff; border-color: #b7eb8f; }
.field-main { display: flex; align-items: center; justify-content: space-between; flex: 1; min-width: 0; }
.field-left { display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }
.field-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.field-type-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
.dot-sensitive { background: #FA541C; }
.dot-normal { background: #d9d9d9; }
.field-name { font-size: 13px; font-weight: 500; color: #262626; }
.field-type-tag {
  font-size: 11px; padding: 1px 6px; background: #f0f0f0; border-radius: 3px; color: #8c8c8c;
}
.field-sensitive-badge {
  font-size: 11px; padding: 1px 6px; border-radius: 3px; font-weight: 500;
}
.field-sensitive-badge.level-L1 { background: #fffbe6; color: #d48806; }
.field-sensitive-badge.level-L2 { background: #fff2e8; color: #FA541C; }
.field-sensitive-badge.level-L3 { background: #fff1f0; color: #CF1322; }
.field-rule-badge {
  font-size: 11px; padding: 1px 6px; background: #e6f7ff; color: #1890ff; border-radius: 3px;
}
.field-done-badge {
  display: inline-flex; align-items: center; gap: 2px;
  font-size: 11px; padding: 1px 6px; background: #f6ffed; color: #52C41A; border-radius: 3px; font-weight: 500;
}
.field-done-badge svg { width: 12px; height: 12px; }
.field-no-action { font-size: 12px; color: #bfbfbf; }
.btn-set-rule {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 12px; background: #fff; border: 1px solid #FA541C;
  border-radius: 5px; font-size: 12px; color: #FA541C; cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.btn-set-rule:hover { background: #fff7e6; }
.btn-edit-rule {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 10px; background: #fff; border: 1px solid #1890ff;
  border-radius: 5px; font-size: 12px; color: #1890ff; cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.btn-edit-rule:hover { background: #e6f7ff; }

/* ========== 规则选择器 ========== */
.rule-picker-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 1000;
  display: flex; align-items: center; justify-content: center;
}
.rule-picker-card {
  width: 440px; max-height: 80vh; background: #fff; border-radius: 10px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.15); display: flex; flex-direction: column; overflow: hidden;
}
.rule-picker-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid #f0f0f0;
}
.rule-picker-title { font-size: 14px; font-weight: 600; color: #262626; }
.rule-picker-close {
  width: 28px; height: 28px; border: none; background: transparent; border-radius: 6px;
  cursor: pointer; color: #9CA3AF; display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.rule-picker-close:hover { background: #f5f5f5; color: #262626; }
.rule-picker-close svg { width: 16px; height: 16px; }
.rule-picker-body {
  padding: 16px 20px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 8px;
}
.rule-option {
  display: flex; align-items: flex-start; gap: 12px; padding: 12px; border: 1px solid #f0f0f0;
  border-radius: 8px; cursor: pointer; transition: all 0.2s;
}
.rule-option:hover { border-color: #d9d9d9; background: #fafafa; }
.rule-option.selected { border-color: #1890ff; background: #e6f7ff; }
.rule-option-radio {
  width: 16px; height: 16px; border: 2px solid #d9d9d9; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px; transition: all 0.2s;
}
.rule-option.selected .rule-option-radio { border-color: #1890ff; }
.radio-dot { width: 8px; height: 8px; background: #1890ff; border-radius: 50%; }
.rule-option-content { display: flex; flex-direction: column; gap: 3px; }
.rule-option-name { font-size: 13px; font-weight: 500; color: #262626; }
.rule-option-desc { font-size: 12px; color: #8c8c8c; }
.rule-option-example { font-size: 11px; color: #1890ff; font-family: 'SF Mono', 'Fira Code', monospace; }
.rule-picker-footer {
  display: flex; align-items: center; justify-content: flex-end; gap: 10px;
  padding: 14px 20px; border-top: 1px solid #f0f0f0; background: #fafafa;
}
.btn-rule-cancel {
  padding: 6px 16px; background: #fff; border: 1px solid #d9d9d9; border-radius: 6px;
  font-size: 13px; color: #595959; cursor: pointer; transition: all 0.2s;
}
.btn-rule-cancel:hover { border-color: #1890ff; color: #1890ff; }
.btn-rule-confirm {
  padding: 6px 16px; background: #1890ff; border: none; border-radius: 6px;
  font-size: 13px; color: #fff; cursor: pointer; transition: all 0.2s; font-weight: 500;
}
.btn-rule-confirm:hover { background: #40a9ff; }
.btn-rule-confirm:disabled { opacity: 0.45; cursor: not-allowed; }

/* ========== 执行脱敏区域 ========== */
.desensitize-action-area {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; margin-top: 16px;
  background: linear-gradient(135deg, #fff2e8 0%, #fff7e6 100%);
  border-radius: 10px;
}
.desensitize-info {
  display: flex; align-items: center; gap: 8px; font-size: 13px; color: #595959;
}
.desensitize-info svg { width: 18px; height: 18px; color: #FA541C; flex-shrink: 0; }
.btn-start-desensitize {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 16px; background: #FA541C; color: #fff;
  border: none; border-radius: 6px; font-size: 13px; font-weight: 500;
  cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.btn-start-desensitize:hover { background: #FF7A45; }
.btn-start-desensitize svg { width: 14px; height: 14px; }

/* ========== 脱敏进度卡片 ========== */
.desensitize-progress-card {
  display: flex; gap: 16px; padding: 20px; margin-top: 16px;
  background: linear-gradient(135deg, #fff2e8 0%, #fff7e6 100%);
  border-radius: 12px;
}
.desensitize-progress-icon { width: 48px; height: 48px; position: relative; flex-shrink: 0; }
.desensitize-progress-icon .spinner-ring {
  position: absolute; inset: 0; border: 3px solid #ffe7d6; border-top-color: #FA541C;
  border-radius: 50%; animation: spin 1s linear infinite;
}
.desensitize-progress-icon svg { position: absolute; inset: 0; margin: auto; width: 24px; height: 24px; color: #FA541C; }
.desensitize-progress-info { flex: 1; }
.desensitize-progress-label { font-size: 14px; font-weight: 500; color: #262626; }
.desensitize-progress-bar-wrap { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.desensitize-progress-bar-track { flex: 1; height: 8px; background: #ffe7d6; border-radius: 4px; overflow: hidden; }
.desensitize-progress-bar-fill {
  height: 100%; border-radius: 4px; transition: width 0.15s ease;
  background: linear-gradient(90deg, #FA541C, #FF7A45);
}
.desensitize-progress-percent { font-size: 14px; font-weight: 600; color: #FA541C; min-width: 40px; text-align: right; }
.desensitize-sim-data {
  display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px;
  margin-top: 14px; padding-top: 14px; border-top: 1px dashed #ffbb96;
}
.sim-data-item { display: flex; align-items: center; gap: 6px; min-width: 0; }
.sim-label { font-size: 11px; color: #8c8c8c; white-space: nowrap; flex-shrink: 0; }
.sim-value { font-size: 11px; color: #262626; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ========== 全部脱敏完成 ========== */
.all-desensitized-card {
  display: flex; align-items: center; gap: 14px; padding: 16px; margin-top: 16px;
  background: linear-gradient(135deg, #f6ffed 0%, #e6f7ff 100%);
  border-radius: 10px;
}
.all-done-icon {
  width: 40px; height: 40px; background: #52C41A; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.all-done-icon svg { width: 20px; height: 20px; color: #fff; }
.all-done-text { display: flex; flex-direction: column; gap: 2px; }
.done-title { font-size: 14px; font-weight: 500; color: #262626; }
.done-desc { font-size: 12px; color: #8c8c8c; }

/* ========== 数据清理区域 ========== */
.data-cleanup-section {
  margin-top: 20px; padding-top: 16px;
  border-top: 1px dashed #e8eaee;
}
.cleanup-tasks { display: flex; flex-direction: column; gap: 8px; }
.cleanup-task-item {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 14px; background: #fafafa; border-radius: 8px;
  transition: all 0.25s;
}
.cleanup-task-item.cleaning { background: #e6f7ff; }
.cleanup-task-item.done { background: #ffffff; border: 1px solid #f0f0f0;}
.task-indicator {
  width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.task-indicator svg { width: 18px; height: 18px; color: #52C41A; }
.task-spinner {
  width: 16px; height: 16px; border: 2px solid #E5E7EB; border-top-color: #1890ff;
  border-radius: 50%; animation: spin 0.8s linear infinite; display: inline-block;
}
.task-pending-dot {
  width: 10px; height: 10px; border: 2px solid #D1D5DB; border-radius: 50%; display: inline-block;
}
.task-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.task-name { font-size: 13px; font-weight: 500; color: #262626; }
.task-desc { font-size: 12px; color: #8c8c8c; }
.task-status-tag {
  font-size: 12px; padding: 2px 8px; border-radius: 4px; white-space: nowrap; font-weight: 500;
}
.task-status-tag.pending { background: #f5f5f5; color: #8c8c8c; }
.task-status-tag.cleaning { background: #e6f7ff; color: #1890ff; }
.task-status-tag.done { background: #f6ffed; color: #52C41A; }
.all-cleanup-done-tag {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 10px; background: #f6ffed; color: #52C41A;
  border-radius: 4px; font-size: 12px; font-weight: 500;
}
.all-cleanup-done-tag svg { width: 14px; height: 14px; }
.btn-cleanup-all {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 20px; background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  border: none; border-radius: 8px; font-size: 13px; font-weight: 500;
  color: #fff; cursor: pointer; transition: all 0.2s;
}
.btn-cleanup-all:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(24,144,255,0.3); }
.btn-cleanup-all:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-cleanup-all svg { width: 14px; height: 14px; }

.cleanup-done-card {
  display: flex; align-items: center; gap: 14px; padding: 16px;
  background: linear-gradient(135deg, #f6ffed 0%, #e6f7ff 100%);
  border-radius: 10px; margin-top: 12px;
}
.cleanup-done-icon {
  width: 40px; height: 40px; background: #52C41A; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.cleanup-done-icon svg { width: 20px; height: 20px; color: #fff; }
.cleanup-done-text { display: flex; flex-direction: column; gap: 2px; }
.done-title { font-size: 14px; font-weight: 500; color: #262626; }
.done-desc { font-size: 12px; color: #8c8c8c; }

.stat-icon.desensitizing { background: #fff2e8; color: #FA541C; }
.report-value.warn { color: #FA541C; font-weight: 500; }
.qa-report-card {
  background: #f9f9f9;
  border-radius: 10px;
  padding: 16px;
}
.report-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.report-title { font-size: 14px; font-weight: 500; color: #262626; }
.report-date { font-size: 12px; color: #8c8c8c; }
.report-content { display: flex; flex-direction: column; gap: 8px; }
.report-item { display: flex; justify-content: space-between; }
.report-label { font-size: 13px; color: #8c8c8c; }
.report-value { font-size: 13px; color: #262626; }
.report-value.pass { color: #52C41A; font-weight: 500; }
.active-progress-card { display: flex; gap: 16px; padding: 20px; background: linear-gradient(135deg, #fff2e8 0%, #fff7e6 100%); border-radius: 12px; }
.progress-icon { width: 48px; height: 48px; position: relative; }
.spinner-ring { position: absolute; inset: 0; border: 3px solid #ffe7d6; border-top-color: #FA541C; border-radius: 50%; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.progress-icon svg { position: absolute; inset: 0; margin: auto; width: 24px; height: 24px; color: #FA541C; }
.progress-info { flex: 1; }
.progress-label { font-size: 14px; font-weight: 500; color: #262626; }
.progress-bar-container { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.progress-bar-track { flex: 1; height: 8px; background: #ffe7d6; border-radius: 4px; overflow: hidden; }
.progress-bar-fill { height: 100%; background: linear-gradient(90deg, #FA541C, #FF7A45); border-radius: 4px; transition: width 0.3s; }
.progress-percent { font-size: 14px; font-weight: 600; color: #FA541C; min-width: 40px; }
.progress-detail { font-size: 12px; color: #8c8c8c; margin-top: 8px; display: block; }
.pending-content { text-align: center; padding: 32px 20px; }
.pending-icon { width: 64px; height: 64px; margin: 0 auto 16px; background: #f5f5f5; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.pending-icon svg { width: 32px; height: 32px; color: #8c8c8c; }
.pending-text { font-size: 15px; color: #2563EB; display: block; margin-bottom: 16px; }
.pending-rules { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; margin-bottom: 160px; }
.rule-tag { font-size: 12px; padding: 4px 10px; background: #f5f5f5; border-radius: 4px; color: #595959; }
.pending-steps { display: flex; flex-direction: column; gap: 8px; text-align: left; max-width: 200px; margin: 0 auto 20px; }
.btn-start-qa {
  background: linear-gradient(135deg, #FA541C 0%, #FF7A45 100%);
  border: none;
  color: #fff;
  padding: 10px 28px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.btn-start-qa:hover { filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(250,84,28,0.3); }
.btn-start-qa svg { width: 16px; height: 16px; }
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
.step-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #595959; }
.step-num { width: 20px; height: 20px; background: #f0f0f0; border-radius: 50%; font-size: 11px; display: flex; align-items: center; justify-content: center; color: #8c8c8c; }
.action-row { display: flex; gap: 12px; margin-top: 20px; justify-content: center; }
.btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px; }
.btn-outline { background: #fff; border: 1px solid #d9d9d9; color: #595959; }
.btn-outline:hover { border-color: #1890ff; color: #1890ff; }
.btn-primary { background: #1890ff; border: 1px solid #1890ff; color: #fff; }
.btn-primary:hover { background: #40a9ff; }
.btn-primary:disabled { opacity: 0.45; cursor: not-allowed; background: #1890ff; border-color: #1890ff; }
.btn svg { width: 16px; height: 16px; }
</style>
