/**
 * BORA 资产链管中心视图索引
 * 包含数据资产管理全流程相关视图
 *
 * 功能模块:
 * - 资产总览
 * - 数据可视化大屏
 * - 数据接入/导入
 * - 数据治理
 * - 数据脱敏
 * - 生命周期管理
 * - 合规审计
 * - 资产详情
 */

// 资产总览
export { default as DataCenterView } from './DataCenterView.vue'

// 数据可视化大屏
export { default as DataCenterDatavView } from './DataCenterDatavView.vue'

// 数据接入
export { default as DataImportView } from './DataImportView.vue'

// 数据治理
export { default as DataGovernanceView } from './DataGovernanceView.vue'

// 数据脱敏
export { default as DesensitizeCenterView } from './DesensitizeCenterView.vue'

// 生命周期管理
export { default as DestructionCenterView } from './DestructionCenterView.vue'

// 合规审计
export { default as ComplianceAuditView } from './ComplianceAuditView.vue'

// 资产详情
export { default as AssetDetailView } from './AssetDetailView.vue'
