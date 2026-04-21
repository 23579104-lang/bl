<template>
  <div class="status-tag" :class="[`status-${status}`, `type-${type}`]">
    <span class="status-dot"></span>
    <span class="status-text">{{ displayText }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'default'
  },
  statusMap: {
    type: Object,
    default: () => ({})
  }
})

const displayText = computed(() => {
  if (props.statusMap[props.status]) {
    return props.statusMap[props.status]
  }
  return props.status
})
</script>

<style scoped>
.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

/* 状态颜色变体 */
.status-pending,
.status-draft,
.status-unregistered,
.status-waiting {
  background: #fdf6ec;
  color: #e6a23c;
}
.status-pending .status-dot,
.status-draft .status-dot,
.status-unregistered .status-dot,
.status-waiting .status-dot {
  background: #e6a23c;
}

.status-processing,
.status-registering,
.status-rating,
.status-in_progress {
  background: #ecf5ff;
  color: #409eff;
}
.status-processing .status-dot,
.status-registering .status-dot,
.status-rating .status-dot,
.status-in_progress .status-dot {
  background: #409eff;
}

.status-completed,
.status-approved,
.status-active,
.status-listed,
.status-financeReady,
.status-success {
  background: #f0f9eb;
  color: #67c23a;
}
.status-completed .status-dot,
.status-approved .status-dot,
.status-active .status-dot,
.status-listed .status-dot,
.status-financeReady .status-dot,
.status-success .status-dot {
  background: #67c23a;
}

.status-failed,
.status-rejected,
.status-error,
.status-offline {
  background: #fef0f0;
  color: #f56c6c;
}
.status-failed .status-dot,
.status-rejected .status-dot,
.status-error .status-dot,
.status-offline .status-dot {
  background: #f56c6c;
}

.status-running,
.status-certifying,
.status-stopped {
  background: #f4f4f5;
  color: #909399;
}
.status-running .status-dot,
.status-certifying .status-dot,
.status-stopped .status-dot {
  background: #909399;
}

/* 类型变体 */
.type-primary {
  background: #409eff;
  color: #fff;
}
.type-primary .status-dot {
  background: #fff;
}
</style>
