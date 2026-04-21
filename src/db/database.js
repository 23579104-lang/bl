/**
 * Dexie.js 数据库配置文件
 * 定义所有数据表结构和索引
 */
import Dexie from 'dexie'

export const db = new Dexie('TDSPlatform')

// 资产状态枚举
export const ASSET_STATUS = {
  DRAFT: 'draft',           // 草稿
  PENDING: 'pending',       // 待审核
  APPROVED: 'approved',     // 已审核
  REJECTED: 'rejected',     // 已拒绝
  ACTIVE: 'active',         // 已上线
  OFFLINE: 'offline',       // 已下线
  ARCHIVED: 'archived'      // 已归档
}

// 处理阶段枚举（对应BORA资产链管中心五阶段流水线）
export const PROCESS_STAGE = {
  COLLECTION: 'collection',       // 1. 数据采集
  QUALITY_CHECK: 'quality_check', // 2. 质量检测
  GOVERNANCE: 'governance',       // 3. 数据治理
  ANNOTATION: 'annotation',       // 4. 数据标注
  TOKENIZATION: 'tokenization'     // 5. 数字通证
}

// 处理阶段显示名称映射
export const PROCESS_STAGE_NAMES = {
  collection: '数据采集',
  quality_check: '质量检测',
  governance: '数据治理',
  annotation: '数据标注',
  tokenization: '数字通证'
}

// 处理状态枚举
export const PROCESS_STATE = {
  PENDING: 'pending',     // 待处理
  PROCESSING: 'processing', // 处理中
  COMPLETED: 'completed',   // 已完成
  FAILED: 'failed',         // 失败
  SKIPPED: 'skipped'        // 已跳过
}

// 任务状态枚举
export const TASK_STATUS = {
  PENDING: 'pending',       // 待处理
  IN_PROGRESS: 'in_progress', // 进行中
  COMPLETED: 'completed',     // 已完成
  CANCELLED: 'cancelled',     // 已取消
  FAILED: 'failed'            // 失败
}

// 任务优先级枚举
export const TASK_PRIORITY = {
  LOW: 0,      // 低
  MEDIUM: 1,   // 中
  HIGH: 2,     // 高
  URGENT: 3    // 紧急
}

// PODA资产权证中心状态枚举
export const PODA_STATUS = {
  UNREGISTERED: 'unregistered',    // 未登记
  REGISTERING: 'registering',      // 登记中
  CERTIFYING: 'certifying',        // 共证中
  PENDING_LIST: 'pendingList',     // 待挂牌
  LISTED: 'listed'                 // 已挂牌
}

// SODA资产金融中心状态枚举
export const SODA_STATUS = {
  PENDING_RATING: 'pendingRating', // 待评级
  RATING: 'rating',                // 评级中
  FINANCE_READY: 'financeReady',   // 可金融化(AAA/AA/A/BBB)
  TRADE_ONLY: 'tradeOnly'          // 仅可交易(BB及以下)
}

// 可信计算任务状态枚举
export const COMPUTE_TASK_STATUS = {
  PENDING: 'pending',     // 等待中
  RUNNING: 'running',     // 运行中
  DONE: 'done',           // 已完成
  FAILED: 'failed',       // 失败
  STOPPED: 'stopped'      // 已停止
}

