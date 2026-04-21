<template>
  <div class="stat-card" :class="{ 'is-clickable': clickable }" @click="handleClick">
    <div class="card-header">
      <div class="card-icon" :style="{ background: iconBg }">
        <component :is="iconComponent" />
      </div>
      <div class="card-info">
        <div class="card-label">{{ label }}</div>
        <div class="card-value">{{ displayValue }}</div>
      </div>
    </div>
    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: [Number, String],
    default: 0
  },
  suffix: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: 'data'
  },
  iconBg: {
    type: String,
    default: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  clickable: {
    type: Boolean,
    default: false
  },
  precision: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['click'])

const displayValue = computed(() => {
  if (typeof props.value === 'number') {
    return props.value.toLocaleString('zh-CN', {
      minimumFractionDigits: props.precision,
      maximumFractionDigits: props.precision
    }) + props.suffix
  }
  return props.value + props.suffix
})

const iconComponent = computed(() => {
  const iconMap = {
    data: 'DataIcon',
    compute: 'ComputeIcon',
    asset: 'AssetIcon',
    chart: 'ChartIcon',
    clock: 'ClockIcon'
  }
  return iconMap[props.icon] || 'DataIcon'
})

const handleClick = () => {
  if (props.clickable) {
    emit('click')
  }
}
</script>

<style scoped>
.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
}

.stat-card.is-clickable {
  cursor: pointer;
}

.stat-card.is-clickable:hover {
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 24px;
}

.card-info {
  flex: 1;
}

.card-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.card-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.card-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}
</style>
