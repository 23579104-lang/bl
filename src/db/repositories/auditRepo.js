/**
 * 审计日志 Repository
 * 封装审计日志的记录和查询操作
 */
import { db } from '../database.js'

class AuditRepo {
  /**
   * 添加审计日志
   * @param {Object} logData - 日志数据
   * @returns {Promise<number>} 新日志ID
   */
  async add(logData) {
    const log = {
      ...logData,
      createdAt: new Date()
    }
    return await db.auditLogs.add(log)
  }

  /**
   * 记录操作日志
   * @param {string} userId - 用户ID
   * @param {string} action - 操作类型
   * @param {string} module - 模块名称
   * @param {Object} details - 详细信息
   * @param {number|null} assetId - 资产ID（可选）
   * @returns {Promise<number>}
   */
  async logOperation(userId, action, module, details = {}, assetId = null) {
    return await db.operationLogs.add({
      userId,
      assetId,
      action,
      module,
      details,
      createdAt: new Date()
    })
  }

  /**
   * 查询审计日志（支持多维度筛选）
   * @param {Object} options - 查询选项
   * @returns {Promise<{data: Array, total: number}>}
   */
  async query(options = {}) {
    const {
      page = 1,
      pageSize = 20,
      operator = null,
      operation = null,
      targetId = null,
      riskLevel = null,
      startDate = null,
      endDate = null
    } = options

    let items = await db.auditLogs.orderBy('createdAt').reverse().toArray()

    // 筛选操作人
    if (operator) {
      items = items.filter(item => item.operator === operator)
    }

    // 筛选操作类型
    if (operation) {
      items = items.filter(item => item.operation === operation)
    }

    // 筛选目标ID
    if (targetId) {
      items = items.filter(item => item.targetId === targetId)
    }

    // 筛选风险等级
    if (riskLevel) {
      items = items.filter(item => item.riskLevel === riskLevel)
    }

    // 筛选日期范围
    if (startDate) {
      const start = new Date(startDate)
      items = items.filter(item => new Date(item.createdAt) >= start)
    }

    if (endDate) {
      const end = new Date(endDate)
      items = items.filter(item => new Date(item.createdAt) <= end)
    }

    // 分页
    const total = items.length
    const start = (page - 1) * pageSize
    const data = items.slice(start, start + pageSize)

    return { data, total }
  }

  /**
   * 获取合规指标统计
   * @param {string} startDate - 开始日期
   * @param {string} endDate - 结束日期
   * @returns {Promise<Object>}
   */
  async getComplianceMetrics(startDate, endDate) {
    const start = startDate ? new Date(startDate) : new Date(0)
    const end = endDate ? new Date(endDate) : new Date()

    const logs = await db.auditLogs.toArray()
    
    const filteredLogs = logs.filter(log => {
      const logDate = new Date(log.createdAt)
      return logDate >= start && logDate <= end
    })

    // 统计各操作类型数量
    const byOperation = {}
    filteredLogs.forEach(log => {
      byOperation[log.operation] = (byOperation[log.operation] || 0) + 1
    })

    // 统计各风险等级数量
    const byRiskLevel = { low: 0, medium: 0, high: 0, critical: 0 }
    filteredLogs.forEach(log => {
      if (byRiskLevel.hasOwnProperty(log.riskLevel)) {
        byRiskLevel[log.riskLevel]++
      }
    })

    // 统计成功率
    const successCount = filteredLogs.filter(log => log.result === 'success').length
    const successRate = filteredLogs.length > 0 
      ? (successCount / filteredLogs.length * 100).toFixed(2) 
      : 0

    // 按操作人统计
    const byOperator = {}
    filteredLogs.forEach(log => {
      byOperator[log.operator] = (byOperator[log.operator] || 0) + 1
    })

    return {
      totalLogs: filteredLogs.length,
      successRate,
      byOperation,
      byRiskLevel,
      byOperator,
      startDate: start.toISOString(),
      endDate: end.toISOString()
    }
  }

  /**
   * 获取最近的操作记录
   * @param {number} limit - 返回记录数
   * @returns {Promise<Array>}
   */
  async getRecentLogs(limit = 10) {
    return await db.auditLogs
      .orderBy('createdAt')
      .reverse()
      .limit(limit)
      .toArray()
  }

  /**
   * 删除指定日期之前的日志（数据清理）
   * @param {string} beforeDate - 日期字符串
   * @returns {Promise<number>} 删除的记录数
   */
  async deleteBefore(beforeDate) {
    const before = new Date(beforeDate)
    const logs = await db.auditLogs
      .filter(log => new Date(log.createdAt) < before)
      .toArray()

    const ids = logs.map(log => log.id)
    await db.auditLogs.bulkDelete(ids)

    return ids.length
  }
}

export const auditRepo = new AuditRepo()
export default auditRepo
