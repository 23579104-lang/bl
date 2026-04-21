<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :center="center"
    :show-close="showClose"
    :close-on-click-modal="closeOnClickModal"
    @close="handleClose"
  >
    <div class="confirm-content">
      <div class="confirm-icon" :class="`icon-${type}`">
        <el-icon :size="32"><component :is="iconComponent" /></el-icon>
      </div>
      <div class="confirm-message">
        <p class="message-title">{{ message }}</p>
        <p v-if="description" class="message-description">{{ description }}</p>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel" :disabled="loading">
          {{ cancelText }}
        </el-button>
        <el-button
          :type="confirmType"
          @click="handleConfirm"
          :loading="loading"
        >
          {{ confirmText }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { WarningFilled, CircleCheckFilled, CircleCloseFilled, InfoFilled } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '提示'
  },
  message: {
    type: String,
    required: true
  },
  description: String,
  type: {
    type: String,
    default: 'warning',
    validator: (val) => ['warning', 'success', 'error', 'info'].includes(val)
  },
  confirmText: {
    type: String,
    default: '确定'
  },
  cancelText: {
    type: String,
    default: '取消'
  },
  width: {
    type: String,
    default: '400px'
  },
  center: {
    type: Boolean,
    default: true
  },
  showClose: {
    type: Boolean,
    default: false
  },
  closeOnClickModal: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:modelValue',
  'close',
  'confirm',
  'cancel'
])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const confirmType = computed(() => {
  const typeMap = {
    warning: 'warning',
    success: 'primary',
    error: 'danger',
    info: 'primary'
  }
  return typeMap[props.type]
})

const iconComponent = computed(() => {
  const iconMap = {
    warning: WarningFilled,
    success: CircleCheckFilled,
    error: CircleCloseFilled,
    info: InfoFilled
  }
  return iconMap[props.type]
})

const handleClose = () => {
  emit('close')
}

const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
  visible.value = false
}
</script>

<style scoped>
.confirm-content {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 10px 0;
}

.confirm-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.confirm-icon.icon-warning {
  background: #fdf6ec;
  color: #e6a23c;
}

.confirm-icon.icon-success {
  background: #f0f9eb;
  color: #67c23a;
}

.confirm-icon.icon-error {
  background: #fef0f0;
  color: #f56c6c;
}

.confirm-icon.icon-info {
  background: #ecf5ff;
  color: #409eff;
}

.confirm-message {
  flex: 1;
}

.message-title {
  margin: 0 0 8px;
  font-size: 16px;
  color: #303133;
  line-height: 1.5;
}

.message-description {
  margin: 0;
  font-size: 14px;
  color: #909399;
  line-height: 1.5;
}
</style>
