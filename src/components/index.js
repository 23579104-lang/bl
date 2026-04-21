/**
 * 公共组件分类索引
 * 提供统一的组件导入入口
 *
 * 使用方式:
 * import DataCard from '@/components/common/cards/DataCard.vue'
 * import StatusTag from '@/components/common/tags/StatusTag.vue'
 */

// ===== 通用/基础组件 =====
// 页面头部
export { default as DetailPageHeader } from './DetailPageHeader.vue'

// ===== 卡片组件 =====
export { default as DataCard } from './cards/DataCard.vue'
export { default as StatCard } from './cards/StatCard.vue'
export { default as AssetCard } from './cards/AssetCard.vue'

// ===== 标签组件 =====
export { default as StatusTag } from './tags/StatusTag.vue'
export { default as CategoryTag } from './tags/CategoryTag.vue'

// ===== 按钮组件 =====
// 基础按钮扩展
export { default as ActionButton } from './buttons/ActionButton.vue'
export { default as IconButton } from './buttons/IconButton.vue'

// ===== 搜索筛选组件 =====
export { default as SearchBar } from './search/SearchBar.vue'
export { default as FilterPanel } from './search/FilterPanel.vue'
export { default as AdvancedSearch } from './search/AdvancedSearch.vue'

// ===== 弹窗/对话框组件 =====
export { default as ConfirmDialog } from './dialogs/ConfirmDialog.vue'
export { default as FormDialog } from './dialogs/FormDialog.vue'
export { default as DetailDrawer } from './dialogs/DetailDrawer.vue'

// ===== 表格组件 =====
export { default as DataTable } from './tables/DataTable.vue'
export { default as Pagination } from './tables/Pagination.vue'

// ===== 图表组件 =====
export { default as ProgressChart } from './charts/ProgressChart.vue'
export { default as StatusPieChart } from './charts/StatusPieChart.vue'

// ===== 数据导入组件 =====
export { default as DataUploadPanel } from '../DataImport/DataUploadPanel.vue'

// ===== 数据质量组件 =====
export { default as DataQualityChecker } from '../DataQuality/DataQualityChecker.vue'

// ===== 生命周期管理组件 =====
export { default as DestructionTaskManager } from '../Destruction/DestructionTaskManager.vue'

// ===== 调试组件 =====
export { default as DebugPanel } from '../debug/DebugPanel.vue'
