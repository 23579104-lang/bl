<template>
  <div class="compute-task-detail">
    <!-- 加载状态 -->
    <div v-if="!taskData.name" class="loading-state">
      <div class="loading-spinner">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
      </div>
      <p class="loading-text">正在加载任务详情...</p>
    </div>

    <template v-if="taskData.name">
      <!-- 上部分：任务总览 -->
      <div class="task-overview">
        <div class="overview-header">
          <DetailPageHeader
            back-path="/data-compute-center/compute"
            back-text="可信计算中心"
            :title="taskData.name"
            :status="taskData.status"
            :status-type="taskData.statusType"
            :meta-items="computeHeaderMetaItems"
          />
          <button class="delete-btn" @click="deleteTask">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
            删除任务
          </button>
        </div>
      </div>

      <!-- 下部分：阶段详情 + 执行日志 -->
      <div class="detail-content">
        <!-- 左侧：阶段卡片 + 详情 -->
        <div class="detail-main">
          <!-- 阶段卡片列表 -->
          <StageCards :steps="stages" v-model="selectedStageIndex" :showProgress="true" />

          <!-- 阶段详情面板 -->
          <div class="stage-detail-panel">
            <!-- ========== 发起计算阶段 ========== -->
            <template v-if="selectedStageIndex === 0">
              <!-- 第一部分：选择数据资产 -->
              <div class="detail-section">
                <h4 class="section-title">选择数据资产</h4>

                <!-- 我持有的资产 -->
                <div class="asset-group">
                  <div class="asset-group-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
                    我持有的资产
                  </div>
                  <div class="asset-list">
                    <div v-for="asset in myAssets" :key="asset.id"
                         :class="['asset-item', { selected: selectedAssets.includes(asset.id) }]"
                         @click="toggleAsset(asset.id)">
                      <div class="asset-checkbox" :class="{ checked: selectedAssets.includes(asset.id) }">
                        <svg v-if="selectedAssets.includes(asset.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      </div>
                      <div class="asset-icon" :style="{ background: asset.iconBg }">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(asset.icon)"></svg>
                      </div>
                      <div class="asset-info">
                        <span class="asset-name">{{ asset.name }}</span>
                        <span class="asset-meta">{{ asset.size }} · {{ asset.type }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 申请的他人资产（仅已授权） -->
                <div class="asset-group">
                  <div class="asset-group-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                    他人资产（已授权）
                  </div>
                  <div class="asset-list">
                    <div v-for="asset in authorizedOtherAssets" :key="asset.id"
                         :class="['asset-item', { selected: selectedAssets.includes(asset.id) }]"
                         @click="toggleAsset(asset.id)">
                      <div class="asset-checkbox" :class="{ checked: selectedAssets.includes(asset.id) }">
                        <svg v-if="selectedAssets.includes(asset.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      </div>
                      <div class="asset-icon" :style="{ background: asset.iconBg }">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(asset.icon)"></svg>
                      </div>
                      <div class="asset-info">
                        <span class="asset-name">{{ asset.name }}</span>
                        <span class="asset-meta">{{ asset.owner }}</span>
                      </div>
                      <div class="asset-call-count">
                        <span class="call-label">剩余调用</span>
                        <span class="call-value">{{ asset.remainingCalls }}次</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 第二部分：任务配置信息（一行2列） -->
              <div class="detail-section">
                <h4 class="section-title">任务配置</h4>
                <div class="config-grid">
                  <div class="config-item">
                    <span class="config-label">任务类型</span>
                    <span class="config-value">{{ taskData.computeType }}</span>
                  </div>
                  <div class="config-item">
                    <span class="config-label">算法类型</span>
                    <span class="config-value">{{ taskData.algorithm }}</span>
                  </div>
                  <div class="config-item">
                    <span class="config-label">计算引擎</span>
                    <span class="config-value">{{ taskData.engine }}</span>
                  </div>
                  <div class="config-item">
                    <span class="config-label">可信节点</span>
                    <span class="config-value">{{ taskData.node }}</span>
                  </div>
                  <div class="config-item">
                    <span class="config-label">智能合约</span>
                    <span class="config-value">{{ taskData.contract }}</span>
                  </div>
                </div>
              </div>

              <!-- 第三部分：执行计算按钮 -->
              <div class="detail-section action-section">
                <button class="execute-btn" @click="executeCompute" :disabled="selectedAssets.length === 0">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  执行计算
                </button>
                <span class="action-hint" v-if="selectedAssets.length === 0">请先选择数据资产</span>
              </div>
            </template>

            <!-- ========== 计算结果阶段 ========== -->
            <template v-if="selectedStageIndex === 1">
              <!-- 计算中状态 -->
              <template v-if="taskData.statusType === 'running'">
                <!-- 第一部分：进行中进度动态展示 -->
                <div class="detail-section">
                  <div class="active-progress-card">
                    <div class="progress-icon">
                      <div class="spinner-ring"></div>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                    </div>
                    <div class="progress-info">
                      <span class="progress-label">计算引擎运行中...</span>
                      <div class="progress-bar-container">
                        <div class="progress-bar-track">
                          <div class="progress-bar-fill" :style="{ width: taskData.progress + '%' }"></div>
                        </div>
                        <span class="progress-percent">{{ taskData.progress }}%</span>
                      </div>
                      <span class="progress-detail">{{ taskData.progress < 30 ? '正在初始化计算环境...' : taskData.progress < 60 ? '正在执行多方安全计算...' : '正在汇总计算结果...' }}</span>
                    </div>
                  </div>
                </div>

                <!-- 第二部分：执行数据 -->
                <div class="detail-section">
                  <h4 class="section-title">执行数据</h4>
                  <div class="metrics-grid">
                    <div class="metric-item">
                      <span class="metric-value">{{ taskData.progress }}%</span>
                      <span class="metric-label">当前进度</span>
                    </div>
                    <div class="metric-item">
                      <span class="metric-value">{{ onlineNodes }}/{{ totalNodes }}</span>
                      <span class="metric-label">计算节点在线</span>
                    </div>
                    <div class="metric-item">
                      <span class="metric-value">{{ remainingTime }}</span>
                      <span class="metric-label">预计剩余</span>
                    </div>
                  </div>
                </div>

                <!-- 实时监控 -->
                <div class="detail-section">
                  <h4 class="section-title">实时监控</h4>
                  <div class="monitor-grid">
                    <div class="monitor-item">
                      <div class="monitor-header">
                        <span class="monitor-label">数据吞吐量</span>
                        <span :class="['monitor-trend', throughputTrend]">{{ throughputTrend === 'up' ? '↑' : '↓' }} {{ throughputTrend === 'up' ? '正常' : '波动' }}</span>
                      </div>
                      <span class="monitor-value">{{ throughput }}</span>
                    </div>
                    <div class="monitor-item">
                      <div class="monitor-header">
                        <span class="monitor-label">CPU利用率</span>
                      </div>
                      <div class="monitor-bar">
                        <div class="monitor-fill" :style="{ width: cpuUsage + '%' }"></div>
                      </div>
                      <span class="monitor-percent">{{ cpuUsage }}%</span>
                    </div>
                    <div class="monitor-item">
                      <div class="monitor-header">
                        <span class="monitor-label">内存占用</span>
                      </div>
                      <div class="monitor-bar">
                        <div class="monitor-fill" :style="{ width: memoryUsage + '%' }"></div>
                      </div>
                      <span class="monitor-percent">{{ memoryUsage }}%</span>
                    </div>
                  </div>
                </div>

                <!-- 参与节点 -->
                <div class="detail-section">
                  <h4 class="section-title">参与节点</h4>
                  <div class="node-list">
                    <div class="node-item" v-for="node in computeNodes" :key="node.id">
                      <span class="node-dot" :class="node.statusType"></span>
                      <span class="node-name">{{ node.name }}</span>
                      <span class="node-role">{{ node.role }}</span>
                      <span class="node-state" :class="node.statusType">{{ node.status }}</span>
                    </div>
                  </div>
                </div>
              </template>

              <!-- 计算完成状态 -->
              <template v-if="taskData.statusType === 'done'">
                <!-- 第一部分：计算成功卡片 + 数据通证信息 -->
                <div class="detail-section">
                  <div class="success-card">
                    <div class="success-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    </div>
                    <div class="success-info">
                      <h4 class="success-title">计算完成</h4>
                      <p class="success-desc">任务已成功执行，结果已生成并铸造成数据通证</p>
                    </div>
                  </div>
                </div>

                <!-- 数据通证信息 -->
                <div class="detail-section">
                  <h4 class="section-title">数据通证信息</h4>
                  <div class="token-card">
                    <div class="token-header">
                      <div class="token-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
                      </div>
                      <div class="token-title-section">
                        <span class="token-name">{{ taskData.name }}-结果通证</span>
                        <span class="token-id">Token #{{ taskData.id }}</span>
                      </div>
                    </div>
                    <div class="token-grid">
                      <div class="token-item">
                        <span class="token-label">通证标准</span>
                        <span class="token-value">ERC-721</span>
                      </div>
                      <div class="token-item">
                        <span class="token-label">铸造时间</span>
                        <span class="token-value">{{ taskData.tokenMintTime }}</span>
                      </div>
                      <div class="token-item">
                        <span class="token-label">数据哈希</span>
                        <span class="token-value mono">0x7f3a8b2c...</span>
                      </div>
                      <div class="token-item">
                        <span class="token-label">区块高度</span>
                        <span class="token-value">#18,592,847</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 第二部分：使用数据的情况 -->
                <div class="detail-section">
                  <h4 class="section-title">数据使用情况</h4>
                  <div class="data-usage-list">
                    <div class="data-usage-item" v-for="asset in usedAssets" :key="asset.id">
                      <div class="usage-asset-info">
                        <div class="usage-asset-icon" :style="{ background: asset.iconBg }">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(asset.icon)"></svg>
                        </div>
                        <div>
                          <span class="usage-asset-name">{{ asset.name }}</span>
                          <span class="usage-asset-owner" v-if="asset.owner">{{ asset.owner }}</span>
                        </div>
                      </div>
                      <div class="usage-call-info" v-if="asset.owner">
                        <span class="usage-label">调用次数</span>
                        <span class="usage-before">剩余 {{ asset.remainingCalls + 1 }}次</span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                        <span class="usage-after consumed">剩余 {{ asset.remainingCalls }}次</span>
                      </div>
                      <div class="usage-call-info own" v-else>
                        <span class="usage-label own-label">自有资产</span>
                        <span class="usage-no-limit">无限制</span>
                      </div>
                    </div>
                  </div>
                </div>
              </template>

              <!-- 计算失败状态 -->
              <template v-if="taskData.statusType === 'failed'">
                <!-- 第一部分：计算失败卡片 -->
                <div class="detail-section">
                  <div class="fail-card">
                    <div class="fail-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                    </div>
                    <div class="fail-info">
                      <h4 class="fail-title">计算失败</h4>
                      <p class="fail-desc">{{ taskData.errorMsg || '计算过程中发生异常，任务执行失败' }}</p>
                    </div>
                  </div>
                </div>

                <!-- 第二部分：使用数据的情况（体现他人数据调用次数已被消耗） -->
                <div class="detail-section">
                  <h4 class="section-title">数据使用情况</h4>
                  <div class="data-usage-list">
                    <div class="data-usage-item" v-for="asset in usedAssets" :key="asset.id">
                      <div class="usage-asset-info">
                        <div class="usage-asset-icon" :style="{ background: asset.iconBg }">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(asset.icon)"></svg>
                        </div>
                        <div>
                          <span class="usage-asset-name">{{ asset.name }}</span>
                          <span class="usage-asset-owner" v-if="asset.owner">{{ asset.owner }}</span>
                        </div>
                      </div>
                      <div class="usage-call-info" v-if="asset.owner">
                        <span class="usage-label">调用次数</span>
                        <span class="usage-before">剩余 {{ asset.remainingCalls + 1 }}次</span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                        <span class="usage-after consumed">剩余 {{ asset.remainingCalls }}次</span>
                        <span class="usage-consumed-badge">已消耗1次</span>
                      </div>
                      <div class="usage-call-info own" v-else>
                        <span class="usage-label own-label">自有资产</span>
                        <span class="usage-no-limit">无限制</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 操作建议 -->
                <div class="detail-section action-section">
                  <button class="retry-btn" @click="retryCompute">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
                    重新发起计算
                  </button>
                </div>
              </template>
            </template>
          </div>
        </div>

        <!-- 右侧：执行日志 -->
        <div class="detail-sidebar">
          <div class="log-panel">
            <div class="panel-header">
              <h3 class="panel-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                执行日志
              </h3>
              <span class="log-count">{{ taskData.logs.length }} 条</span>
            </div>
            <div class="log-timeline">
              <div v-for="(log, index) in taskData.logs" :key="index" :class="['log-item', log.type]">
                <div class="log-marker">
                  <span class="log-dot"></span>
                  <span class="log-connector" v-if="index < taskData.logs.length - 1"></span>
                </div>
                <div class="log-content">
                  <div class="log-meta">
                    <span class="log-time">{{ log.time }}</span>
                    <span :class="['log-level', log.type]">{{ log.type.toUpperCase() }}</span>
                  </div>
                  <p class="log-message">{{ log.message }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 确认删除弹窗 -->
    <Teleport to="body">
      <div class="modal-overlay" v-if="showConfirmModal" @click.self="showConfirmModal = false">
        <div class="confirm-modal">
          <div class="confirm-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <p class="confirm-message">确定要删除该任务吗？删除后无法恢复。</p>
          <div class="confirm-actions">
            <button class="confirm-cancel" @click="showConfirmModal = false">取消</button>
            <button class="confirm-delete" @click="handleConfirmDelete">确认删除</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sanitizeSvg } from '@/utils/security'
import { StageCards, DetailPageHeader } from '@/components/common'
import { DataFlowService } from '@/services/dataFlowService'
import { COMPUTE_TASK_STATUS } from '@/db/database'

const route = useRoute()
const router = useRouter()
const getSafeIcon = (icon) => sanitizeSvg(icon) || ''

const selectedStageIndex = ref(0)
let simulationTimer = null

// ========== 我持有的资产（从数据库读取 + 静态兜底） ==========
const myAssets = ref([
  {
    id: 'A001',
    name: '电力消费数据',
    size: '1200万条',
    type: '能源数据',
    icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    iconBg: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)'
  },
  {
    id: 'A002',
    name: '用户行为分析数据',
    size: '860万条',
    type: '商业数据',
    icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    iconBg: 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)'
  },
  {
    id: 'A003',
    name: '金融交易记录数据',
    size: '512万条',
    type: '金融数据',
    icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)'
  },
  {
    id: 'A004',
    name: '医疗健康档案数据',
    size: '64万条',
    type: '医疗数据',
    icon: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
  }
])

