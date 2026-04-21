<template>
  <div class="detail-page-header">
    <div class="header-left">
      <el-button
        :icon="ArrowLeft"
        text
        class="back-btn"
        @click="handleBack"
      />
      <div class="header-content">
        <h1 class="header-title">{{ title }}</h1>
        <div v-if="subtitle" class="header-subtitle">{{ subtitle }}</div>
      </div>
    </div>
    <div class="header-right">
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script setup>
import { ArrowLeft } from '@element-plus/icons-vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  backRoute: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['back'])

const handleBack = () => {
  if (props.backRoute) {
    router.push(props.backRoute)
  } else {
    window.history.back()
  }
  emit('back')
}
</script>

<style scoped>
.detail-page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.back-btn {
  font-size: 20px;
  color: #606266;
}

.back-btn:hover {
  color: #409eff;
}

.header-content {
  display: flex;
  flex-direction: column;
}

.header-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-subtitle {
  margin-top: 4px;
  font-size: 14px;
  color: #909399;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
