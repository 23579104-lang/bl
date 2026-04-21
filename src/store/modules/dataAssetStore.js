/**
 * 数据资产 Store 模块
 * 包含数据资产、脱敏、销毁相关的状态管理
 */

import { defineStore } from 'pinia';
import { dataAssetApi, desensitizeApi, destructionApi, complianceApi } from '@/api/modules/dataAsset';

export const useDataAssetStore = defineStore('dataAsset', {
  state: () => ({
    // ========== 数据资产相关 ==========
    assets: [],
    currentAsset: null,
    assetCatalog: [],
    loading: false,
    
    // ========== 脱敏相关 ==========
    desensitizeRules: [],
    desensitizePolicies: [],
    sensitiveAssets: [],
    
    // ========== 销毁相关 ==========
    destructionTasks: [],
    pendingApprovals: [],
    destructionHistory: [],
    
    // ========== 合规审计相关 ==========
    auditLogs: [],
    complianceMetrics: null,
    
    // ========== 统计数据 ==========
    stats: {
      totalAssets: 0,
      sensitiveAssets: 0,
      protectedAssets: 0,
      destroyedRecords: 0
    }
  }),

  getters: {
    // 过滤敏感资产
    sensitiveAssetList: (state) => state.sensitiveAssets,
    
    // 待审批任务
    pendingTaskList: (state) => state.destructionTasks.filter(t => t.status === 'PENDING_APPROVAL'),
    
    // 已完成销毁任务
    completedTasks: (state) => state.destructionTasks.filter(t => t.status === 'COMPLETED'),
    
    // 合规率
    complianceRate: (state) => {
      const total = state.auditLogs.length;
      const success = state.auditLogs.filter(l => l.result === 'SUCCESS').length;
      return total > 0 ? Math.round((success / total) * 100) : 100;
    }
  },

  actions: {
    // ========== 数据资产操作 ==========
    
    /**
     * 获取数据资产列表
     */
    async fetchAssets(params = {}) {
      this.loading = true;
      try {
        const { data } = await dataAssetApi.list(params);
        this.assets = data;
        return data;
      } catch (error) {
        console.error('获取数据资产列表失败:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    /**
     * 获取单个资产详情
     */
    async fetchAssetDetail(id) {
      try {
        const { data } = await dataAssetApi.get(id);
        this.currentAsset = data;
        return data;
      } catch (error) {
        console.error('获取资产详情失败:', error);
        throw error;
      }
    },

    /**
     * 上传数据
     */
    async uploadData(file, config) {
      const formData = new FormData();
      formData.append('file', file);
      Object.entries(config).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value);
        }
      });
      
      try {
        const { data } = await dataAssetApi.upload(formData);
        this.assets.unshift(data);
        return data;
      } catch (error) {
        console.error('上传数据失败:', error);
        throw error;
      }
    },

    /**
     * 数据质量检测
     */
    async checkDataQuality(assetId) {
      try {
        const { data } = await dataAssetApi.checkQuality(assetId);
        return data;
      } catch (error) {
        console.error('质量检测失败:', error);
        throw error;
      }
    },

    /**
     * 获取质量报告
     */
    async getQualityReport(assetId) {
      try {
        const { data } = await dataAssetApi.getQualityReport(assetId);
        return data;
      } catch (error) {
        console.error('获取质量报告失败:', error);
        throw error;
      }
    },

    /**
     * 更新元数据
     */
    async updateMetadata(assetId, metadata) {
      try {
        const { data } = await dataAssetApi.updateMetadata(assetId, metadata);
        const index = this.assets.findIndex(a => a.id === assetId);
        if (index !== -1) {
          this.assets[index] = { ...this.assets[index], metadata };
        }
        return data;
      } catch (error) {
        console.error('更新元数据失败:', error);
        throw error;
      }
    },

    /**
     * 删除资产
     */
    async deleteAsset(id) {
      try {
        await dataAssetApi.delete(id);
        this.assets = this.assets.filter(a => a.id !== id);
      } catch (error) {
        console.error('删除资产失败:', error);
        throw error;
      }
    },

    // ========== 脱敏操作 ==========

    /**
     * 获取脱敏规则列表
     */
    async fetchDesensitizeRules() {
      try {
        const { data } = await desensitizeApi.listRules();
        this.desensitizeRules = data;
        return data;
      } catch (error) {
        console.error('获取脱敏规则失败:', error);
        throw error;
      }
    },

    /**
     * 创建脱敏规则
     */
    async createDesensitizeRule(rule) {
      try {
        const { data } = await desensitizeApi.createRule(rule);
        this.desensitizeRules.push(data);
        return data;
      } catch (error) {
        console.error('创建脱敏规则失败:', error);
        throw error;
      }
    },

    /**
     * 获取脱敏策略列表
     */
    async fetchDesensitizePolicies() {
      try {
        const { data } = await desensitizeApi.listPolicies();
        this.desensitizePolicies = data;
        return data;
      } catch (error) {
        console.error('获取脱敏策略失败:', error);
        throw error;
      }
    },

    /**
     * 创建脱敏策略
     */
    async createDesensitizePolicy(policy) {
      try {
        const { data } = await desensitizeApi.createPolicy(policy);
        this.desensitizePolicies.push(data);
        return data;
      } catch (error) {
        console.error('创建脱敏策略失败:', error);
        throw error;
      }
    },

    /**
     * 预览脱敏效果
     */
    async previewDesensitize(data, policyId) {
      try {
        const { data: result } = await desensitizeApi.preview(data, policyId);
        return result;
      } catch (error) {
        console.error('预览脱敏失败:', error);
        throw error;
      }
    },

    /**
     * 应用脱敏策略
     */
    async applyDesensitize(dataIds, policyId) {
      try {
        const { data } = await desensitizeApi.apply(dataIds, policyId);
        // 更新资产状态
        dataIds.forEach(id => {
          const asset = this.assets.find(a => a.id === id);
          if (asset) {
            asset.status = 'PROTECTED';
            asset.policyId = policyId;
          }
        });
        return data;
      } catch (error) {
        console.error('应用脱敏失败:', error);
        throw error;
      }
    },

    /**
     * 扫描敏感信息
     */
    async scanSensitiveInfo(assetId) {
      try {
        const { data } = await desensitizeApi.scanSensitive(assetId);
        const index = this.sensitiveAssets.findIndex(a => a.id === assetId);
        if (index !== -1) {
          this.sensitiveAssets[index] = data;
        } else {
          this.sensitiveAssets.push(data);
        }
        return data;
      } catch (error) {
        console.error('扫描敏感信息失败:', error);
        throw error;
      }
    },

    // ========== 销毁操作 ==========

    /**
     * 获取销毁任务列表
     */
    async fetchDestructionTasks(params = {}) {
      try {
        const { data } = await destructionApi.list(params);
        this.destructionTasks = data;
        return data;
      } catch (error) {
        console.error('获取销毁任务列表失败:', error);
        throw error;
      }
    },

    /**
     * 创建销毁任务
     */
    async createDestructionTask(task) {
      try {
        const { data } = await destructionApi.create(task);
        this.destructionTasks.unshift(data);
        return data;
      } catch (error) {
        console.error('创建销毁任务失败:', error);
        throw error;
      }
    },

    /**
     * 提交审批
     */
    async submitForApproval(taskId) {
      try {
        await destructionApi.submitApproval(taskId);
        const task = this.destructionTasks.find(t => t.id === taskId);
        if (task) {
          task.status = 'PENDING_APPROVAL';
        }
      } catch (error) {
        console.error('提交审批失败:', error);
        throw error;
      }
    },

    /**
     * 审批任务
     */
    async approveTask(taskId, data) {
      try {
        await destructionApi.approve(taskId, data);
        const task = this.destructionTasks.find(t => t.id === taskId);
        if (task) {
          task.status = data.status;
          task.approvals = task.approvals || [];
          task.approvals.push(data);
        }
      } catch (error) {
        console.error('审批任务失败:', error);
        throw error;
      }
    },

    /**
     * 执行销毁
     */
    async executeDestruction(taskId) {
      try {
        const { data } = await destructionApi.execute(taskId);
        const task = this.destructionTasks.find(t => t.id === taskId);
        if (task) {
          task.status = 'COMPLETED';
          task.evidence = data.evidence;
        }
        // 更新统计数据
        this.stats.destroyedRecords += data.recordsDestroyed;
        return data;
      } catch (error) {
        console.error('执行销毁失败:', error);
        throw error;
      }
    },

    /**
     * 获取销毁存证
     */
    async getDestructionEvidence(taskId) {
      try {
        const { data } = await destructionApi.getEvidence(taskId);
        return data;
      } catch (error) {
        console.error('获取销毁存证失败:', error);
        throw error;
      }
    },

    /**
     * 导出审计报告
     */
    async exportAuditReport(taskId, format = 'pdf') {
      try {
        const { data } = await destructionApi.exportReport(taskId, format);
        return data;
      } catch (error) {
        console.error('导出审计报告失败:', error);
        throw error;
      }
    },

    // ========== 合规审计操作 ==========

    /**
     * 获取审计日志
     */
    async fetchAuditLogs(params = {}) {
      try {
        const { data } = await complianceApi.getLogs(params);
        this.auditLogs = data.list || data;
        return data;
      } catch (error) {
        console.error('获取审计日志失败:', error);
        throw error;
      }
    },

    /**
     * 获取合规指标
     */
    async fetchComplianceMetrics() {
      try {
        const { data } = await complianceApi.getMetrics();
        this.complianceMetrics = data;
        return data;
      } catch (error) {
        console.error('获取合规指标失败:', error);
        throw error;
      }
    },

    /**
     * 导出合规报告
     */
    async exportComplianceReport(params) {
      try {
        const { data } = await complianceApi.exportComplianceReport(params);
        return data;
      } catch (error) {
        console.error('导出合规报告失败:', error);
        throw error;
      }
    },

    // ========== 统计数据更新 ==========

    /**
     * 更新统计数据
     */
    updateStats(stats) {
      this.stats = { ...this.stats, ...stats };
    },

    /**
     * 重置状态
     */
    resetState() {
      this.assets = [];
      this.currentAsset = null;
      this.desensitizeRules = [];
      this.desensitizePolicies = [];
      this.sensitiveAssets = [];
      this.destructionTasks = [];
      this.auditLogs = [];
    }
  }
});

export default useDataAssetStore;