// 定义数据库版本和表结构
// v4: 旧版schema（包含错误地将复杂字段声明为索引）
db.version(4).stores({
  dataAssets: '++id, name, status, stage, provider, category, type, sensitivity, importType, assetId, createdAt, updatedAt',
  processingSteps: '++id, assetId, stepType, state, progress, startedAt, completedAt',
  tasks: '++id, assetId, type, status, creator, priority, createdAt, completedAt',
  taskSteps: '++id, taskId, stepName, status, order',
  desensitizationRules: '++id, name, fieldType, description, status, createdAt',
  desensitizationPolicies: '++id, name, ruleIds, scope, status, createdAt',
  destructionTasks: '++id, assetId, reason, status, applicant, approver, createdAt, executedAt',
  blockchainRecords: '++id, assetId, txHash, blockHeight, dataHash, createdAt',
  tokens: '++id, assetId, tokenId, tokenStandard, amount, status, mintedAt',
  operationLogs: '++id, userId, assetId, action, module, details, createdAt',
  auditLogs: '++id, operator, targetId, operation, result, riskLevel, details, createdAt',
  podaProducts: '++id, sourceAssetId, name, tokenId, category, dataSize, status, valuation, completedCert, totalCert, certItems, flowSteps, registerInfo, sourceMeta, createdAt, updatedAt',
  sodaFinanceAssets: '++id, sourceProductId, assetName, assetId, category, dataSize, status, ratingLevel, ratingScore, ratingAgency, ratingResult, financeStates, flowSteps, createdAt, updatedAt',
  tdsDataProducts: '++id, sourceProductId, name, company, category, scenes, description, price, createdAt',
  heldAssets: '++id, sourceAssetId, name, size, type, icon, iconBg, status, createdAt',
  computeTasks: '++id, name, status, statusType, computeType, algorithm, engine, node, contract, progress, icon, iconBg, assets, selectedAssetIds, logs, errorMsg, tokenMintTime, scenarioType, simulationPhase, createdAt, updatedAt',
  dataFlowLogs: '++id, fromModule, toModule, sourceId, targetId, action, createdAt'
})

// v5: 修复schema——移除复杂对象/数组的索引声明，避免IndexedDB存储异常
db.version(5).stores({
  // 数据资产表
  dataAssets: '++id, name, status, stage, provider, category, type, sensitivity, importType, assetId, createdAt, updatedAt',
  
  // 处理步骤表（关联资产，展示五阶段处理进度）
  processingSteps: '++id, assetId, stepType, state, progress, startedAt, completedAt',
  
  // 任务表
  tasks: '++id, assetId, type, status, creator, priority, createdAt, completedAt',
  
  // 任务步骤表
  taskSteps: '++id, taskId, stepName, status, order',
  
  // 脱敏规则表
  desensitizationRules: '++id, name, fieldType, description, status, createdAt',
  
  // 脱敏策略表
  desensitizationPolicies: '++id, name, ruleIds, scope, status, createdAt',
  
  // 销毁任务表
  destructionTasks: '++id, assetId, reason, status, applicant, approver, createdAt, executedAt',
  
  // 区块链存证表
  blockchainRecords: '++id, assetId, txHash, blockHeight, dataHash, createdAt',
  
  // 数据通证表
  tokens: '++id, assetId, tokenId, tokenStandard, amount, status, mintedAt',
  
  // 操作日志表
  operationLogs: '++id, userId, assetId, action, module, details, createdAt',
  
  // 审计日志表
  auditLogs: '++id, operator, targetId, operation, result, riskLevel, details, createdAt',

  // ========== 跨中心流转相关表 ==========

  // PODA资产权证中心表（接收BORA通证完成的资产）
  // 注意：certItems/flowSteps/registerInfo/sourceMeta 是复杂对象/数组，只存储不建索引
  podaProducts: '++id, sourceAssetId, name, tokenId, category, status, valuation, createdAt, updatedAt',

  // SODA资产金融中心表（接收PODA挂牌完成的资产）
  // 注意：financeStates/flowSteps 是复杂对象/数组，只存储不建索引
  sodaFinanceAssets: '++id, sourceProductId, assetName, assetId, category, status, ratingLevel, createdAt, updatedAt',

  // TDS数据计算中心-产品市场表（接收PODA发布的市场产品）
  tdsDataProducts: '++id, sourceProductId, name, company, category, scenes, description, price, createdAt',

  // 我持有的资产表（接收BORA通证完成的资产）
  heldAssets: '++id, sourceAssetId, name, size, type, icon, iconBg, status, createdAt',

  // 可信计算任务表
  // 注意：assets/selectedAssetIds/logs/icon/iconBg/errorMsg/tokenMintTime 是复杂对象/数组，只存储不建索引
  computeTasks: '++id, name, status, statusType, computeType, algorithm, engine, scenarioType, createdAt, updatedAt',

  // 数据流转日志表（记录所有流转操作）
  dataFlowLogs: '++id, fromModule, toModule, sourceId, targetId, action, details, createdAt'
})

export default db
