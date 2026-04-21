/**
 * 工作台与系统视图索引
 * 包含数字资产工作台首页、区块链存证、系统设置等相关视图
 *
 * 功能模块:
 * - 仪表盘/首页
 * - 区块链存证
 * - 监控中心
 * - 计费统计
 * - 系统设置
 * - 我的数据
 * - 交易市场
 */

// 仪表盘
export { default as DashboardView } from './DashboardView.vue'

// 区块链存证
export { default as BlockchainView } from './BlockchainView.vue'

// 监控中心
export { default as MonitorView } from './MonitorView.vue'

// 计费统计
export { default as BillingView } from './BillingView.vue'

// 系统设置
export { default as SystemView } from './SystemView.vue'

// 任务管理
export { default as ComputeView } from './ComputeView.vue'

// 任务详情
export { default as TaskDetailView } from './TaskDetailView.vue'

// 我的数据
export { default as MyDataView } from './MyDataView.vue'

// 交易市场
export { default as MarketplaceView } from './MarketplaceView.vue'
