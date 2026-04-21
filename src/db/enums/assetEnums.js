/**
 * 资产相关枚举常量
 * 包含资产状态、处理阶段、处理状态、任务状态、任务优先级等
 */

/**
 * 资产状态枚举
 */
export const ASSET_STATUS = {
  DRAFT: 'draft',           // 草稿
  PENDING: 'pending',       // 待审核
  APPROVED: 'approved',     // 已审核
  REJECTED: 'rejected',     // 已拒绝
  ACTIVE: 'active',         // 已上线
  OFFLINE: 'offline',       // 已下线
  ARCHIVED: 'archived'      // 已归档
}

/**
 * 资产状态显示名称映射
 */
export const ASSET_STATUS_NAMES = {
  [ASSET_STATUS.DRAFT]: '草稿',
  [ASSET_STATUS.PENDING]: '待审核',
  [ASSET_STATUS.APPROVED]: '已审核',
  [ASSET_STATUS.REJECTED]: '已拒绝',
  [ASSET_STATUS.ACTIVE]: '已上线',
  [ASSET_STATUS.OFFLINE]: '已下线',
  [ASSET_STATUS.ARCHIVED]: '已归档'
}

/**
 * 处理阶段枚举（对应BORA资产链管中心五阶段流水线）
 */
export const PROCESS_STAGE = {
  REGISTRATION: 'registration',     // 1. 数据登记（采集）
  GOVERNANCE: 'governance',         // 2. 数据治理
  DESENSITIZATION: 'desensitization', // 3. 数据脱敏
  BLOCKCHAIN: 'blockchain',         // 4. 区块链存证
  TOKENIZATION: 'tokenization'      // 5. 数字通证
}

/**
 * 处理阶段显示名称映射
 */
export const PROCESS_STAGE_NAMES = {
  [PROCESS_STAGE.REGISTRATION]: '数据采集',
  [PROCESS_STAGE.GOVERNANCE]: '数据治理',
  [PROCESS_STAGE.DESENSITIZATION]: '数据脱敏',
  [PROCESS_STAGE.BLOCKCHAIN]: '区块链存证',
  [PROCESS_STAGE.TOKENIZATION]: '数字通证'
}

/**
 * 处理状态枚举
 */
export const PROCESS_STATE = {
  PENDING: 'pending',     // 待处理
  PROCESSING: 'processing', // 处理中
  COMPLETED: 'completed',   // 已完成
  FAILED: 'failed',         // 失败
  SKIPPED: 'skipped'        // 已跳过
}

/**
 * 处理状态显示名称映射
 */
export const PROCESS_STATE_NAMES = {
  [PROCESS_STATE.PENDING]: '待处理',
  [PROCESS_STATE.PROCESSING]: '处理中',
  [PROCESS_STATE.COMPLETED]: '已完成',
  [PROCESS_STATE.FAILED]: '失败',
  [PROCESS_STATE.SKIPPED]: '已跳过'
}

/**
 * 任务状态枚举
 */
export const TASK_STATUS = {
  PENDING: 'pending',       // 待处理
  IN_PROGRESS: 'in_progress', // 进行中
  COMPLETED: 'completed',     // 已完成
  CANCELLED: 'cancelled',     // 已取消
  FAILED: 'failed'            // 失败
}

/**
 * 任务状态显示名称映射
 */
export const TASK_STATUS_NAMES = {
  [TASK_STATUS.PENDING]: '待处理',
  [TASK_STATUS.IN_PROGRESS]: '进行中',
  [TASK_STATUS.COMPLETED]: '已完成',
  [TASK_STATUS.CANCELLED]: '已取消',
  [TASK_STATUS.FAILED]: '失败'
}

/**
 * 任务优先级枚举
 */
export const TASK_PRIORITY = {
  LOW: 0,      // 低
  MEDIUM: 1,   // 中
  HIGH: 2,     // 高
  URGENT: 3    // 紧急
}

/**
 * 任务优先级显示名称映射
 */
export const TASK_PRIORITY_NAMES = {
  [TASK_PRIORITY.LOW]: '低',
  [TASK_PRIORITY.MEDIUM]: '中',
  [TASK_PRIORITY.HIGH]: '高',
  [TASK_PRIORITY.URGENT]: '紧急'
}

/**
 * 数据敏感度等级枚举
 */
export const SENSITIVITY_LEVEL = {
  LOW: '低',      // 低敏感
  MEDIUM: '中',   // 中敏感
  HIGH: '高',     // 高敏感
  EXTREME: '极高' // 极高敏感
}

/**
 * 数据导入类型枚举
 */
export const IMPORT_TYPE = {
  FILE: 'file',           // 文件导入
  DATABASE: 'database',   // 数据库导入
  API: 'api',             // API导入
  IOT: 'iot'              // IoT设备导入
}

/**
 * 数据类型枚举
 */
export const DATA_TYPE = {
  STRUCTURED: '结构化数据',     // 结构化数据
  UNSTRUCTURED: '非结构化数据', // 非结构化数据
  API_DATA: 'API数据',         // API数据
  IOT_DATA: 'IoT数据'          // IoT数据
}
