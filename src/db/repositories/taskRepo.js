/**
 * 任务 Repository
 * 封装任务的 CRUD 操作
 */
import { db, TASK_STATUS } from '../database.js'

class TaskRepo {
  /**
   * 获取所有任务（支持分页、筛选）
   * @param {Object} options - 查询选项
   * @returns {Promise<{data: Array, total: number}>}
   */
  async getAll(options = {}) {
    const {
      page = 1,
      pageSize = 10,
      status = null,
      priority = null,
      assetId = null,
      assignee = null
    } = options

    let collection = db.tasks.toCollection()

    // 按状态筛选
    if (status) {
      collection = db.tasks.where('status').equals(status)
    }

    // 按资产ID筛选
    if (assetId) {
      collection = db.tasks.where('assetId').equals(assetId)
    }

    // 按负责人筛选
    if (assignee) {
      collection = db.tasks.where('assignee').equals(assignee)
    }

    // 按优先级筛选
    if (priority !== null) {
      collection = db.tasks.where('priority').equals(priority)
    }

    const total = await collection.count()

    // 分页
    const items = await collection.toArray()
    const start = (page - 1) * pageSize
    const data = items.slice(start, start + pageSize)

    // 补充资产名称
    const dataWithAsset = await Promise.all(
      data.map(async task => {
        const asset = await db.dataAssets.get(task.assetId)
        return {
          ...task,
          assetName: asset ? asset.name : '未知资产'
        }
      })
    )

    return { data: dataWithAsset, total }
  }

  /**
   * 获取单个任务详情
   * @param {number} id - 任务ID
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    const task = await db.tasks.get(id)
    if (!task) return null

    // 获取关联的步骤
    const steps = await db.taskSteps
      .where('taskId')
      .equals(id)
      .sortBy('order')

    // 获取关联资产信息
    const asset = await db.dataAssets.get(task.assetId)

    return {
      ...task,
      steps,
      asset
    }
  }

  /**
   * 创建新任务
   * @param {Object} taskData - 任务数据
   * @param {Array} steps - 子步骤列表（可选）
   * @returns {Promise<number>} 新任务ID
   */
  async create(taskData, steps = []) {
    const now = new Date()
    
    const task = {
      ...taskData,
      status: taskData.status || TASK_STATUS.PENDING,
      createdAt: now,
      completedAt: null
    }

    const taskId = await db.tasks.add(task)

    // 如果有子步骤，创建它们
    if (steps.length > 0) {
      const taskSteps = steps.map((step, index) => ({
        taskId,
        stepName: step.name || step.stepName,
        status: TASK_STATUS.PENDING,
        order: index + 1,
        ...step
      }))
      await db.taskSteps.bulkAdd(taskSteps)
    }

    return taskId
  }

  /**
   * 更新任务状态
   * @param {number} id - 任务ID
   * @param {string} status - 新状态
   * @returns {Promise<number>}
   */
  async updateStatus(id, status) {
    const updates = { status }
    
    if (status === TASK_STATUS.COMPLETED || status === TASK_STATUS.FAILED) {
      updates.completedAt = new Date()
    }

    return await db.tasks.update(id, updates)
  }

  /**
   * 更新任务信息
   * @param {number} id - 任务ID
   * @param {Object} updates - 更新数据
   * @returns {Promise<number>}
   */
  async update(id, updates) {
    return await db.tasks.update(id, updates)
  }

  /**
   * 删除任务（级联删除子步骤）
   * @param {number} id - 任务ID
   * @returns {Promise<void>}
   */
  async delete(id) {
    await db.transaction('rw', [db.tasks, db.taskSteps], async () => {
      await db.taskSteps.where('taskId').equals(id).delete()
      await db.tasks.delete(id)
    })
  }

  /**
   * 获取任务的统计信息
   * @returns {Promise<Object>}
   */
  async getStats() {
    const [total, byStatus, byPriority] = await Promise.all([
      db.tasks.count(),
      db.tasks.toArray().then(items => {
        const stats = {}
        items.forEach(item => {
          stats[item.status] = (stats[item.status] || 0) + 1
        })
        return stats
      }),
      db.tasks.toArray().then(items => {
        const stats = {}
        items.forEach(item => {
          const priority = ['低', '中', '高', '紧急'][item.priority] || '未知'
          stats[priority] = (stats[priority] || 0) + 1
        })
        return stats
      })
    ])

    return { total, byStatus, byPriority }
  }

  /**
   * 获取待处理任务列表
   * @param {string} assignee - 负责人
   * @returns {Promise<Array>}
   */
  async getPendingTasks(assignee) {
    const items = await db.tasks
      .where('status')
      .anyOf([TASK_STATUS.PENDING, TASK_STATUS.IN_PROGRESS])
      .toArray()

    return items.filter(item => !assignee || item.assignee === assignee)
  }
}

export const taskRepo = new TaskRepo()
export default taskRepo
