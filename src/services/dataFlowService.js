/**
 * 数据流转服务
 * 负责BORA↔PODA↔SODA↔TDS之间的数据对接打通
 */
import { db, PODA_STATUS, SODA_STATUS, COMPUTE_TASK_STATUS } from '@/db/database'

export const DataFlowService = {

  // ========== 流转方法 ==========

  /**
   * 流转1: BORA通证铸造完成 → PODA未登记列表
   * 触发时机: AssetDetailView 第5步(数字通证)完成时
   */
  async boraToPoda(assetData) {
    // 检查是否已流转过（避免重复流转）
    const existing = await db.podaProducts
      .where('sourceAssetId')
      .equals(Number(assetData.id) || assetData.id)
      .first()
    if (existing) {
      console.log('[数据流转] 资产已流转到PODA，跳过重复流转:', assetData.name)
      return existing.id
    }

    const podaProduct = {
      sourceAssetId: Number(assetData.id) || assetData.id,
      name: assetData.name || '未命名资产',
      tokenId: `#TK${Date.now().toString(36).toUpperCase()}`,
      category: assetData.category || '未分类',
      dataSize: assetData.size || assetData.dataSize || '0',
      dataRows: assetData.rows ? `${assetData.rows}条` : '-',
      status: PODA_STATUS.UNREGISTERED,
      valuation: `估值 ${Math.floor(Math.random() * 5000 + 1000)}万`,
      completedCert: 0,
      totalCert: 4,
      certItems: [],
      flowSteps: [
        { title: '资产登记', state: 'pending', progress: 0, time: null },
        { title: '多方共证', state: 'pending', progress: 0, time: null },
        { title: '资产挂牌', state: 'pending', progress: 0, time: null }
      ],
      registerInfo: null,
      // 携带原始资产创建数据，供PODA登记表单预填
      sourceMeta: {
        assetName: assetData.name || '',
        category: assetData.category || '',
        dataType: assetData.dataType || assetData.type || '',
        securityLevel: assetData.securityLevel || assetData.sensitivity || '',
        updateCycle: assetData.updateCycle || '',
        dataSource: assetData.source || assetData.provider || '',
        assetDescription: assetData.description || '',
        usageScope: assetData.usageScope || '',
        hasAuthorization: !!assetData.hasAuthorization
      },
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const id = await db.podaProducts.add(podaProduct)

    // 记录流转日志
    await db.dataFlowLogs.add({
      fromModule: 'BORA',
      toModule: 'PODA',
      sourceId: assetData.id,
      targetId: id,
      action: 'TOKEN_MINTED',
      details: `资产"${assetData.name}"通证铸造完成，流转到权证中心`,
      createdAt: new Date()
    })

    console.log('[数据流转] BORA→PODA 成功:', assetData.name, '→ PODA ID:', id)
    return id
  },

  /**
   * 流转1b: BORA通证铸造完成 → 我持有的资产列表
   * 触发时机: AssetDetailView 第5步(数字通证)完成时
   */
  async boraToHeldAssets(assetData) {
    // 检查是否已流转过
    const existing = await db.heldAssets
      .where('sourceAssetId')
      .equals(Number(assetData.id) || assetData.id)
      .first()
    if (existing) {
      console.log('[数据流转] 资产已在持有列表中，跳过:', assetData.name)
      return existing.id
    }

    // 根据资产类型选择图标
    const iconMap = {
      '能源': '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
      '电力': '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
      '行为': '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      '商业': '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      '金融': '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
      '医疗': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
      '健康': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    }
    const bgMap = {
      '能源': 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
      '电力': 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
      '行为': 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)',
      '商业': 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)',
      '金融': 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
      '医疗': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
      '健康': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    }

    const assetType = assetData.type || assetData.category || '商业'
    let icon = '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>'
    let iconBg = 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)'
    for (const [key, val] of Object.entries(iconMap)) {
      if (assetType.includes(key)) { icon = val; iconBg = bgMap[key]; break }
    }

    const heldAsset = {
      sourceAssetId: Number(assetData.id) || assetData.id,
      name: assetData.name || '未命名资产',
      size: assetData.size || assetData.dataSize || '0',
      type: assetData.type || assetData.category || '数据',
      icon,
      iconBg,
      status: '可用',
      createdAt: new Date()
    }

    const id = await db.heldAssets.add(heldAsset)

    await db.dataFlowLogs.add({
      fromModule: 'BORA',
      toModule: 'HELD_ASSETS',
      sourceId: assetData.id,
      targetId: id,
      action: 'TOKEN_MINTED_TO_HELD',
      details: `资产"${assetData.name}"通证铸造完成，添加到我持有的资产`,
      createdAt: new Date()
    })

    console.log('[数据流转] BORA→我持有的资产 成功:', assetData.name, '→ ID:', id)
    return id
  },

  /**
   * 流转1c: BORA发布到数据产品市场 → TDS产品市场
   * 触发时机: AssetDetailView DataPreviewPanel提交"发布到数据产品市场"
   */
  async boraToTdsMarket(assetData, marketData) {
    // 检查是否已发布过
    const existing = await db.tdsDataProducts
      .where('sourceProductId')
      .equals(Number(assetData.id) || assetData.id)
      .first()
    if (existing) {
      console.log('[数据流转] 已发布到TDS产品市场，跳过重复发布:', assetData.name)
      return existing.id
    }

    const tdsProduct = {
      sourceProductId: Number(assetData.id) || assetData.id,
      name: assetData.name || '未命名数据产品',
      company: assetData.provider || assetData.source || '数据提供方',
      category: assetData.type || assetData.category || '消费数据',
      scenes: ['风控评估', '行业分析', '数据服务'],
      description: assetData.description || `基于${assetData.name}加工而成的数据产品，经过完整的链管和权证认证流程`,
      price: marketData?.price || '面议',
      createdAt: new Date()
    }

    const id = await db.tdsDataProducts.add(tdsProduct)

    await db.dataFlowLogs.add({
      fromModule: 'BORA',
      toModule: 'TDS',
      sourceId: assetData.id,
      targetId: id,
      action: 'PUBLISH_TO_MARKET',
      details: `"${assetData.name}"发布到数据产品市场`,
      createdAt: new Date()
    })

    console.log('[数据流转] BORA→TDS产品市场 成功:', assetData.name, '→ TDS ID:', id)
    return id
  },

  /**
   * 流转2a: PODA发布到数据产品市场 → TDS产品市场
   * 触发时机: TradingProductDetailView 点击"发布到数据产品市场"
   */
  async podaToTds(productData) {
    // 检查是否已发布过
    const existing = await db.tdsDataProducts
      .where('sourceProductId')
      .equals(Number(productData.id) || productData.id)
      .first()
    if (existing) {
      console.log('[数据流转] 已发布到TDS产品市场，跳过重复发布:', productData.name)
      return existing.id
    }

    const tdsProduct = {
      sourceProductId: Number(productData.id) || productData.id,
      name: `${productData.name}数据产品`,
      company: productData.provider || productData.company || '数据提供方',
      category: productData.category || '未分类',
      scenes: ['风控评估', '行业分析', '数据服务'],
      description: `基于${productData.name}加工而成的数据产品，经过完整的链管、权证认证流程`,
      price: `¥${Math.floor(Math.random() * 50 + 10)}万/年`,
      createdAt: new Date()
    }

    const id = await db.tdsDataProducts.add(tdsProduct)

    await db.dataFlowLogs.add({
      fromModule: 'PODA',
      toModule: 'TDS',
      sourceId: productData.id,
      targetId: id,
      action: 'PUBLISH_TO_MARKET',
      details: `"${productData.name}"发布到数据产品市场`,
      createdAt: new Date()
    })

    console.log('[数据流转] PODA→TDS 成功:', productData.name, '→ TDS ID:', id)
    return id
  },

  /**
   * 流转2b: PODA挂牌完成 → SODA待评级列表
   * 触发时机: TradingProductDetailView 第3步(挂牌)完成时
   */
  async podaToSoda(productData) {
    // 检查是否已流转过
    const existing = await db.sodaFinanceAssets
      .where('sourceProductId')
      .equals(Number(productData.id) || productData.id)
      .first()
    if (existing) {
      console.log('[数据流转] 已流转到SODA，跳过重复流转:', productData.name)
      return existing.id
    }

    const sodaAsset = {
      sourceProductId: Number(productData.id) || productData.id,
      assetName: productData.name || '未命名资产',
      assetId: productData.tokenId || `#TK${Date.now().toString(36).toUpperCase()}`,
      category: productData.category || '未分类',
      dataSize: productData.dataSize || '0',
      status: SODA_STATUS.PENDING_RATING,
      ratingLevel: null,
      ratingScore: null,
      ratingAgency: null,
      ratingResult: null,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const id = await db.sodaFinanceAssets.add(sodaAsset)

    await db.dataFlowLogs.add({
      fromModule: 'PODA',
      toModule: 'SODA',
      sourceId: productData.id,
      targetId: id,
      action: 'ASSET_LISTED',
      details: `"${productData.name}"挂牌完成，流转到金融中心待评级`,
      createdAt: new Date()
    })

    console.log('[数据流转] PODA→SODA 成功:', productData.name, '→ SODA ID:', id)
    return id
  },

  /**
   * 流转3: SODA评级完成 → 根据等级分流
   * 触发时机: FinanceProductDetailView 评级完成时
   * @param {number} assetId - sodaFinanceAssets表中的ID
   * @param {string} ratingLevel - 评级等级 (AAA/AA/A/BBB/BB/B/CCC)
   * @param {number} ratingScore - 评级分数
   * @param {string} ratingAgency - 评级机构
   */
  async completeRating(assetId, ratingLevel, ratingScore, ratingAgency) {
    const status = ['AAA', 'AA', 'A', 'BBB'].includes(ratingLevel)
      ? SODA_STATUS.FINANCE_READY
      : SODA_STATUS.TRADE_ONLY

    const ratingResult = ['AAA', 'AA', 'A', 'BBB'].includes(ratingLevel)
      ? '可进行金融化应用'
      : '仅支持数据产品交易'

    await db.sodaFinanceAssets.update(assetId, {
      status,
      ratingLevel,
      ratingScore,
      ratingAgency: ratingAgency || '中诚信国际信用评级',
      ratingResult,
      updatedAt: new Date()
    })

    await db.dataFlowLogs.add({
      fromModule: 'SODA',
      toModule: 'SODA',
      sourceId: assetId,
      targetId: assetId,
      action: 'RATING_COMPLETED',
      details: `评级完成: ${ratingLevel}(${ratingScore}分)，${ratingResult}`,
      createdAt: new Date()
    })

    console.log('[数据流转] SODA评级完成:', ratingLevel, '→', status, ratingResult)
  },

  // ========== 查询方法 ==========

  /** 获取PODA所有产品 */
  async getPodaProducts() {
    return db.podaProducts.toArray()
  },

  /** 根据状态获取PODA产品 */
  async getPodaProductsByStatus(status) {
    return db.podaProducts.where('status').equals(status).toArray()
  },

  /** 获取单个PODA产品 */
  async getPodaProduct(id) {
    return db.podaProducts.get(Number(id))
  },

  /** 更新PODA产品（支持 upsert：记录不存在时自动创建） */
  async updatePodaProduct(id, updates) {
    const numId = Number(id)
    if (isNaN(numId)) return // 非数字ID无法存入DB
    const existing = await db.podaProducts.get(numId)
    if (existing) {
      return db.podaProducts.update(numId, {
        ...updates,
        updatedAt: new Date()
      })
    } else {
      // 记录不存在，创建新记录
      return db.podaProducts.put({
        id: numId,
        ...updates,
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }
  },

  /** 获取SODA所有资产 */
  async getSodaAssets() {
    return db.sodaFinanceAssets.toArray()
  },

  /** 根据状态获取SODA资产 */
  async getSodaAssetsByStatus(status) {
    return db.sodaFinanceAssets.where('status').equals(status).toArray()
  },

  /** 获取单个SODA资产 */
  async getSodaAsset(id) {
    return db.sodaFinanceAssets.get(Number(id))
  },

  /** 更新SODA资产 */
  /** 更新SODA资产（支持 upsert） */
  async updateSodaAsset(id, updates) {
    const numId = Number(id)
    if (isNaN(numId)) return
    const existing = await db.sodaFinanceAssets.get(numId)
    if (existing) {
      return db.sodaFinanceAssets.update(numId, {
        ...updates,
        updatedAt: new Date()
      })
    } else {
      return db.sodaFinanceAssets.put({
        id: numId,
        ...updates,
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }
  },

  /** 获取TDS所有数据产品 */
  async getTdsProducts() {
    return db.tdsDataProducts.toArray()
  },

  /** 获取我持有的资产 */
  async getHeldAssets() {
    return db.heldAssets.toArray()
  },

  // ========== 可信计算任务 CRUD ==========

  /** 创建计算任务 */
  async createComputeTask(taskData) {
    const task = {
      name: taskData.name || '未命名任务',
      status: taskData.status || '等待中',
      statusType: taskData.statusType || COMPUTE_TASK_STATUS.PENDING,
      computeType: taskData.computeType || '未分类',
      algorithm: taskData.algorithm || '',
      engine: taskData.engine || '',
      node: taskData.node || '',
      contract: taskData.contract || '',
      progress: taskData.progress || 0,
      icon: taskData.icon || '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>',
      iconBg: taskData.iconBg || 'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)',
      assets: taskData.assets || [],
      selectedAssetIds: taskData.selectedAssetIds || [],
      logs: taskData.logs || [{ time: new Date().toLocaleTimeString('zh-CN', { hour12: false }), type: 'info', message: '任务已创建，等待发起计算' }],
      errorMsg: taskData.errorMsg || '',
      tokenMintTime: taskData.tokenMintTime || '',
      scenarioType: taskData.scenarioType || null,
      simulationPhase: taskData.simulationPhase || 0,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    const id = await db.computeTasks.add(task)
    console.log('[数据流转] 创建计算任务成功:', task.name, '→ ID:', id)
    return id
  },

  /** 获取所有计算任务 */
  async getComputeTasks() {
    return db.computeTasks.toArray()
  },

  /** 获取单个计算任务 */
  async getComputeTask(id) {
    return db.computeTasks.get(Number(id))
  },

  /** 更新计算任务 */
  /** 更新计算任务（支持 upsert） */
  async updateComputeTask(id, updates) {
    const numId = Number(id)
    if (isNaN(numId)) return
    const existing = await db.computeTasks.get(numId)
    if (existing) {
      return db.computeTasks.update(numId, {
        ...updates,
        updatedAt: new Date()
      })
    } else {
      return db.computeTasks.put({
        id: numId,
        ...updates,
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }
  },

  /** 删除计算任务 */
  async deleteComputeTask(id) {
    await db.computeTasks.delete(Number(id))
    console.log('[数据流转] 删除计算任务:', id)
  },

  /** 获取申请的他人资产（已授权） */
  async getAuthorizedAssets() {
    // 从 appliedAssets 相关数据中筛选已授权的
    // 目前项目中 appliedAssets 是静态数据，后续可扩展到DB
    return []
  },

  /** 撤回TDS数据产品市场（从tdsDataProducts删除） */
  async withdrawTdsMarket(sourceAssetId) {
    const existing = await db.tdsDataProducts
      .where('sourceProductId')
      .equals(Number(sourceAssetId) || sourceAssetId)
      .first()
    if (existing) {
      await db.tdsDataProducts.delete(existing.id)
      console.log('[数据流转] 已从TDS产品市场撤回:', existing.name)
    }
  },

  /** 获取流转日志 */
  async getFlowLogs(options = {}) {
    let query = db.dataFlowLogs
    if (options.fromModule) {
      query = query.where('fromModule').equals(options.fromModule)
    }
    return query.toArray()
  },

  /**
   * 同步更新BORA侧资产名称（当PODA登记时修改了资产名称）
   * @param {number|string} sourceAssetId - BORA侧的资产ID
   * @param {string} newName - 修改后的名称
   */
  async syncBoraAssetName(sourceAssetId, newName) {
    try {
      const id = Number(sourceAssetId) || sourceAssetId
      const existing = await db.dataAssets.get(id)
      if (existing && existing.name !== newName) {
        await db.dataAssets.update(id, {
          name: newName,
          updatedAt: new Date()
        })
        console.log('[数据流转] BORA侧资产名称已同步更新:', newName)
        return true
      }
    } catch (e) {
      console.warn('[数据流转] 同步BORA资产名称失败:', e)
    }
    return false
  }
}
