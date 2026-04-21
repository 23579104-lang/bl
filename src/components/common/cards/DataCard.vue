<template>
  <div class="data-card" :class="{ 'is-clickable': clickable }" @click="handleClick">
    <div class="card-header">
      <div class="card-icon-wrapper" :style="{ background: iconBg }">
        <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <component :is="iconPath" />
        </svg>
      </div>
      <div class="card-actions" v-if="showActions">
        <el-dropdown trigger="click" @command="handleCommand">
          <el-button text circle size="small">
            <el-icon><MoreFilled /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <slot name="menu-items"></slot>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <div class="card-body">
      <h3 class="card-title">{{ title }}</h3>
      <p v-if="description" class="card-description">{{ description }}</p>
    </div>

    <div class="card-meta">
      <div class="meta-item">
        <el-icon><Clock /></el-icon>
        <span>{{ formattedTime }}</span>
      </div>
      <StatusTag v-if="status" :status="status" :status-map="statusMap" />
    </div>

    <slot name="footer"></slot>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { MoreFilled, Clock } from '@element-plus/icons-vue'
import StatusTag from '../tags/StatusTag.vue'

const props = defineProps({
  id: [Number, String],
  title: {
    type: String,
    required: true
  },
  description: String,
  icon: {
    type: String,
    default: 'database'
  },
  iconBg: {
    type: String,
    default: 'linear-gradient(135deg, #409eff 0%, #337ecc 100%)'
  },
  status: String,
  statusMap: {
    type: Object,
    default: () => ({})
  },
  time: [Date, String],
  clickable: {
    type: Boolean,
    default: true
  },
  showActions: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click', 'command'])

const iconPath = computed(() => {
  const icons = {
    database: 'path d="M12 2C6.48 2 2 4.24 2 7v10c0 2.76 4.48 5 10 5s10-2.24 10-5V7c0-2.76-4.48-5-10-5z"',
    file: 'path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8"',
    chart: 'path d="M18 20V10 M12 20V4 M6 20v-6"',
    lock: 'path d="M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z M7 11V7a5 5 0 0 1 10 0v4"',
    compute: 'path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"'
  }
  return icons[props.icon] || icons.database
})

const formattedTime = computed(() => {
  if (!props.time) return ''
  const date = props.time instanceof Date ? props.time : new Date(props.time)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
})

const handleClick = () => {
  if (props.clickable) {
    emit('click', props.id)
  }
}

const handleCommand = (command) => {
  emit('command', command, props.id)
}
</script>

<style scoped>
.data-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.data-card.is-clickable {
  cursor: pointer;
}

.data-card.is-clickable:hover {
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.card-icon-wrapper {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-icon {
  width: 24px;
  height: 24px;
  color: #fff;
}

.card-body {
  margin-bottom: 12px;
}

.card-title {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  line-height: 1.4;
}

.card-description {
  margin: 0;
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #909399;
}
</style>
