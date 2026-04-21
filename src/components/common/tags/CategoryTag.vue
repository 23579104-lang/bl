<template>
  <div class="category-tag" :class="[`category-${category}`]">
    <el-icon v-if="showIcon" class="category-icon">
      <component :is="iconComponent" />
    </el-icon>
    <span class="category-text">{{ displayText }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { DataAnalysis, Document, Connection, TrendCharts, Money, Sunny, Truck, Building, Film, Iphone, Wallet, Cloudy } from '@element-plus/icons-vue'

const props = defineProps({
  category: {
    type: String,
    required: true
  },
  text: String,
  showIcon: {
    type: Boolean,
    default: true
  }
})

const categoryMap = {
  '地质数据': { text: '地质数据', icon: DataAnalysis, color: '#667eea' },
  '金融数据': { text: '金融数据', icon: Wallet, color: '#f56c6c' },
  '医疗数据': { text: '医疗数据', icon: Document, color: '#e6a23c' },
  '气象数据': { text: '气象数据', icon: Sunny, color: '#409eff' },
  '物流数据': { text: '物流数据', icon: Truck, color: '#67c23a' },
  '制造数据': { text: '制造数据', icon: Connection, color: '#909399' },
  '财务数据': { text: '财务数据', icon: Money, color: '#f56c6c' },
  '能源数据': { text: '能源数据', icon: TrendCharts, color: '#e6a23c' },
  '企业数据': { text: '企业数据', icon: Building, color: '#909399' },
  '交通数据': { text: '交通数据', icon: Truck, color: '#67c23a' },
  '影像数据': { text: '影像数据', icon: Film, color: '#b37feb' },
  '商业数据': { text: '商业数据', icon: Iphone, color: '#409eff' },
  '农业数据': { text: '农业数据', icon: Sunny, color: '#67c23a' },
  '工业数据': { text: '工业数据', icon: Connection, color: '#909399' }
}

const displayText = computed(() => {
  if (props.text) return props.text
  return categoryMap[props.category]?.text || props.category
})

const iconComponent = computed(() => {
  return categoryMap[props.category]?.icon || Document
})
</script>

<style scoped>
.category-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  background: #f0f2f5;
  color: #606266;
}

.category-icon {
  font-size: 12px;
}

.category-geological,
.category-地质数据 {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.category-finance,
.category-金融数据,
.category-financial,
.category-财务数据 {
  background: rgba(245, 108, 108, 0.1);
  color: #f56c6c;
}

.category-medical,
.category-医疗数据 {
  background: rgba(230, 162, 60, 0.1);
  color: #e6a23c;
}

.category-weather,
.category-气象数据 {
  background: rgba(64, 158, 255, 0.1);
  color: #409eff;
}

.category-logistics,
.category-物流数据,
.category-transport,
.category-交通数据 {
  background: rgba(103, 194, 58, 0.1);
  color: #67c23a;
}

.category-manufacturing,
.category-制造数据,
.category-industrial,
.category-工业数据 {
  background: rgba(144, 147, 153, 0.1);
  color: #909399;
}

.category-energy,
.category-能源数据 {
  background: rgba(230, 162, 60, 0.1);
  color: #e6a23c;
}

.category-image,
.category-影像数据 {
  background: rgba(179, 127, 235, 0.1);
  color: #b37feb;
}

.category-business,
.category-商业数据 {
  background: rgba(64, 158, 255, 0.1);
  color: #409eff;
}

.category-agriculture,
.category-农业数据 {
  background: rgba(103, 194, 58, 0.1);
  color: #67c23a;
}
</style>
