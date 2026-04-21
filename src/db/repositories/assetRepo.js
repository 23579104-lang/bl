/**
 * 资产仓储层
 * 提供资产相关的数据操作
 */
import { db } from '../database.js'
import { ASSET_STATUS, PROCESS_STATE } from '../database.js'

class AssetRepository {
  /**
   * 获取所有资产（用于列表展示）
   */
  async getAll() {
    return await db.dataAssets.toArray()
  }

  /**
   * 获取所有资产（包含处理步骤）
   */
  async getAllForView() {
    const assets = await db.dataAssets.toArray()
    const steps = await db.processingSteps.toArray()
    
    return assets.map(asset => ({
      ...asset,
      processingSteps: steps.filter(s => s.assetId === asset.id)
    }))
  }

  /**
   * 根据ID获取资产
   */
  async getById(id) {
    return await db.dataAssets.get(id)
  }

  /**
   * 创建资产
   */
  async create(assetData) {
    const id = await db.dataAssets.add({
      ...assetData,
      createdAt: new Date(),
      updatedAt: new Date()
    })
    return id
  }

  /**
   * 更新资产
   */
  async update(id, updates) {
    await db.dataAssets.update(id, {
      ...updates,
      updatedAt: new Date()
    })
  }

  /**
   * 删除资产
   */
  async delete(id) {
    await db.processingSteps.where('assetId').equals(id).delete()
    await db.dataAssets.delete(id)
  }

  /**
   * 更新资产阶段
   */
  async updateStage(assetId, stage, stepData) {
    const steps = await db.processingSteps
      .where('assetId')
      .equals(assetId)
      .toArray()
    
    const step = steps.find(s => s.stepType === stage)
    if (!step) return

    await db.processingSteps.update(step.id, {
      ...stepData,
      state: stepData.progress === 100 ? PROCESS_STATE.COMPLETED : PROCESS_STATE.PROCESSING
    })

    await db.dataAssets.update(assetId, {
      stage,
      updatedAt: new Date()
    })
  }

  /**
   * 批量获取资产的处理步骤
   */
  async getStepsByAssetId(assetId) {
    return await db.processingSteps
      .where('assetId')
      .equals(assetId)
      .toArray()
  }

  /**
   * 创建处理步骤
   */
  async createStep(stepData) {
    return await db.processingSteps.add(stepData)
  }

  /**
   * 更新处理步骤
   */
  async updateStep(id, updates) {
    await db.processingSteps.update(id, updates)
  }

  /**
   * 根据状态筛选资产
   */
  async getByStatus(status) {
    return await db.dataAssets.where('status').equals(status).toArray()
  }

  /**
   * 根据阶段筛选资产
   */
  async getByStage(stage) {
    return await db.dataAssets.where('stage').equals(stage).toArray()
  }
}

export const assetRepo = new AssetRepository()
