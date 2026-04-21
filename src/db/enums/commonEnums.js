/**
 * 通用枚举常量
 * 包含系统级枚举和通用状态定义
 */

/**
 * 通用状态枚举
 */
export const COMMON_STATUS = {
  ENABLED: 'enabled',     // 启用
  DISABLED: 'disabled',   // 禁用
  DELETED: 'deleted'      // 已删除
}

/**
 * 通用状态显示名称
 */
export const COMMON_STATUS_NAMES = {
  [COMMON_STATUS.ENABLED]: '启用',
  [COMMON_STATUS.DISABLED]: '禁用',
  [COMMON_STATUS.DELETED]: '已删除'
}

/**
 * 操作结果枚举
 */
export const OPERATION_RESULT = {
  SUCCESS: 'success',
  FAILED: 'failed',
  PARTIAL: 'partial'
}

/**
 * 风险等级枚举
 */
export const RISK_LEVEL = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  EXTREME: 'extreme'
}

/**
 * 风险等级显示名称
 */
export const RISK_LEVEL_NAMES = {
  [RISK_LEVEL.LOW]: '低风险',
  [RISK_LEVEL.MEDIUM]: '中等风险',
  [RISK_LEVEL.HIGH]: '高风险',
  [RISK_LEVEL.EXTREME]: '极高风险'
}

/**
 * 模块类型枚举
 */
export const MODULE_TYPE = {
  BORA: 'BORA',           // 资产链管中心
  PODA: 'PODA',           // 资产权证中心
  SODA: 'SODA',           // 资产金融中心
  TDS: 'TDS',             // 数据计算中心
  SYSTEM: 'SYSTEM'        // 系统管理
}

/**
 * 模块类型显示名称
 */
export const MODULE_TYPE_NAMES = {
  [MODULE_TYPE.BORA]: 'BORA资产链管中心',
  [MODULE_TYPE.PODA]: 'PODA资产权证中心',
  [MODULE_TYPE.SODA]: 'SODA资产金融中心',
  [MODULE_TYPE.TDS]: 'TDS数据计算中心',
  [MODULE_TYPE.SYSTEM]: '系统管理'
}

/**
 * 数据流转方向枚举
 */
export const DATA_FLOW_DIRECTION = {
  BORA_TO_PODA: 'bora_to_poda',     // BORA -> PODA
  BORA_TO_TDS: 'bora_to_tds',       // BORA -> TDS
  PODA_TO_SODA: 'poda_to_soda',     // PODA -> SODA
  PODA_TO_TDS: 'poda_to_tds',       // PODA -> TDS
  SODA_TO_TDS: 'soda_to_tds'        // SODA -> TDS
}

/**
 * 流转动作枚举
 */
export const FLOW_ACTION = {
  TRANSFER: 'transfer',     // 流转
  RECEIVE: 'receive',       // 接收
  REJECT: 'reject',         // 退回
  ARCHIVE: 'archive'        // 归档
}

/**
 * 流转动作显示名称
 */
export const FLOW_ACTION_NAMES = {
  [FLOW_ACTION.TRANSFER]: '流转',
  [FLOW_ACTION.RECEIVE]: '接收',
  [FLOW_ACTION.REJECT]: '退回',
  [FLOW_ACTION.ARCHIVE]: '归档'
}
