<template>
  <div class="governance-step-panel">
    <div class="panel-header-simple">
      <h3 class="panel-title">
        质量检测
        <span :class="['panel-status-badge', state]">{{ stateLabel }}</span>
      </h3>
      <span class="panel-desc" v-if="state === 'completed'">数据质量评分：A级 · 完整率98.5% · 准确率96.2%</span>
    </div>

    <div class="panel-body-compact governance-panel">
      <!-- 已完成状态 -->
      <template v-if="state === 'completed'">
        <!-- 总览 -->
        <div class="quality-overview">
          <div class="quality-score-card">
            <div class="score-circle" :class="governanceMap.gradeClass">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#f0f0f0" stroke-width="8"/>
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="8"
                  stroke-linecap="round"
                  :stroke-dasharray="governanceMap.gaugeDash"
                  transform="rotate(-90 50 50)"/>
              </svg>
              <div class="score-inner">
                <span class="score-value">{{ governanceMap.totalScore }}</span>
                <span class="score-label">质量评分</span>
              </div>
            </div>
            <div class="grade-badge" :class="governanceMap.gradeClass">
              {{ governanceMap.grade }}
            </div>
          </div>

          <div class="quality-summary-info">
            <div class="summary-row"><span class="summary-label">检测记录数</span><span class="summary-val">{{ governanceMap.summaryInfo?.totalRecords || '-' }}</span></div>
            <div class="summary-row"><span class="summary-label">检测维度</span><span class="summary-val">{{ governanceMap.summaryInfo?.dimensionCount || 0 }} 项</span></div>
            <div class="summary-row"><span class="summary-label">达标项</span><span class="summary-val pass">{{ governanceMap.summaryInfo?.passCount || 0 }} 项</span></div>
            <div class="summary-row"><span class="summary-label">预警项</span><span class="summary-val warn">{{ governanceMap.summaryInfo?.warningCount || 0 }} 项</span></div>
          </div>
        </div>

        <!-- 五维度质量检测 -->
        <div class="dimension-section">
          <h4 class="section-subtitle">质量维度检测</h4>
          <div class="dimension-list">
            <div v-for="dim in governanceMap.dimensions" :key="dim.name" class="dim-card" :class="[dim.status, { expanded: expandedDimension === dim.name }]">
              <div class="dim-card-header" @click="toggleDimension(dim.name)">
                <span class="dim-dot" :style="{ background: dim.color }"></span>
                <span class="dim-name">{{ dim.name }}</span>
                <div class="dim-bar-track">
                  <div class="dim-bar-fill" :style="{ width: dim.score + '%', background: dim.color }"></div>
                </div>
                <span class="dim-score" :style="{ color: dim.color }">{{ dim.score }}</span>
                <span :class="['dim-status', dim.status]">{{ dim.status === 'pass' ? '达标' : '预警' }}</span>
                <svg class="dim-arrow" :class="{ expanded: expandedDimension === dim.name }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
              </div>
              <div class="dim-card-body" v-show="expandedDimension === dim.name">
                <p class="dim-summary">{{ dim.analysis.summary }}</p>
                <div class="dim-findings">
                  <h5>检测发现</h5>
                  <ul>
                    <li v-for="(f, i) in dim.analysis.findings" :key="i">{{ f }}</li>
                  </ul>
                </div>
                <div class="dim-issues" v-if="dim.analysis.issues?.length">
                  <h5>问题项</h5>
                  <ul>
                    <li v-for="(issue, i) in dim.analysis.issues" :key="i">{{ issue }}</li>
                  </ul>
                </div>
                <div class="dim-suggestion">
                  <h5>优化建议</h5>
                  <p>{{ dim.analysis.suggestion }}</p>
                </div>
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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
          </div>
          <div class="progress-info">
            <span class="progress-label">数据检测分析中...</span>
            <div class="progress-bar-container">
              <div class="progress-bar-track">
                <div class="progress-bar-fill" :style="{ width: progress + '%' }"></div>
              </div>
              <span class="progress-percent">{{ progress }}%</span>
            </div>
            <span class="progress-detail">{{ progress < 30 ? '正在检查数据完整性...' : progress < 70 ? '正在进行格式规范性校验...' : '正在生成质量评估报告...' }}</span>
          </div>
        </div>
      </template>

      <!-- 待处理状态 -->
      <template v-else>
        <div class="pending-content">
          <!-- <div class="pending-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
          </div> -->
          <span class="pending-text">数据检测将自动检测数据质量并生成评估报告</span>
          <div class="pending-rules">
            <span class="rule-tag">完整性检测</span>
            <span class="rule-tag">准确性校验</span>
            <span class="rule-tag">一致性分析</span>
            <span class="rule-tag">时效性校验</span>
            <span class="rule-tag">唯一性校验</span>
          </div>
          <button class="btn btn-start-step" :disabled="!prevStepCompleted" @click="!prevStepCompleted ? null : $emit('start')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            开始检测
          </button>
          <p v-if="!prevStepCompleted" class="step-hint">请先完成上一步骤「数据采集」</p>
        </div>
      </template>

      <div class="empty-action-btn" v-if="state === 'completed' && hasNext">
        <button class="btn btn-outline" @click="$emit('next')">
          下一步
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  state: { type: String, default: 'pending' },
  progress: { type: Number, default: 0 },
  governanceMap: { type: Object, default: () => ({}) },
  hasNext: { type: Boolean, default: false },
  prevStepCompleted: { type: Boolean, default: false }
})

