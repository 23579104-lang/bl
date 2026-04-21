/**
 * PODA 资产权证中心相关枚举常量
 * 包含PODA产品状态等
 */

/**
 * PODA资产权证中心状态枚举
 */
export const PODA_STATUS = {
  UNREGISTERED: 'unregistered',    // 未登记
  REGISTERING: 'registering',      // 登记中
  CERTIFYING: 'certifying',        // 共证中
  PENDING_LIST: 'pendingList',     // 待挂牌
  LISTED: 'listed'                 // 已挂牌
}

/**
 * PODA状态显示名称映射
 */
export const PODA_STATUS_NAMES = {
  [PODA_STATUS.UNREGISTERED]: '未登记',
  [PODA_STATUS.REGISTERING]: '登记中',
  [PODA_STATUS.CERTIFYING]: '共证中',
  [PODA_STATUS.PENDING_LIST]: '待挂牌',
  [PODA_STATUS.LISTED]: '已挂牌'
}

/**
 * PODA 认证项类型
 */
export const CERT_ITEM_TYPE = {
  FINANCIAL: 'financial',     // 财务审计
  COMPLIANCE: 'compliance',   // 合规审计
  SECURITY: 'security',       // 安全审计
  VALUATION: 'valuation'      // 价值评估
}

/**
 * PODA 认证项类型显示名称
 */
export const CERT_ITEM_TYPE_NAMES = {
  [CERT_ITEM_TYPE.FINANCIAL]: '财务审计',
  [CERT_ITEM_TYPE.COMPLIANCE]: '合规审计',
  [CERT_ITEM_TYPE.SECURITY]: '安全审计',
  [CERT_ITEM_TYPE.VALUATION]: '价值评估'
}

/**
 * PODA 流程步骤状态
 */
export const FLOW_STEP_STATE = {
  PENDING: 'pending',     // 待处理
  PROCESSING: 'processing', // 进行中
  COMPLETED: 'completed',   // 已完成
  FAILED: 'failed'         // 失败
}

/**
 * PODA 流程步骤状态显示名称
 */
export const FLOW_STEP_STATE_NAMES = {
  [FLOW_STEP_STATE.PENDING]: '待处理',
  [FLOW_STEP_STATE.PROCESSING]: '进行中',
  [FLOW_STEP_STATE.COMPLETED]: '已完成',
  [FLOW_STEP_STATE.FAILED]: '失败'
}
