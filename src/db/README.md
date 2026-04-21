# Dexie.js 数据库层使用指南

## 概述

本项目使用 Dexie.js 作为前端本地数据库，为数据资产平台提供持久化存储能力。

## 文件结构

```
src/db/
├── database.js              # 数据库配置和表结构定义
├── seedData.js              # 种子数据（初始化演示数据）
├── index.js                 # 统一导出
└── repositories/
    ├── assetRepo.js         # 数据资产 Repository
    ├── taskRepo.js          # 任务 Repository
    └── auditRepo.js         # 审计日志 Repository
```

## 快速开始

### 1. 在组件中导入

```javascript
import { 
  db, 
  assetRepo, 
  taskRepo, 
  auditRepo,
  ASSET_STATUS,
  PROCESS_STAGE,
  TASK_STATUS,
  initializeSeedData 
} from '@/db'
```

### 2. 数据资产操作

```javascript
// 获取所有资产（分页）
const { data, total } = await assetRepo.getAll({
  page: 1,
  pageSize: 10,
  status: 'active',
  searchKeyword: '用户'
})

// 获取单个资产详情
const asset = await assetRepo.getById(1)

// 创建新资产
const newId = await assetRepo.create({
  name: '新数据集',
  description: '数据集描述',
  provider: '数据提供方',
  category: '用户行为',
  type: '结构化数据',
  size: '100GB',
  price: 10000
})

// 更新资产
await assetRepo.update(1, {
  name: '更新后的名称',
  status: 'active'
})

// 更新处理阶段
await assetRepo.updateStage(1, 'governance', {
  progress: 50,
  startedAt: new Date()
})

// 删除资产
await assetRepo.delete(1)

// 获取统计信息
const stats = await assetRepo.getStats()
```

### 3. 任务操作

```javascript
// 获取任务列表
const { data, total } = await taskRepo.getAll({
  page: 1,
  status: 'in_progress'
})

// 创建任务（含子步骤）
const taskId = await taskRepo.create(
  {
    assetId: 1,
    type: 'quality_check',
    title: '数据质量检查',
    status: 'pending',
    priority: 2,
    creator: 'admin'
  },
  [
    { name: '检查数据完整性', order: 1 },
    { name: '检查数据准确性', order: 2 },
    { name: '生成检查报告', order: 3 }
  ]
)

// 更新任务状态
await taskRepo.updateStatus(taskId, 'completed')

// 删除任务
await taskRepo.delete(taskId)
```

### 4. 审计日志操作

```javascript
// 记录操作日志
await auditRepo.add({
  operator: 'admin',
  targetId: 1,
  operation: 'asset_update',
  result: 'success',
  riskLevel: 'low',
  details: { field: 'status', oldValue: 'draft', newValue: 'active' }
})

// 查询审计日志
const { data, total } = await auditRepo.query({
  page: 1,
  startDate: '2024-01-01',
  endDate: '2024-12-31',
  riskLevel: 'high'
})

// 获取合规指标
const metrics = await auditRepo.getComplianceMetrics('2024-01-01', '2024-03-31')
```

## 枚举常量

### 资产状态 (ASSET_STATUS)
- `DRAFT` - 草稿
- `PENDING` - 待审核
- `APPROVED` - 已审核
- `REJECTED` - 已拒绝
- `ACTIVE` - 已上线
- `OFFLINE` - 已下线
- `ARCHIVED` - 已归档

### 处理阶段 (PROCESS_STAGE)
- `REGISTRATION` - 数据采集
- `GOVERNANCE` - 数据治理
- `DESENSITIZATION` - 数据脱敏
- `BLOCKCHAIN` - 存证上链
- `TOKENIZATION` - 数据通证

### 任务状态 (TASK_STATUS)
- `PENDING` - 待处理
- `IN_PROGRESS` - 进行中
- `COMPLETED` - 已完成
- `CANCELLED` - 已取消
- `FAILED` - 失败

### 任务优先级 (TASK_PRIORITY)
- `0` - 低
- `1` - 中
- `2` - 高
- `3` - 紧急

## 直接使用数据库

如需更复杂的查询，可以直接使用 `db` 对象：

```javascript
import { db } from '@/db'

// 自定义查询
const items = await db.dataAssets
  .where('status')
  .equals('active')
  .and(asset => asset.price > 1000)
  .toArray()

// 聚合查询
const total = await db.dataAssets
  .where('status')
  .equals('active')
  .count()

// 联表查询
const result = await db.dataAssets.get(1, asset => {
  return db.processingSteps
    .where('assetId')
    .equals(asset.id)
    .toArray()
})
```

## 注意事项

1. **Dexie 操作是异步的**，所有数据库操作都需要使用 `await`
2. **数据存储在浏览器 IndexedDB 中**，不同浏览器之间数据不共享
3. **容量限制**：IndexedDB 通常提供 250MB+ 存储空间
4. **种子数据**：应用启动时会自动初始化种子数据（如果数据库为空）

## 清除所有数据

```javascript
import { clearAllData, db } from '@/db'

// 重置数据库
await clearAllData(db)
```
