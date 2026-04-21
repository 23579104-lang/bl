/**
 * 可信计算任务相关枚举常量
 * 包含计算任务状态、算法类型、引擎类型等
 */

/**
 * 可信计算任务状态枚举
 */
export const COMPUTE_TASK_STATUS = {
  PENDING: 'pending',     // 等待中
  RUNNING: 'running',     // 运行中
  DONE: 'done',           // 已完成
  FAILED: 'failed',       // 失败
  STOPPED: 'stopped'      // 已停止
}

/**
 * 计算任务状态显示名称映射
 */
export const COMPUTE_TASK_STATUS_NAMES = {
  [COMPUTE_TASK_STATUS.PENDING]: '等待中',
  [COMPUTE_TASK_STATUS.RUNNING]: '运行中',
  [COMPUTE_TASK_STATUS.DONE]: '已完成',
  [COMPUTE_TASK_STATUS.FAILED]: '失败',
  [COMPUTE_TASK_STATUS.STOPPED]: '已停止'
}

/**
 * 计算任务状态类型（用于UI展示）
 */
export const COMPUTE_STATUS_TYPE = {
  NORMAL: 'normal',     // 正常状态
  WARN: 'warn',         // 警告状态
  FAILED: 'failed'      // 失败状态
}

/**
 * 计算算法类型枚举
 */
export const COMPUTE_ALGORITHM = {
  FEDERATED_LEARNING: '联邦学习',     // 联邦学习
  JOINT_MODELING: '联合建模',        // 联合建模
  JOINT_STATISTICS: '联合统计',      // 联合统计
  TIME_SERIES_PREDICTION: '时序预测', // 时序预测
  PRIVACY_COMPUTING: '隐私计算',     // 隐私计算
  SECURE_MULTIPARTY: '安全多方计算'   // 安全多方计算
}

/**
 * 计算引擎类型枚举
 */
export const COMPUTE_ENGINE = {
  FEDERATED_LEARNING_FL: '联邦学习 FL',
  TEE: 'TEE 可信执行环境',
  SECURE_MPC: '安全多方计算 MPC',
  HOMOMORPHIC: '同态加密 HE',
  FEDERAL_ANALYSIS: '联邦分析 FA'
}

/**
 * 计算场景类型枚举
 */
export const COMPUTE_SCENARIO = {
  NORMAL: 'normal',     // 正常场景
  WARN: 'warn',         // 警告场景
  FAILED: 'failed'      // 失败场景
}

/**
 * 计算节点区域枚举
 */
export const COMPUTE_NODE_REGION = {
  EAST_CHINA: '华东',
  SOUTH_CHINA: '华南',
  NORTH_CHINA: '华北',
  CENTRAL_CHINA: '华中',
  WEST_CHINA: '西部',
  NORTHEAST_CHINA: '东北'
}

/**
 * 计算任务类型（行业领域）
 */
export const COMPUTE_DOMAIN = {
  ENERGY_POWER: '能源电力',
  MEDICAL_HEALTH: '医疗健康',
  FINANCIAL_TECH: '金融科技',
  SMART_CITY: '智慧城市',
  SMART_MANUFACTURING: '智能制造',
  RETAIL_ECOMMERCE: '零售电商',
  TRANSPORT_LOGISTICS: '交通物流',
  AGRICULTURAL_TECH: '农业科技'
}

/**
 * 日志类型枚举
 */
export const LOG_TYPE = {
  INFO: 'info',       // 信息
  WARN: 'warn',       // 警告
  ERROR: 'error',    // 错误
  SUCCESS: 'success'  // 成功
}

/**
 * 日志类型显示名称
 */
export const LOG_TYPE_NAMES = {
  [LOG_TYPE.INFO]: '信息',
  [LOG_TYPE.WARN]: '警告',
  [LOG_TYPE.ERROR]: '错误',
  [LOG_TYPE.SUCCESS]: '成功'
}
