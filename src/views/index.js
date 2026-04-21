/**
 * 视图组件分类索引
 * 按导航菜单分类，提供统一的视图导入入口
 *
 * 使用方式:
 * import DataCenterView from '@/views/bora/DataCenterView.vue'
 * import AssetTradingView from '@/views/poda/AssetTradingView.vue'
 */

// ===== BORA 资产链管中心 =====
export { default as DataCenterView } from './bora/DataCenterView.vue'
export { default as DataCenterDatavView } from './bora/DataCenterDatavView.vue'
export { default as DataImportView } from './bora/DataImportView.vue'
export { default as DataGovernanceView } from './bora/DataGovernanceView.vue'
export { default as DesensitizeCenterView } from './bora/DesensitizeCenterView.vue'
export { default as DestructionCenterView } from './bora/DestructionCenterView.vue'
export { default as ComplianceAuditView } from './bora/ComplianceAuditView.vue'
export { default as AssetDetailView } from './bora/AssetDetailView.vue'

// ===== PODA 资产权证中心 =====
export { default as AssetTradingView } from './poda/AssetTradingView.vue'
export { default as TradingProductDetailView } from './poda/TradingProductDetailView.vue'

// ===== SODA 资产金融中心 =====
export { default as AssetFinanceView } from './soda/AssetFinanceView.vue'
export { default as FinanceProductDetailView } from './soda/FinanceProductDetailView.vue'

// ===== TDS 数据计算中心 =====
export { default as DataComputeCenterLayout } from './tds/DataComputeCenterLayout.vue'
export { default as DataProductMarketView } from './tds/DataProductMarketView.vue'
export { default as DataComputeCenterView } from './tds/DataComputeCenterView.vue'
export { default as DataAssetManageView } from './tds/DataAssetManageView.vue'
export { default as DataProductDetailView } from './tds/DataProductDetailView.vue'
export { default as ComputeTaskDetailView } from './tds/ComputeTaskDetailView.vue'

// ===== 其他中心 =====
export { default as DataAuthView } from './auth/DataAuthView.vue'

// ===== 工作台与系统 =====
export { default as DashboardView } from './workspace/DashboardView.vue'
export { default as BlockchainView } from './workspace/BlockchainView.vue'
export { default as MonitorView } from './workspace/MonitorView.vue'
export { default as BillingView } from './workspace/BillingView.vue'
export { default as SystemView } from './workspace/SystemView.vue'
export { default as ComputeView } from './workspace/ComputeView.vue'
export { default as TaskDetailView } from './workspace/TaskDetailView.vue'
export { default as MyDataView } from './workspace/MyDataView.vue'
export { default as MarketplaceView } from './workspace/MarketplaceView.vue'
