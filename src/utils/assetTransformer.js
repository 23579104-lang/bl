/**
 * 数据转换工具模块
 * 将 Dexie 数据库记录转换为前端展示格式
 * 策略A: DB存纯业务数据，前端转换层补齐UI字段
 */

import { ASSET_STATUS, PROCESS_STAGE, PROCESS_STATE } from '@/db'

/**
 * 导入类型配置 - 包含图标和样式
 */
const IMPORT_TYPE_CONFIG = {
  file: {
    type: '文件接入',
    icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    iconBg: 'linear-gradient(135deg, #E8EDF3 0%, #D4DCE8 100%)'
  },
  database: {
    type: '数据库接入',
    icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    iconBg: 'linear-gradient(135deg, #EDE8F3 0%, #D8D0E8 100%)'
  },
  api: {
    type: 'API接入',
    icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    iconBg: 'linear-gradient(135deg, #F3EDE8 0%, #E8D8D0 100%)'
  },
  iot: {
    type: 'IoT接入',
    icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    iconBg: 'linear-gradient(135deg, #E8F3ED 0%, #D0E8D8 100%)'
  }
}

/**
 * 处理阶段到UI状态的映射
 */
const STAGE_TO_STATUS = {
  [PROCESS_STAGE.REGISTRATION]: { status: '已登记', statusType: 'done', statusIcon: '<polyline points="20 6 9 17 4 12"/>' },
  [PROCESS_STAGE.GOVERNANCE]: { status: '已治理', statusType: 'done', statusIcon: '<polyline points="20 6 9 17 4 12"/>' },
  [PROCESS_STAGE.DESENSITIZATION]: { status: '已脱敏', statusType: 'done', statusIcon: '<polyline points="20 6 9 17 4 12"/>' },
  [PROCESS_STAGE.BLOCKCHAIN]: { status: '已上链', statusType: 'done', statusIcon: '<polyline points="20 6 9 17 4 12"/>' },
  [PROCESS_STAGE.TOKENIZATION]: { status: '已通证', statusType: 'done', statusIcon: '<polyline points="20 6 9 17 4 12"/>' }
}

/**
 * 阶段中文名称映射
 */
const STAGE_NAME_MAP = {
  [PROCESS_STAGE.REGISTRATION]: '待登记',
  [PROCESS_STAGE.GOVERNANCE]: '治理中',
  [PROCESS_STAGE.DESENSITIZATION]: '待脱敏',
  [PROCESS_STAGE.BLOCKCHAIN]: '待上链',
  [PROCESS_STAGE.TOKENIZATION]: '待通证'
}

/**
 * 根据处理步骤计算当前状态
 */
const calculateStatusFromSteps = (processingSteps, currentStage) => {
  // 检查当前阶段的处理步骤
  const currentStep = processingSteps.find(s => s.stepType === currentStage)
  if (currentStep) {
    if (currentStep.state === PROCESS_STATE.COMPLETED) {
      // 已完成
      return {
        status: STAGE_TO_STATUS[currentStage]?.status || '已完成',
        statusType: 'done',
        statusIcon: '<polyline points="20 6 9 17 4 12"/>'
      }
    } else if (currentStep.state === PROCESS_STATE.PROCESSING) {
      // 处理中
      return {
        status: STAGE_NAME_MAP[currentStage] || '处理中',
        statusType: 'running',
        statusIcon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'
      }
    } else {
      // 待处理
      return {
        status: STAGE_NAME_MAP[currentStage] || '待处理',
        statusType: 'pending',
        statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'
      }
    }
  }
  
  // 如果没有处理步骤，根据阶段判断
  return {
    status: STAGE_NAME_MAP[currentStage] || '待处理',
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'
  }
}

/**
 * 将数据库记录转换为前端展示格式
 * @param {Object} dbAsset - Dexie 数据库记录
 * @param {Array} processingSteps - 关联的处理步骤（可选）
 * @returns {Object} 前端展示格式的资产对象
 */