// ========== 他人资产（已授权）（从数据资产管理读取 + 静态兜底） ==========
const authorizedOtherAssets = ref([
  {
    id: 'B002',
    name: '天气气象数据',
    owner: '气象数据中心',
    icon: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
    iconBg: 'linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)',
    remainingCalls: 8
  }
])

// 从数据库加载"我持有的资产"和"申请的他人资产（已授权）"
const loadAssetsFromDB = async () => {
  try {
    // 加载我持有的资产
    const dbHeldAssets = await DataFlowService.getHeldAssets()
    if (dbHeldAssets.length > 0) {
      const existingNames = new Set(myAssets.value.map(a => a.name))
      const newItems = dbHeldAssets
        .filter(d => !existingNames.has(d.name))
        .map(d => ({
          id: `HELD-${d.id}`,
          name: d.name,
          size: d.size || '-',
          type: d.type || '数据',
          icon: d.icon || '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>',
          iconBg: d.iconBg || 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)'
        }))
      myAssets.value = [...newItems, ...myAssets.value]
    }

    // 加载申请的他人资产（已授权）- 从DataAuthView等流转过来的授权数据
    // 目前项目中"申请的他人资产"数据在DataAssetManageView为静态数据，这里保持同步
    // 已授权的静态资产 B002 已经在列表中，无需重复添加
  } catch (e) {
    console.warn('[可信计算] 从数据库加载资产失败:', e)
  }
}

