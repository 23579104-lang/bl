/**
 * 种子数据初始化入口
 * 用于开发环境初始化演示数据
 */
import { boraAssetsSeed, generateProcessingStepsSeed, boraOperationLogsSeed, boraAuditLogsSeed } from './seed/boraSeed.js'
import { podaProductsSeed } from './seed/podaSeed.js'
import { sodaFinanceAssetsSeed } from './seed/sodaSeed.js'
import { computeTasksSeed } from './seed/computeSeed.js'

/**
 * 初始化所有种子数据
 * @param {Dexie} db - 数据库实例
 */
export async function initializeSeedData(db) {
  const existingCount = await db.dataAssets.count()
  if (existingCount > 0) {
    console.log('数据库已有数据，跳过种子数据初始化')
    return
  }

  console.log('正在初始化种子数据...')

  try {
    // ===== 1. BORA 资产链管中心数据 =====
    const assetIds = await db.dataAssets.bulkAdd(boraAssetsSeed, { allKeys: true })
    console.log(`BORA 资产: ${assetIds.length} 条`)

    // 生成处理步骤
    const processingSteps = generateProcessingStepsSeed(assetIds)
    await db.processingSteps.bulkAdd(processingSteps)
    console.log(`BORA 处理步骤: ${processingSteps.length} 条`)

    // 操作日志
    const operationLogs = boraOperationLogsSeed.map((log, index) => ({
      ...log,
      assetId: assetIds[Math.min(index, assetIds.length - 1)]
    }))
    await db.operationLogs.bulkAdd(operationLogs)
    console.log(`BORA 操作日志: ${operationLogs.length} 条`)

    // 审计日志
    const auditLogs = boraAuditLogsSeed.map((log, index) => ({
      ...log,
      targetId: assetIds[Math.min(index, assetIds.length - 1)]
    }))
    await db.auditLogs.bulkAdd(auditLogs)
    console.log(`BORA 审计日志: ${auditLogs.length} 条`)

    // ===== 2. PODA 资产权证中心数据 =====
    await db.podaProducts.bulkAdd(podaProductsSeed)
    console.log(`PODA 产品: ${podaProductsSeed.length} 条`)

    // ===== 3. SODA 资产金融中心数据 =====
    await db.sodaFinanceAssets.bulkAdd(sodaFinanceAssetsSeed)
    console.log(`SODA 金融资产: ${sodaFinanceAssetsSeed.length} 条`)

    // ===== 4. TDS 数据计算中心数据 =====
    await db.computeTasks.bulkAdd(computeTasksSeed)
    console.log(`计算任务: ${computeTasksSeed.length} 条`)

    console.log('种子数据初始化完成！')
  } catch (error) {
    console.error('种子数据初始化失败:', error)
    throw error
  }
}

/**
 * 清除所有数据（用于重置数据库）
 */
export async function clearAllData(db) {
  await Promise.all([
    db.dataAssets.clear(),
    db.processingSteps.clear(),
    db.tasks.clear(),
    db.taskSteps.clear(),
    db.desensitizationRules.clear(),
    db.desensitizationPolicies.clear(),
    db.destructionTasks.clear(),
    db.blockchainRecords.clear(),
    db.tokens.clear(),
    db.operationLogs.clear(),
    db.auditLogs.clear(),
    db.podaProducts.clear(),
    db.sodaFinanceAssets.clear(),
    db.tdsDataProducts.clear(),
    db.heldAssets.clear(),
    db.computeTasks.clear(),
    db.dataFlowLogs.clear()
  ])
}