export const transformDbAssetToViewAsset = (dbAsset, processingSteps = []) => {
  const importConfig = IMPORT_TYPE_CONFIG[dbAsset.importType] || IMPORT_TYPE_CONFIG.file
  // 根据处理步骤动态计算状态
  const stageConfig = calculateStatusFromSteps(processingSteps, dbAsset.stage)

  // 格式化时间
  const createTime = dbAsset.createdAt instanceof Date
    ? formatDate(dbAsset.createdAt)
    : dbAsset.createdAt

  // 构建前端格式的 steps
  const steps = processingSteps.length > 0
    ? processingSteps.map(step => ({
        stepType: step.stepType,
        state: step.state === PROCESS_STATE.COMPLETED ? 'completed' : step.state === PROCESS_STATE.PROCESSING ? 'processing' : 'pending',
        progress: step.progress || 0
      }))
    : buildDefaultSteps(dbAsset.stage)

  // 构建 detail 对象
  const detail = {
    tableInfo: {
      columns: dbAsset.fields || 0,
      rows: dbAsset.rows || 0,
      size: dbAsset.size || '0'
    },
    qualityScore: dbAsset.qualityScore || 0,
    governanceRecords: [],
    authRecords: []
  }

  return {
    // 数据库原始字段
    id: String(dbAsset.id),
    assetId: dbAsset.assetId || String(dbAsset.id),
    name: dbAsset.name,
    type: dbAsset.type,
    importType: dbAsset.importType,
    provider: dbAsset.provider,
    size: dbAsset.size,
    sensitivity: dbAsset.sensitivity,
    category: dbAsset.category,
    fields: dbAsset.fields,
    rows: dbAsset.rows,
    updateCycle: dbAsset.updateCycle,
    description: dbAsset.description,
    qualityScore: dbAsset.qualityScore,
    status: dbAsset.status,
    stage: dbAsset.stage,
    isUserCreated: dbAsset.isUserCreated !== false, // 默认为用户创建
    createdAt: dbAsset.createdAt,
    updatedAt: dbAsset.updatedAt,

    // UI展示字段（由转换函数补齐）
    statusType: stageConfig.statusType,
    statusIcon: stageConfig.statusIcon,
    icon: importConfig.icon,
    iconBg: importConfig.iconBg,
    createTime: createTime,

    // 阶段处理进度
    steps: steps,

    // 详情对象
    detail: detail,

    // 数据库关联ID（用于删除等操作）
    dbId: dbAsset.id
  }
}

/**
 * 根据阶段构建默认的 steps 数组
 */
const buildDefaultSteps = (currentStage) => {
  const stageOrder = [
    PROCESS_STAGE.REGISTRATION,
    PROCESS_STAGE.GOVERNANCE,
    PROCESS_STAGE.DESENSITIZATION,
    PROCESS_STAGE.BLOCKCHAIN,
    PROCESS_STAGE.TOKENIZATION
  ]

  const currentIndex = stageOrder.indexOf(currentStage)

  return stageOrder.map((stage, index) => ({
    stepType: stage,
    state: index < currentIndex ? 'completed' : index === currentIndex ? 'completed' : 'pending',
    progress: index < currentIndex ? 100 : index === currentIndex ? 100 : 0
  }))
}

/**
 * 格式化日期为字符串
 */
const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/**
 * 将创建表单数据转换为数据库格式
 * @param {Object} formData - 表单数据
 * @param {number} newDbId - 新创建的数据库ID
 * @returns {Object} 转换后的资产对象
 */
export const transformFormToDbAsset = (formData, newDbId) => {
  return {
    ...formData,
    id: newDbId,
    assetId: formData.assetId || String(newDbId),
    isUserCreated: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
}

export default {
  transformDbAssetToViewAsset,
  transformFormToDbAsset
}