const selectedAssets = ref([])

const toggleAsset = (id) => {
  const idx = selectedAssets.value.indexOf(id)
  if (idx > -1) {
    selectedAssets.value.splice(idx, 1)
  } else {
    selectedAssets.value.push(id)
  }
}

// ========== 阶段定义 ==========
const stages = computed(() => {
  // 发起计算：没有状态区分，始终为pending
  const initStage = {
    title: '发起计算',
    state: 'pending',
    progress: 0
  }
  // 计算结果：有3种状态（计算中active/计算完成completed/计算失败failed）
  let resultState = 'pending'
  let resultProgress = 0
  if (taskData.value.statusType === 'running') {
    resultState = 'active'
    resultProgress = taskData.value.progress || 0
  } else if (taskData.value.statusType === 'done') {
    resultState = 'completed'
    resultProgress = 100
  } else if (taskData.value.statusType === 'failed') {
    resultState = 'failed'
    resultProgress = taskData.value.progress || 0
  }
  const resultStage = {
    title: '计算结果',
    state: resultState,
    progress: resultProgress
  }
  return [initStage, resultStage]
})

// ========== 任务数据 ==========
const computeHeaderMetaItems = computed(() => [
  { value: '#' + taskData.value.id },
  { value: taskData.value.engine },
  { value: taskData.value.createTime }
])

const taskData = ref({
  name: '',
  status: '',
  statusType: '',
  id: '',
  engine: '',
  algorithm: '',
  computeType: '',
  node: '',
  contract: '',
  createTime: '',
  progress: 0,
  logs: [],
  errorMsg: '',
  tokenMintTime: ''
})

// ========== 计算中相关数据 ==========
const onlineNodes = ref(2)
const totalNodes = ref(2)
const totalDuration = ref(25) // 总预计时长（秒）
const cpuUsage = ref(32)
const memoryUsage = ref(38)
const throughput = ref('2.4 GB/s')
const throughputTrend = ref('up')
const remainingTime = computed(() => {
  const progress = taskData.value.progress || 0
  if (progress >= 100) return '已完成'
  if (progress <= 0) return `约${totalDuration.value}秒`
  const remainSec = Math.round(totalDuration.value * (1 - progress / 100))
  if (remainSec >= 60) {
    const mins = Math.floor(remainSec / 60)
    const secs = remainSec % 60
    return `约${mins}分${secs}秒`
  }
  return `约${remainSec}秒`
})

const computeNodes = ref([
  { id: 1, name: 'Node-20260420001', role: '计算节点', status: '计算中', statusType: 'active' },
  { id: 2, name: 'Node-20260420002', role: '同步节点', status: '已连接', statusType: 'connected' }
])

// ========== 已使用的数据资产 ==========
const usedAssets = computed(() => {
  const allAssets = [...myAssets.value.map(a => ({ ...a, owner: null })), ...authorizedOtherAssets.value]
  return allAssets.filter(a => selectedAssets.value.includes(a.id))
})

// ========== 场景数据定义 ==========