defineEmits(['next', 'start'])

const stateLabel = computed(() => {
  const labels = { completed: '已完成', active: '进行中', pending: '等待中' }
  return labels[props.state] || '未知'
})

const expandedDimension = ref('')
const toggleDimension = (name) => {
  expandedDimension.value = expandedDimension.value === name ? '' : name
}
</script>

<style scoped>
.governance-step-panel { display: block; }
.panel-header-simple {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-direction: row;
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

/* 总览区 */
.quality-overview { display: flex; gap:80px; margin-bottom: 20px; padding:20px 40px;}
.quality-score-card { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.score-circle {
  width: 100px; height: 100px; position: relative; color: #52C41A;
}
.score-circle.excellent { color: #52C41A; }
.score-circle.good { color: #1890FF; }
.score-circle.warning { color: #FAAD14; }
.score-circle svg { width: 100%; height: 100%; }
.score-inner {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
}
.score-value { font-size: 24px; font-weight: 700; color: #262626; }
.score-label { font-size: 11px; color: #8c8c8c; }
.grade-badge { font-size: 14px; font-weight: 600; padding: 4px 12px; border-radius: 6px; }
.grade-badge.excellent { background: #f6ffed; color: #52C41A; }
.grade-badge.good { background: #e6f7ff; color: #1890FF; }
.grade-badge.warning { background: #fffbe6; color: #FAAD14; }

.quality-summary-info { flex: 1; display: flex; flex-direction: row; gap: 10px; justify-content: center; }
.summary-row { flex: 1; display: flex; align-items: flex-start; flex-direction: column; gap:20px;justify-content: center;}
.summary-label { font-size: 13px; color: #8c8c8c; }
.summary-val { font-size: 14px; font-weight: 600; color: #262626; }
.summary-val.pass { color: #52C41A; }
.summary-val.warn { color: #FAAD14; }

/* 维度检测区（概览+详情合并） */
.dimension-section { margin-bottom: 20px; }
.section-subtitle { font-size: 14px; font-weight: 500; color: #262626; margin-bottom: 12px; }
.dimension-list { display: flex; flex-direction: column; gap: 8px; }
.dim-card {
  border: 1px solid #f0f0f0; border-radius: 10px;
  overflow: hidden; transition: border-color 0.2s;
}
/* .dim-card.pass { border-left: 3px solid #52C41A; } */
/* .dim-card.warning { border-left: 3px solid #FAAD14; } */
.dim-card.expanded { box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.dim-card-header {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 16px; cursor: pointer; background: #fafafa; transition: background 0.2s;
}
.dim-card-header:hover { background: #f5f5f5; }
.dim-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.dim-name { width: 50px; font-size: 13px; color: #595959; text-align: right; flex-shrink: 0; }
.dim-bar-track { flex: 1; height: 10px; background: #f0f0f0; border-radius: 5px; overflow: hidden; }
.dim-bar-fill { height: 100%; border-radius: 5px; transition: width 0.6s ease; }
.dim-score { width: 40px; font-size: 13px; font-weight: 600; text-align: right; flex-shrink: 0; }
.dim-status {
  font-size: 11px; padding: 2px 8px; border-radius: 4px; min-width: 36px; text-align: center; flex-shrink: 0;
}
.dim-status.pass { background: #f6ffed; color: #52C41A; }
.dim-status.warning { background: #fffbe6; color: #FAAD14; }
.dim-arrow {
  width: 16px; height: 16px; color: #8c8c8c; transition: transform 0.2s; flex-shrink: 0;
}
.dim-arrow.expanded { transform: rotate(180deg); }
.dim-card-body { padding: 16px; border-top: 1px solid #f0f0f0; }
.dim-summary { font-size: 13px; color: #595959; margin-bottom: 14px; line-height: 1.6; }
.dim-findings, .dim-issues, .dim-suggestion { margin-bottom: 12px; }
.dim-findings:last-child, .dim-issues:last-child, .dim-suggestion:last-child { margin-bottom: 0; }
.dim-card-body h5 {
  font-size: 12px; font-weight: 600; color: #8c8c8c; margin-bottom: 6px;
  text-transform: uppercase; letter-spacing: 0.5px;
}
.dim-card-body ul { margin: 0; padding-left: 18px; list-style: disc; }
.dim-card-body li { font-size: 13px; color: #595959; line-height: 1.8; }
.dim-issues h5 { color: #FAAD14; }
.dim-issues li { color: #d48806; }
.dim-suggestion h5 { color: #1890FF; }
.dim-suggestion p { font-size: 13px; color: #595959; line-height: 1.7; margin: 0; }

/* 进行中 */
.active-progress-card { display: flex; gap: 16px; padding: 20px; background: linear-gradient(135deg, #f0f7ff 0%, #e6f7ff 100%); border-radius: 12px; }
.progress-icon { width: 48px; height: 48px; position: relative; }
.spinner-ring { position: absolute; inset: 0; border: 3px solid #e0e0e0; border-top-color: #1890ff; border-radius: 50%; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.progress-icon svg { position: absolute; inset: 0; margin: auto; width: 24px; height: 24px; color: #1890ff; }
.progress-info { flex: 1; }
.progress-label { font-size: 14px; font-weight: 500; color: #262626; }
.progress-bar-container { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.progress-bar-track { flex: 1; height: 8px; background: #e0e0e0; border-radius: 4px; overflow: hidden; }
.progress-bar-fill { height: 100%; background: linear-gradient(90deg, #1890ff, #52C41A); border-radius: 4px; transition: width 0.3s; }
.progress-percent { font-size: 14px; font-weight: 600; color: #1890ff; min-width: 40px; }
.progress-detail { font-size: 12px; color: #8c8c8c; margin-top: 8px; display: block; }

/* 待处理 */
.pending-content { text-align: center; padding: 32px 20px; }
.pending-icon { width: 64px; height: 64px; margin: 0 auto 16px; background: #f5f5f5; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.pending-icon svg { width: 32px; height: 32px; color: #8c8c8c; }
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

/* 底部操作 */
.empty-action-btn { margin-top: 20px; display: flex; justify-content: center; }
.btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px; }
.btn-outline { background: #fff; border: 1px solid #d9d9d9; color: #595959; }
.btn-outline:hover { border-color: #1890ff; color: #1890ff; }
.btn-outline svg { width: 16px; height: 16px; }
</style>
