/**
 * SODA 资产金融中心相关枚举常量
 * 包含SODA金融资产状态、信用评级等
 */

/**
 * SODA资产金融中心状态枚举
 */
export const SODA_STATUS = {
  PENDING_RATING: 'pendingRating', // 待评级
  RATING: 'rating',                // 评级中
  FINANCE_READY: 'financeReady',   // 可金融化(AAA/AA/A/BBB)
  TRADE_ONLY: 'tradeOnly'          // 仅可交易(BB及以下)
}

/**
 * SODA状态显示名称映射
 */
export const SODA_STATUS_NAMES = {
  [SODA_STATUS.PENDING_RATING]: '待评级',
  [SODA_STATUS.RATING]: '评级中',
  [SODA_STATUS.FINANCE_READY]: '可金融化',
  [SODA_STATUS.TRADE_ONLY]: '仅可交易'
}

/**
 * 信用评级等级枚举
 */
export const RATING_LEVEL = {
  AAA: 'AAA',  // 极高质量
  AA: 'AA',    // 高质量
  A: 'A',      // 良好
  BBB: 'BBB',  // 中等
  BB: 'BB',    // 投机性
  B: 'B',      // 高度投机
  CCC: 'CCC',  // 极高风险
  CC: 'CC',    // 极度投机
  C: 'C',      // 最低等级
  D: 'D'       // 违约
}

/**
 * 信用评级分组
 */
export const RATING_GROUP = {
  INVESTMENT_GRADE: 'investment',    // 投资级 (AAA-BBB)
  SPECULATIVE_GRADE: 'speculative'   // 投机级 (BB及以下)
}

/**
 * 金融化应用状态
 */
export const FINANCE_STATE = {
  PENDING: 'pending',     // 待处理
  PROCESSING: 'processing', // 进行中
  COMPLETED: 'completed',   // 已完成
  FAILED: 'failed'         // 失败
}

/**
 * 金融化应用状态显示名称
 */
export const FINANCE_STATE_NAMES = {
  [FINANCE_STATE.PENDING]: '待处理',
  [FINANCE_STATE.PROCESSING]: '进行中',
  [FINANCE_STATE.COMPLETED]: '已完成',
  [FINANCE_STATE.FAILED]: '失败'
}

/**
 * 金融化应用类型
 */
export const FINANCE_APP_TYPE = {
  TABLE_ENTRY: '入表管理',     // 入表管理
  PLEDGE: '质押融资',          // 质押融资
  TRUST: '信托服务',          // 信托服务
  INSURANCE: '保险授信'       // 保险授信
}

/**
 * 金融机构类型
 */
export const RATING_AGENCY = {
  CHINA_CHENGXIN: '中诚信国际',
  CHINA_CHENGXIN_EN: 'China Chengxin International',
  ORIENT_CREDIT: '东方金诚',
  ORIENT_CREDIT_EN: 'Orient Credit',
  Lianhe_Rating: '联合资信',
  Lianhe_Rating_EN: 'Lianhe Credit Rating'
}