// 场景一：正常流程（无异常）—— 计算中阶段的日志
const scenarioRunningNormal = [
  { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
  { time: '14:30:05', type: 'info', message: '进度加载指令 Load-001 首次成功获取数据，当前进度 ~10%，中间结果 Mid-001 已生成' },
  { time: '14:30:08', type: 'info', message: '多方安全计算执行中，当前步骤 Step-002，中间结果 Mid-002，进度 ~30%' },
  { time: '14:30:11', type: 'info', message: '中间结果交互正常，Mid-003 已生成，进度 ~50%，CPU 42%/内存 48%' },
  { time: '14:30:20', type: 'info', message: '运算接近完成，Mid-004 已生成，进度 ~85%，CPU 48%/内存 52%' },
  { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载全程正常' }
]

// 场景二：异常-重试-降级-成功（进度加载异常不影响主流程）
const scenarioRunningWarn = [
  { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
  { time: '14:30:05', type: 'warn', message: '进度加载指令 Load-001 返回"无动态数据反馈"，标记进度加载异常（Err-001），自动重试 1/3' },
  { time: '14:30:08', type: 'warn', message: '进度加载第2次重试仍无反馈（2/3），累计异常2次，中间结果 Mid-002 正常，加密运算持续执行' },
  { time: '14:30:11', type: 'warn', message: '进度加载第3次重试失败（3/3），终止重试，异常备案 Record-001，间接统计完成率 65%' },
  { time: '14:30:20', type: 'info', message: '运算收尾阶段，中间结果 Mid-005 汇总中，间接统计完成率 95%，进度加载异常未影响主流程' },
  { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载异常已归档（Err-001/Record-001）' }
]

// 场景三：异常-重试失败-计算失败
const scenarioRunningFailed = [
  { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
  { time: '14:30:05', type: 'info', message: '计算环境初始化完成，开始运算，中间结果 Mid-001 已生成，进度 ~15%，CPU 32%/内存 38%' },
  { time: '14:30:08', type: 'error', message: '检测到计算节点异常：Node-20260420002 连接超时（Err-002），CPU 40%/内存 45%' },
  { time: '14:30:11', type: 'warn', message: '自动重试 1/3：尝试重新建立节点连接，间隔 3 秒' },
  { time: '14:30:14', type: 'info', message: '节点连接恢复，继续计算，中间结果 Mid-002 已生成，进度 ~35%' },
  { time: '14:30:18', type: 'error', message: '二次异常：中间结果校验失败，哈希不匹配（Err-003），可能存在数据篡改风险' },
  { time: '14:30:21', type: 'error', message: '第2次重试失败（2/3）：重新传输数据并校验，仍然失败，CPU 52%/内存 58%' },
  { time: '14:30:24', type: 'error', message: '第3次重试失败（3/3）：判定为不可恢复错误，异常备案 Record-002' },
  { time: '14:30:25', type: 'error', message: '计算失败，任务终止，通证未铸造，他人资产调用次数已消耗' }
]

// 场景一终态：全顺完成日志
const scenarioDoneNormal = [
  { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
  { time: '14:30:05', type: 'info', message: '进度加载指令 Load-001 首次成功获取数据，当前进度 ~10%，中间结果 Mid-001 已生成' },
  { time: '14:30:08', type: 'info', message: '多方安全计算执行中，当前步骤 Step-002，中间结果 Mid-002，进度 ~30%' },
  { time: '14:30:11', type: 'info', message: '中间结果交互正常，Mid-003 已生成，进度 ~50%，CPU 42%/内存 48%' },
  { time: '14:30:20', type: 'info', message: '运算接近完成，Mid-004 已生成，进度 ~85%，CPU 48%/内存 52%' },
  { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载全程正常' },
  { time: '14:30:26', type: 'success', message: '计算结果已铸造成数据通证，通证ID：Token-Res-001' }
]

// 场景二终态：异常归档但计算成功
const scenarioDoneWithWarn = [
  { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
  { time: '14:30:05', type: 'warn', message: '进度加载指令 Load-001 返回"无动态数据反馈"，标记进度加载异常（Err-001），自动重试 1/3' },
  { time: '14:30:08', type: 'warn', message: '进度加载第2次重试仍无反馈（2/3），累计异常2次，中间结果 Mid-002 正常，加密运算持续执行' },
  { time: '14:30:11', type: 'warn', message: '进度加载第3次重试失败（3/3），终止重试，异常备案 Record-001，间接统计完成率 65%' },
  { time: '14:30:20', type: 'info', message: '运算收尾阶段，中间结果 Mid-005 汇总中，间接统计完成率 95%，进度加载异常未影响主流程' },
  { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载异常已归档（Err-001/Record-001）' },
  { time: '14:30:26', type: 'success', message: '计算结果已铸造成数据通证，通证ID：Token-Res-001' },
  { time: '14:30:27', type: 'warn', message: '异常日志已同步推送至资产链管中心存档，备案ID：Record-001，用于后续故障排查' }
]

// ========== 模拟加载任务数据 ==========
const loadTaskData = async (id) => {
  // 先尝试从数据库加载
  try {
    const dbTask = await DataFlowService.getComputeTask(id)
    if (dbTask) {
      // 从数据库加载成功，恢复任务状态
      const statusMap = {
        [COMPUTE_TASK_STATUS.PENDING]: { status: '等待中', statusType: 'pending' },
        [COMPUTE_TASK_STATUS.RUNNING]: { status: '运行中', statusType: 'running' },
        [COMPUTE_TASK_STATUS.DONE]: { status: '已完成', statusType: 'done' },
        [COMPUTE_TASK_STATUS.FAILED]: { status: '失败', statusType: 'failed' },
        [COMPUTE_TASK_STATUS.STOPPED]: { status: '已停止', statusType: 'pending' }
      }
      const s = statusMap[dbTask.statusType] || { status: '等待中', statusType: 'pending' }

      taskData.value = {
        name: dbTask.name,
        status: s.status,
        statusType: s.statusType,
        id: String(dbTask.id),
        engine: dbTask.engine || '',
        algorithm: dbTask.algorithm || '',
        computeType: dbTask.computeType || '',
        node: dbTask.node || '',
        contract: dbTask.contract || '',
        createTime: dbTask.createdAt ? new Date(dbTask.createdAt).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-') : '',
        progress: dbTask.progress || 0,
        errorMsg: dbTask.errorMsg || '',
        tokenMintTime: dbTask.tokenMintTime || '',
        logs: dbTask.logs || [{ time: new Date().toLocaleTimeString('zh-CN', { hour12: false }), type: 'info', message: '任务已创建，等待发起计算' }]
      }

      // 恢复已选择的资产
      selectedAssets.value = dbTask.selectedAssetIds || []

      // 尝试从 localStorage 合并更新（DB可能缺少某些字段）
      try {
        const lsSaved = localStorage.getItem('tds_compute_tasks_state')
        if (lsSaved) {
          const lsStates = JSON.parse(lsSaved)
          const lsState = lsStates[String(dbTask.id)]
          if (lsState) {
            // 如果 localStorage 的状态比 DB 更新，用 localStorage 的
            if (lsState.statusType === 'done' && dbTask.statusType !== COMPUTE_TASK_STATUS.DONE) {
              taskData.value.status = lsState.status || taskData.value.status
              taskData.value.statusType = lsState.statusType || taskData.value.statusType
              taskData.value.progress = lsState.progress ?? taskData.value.progress
              taskData.value.tokenMintTime = lsState.tokenMintTime || taskData.value.tokenMintTime
              taskData.value.errorMsg = lsState.errorMsg || taskData.value.errorMsg
              if (lsState.logs) taskData.value.logs = lsState.logs
              if (lsState.selectedAssetIds) selectedAssets.value = lsState.selectedAssetIds
            }
          }
        }
      } catch (e) {
        console.warn('[可信计算] 从localStorage合并任务状态失败:', e)
      }

      // 如果是运行中状态，恢复模拟
      if (dbTask.statusType === COMPUTE_TASK_STATUS.RUNNING) {
        selectedStageIndex.value = 1
        resetMonitorData('normal')
        startSimulation('normal')
      } else if (dbTask.statusType === COMPUTE_TASK_STATUS.DONE || dbTask.statusType === COMPUTE_TASK_STATUS.FAILED) {
        selectedStageIndex.value = 1
      } else {
        selectedStageIndex.value = 0
      }
      return
    }
  } catch (e) {
    console.warn('[可信计算] 从数据库加载任务失败，回退到静态数据:', e)
  }

  // 回退到静态mock数据
  // running / running-normal / T20240004 → 场景一（正常）运行中
  // running-warn / T20240001 → 场景二（异常降级）运行中
  // done / T20240002 → 场景一终态（正常完成）
  // done-warn / T20240005 → 场景二终态（异常归档但成功）
  // failed / T20240003 → 场景三（计算失败）

  const isRunningNormal = id === 'running-normal' || id === 'T20240004'
  const isRunningWarn = id === 'running' || id === 'T20240001'
  const isDoneNormal = id === 'done' || id === 'T20240002'
  const isDoneWarn = id === 'done-warn' || id === 'T20240005'
  const isFailed = id === 'failed' || id === 'T20240003'

  if (isRunningNormal) {
    // 场景一：正常流程（无异常）运行中
    taskData.value = {
      name: '用户画像模型训练',
      status: '运行中',
      statusType: 'running',
      id: 'T20240002',
      engine: '联邦学习 FL',
      algorithm: '联合建模',
      computeType: '医疗健康',
      node: 'Node-20260420001',
      contract: 'TDS-Secure-v1.8',
      createTime: '2026-04-19 09:00',
      progress: 0,
      errorMsg: '',
      tokenMintTime: '',
      logs: [...scenarioRunningNormal],
      scenarioType: 'normal',
      simulationPhase: 0
    }
    selectedAssets.value = ['A002', 'A004', 'B002']
    selectedStageIndex.value = 1
    resetMonitorData('normal')
    startSimulation('normal')
  } else if (isRunningWarn) {
    // 场景二：异常-重试-降级运行中（进度加载异常，主计算正常）
    taskData.value = {
      name: '跨域数据融合分析',
      status: '运行中',
      statusType: 'running',
      id: 'T20240001',
      engine: '联邦学习 FL',
      algorithm: '联邦学习，学习率0.01',
      computeType: '能源电力',
      node: 'Node-20260420001',
      contract: 'TDS-Default-v2.1',
      createTime: '2026-04-20 14:30',
      progress: 0,
      errorMsg: '',
      tokenMintTime: '',
      logs: [...scenarioRunningWarn],
      // 场景元信息
      scenarioType: 'warn',
      simulationPhase: 0
    }
    selectedAssets.value = ['A001', 'A002', 'B002']
    selectedStageIndex.value = 1
    resetMonitorData('warn')
    startSimulation('warn')
  } else if (isDoneNormal) {
    // 场景一：正常完成（全顺无异常）
    taskData.value = {
      name: '用户画像模型训练',
      status: '已完成',
      statusType: 'done',
      id: 'T20240002',
      engine: '联邦学习 FL',
      algorithm: '联合建模',
      computeType: '医疗健康',
      node: 'Node-20260420001',
      contract: 'TDS-Secure-v1.8',
      createTime: '2026-04-19 09:00',
      progress: 100,
      errorMsg: '',
      tokenMintTime: '2026-04-19 13:25',
      logs: [...scenarioDoneNormal]
    }
    selectedAssets.value = ['A002', 'A004', 'B002']
    selectedStageIndex.value = 1
  } else if (isDoneWarn) {
    // 场景二终态：异常归档但计算成功
    taskData.value = {
      name: '跨域数据融合分析',
      status: '已完成',
      statusType: 'done',
      id: 'T20240001',
      engine: '联邦学习 FL',
      algorithm: '联邦学习，学习率0.01',
      computeType: '能源电力',
      node: 'Node-20260420001',
      contract: 'TDS-Default-v2.1',
      createTime: '2026-04-20 14:30',
      progress: 100,
      errorMsg: '',
      tokenMintTime: '2026-04-20 14:31',
      logs: [...scenarioDoneWithWarn]
    }
    selectedAssets.value = ['A001', 'A002', 'B002']
    selectedStageIndex.value = 1
  } else if (isFailed) {
    // 场景三：异常-重试失败-计算失败
    taskData.value = {
      name: '能源消耗联合统计',
      status: '失败',
      statusType: 'failed',
      id: 'T20240003',
      engine: 'TEE 可信执行环境',
      algorithm: '联合统计',
      computeType: '能源电力',
      node: 'Node-20260420001',
      contract: 'TDS-Default-v2.1',
      createTime: '2026-04-18 16:45',
      progress: 45,
      errorMsg: '中间结果校验失败：哈希不匹配（Err-003），节点 Node-20260420002 连接超时后恢复但数据完整性校验未通过，重试3次均失败，任务终止（备案ID：Record-002）',
      tokenMintTime: '',
      logs: [...scenarioRunningFailed]
    }
    selectedAssets.value = ['A001', 'B002']
    selectedStageIndex.value = 1
    computeNodes.value = [
      { id: 1, name: 'Node-20260420001', role: '计算节点', status: '已断开', statusType: 'disconnected' },
      { id: 2, name: 'Node-20260420002', role: '同步节点', status: '连接超时', statusType: 'disconnected' }
    ]
  } else {
    // 默认等待中
    taskData.value = {
      name: '新建计算任务',
      status: '等待中',
      statusType: 'pending',
      id: id || 'T00000000',
      engine: '联邦学习 FL',
      algorithm: '联合统计',
      computeType: '未分类',
      node: 'Node-20260420001',
      contract: 'TDS-Default-v2.1',
      createTime: new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-'),
      progress: 0,
      errorMsg: '',
      tokenMintTime: '',
      logs: [
        { time: new Date().toLocaleTimeString('zh-CN', { hour12: false }), type: 'info', message: '任务已创建，等待发起计算' }
      ]
    }
    selectedAssets.value = []
    selectedStageIndex.value = 0
  }
}

// ========== 重置监控数据 ==========
const resetMonitorData = (scenarioType) => {
  if (scenarioType === 'warn') {
    cpuUsage.value = 35
    memoryUsage.value = 42
    throughput.value = '2.1 GB/s'
    throughputTrend.value = 'up'
    onlineNodes.value = 2
    totalNodes.value = 2
    computeNodes.value = [
      { id: 1, name: 'Node-20260420001', role: '计算节点', status: '计算中', statusType: 'active' },
      { id: 2, name: 'Node-20260420002', role: '同步节点', status: '已连接', statusType: 'connected' }
    ]
  }
}

// ========== 模拟进度（按场景时间线推进） ==========
const startSimulation = (scenarioType = 'warn') => {
  if (simulationTimer) clearInterval(simulationTimer)

  // 场景时间线定义：[触发秒数, 进度值, CPU, 内存, 日志追加, 节点状态变化, 吞吐量]
  const timelines = {
    // 场景一：正常流程（无异常）
    normal: [
      { at: 5, progress: 10, cpu: 35, mem: 40, log: { time: '14:30:05', type: 'info', message: '进度加载指令 Load-001 首次成功获取数据，当前进度 ~10%，中间结果 Mid-001 已生成' } },
      { at: 8, progress: 30, cpu: 42, mem: 48, log: { time: '14:30:08', type: 'info', message: '多方安全计算执行中，当前步骤 Step-002，中间结果 Mid-002，进度 ~30%' } },
      { at: 11, progress: 50, cpu: 45, mem: 50, log: { time: '14:30:11', type: 'info', message: '中间结果交互正常，Mid-003 已生成，进度 ~50%' } },
      { at: 20, progress: 85, cpu: 48, mem: 52, log: { time: '14:30:20', type: 'info', message: '运算接近完成，Mid-004 已生成，进度 ~85%' } },
      { at: 25, progress: 100, cpu: 30, mem: 35, log: { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载全程正常' }, finish: true }
    ],
    // 场景二：异常-重试-降级运行（进度加载异常不影响主计算）
    warn: [
      { at: 5, progress: 8, cpu: 35, mem: 42, log: { time: '14:30:05', type: 'warn', message: '进度加载指令 Load-001 返回"无动态数据反馈"，标记进度加载异常（Err-001），自动重试 1/3' } },
      { at: 8, progress: 20, cpu: 40, mem: 46, log: { time: '14:30:08', type: 'warn', message: '进度加载第2次重试仍无反馈（2/3），累计异常2次，中间结果 Mid-002 正常，加密运算持续执行' } },
      { at: 11, progress: 65, cpu: 48, mem: 52, log: { time: '14:30:11', type: 'warn', message: '进度加载第3次重试失败（3/3），终止重试，异常备案 Record-001，间接统计完成率 65%' } },
      { at: 20, progress: 95, cpu: 50, mem: 55, log: { time: '14:30:20', type: 'info', message: '运算收尾阶段，中间结果 Mid-005 汇总中，间接统计完成率 95%，进度加载异常未影响主流程' } },
      { at: 25, progress: 100, cpu: 30, mem: 35, log: { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载异常已归档（Err-001/Record-001）' }, finish: true, finishType: 'done-warn' }
    ],
    // 场景三：异常-重试失败-计算失败
    failed: [
      { at: 5, progress: 15, cpu: 32, mem: 38, log: { time: '14:30:05', type: 'info', message: '计算环境初始化完成，开始运算，中间结果 Mid-001 已生成，进度 ~15%' } },
      { at: 8, progress: 25, cpu: 40, mem: 45, log: { time: '14:30:08', type: 'error', message: '检测到计算节点异常：Node-20260420002 连接超时（Err-002）' }, nodeChange: { id: 2, status: '连接超时', statusType: 'disconnected' } },
      { at: 11, progress: 25, cpu: 42, mem: 47, log: { time: '14:30:11', type: 'warn', message: '自动重试 1/3：尝试重新建立节点连接，间隔 3 秒' } },
      { at: 14, progress: 35, cpu: 45, mem: 50, log: { time: '14:30:14', type: 'info', message: '节点连接恢复，继续计算，中间结果 Mid-002 已生成，进度 ~35%' }, nodeChange: { id: 2, status: '已恢复', statusType: 'connected' } },
      { at: 18, progress: 35, cpu: 52, mem: 58, log: { time: '14:30:18', type: 'error', message: '二次异常：中间结果校验失败，哈希不匹配（Err-003），可能存在数据篡改风险' } },
      { at: 21, progress: 35, cpu: 52, mem: 58, log: { time: '14:30:21', type: 'error', message: '第2次重试失败（2/3）：重新传输数据并校验，仍然失败' } },
      { at: 24, progress: 35, cpu: 52, mem: 58, log: { time: '14:30:24', type: 'error', message: '第3次重试失败（3/3）：判定为不可恢复错误，异常备案 Record-002' } },
      { at: 25, progress: 45, cpu: 0, mem: 0, log: { time: '14:30:25', type: 'error', message: '计算失败，任务终止，通证未铸造，他人资产调用次数已消耗' }, finish: true, finishType: 'failed' }
    ]
  }

  const timeline = timelines[scenarioType] || timelines.warn
  let elapsed = 0
  let stepIndex = 0

  simulationTimer = setInterval(() => {
    elapsed++

    // 检查是否到达某个时间节点
    while (stepIndex < timeline.length && elapsed >= timeline[stepIndex].at) {
      const step = timeline[stepIndex]

      // 更新进度
      taskData.value.progress = step.progress

      // 更新资源监控
      cpuUsage.value = step.cpu
      memoryUsage.value = step.mem

      // 更新吞吐量
      if (step.progress > 0 && step.progress < 100) {
        throughput.value = `${(1.8 + Math.random() * 1.2).toFixed(1)} GB/s`
        throughputTrend.value = Math.random() > 0.3 ? 'up' : 'down'
      }

      // 追加日志
      if (step.log && !taskData.value.logs.find(l => l.time === step.log.time && l.message === step.log.message)) {
        taskData.value.logs.push({ ...step.log })
      }

      // 节点状态变化
      if (step.nodeChange) {
        const node = computeNodes.value.find(n => n.id === step.nodeChange.id)
        if (node) {
          node.status = step.nodeChange.status
          node.statusType = step.nodeChange.statusType
        }
      }

      // 计算完成
      if (step.finish) {
        clearInterval(simulationTimer)
        simulationTimer = null

        if (step.finishType === 'failed') {
          // 场景三：计算失败
          taskData.value.statusType = 'failed'
          taskData.value.status = '失败'
          taskData.value.errorMsg = '中间结果校验失败：哈希不匹配（Err-003），节点 Node-20260420002 连接超时后恢复但数据完整性校验未通过，重试3次均失败，任务终止（备案ID：Record-002）'
          computeNodes.value.forEach(n => {
            n.status = '已断开'
            n.statusType = 'disconnected'
          })
          onlineNodes.value = 0
        } else if (step.finishType === 'done-warn') {
          // 场景二终态：异常归档但计算成功
          taskData.value.statusType = 'done'
          taskData.value.status = '已完成'
          taskData.value.tokenMintTime = '2026-04-20 14:31'
          taskData.value.logs.push({ time: '14:30:26', type: 'success', message: '计算结果已铸造成数据通证，通证ID：Token-Res-001' })
          taskData.value.logs.push({ time: '14:30:27', type: 'warn', message: '异常日志已同步推送至资产链管中心存档，备案ID：Record-001，用于后续故障排查' })
        } else {
          // 场景一终态：全顺完成
          taskData.value.statusType = 'done'
          taskData.value.status = '已完成'
          taskData.value.tokenMintTime = '2026-04-20 14:31'
          taskData.value.logs.push({ time: '14:30:26', type: 'success', message: '计算结果已铸造成数据通证，通证ID：Token-Res-001' })
        }

        // 同步到数据库：保存最终状态
        DataFlowService.updateComputeTask(taskData.value.id, {
          status: taskData.value.status,
          statusType: taskData.value.statusType === 'done' ? COMPUTE_TASK_STATUS.DONE : (taskData.value.statusType === 'failed' ? COMPUTE_TASK_STATUS.FAILED : COMPUTE_TASK_STATUS.DONE),
          progress: taskData.value.progress,
          errorMsg: taskData.value.errorMsg,
          tokenMintTime: taskData.value.tokenMintTime,
          logs: taskData.value.logs
        }).catch(e => console.warn('[可信计算] 同步任务最终状态失败:', e))
      }

      stepIndex++
    }

    // 超时保护：超过40秒仍未完成则强制结束
    if (elapsed > 40 && simulationTimer) {
      clearInterval(simulationTimer)
      simulationTimer = null
    }
  }, 1000)
}

// ========== 操作方法 ==========
const goBack = () => {
  router.push('/data-compute-center/compute')
}

const showConfirmModal = ref(false)
const deleteTask = () => {
  showConfirmModal.value = true
}
const handleConfirmDelete = async () => {
  showConfirmModal.value = false
  // 从数据库删除任务
  try {
    await DataFlowService.deleteComputeTask(taskData.value.id)
    console.log('[可信计算] 任务已从数据库删除:', taskData.value.id)
  } catch (e) {
    console.warn('[可信计算] 从数据库删除任务失败:', e)
  }
  goBack()
}

const executeCompute = async () => {
  if (selectedAssets.value.length === 0) return
  taskData.value.statusType = 'running'
  taskData.value.status = '运行中'
  taskData.value.progress = 0
  selectedStageIndex.value = 1
  taskData.value.logs = [
    { time: new Date().toLocaleTimeString('zh-CN', { hour12: false }), type: 'info', message: '加密计算启动，进度加载指令触发，计算环境初始化中' }
  ]
  resetMonitorData('normal')
  startSimulation('normal')
  // 同步到数据库
  try {
    await DataFlowService.updateComputeTask(taskData.value.id, {
      status: '运行中',
      statusType: COMPUTE_TASK_STATUS.RUNNING,
      progress: 0,
      selectedAssetIds: selectedAssets.value,
      logs: taskData.value.logs
    })
  } catch (e) {
    console.warn('[可信计算] 更新任务状态失败:', e)
  }
}

const retryCompute = async () => {
  taskData.value.statusType = 'running'
  taskData.value.status = '运行中'
  taskData.value.progress = 0
  taskData.value.errorMsg = ''
  taskData.value.logs = [
    { time: new Date().toLocaleTimeString('zh-CN', { hour12: false }), type: 'info', message: '重新发起计算，进度加载指令触发' }
  ]
  computeNodes.value = [
    { id: 1, name: 'Node-20260420001', role: '计算节点', status: '计算中', statusType: 'active' },
    { id: 2, name: 'Node-20260420002', role: '同步节点', status: '已连接', statusType: 'connected' }
  ]
  resetMonitorData('normal')
  startSimulation('normal')
  // 同步到数据库
  try {
    await DataFlowService.updateComputeTask(taskData.value.id, {
      status: '运行中',
      statusType: COMPUTE_TASK_STATUS.RUNNING,
      progress: 0,
      errorMsg: '',
      logs: taskData.value.logs
    })
  } catch (e) {
    console.warn('[可信计算] 更新任务状态失败:', e)
  }
}

onMounted(async () => {
  const id = route.params.id
  if (id) {
    await loadTaskData(id)
  }
  // 加载数据资产列表
  loadAssetsFromDB()
})

watch(() => route.params.id, async (newId) => {
  if (newId) {
    if (simulationTimer) {
      clearInterval(simulationTimer)
      simulationTimer = null
    }
    await loadTaskData(newId)
  }
})

onUnmounted(() => {
  if (simulationTimer) {
    clearInterval(simulationTimer)
    simulationTimer = null
  }
  // 组件卸载时保存当前状态到数据库
  if (taskData.value.id && taskData.value.id !== 'T00000000') {
    const statusTypeMap = {
      'pending': COMPUTE_TASK_STATUS.PENDING,
      'running': COMPUTE_TASK_STATUS.RUNNING,
      'done': COMPUTE_TASK_STATUS.DONE,
      'failed': COMPUTE_TASK_STATUS.FAILED
    }
    const dbStatusType = statusTypeMap[taskData.value.statusType] || COMPUTE_TASK_STATUS.PENDING
    const numId = Number(taskData.value.id)

    // 数字ID：保存到DB
    if (!isNaN(numId)) {
      DataFlowService.updateComputeTask(numId, {
        status: taskData.value.status,
        statusType: dbStatusType,
        progress: taskData.value.progress,
        errorMsg: taskData.value.errorMsg,
        tokenMintTime: taskData.value.tokenMintTime,
        logs: taskData.value.logs,
        selectedAssetIds: selectedAssets.value
      }).catch(e => console.warn('[可信计算] 组件卸载时保存任务状态失败:', e))
    }
  }
})
</script>

<style scoped>
.compute-task-detail {
  --color-primary: #3B82F6;
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-danger: #EF4444;
  --color-card: #FFFFFF;
  --color-border: #E5E7EB;
  --color-text: #1F2937;
  --color-text-light: #6B7280;
  --color-bg: #F9FAFB;
  min-height: 100%;
  padding: 24px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: var(--color-text);
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 16px;
}
.loading-spinner { width: 48px; height: 48px; animation: spin 1s linear infinite; }
.loading-spinner svg { width: 100%; height: 100%; color: var(--color-primary); }
.loading-text { font-size: 14px; color: var(--color-text-light); }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

/* 上部分：任务总览 */
.task-overview {
  background: var(--color-card);
  border-radius: 12px;
  padding: 20px 24px;
  border: 1px solid var(--color-border);
  margin-bottom: 20px;
}
.overview-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}
.badge-dot { width: 6px; height: 6px; border-radius: 50%; }
.status-badge.running { background: #DBEAFE; color: #2563EB; }
.status-badge.running .badge-dot { background: #3B82F6; animation: pulse 1.5s infinite; }
.status-badge.done { background: #D1FAE5; color: #059669; }
.status-badge.done .badge-dot { background: #10B981; }
.status-badge.failed { background: #FEE2E2; color: #DC2626; }
.status-badge.failed .badge-dot { background: #EF4444; }
.status-badge.pending { background: #F3F4F6; color: #6B7280; }
.status-badge.pending .badge-dot { background: #9CA3AF; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.meta-row { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--color-text-light); }
.meta-sep { opacity: 0.5; }
.delete-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: transparent;
  border: 1px solid #FECACA;
  border-radius: 8px;
  font-size: 13px;
  color: #DC2626;
  cursor: pointer;
  transition: all 0.2s;
}
.delete-btn:hover { background: #FEE2E2; }
.delete-btn svg { width: 14px; height: 14px; }

/* 下部分：阶段详情 + 日志 */
.detail-content {
  display: flex;
  gap: 20px;
}
.detail-main { flex: 1; min-width: 0; }
.detail-sidebar { width: 400px; flex-shrink: 0; }

/* 阶段卡片 - 使用通用组件 StageCards，此处仅保留间距 */
.stage-cards {
  margin-bottom: 20px;
}

/* 阶段详情面板 */
.stage-detail-panel {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 24px;
}
.detail-section { margin-bottom: 24px; }
.detail-section:last-child { margin-bottom: 0; }
.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 14px 0;
  display: flex;
  align-items: center;
  gap: 6px;
}
.section-title::before {
  content: '';
  width: 3px;
  height: 16px;
  background: var(--color-primary);
  border-radius: 2px;
}

/* ========== 发起计算：资产选择 ========== */
.asset-group { margin-bottom: 16px; }
.asset-group-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text);
  margin-bottom: 10px;
  padding: 8px 12px;
  background: var(--color-bg);
  border-radius: 8px;
}
.asset-group-title svg { width: 16px; height: 16px; color: var(--color-primary); }
.asset-list { display: flex; flex-direction: column; gap: 8px; }
.asset-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: var(--color-bg);
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
.asset-item:hover { border-color: var(--color-primary); }
.asset-item.selected { border-color: var(--color-primary); background: #EFF6FF; }
.asset-checkbox {
  width: 20px;
  height: 20px;
  border: 2px solid #D1D5DB;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
}
.asset-checkbox.checked { background: var(--color-primary); border-color: var(--color-primary); }
.asset-checkbox svg { width: 14px; height: 14px; color: white; }
.asset-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.asset-icon svg { width: 18px; height: 18px; color: white; }
.asset-info { flex: 1; min-width: 0; }
.asset-name { display: block; font-size: 13px; font-weight: 600; color: var(--color-text); }
.asset-meta { display: block; font-size: 12px; color: var(--color-text-light); margin-top: 2px; }
.asset-call-count {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
}
.call-label { font-size: 11px; color: var(--color-text-light); }
.call-value { font-size: 14px; font-weight: 600; color: var(--color-primary); }

/* ========== 发起计算：任务配置 ========== */
.config-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.config-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: var(--color-bg);
  border-radius: 8px;
}
.config-label { font-size: 12px; color: var(--color-text-light); }
.config-value { font-size: 14px; font-weight: 500; color: var(--color-text); }

/* ========== 执行计算按钮 ========== */
.action-section { display: flex; align-items: center; gap: 12px; padding-top: 8px; }
.execute-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.execute-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35); }
.execute-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.execute-btn svg { width: 16px; height: 16px; }
.action-hint { font-size: 13px; color: var(--color-text-light); }

/* ========== 计算结果：计算中（参考QaStepPanel进行中样式） ========== */
.active-progress-card {
  display: flex;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #DBEAFE 0%, #EFF6FF 100%);
  border-radius: 12px;
}
.progress-icon {
  width: 48px;
  height: 48px;
  position: relative;
  flex-shrink: 0;
}
.progress-icon .spinner-ring {
  position: absolute;
  inset: 0;
  border: 3px solid #BFDBFE;
  border-top-color: #3B82F6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
.progress-icon svg {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 24px;
  height: 24px;
  color: #3B82F6;
}
.progress-info { flex: 1; }
.progress-label { font-size: 14px; font-weight: 500; color: var(--color-text); }
.progress-bar-container { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.progress-bar-track { flex: 1; height: 8px; background: #BFDBFE; border-radius: 4px; overflow: hidden; }
.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #3B82F6, #60A5FA);
  border-radius: 4px;
  transition: width 0.3s;
}
.progress-percent { font-size: 14px; font-weight: 600; color: #3B82F6; min-width: 40px; text-align: right; }
.progress-detail { font-size: 12px; color: var(--color-text-light); margin-top: 8px; display: block; }

.metrics-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.metric-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  background: var(--color-bg);
  border-radius: 8px;
  text-align: center;
}
.metric-value { font-size: 20px; font-weight: 700; color: var(--color-text); }
.metric-label { font-size: 12px; color: var(--color-text-light); }

/* 实时监控 */
.monitor-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.monitor-item {
  padding: 14px;
  background: var(--color-bg);
  border-radius: 8px;
}
.monitor-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.monitor-label { font-size: 12px; color: var(--color-text-light); }
.monitor-trend { font-size: 12px; font-weight: 500; }
.monitor-trend.up { color: #10B981; }
.monitor-value { font-size: 18px; font-weight: 600; color: var(--color-text); }
.monitor-bar { height: 6px; background: #E5E7EB; border-radius: 3px; overflow: hidden; margin-bottom: 6px; }
.monitor-fill { height: 100%; background: linear-gradient(90deg, #3B82F6, #60A5FA); border-radius: 3px; transition: width 0.3s; }
.monitor-percent { font-size: 13px; font-weight: 500; color: var(--color-text); }

/* 参与节点 */
.node-list { display: flex; flex-direction: column; gap: 8px; }
.node-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: var(--color-bg);
  border-radius: 8px;
}
.node-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.node-dot.active { background: #3B82F6; animation: pulse 1.5s infinite; }
.node-dot.connected { background: #10B981; }
.node-dot.disconnected { background: #EF4444; }
.node-name { flex: 1; font-size: 13px; font-weight: 500; color: var(--color-text); }
.node-role { font-size: 12px; color: var(--color-text-light); padding: 2px 8px; background: white; border-radius: 4px; }
.node-state { font-size: 12px; font-weight: 500; }
.node-state.active { color: #2563EB; }
.node-state.connected { color: #059669; }
.node-state.disconnected { color: #DC2626; }

/* ========== 计算结果：计算完成 ========== */
.success-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #D1FAE5 0%, #ECFDF5 100%);
  border-radius: 12px;
  border: 1px solid #A7F3D0;
}
.success-icon {
  width: 48px;
  height: 48px;
  background: #10B981;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.success-icon svg { width: 24px; height: 24px; color: white; }
.success-title { font-size: 16px; font-weight: 600; color: #065F46; margin: 0 0 4px 0; }
.success-desc { font-size: 13px; color: #047857; margin: 0; }

/* 数据通证信息 */
.token-card {
  background: var(--color-bg);
  border-radius: 10px;
  padding: 16px;
}
.token-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-border);
}
.token-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.token-icon svg { width: 20px; height: 20px; color: white; }
.token-name { display: block; font-size: 14px; font-weight: 600; color: var(--color-text); }
.token-id { display: block; font-size: 12px; color: var(--color-text-light); margin-top: 2px; }
.token-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.token-item { display: flex; flex-direction: column; gap: 2px; }
.token-label { font-size: 12px; color: var(--color-text-light); }
.token-value { font-size: 13px; font-weight: 500; color: var(--color-text); }
.token-value.mono { font-family: 'SF Mono', Monaco, monospace; font-size: 12px; }

/* 数据使用情况 */
.data-usage-list { display: flex; flex-direction: column; gap: 10px; }
.data-usage-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px;
  background: var(--color-bg);
  border-radius: 8px;
}
.usage-asset-info {
  display: flex;
  align-items: center;
  gap: 10px;
}
.usage-asset-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.usage-asset-icon svg { width: 16px; height: 16px; color: white; }
.usage-asset-name { display: block; font-size: 13px; font-weight: 600; color: var(--color-text); }
.usage-asset-owner { display: block; font-size: 11px; color: var(--color-text-light); }
.usage-call-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--color-text-light);
}
.usage-call-info svg { width: 14px; height: 14px; color: var(--color-text-light); flex-shrink: 0; }
.usage-label { font-size: 12px; color: var(--color-text-light); }
.usage-before { font-size: 12px; color: var(--color-text); }
.usage-after.consumed { font-size: 12px; font-weight: 600; color: #DC2626; }
.usage-consumed-badge {
  font-size: 11px;
  padding: 2px 6px;
  background: #FEE2E2;
  color: #DC2626;
  border-radius: 4px;
  font-weight: 500;
}
.own-label { color: #059669; }
.usage-no-limit { font-size: 12px; font-weight: 500; color: #059669; }

/* ========== 计算结果：计算失败 ========== */
.fail-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #FEE2E2 0%, #FEF2F2 100%);
  border-radius: 12px;
  border: 1px solid #FECACA;
}
.fail-icon {
  width: 48px;
  height: 48px;
  background: #EF4444;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.fail-icon svg { width: 24px; height: 24px; color: white; }
.fail-title { font-size: 16px; font-weight: 600; color: #991B1B; margin: 0 0 4px 0; }
.fail-desc { font-size: 13px; color: #B91C1C; margin: 0; line-height: 1.5; }

.retry-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.retry-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35); }
.retry-btn svg { width: 16px; height: 16px; }

/* ========== 右侧：执行日志 ========== */
.log-panel {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 16px;
  position: sticky;
  top: 24px;
  max-height: calc(100vh - 48px);
  overflow-y: auto;
}
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-border);
}
.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}
.panel-title svg { width: 18px; height: 18px; color: var(--color-primary); }
.log-count { font-size: 12px; color: var(--color-text-light); background: var(--color-bg); padding: 2px 8px; border-radius: 4px; }

.log-timeline { display: flex; flex-direction: column; }
.log-item {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  position: relative;
}
.log-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 16px;
  flex-shrink: 0;
}
.log-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #9CA3AF;
  flex-shrink: 0;
  margin-top: 4px;
}
.log-item.info .log-dot { background: #3B82F6; }
.log-item.success .log-dot { background: #10B981; }
.log-item.warn .log-dot { background: #F59E0B; }
.log-item.error .log-dot { background: #EF4444; }
.log-connector {
  width: 1px;
  flex: 1;
  background: #E5E7EB;
  margin-top: 4px;
}
.log-content { flex: 1; min-width: 0; }
.log-meta { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
.log-time { font-size: 11px; color: var(--color-text-light); font-family: 'SF Mono', Monaco, monospace; }
.log-level {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 3px;
  letter-spacing: 0.5px;
}
.log-level.info { background: #DBEAFE; color: #2563EB; }
.log-level.success { background: #D1FAE5; color: #059669; }
.log-level.warn { background: #FEF3C7; color: #D97706; }
.log-level.error { background: #FEE2E2; color: #DC2626; }
.log-message { font-size: 12px; color: var(--color-text); line-height: 1.5; margin: 0; }

/* ========== 确认删除弹窗 ========== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}
.confirm-modal {
  width: 380px;
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  padding: 28px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: modalIn 0.2s ease-out;
}
@keyframes modalIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
.confirm-icon {
  width: 56px;
  height: 56px;
  background: #FEE2E2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}
.confirm-icon svg { width: 28px; height: 28px; color: #EF4444; }
.confirm-message { font-size: 15px; color: var(--color-text); text-align: center; line-height: 1.6; margin: 0 0 24px 0; }
.confirm-actions { display: flex; gap: 12px; width: 100%; }
.confirm-cancel, .confirm-delete {
  flex: 1;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}
.confirm-cancel { background: #F3F4F6; color: var(--color-text); }
.confirm-cancel:hover { background: #E5E7EB; }
.confirm-delete { background: #EF4444; color: white; }
.confirm-delete:hover { background: #DC2626; }

/* 响应式 */
@media (max-width: 1024px) {
  .detail-content { flex-direction: column; }
  .detail-sidebar { width: 100%; }
  .log-panel { position: static; max-height: none; }
}
@media (max-width: 768px) {
  .metrics-grid, .monitor-grid, .config-grid, .token-grid { grid-template-columns: 1fr; }
  .overview-header { flex-direction: column; gap: 12px; }
}
</style>
