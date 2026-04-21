/**
 * Dexie.js 数据库统一导出模块
 *
 * 使用方式:
 * import { db, assetRepo, initializeSeedData, ASSET_STATUS } from '@/db'
 *
 * 枚举导入示例:
 * import { ASSET_STATUS, PROCESS_STAGE } from '@/db/enums/assetEnums'
 * import { PODA_STATUS } from '@/db/enums/podaEnums'
 * import { SODA_STATUS } from '@/db/enums/sodaEnums'
 * import { COMPUTE_TASK_STATUS } from '@/db/enums/computeEnums'
 */

// 数据库实例
export { db } from './database.js'
export { default } from './database.js'

// 种子数据
export { initializeSeedData, clearAllData } from './seedData.js'

// 数据仓储层
export { assetRepo } from './repositories/assetRepo.js'
export { taskRepo } from './repositories/taskRepo.js'
export { auditRepo } from './repositories/auditRepo.js'

// ===== 枚举导出 =====

// 资产相关枚举
export {
  ASSET_STATUS,
  ASSET_STATUS_NAMES,
  PROCESS_STAGE,
  PROCESS_STAGE_NAMES,
  PROCESS_STATE,
  PROCESS_STATE_NAMES,
  TASK_STATUS,
  TASK_STATUS_NAMES,
  TASK_PRIORITY,
  TASK_PRIORITY_NAMES,
  SENSITIVITY_LEVEL,
  IMPORT_TYPE,
  DATA_TYPE
} from './enums/assetEnums.js'

// PODA 相关枚举
export {
  PODA_STATUS,
  PODA_STATUS_NAMES,
  CERT_ITEM_TYPE,
  CERT_ITEM_TYPE_NAMES,
  FLOW_STEP_STATE,
  FLOW_STEP_STATE_NAMES
} from './enums/podaEnums.js'

// SODA 相关枚举
export {
  SODA_STATUS,
  SODA_STATUS_NAMES,
  RATING_LEVEL,
  RATING_GROUP,
  FINANCE_STATE,
  FINANCE_STATE_NAMES,
  FINANCE_APP_TYPE,
  RATING_AGENCY
} from './enums/sodaEnums.js'

// 计算相关枚举
export {
  COMPUTE_TASK_STATUS,
  COMPUTE_TASK_STATUS_NAMES,
  COMPUTE_STATUS_TYPE,
  COMPUTE_ALGORITHM,
  COMPUTE_ENGINE,
  COMPUTE_SCENARIO,
  COMPUTE_NODE_REGION,
  COMPUTE_DOMAIN,
  LOG_TYPE,
  LOG_TYPE_NAMES
} from './enums/computeEnums.js'

// 通用枚举
export {
  COMMON_STATUS,
  COMMON_STATUS_NAMES,
  OPERATION_RESULT,
  RISK_LEVEL,
  RISK_LEVEL_NAMES,
  MODULE_TYPE,
  MODULE_TYPE_NAMES,
  DATA_FLOW_DIRECTION,
  FLOW_ACTION,
  FLOW_ACTION_NAMES
} from './enums/commonEnums.js'
