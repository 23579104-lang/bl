<template>
  <div class="stage-cards">
    <div
      v-for="(step, index) in steps"
      :key="index"
      :class="['stage-card', step.state, { active: modelValue === index }]"
      @click="$emit('update:modelValue', index)"
    >
      <div class="card-indicator">
        <svg v-if="step.state === 'completed'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        <svg v-else-if="step.state === 'failed'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
        <svg v-else-if="step.state === 'unsupported'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="12" cy="12" r="10"/>
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
        </svg>
        <span v-else-if="step.state === 'active'" class="pulse-dot"></span>
        <span v-else class="step-num">{{ index + 1 }}</span>
      </div>
      <div class="card-info">
        <span class="card-title">{{ step.title }}</span>
        <span class="card-status">{{ getStateLabel(step.state) }}</span>
      </div>
      <div class="card-progress" v-if="showProgress && (step.state === 'active' || step.state === 'completed')">
        <div class="progress-line">
          <div class="progress-fill" :style="{ width: step.progress + '%' }"></div>
        </div>
        <span class="progress-text">{{ step.progress }}%</span>
      </div>
      <div class="card-time" v-if="step.time">{{ step.time }}</div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  steps: {
    type: Array,
    default: () => []
  },
  modelValue: {
    type: Number,
    default: 0
  },
  showProgress: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const getStateLabel = (state) => {
  const labels = { completed: '已完成', active: '进行中', failed: '执行失败', unsupported: '不支持', pending: '等待中' }
  return labels[state] || '未知'
}
</script>

<style scoped>
.stage-cards {
  display: flex;
  gap: 12px;
  background: #fafafa;
  border-radius: 12px;
}

.stage-card {
  flex: 1;
  padding: 12px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stage-card:hover {
  border-color: #d9d9d9;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stage-card.active {
  border: 2px solid #2563EB;
  background: #f0f7ff;
}

.stage-card.failed {
  border-left: 3px solid #FF4D4F;
}

.stage-card.unsupported {
  border-left: 3px solid #FAAD14;
}

.card-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
}

.card-indicator svg {
  width: 18px;
  height: 18px;
}

.stage-card.failed .card-indicator svg {
  color: #FF4D4F;
}

.stage-card.unsupported .card-indicator svg {
  color: #FAAD14;
}

.pulse-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ffffff;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.2); }
}

.step-num {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f0f0f0;
  color: #8c8c8c;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.card-title {
  font-size: 13px;
  font-weight: 500;
  color: #262626;
}

.card-status {
  font-size: 11px;
  color: #8c8c8c;
}

.card-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-line {
  flex: 1;
  height: 4px;
  background: #f0f0f0;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #8B9DC3, #52C41A);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 11px;
  color: #8c8c8c;
  min-width: 32px;
  text-align: right;
}

.card-time {
  font-size: 11px;
  color: #bfbfbf;
}

@media (max-width: 768px) {
  .stage-cards {
    flex-direction: column;
  }
}
</style>
