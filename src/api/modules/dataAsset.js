/**
 * 数据资产相关 API
 */

import { request } from './index';

// 数据资产 API
export const dataAssetApi = {
  // 列表查询
  list: (params) => request.get('/api/data-assets', { params }),
  
  // 详情
  get: (id) => request.get(`/api/data-assets/${id}`),
  
  // 上传
  upload: (formData, config) => request.post('/api/data-assets/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    ...config
  }),
  
  // 数据源导入
  importFromSource: (config) => request.post('/api/data-assets/import', config),
  
  // 批量导入
  batchImport: (data) => request.post('/api/data-assets/batch-import', data),
  
  // 质量检测
  checkQuality: (id) => request.post(`/api/data-assets/${id}/quality-check`),
  
  // 质量报告
  getQualityReport: (id) => request.get(`/api/data-assets/${id}/quality-report`),
  
  // 更新元数据
  updateMetadata: (id, metadata) => request.put(`/api/data-assets/${id}/metadata`, metadata),
  
  // 删除
  delete: (id) => request.delete(`/api/data-assets/${id}`),
  
  // 批量删除
  batchDelete: (ids) => request.post('/api/data-assets/batch-delete', { ids }),
  
  // 获取目录树
  getCatalogTree: () => request.get('/api/data-assets/catalog'),
  
  // 更新目录
  updateCatalog: (data) => request.put('/api/data-assets/catalog', data)
};

// 数据脱敏 API
export const desensitizeApi = {
  // 规则管理
  listRules: () => request.get('/api/desensitize/rules'),
  getRule: (id) => request.get(`/api/desensitize/rules/${id}`),
  createRule: (rule) => request.post('/api/desensitize/rules', rule),
  updateRule: (id, rule) => request.put(`/api/desensitize/rules/${id}`, rule),
  deleteRule: (id) => request.delete(`/api/desensitize/rules/${id}`),
  
  // 策略管理
  listPolicies: () => request.get('/api/desensitize/policies'),
  getPolicy: (id) => request.get(`/api/desensitize/policies/${id}`),
  createPolicy: (policy) => request.post('/api/desensitize/policies', policy),
  updatePolicy: (id, policy) => request.put(`/api/desensitize/policies/${id}`, policy),
  deletePolicy: (id) => request.delete(`/api/desensitize/policies/${id}`),
  
  // 脱敏操作
  preview: (data, policyId) => request.post('/api/desensitize/preview', { data, policyId }),
  apply: (dataIds, policyId) => request.post('/api/desensitize/apply', { dataIds, policyId }),
  
  // 敏感信息扫描
  scanSensitive: (assetId) => request.post(`/api/desensitize/scan/${assetId}`),
  
  // 获取敏感信息报告
  getSensitiveReport: (assetId) => request.get(`/api/desensitize/scan/${assetId}/report`)
};

// 数据销毁 API
export const destructionApi = {
  // 销毁任务
  list: (params) => request.get('/api/destruction/tasks', { params }),
  get: (id) => request.get(`/api/destruction/tasks/${id}`),
  create: (task) => request.post('/api/destruction/tasks', task),
  update: (id, task) => request.put(`/api/destruction/tasks/${id}`, task),
  delete: (id) => request.delete(`/api/destruction/tasks/${id}`),
  
  // 审批流程
  submitApproval: (id) => request.post(`/api/destruction/tasks/${id}/submit-approval`),
  approve: (id, data) => request.post(`/api/destruction/tasks/${id}/approve`, data),
  reject: (id, data) => request.post(`/api/destruction/tasks/${id}/reject`, data),
  
  // 执行
  execute: (id) => request.post(`/api/destruction/tasks/${id}/execute`),
  
  // 区块链存证
  getEvidence: (taskId) => request.get(`/api/destruction/evidence/${taskId}`),
  
  // 获取待审批任务
  getPendingApprovals: () => request.get('/api/destruction/pending-approvals'),
  
  // 审计报告
  exportReport: (taskId, format) => request.get(`/api/destruction/tasks/${taskId}/report`, {
    params: { format },
    responseType: format === 'pdf' ? 'blob' : 'json'
  }),
  
  // 获取销毁历史
  getHistory: (params) => request.get('/api/destruction/history', { params })
};

// 合规审计 API
export const complianceApi = {
  // 审计日志
  getLogs: (params) => request.get('/api/compliance/logs', { params }),
  
  // 合规报告
  generateReport: (config) => request.post('/api/compliance/report', config),
  
  // 合规指标
  getMetrics: () => request.get('/api/compliance/metrics'),
  
  // 导出报告
  exportComplianceReport: (params) => request.get('/api/compliance/export', {
    params,
    responseType: 'blob'
  })
};

export default {
  dataAssetApi,
  desensitizeApi,
  destructionApi,
  complianceApi
};
