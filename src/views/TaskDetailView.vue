<template>
  <div class="task-detail-view">
    <!-- 数据加载中或无数据时的保护状态 -->
    <div v-if="!currentTask.name" class="loading-state">
      <div class="loading-spinner">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
      </div>
      <p class="loading-text">正在加载任务详情...</p>
    </div>

    <!-- 正常内容：数据加载完成后显示 -->
    <template v-if="currentTask.name">
    <!-- ========== 返回按钮（通用组件内置） ========== -->
    <DetailPageHeader
      back-path="/data-compute-center/compute"
      back-text="可信计算中心"
      :title="currentTask.name"
      :status="currentTask.status"
      :status-type="currentTask.statusType"
      :meta-items="headerMetaItems"
    />
    <!-- ========== 返回按钮结束 ========== -->

    <!-- 上部分：计算项目总览 -->
    <div class="project-overview">
      <div class="overview-header">
        <button class="delete-task-btn" @click="deleteTask">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
          删除任务
        </button>
      </div>

      <!-- 基础信息网格（不含数据规模和参与机构） -->
      <div class="info-grid">
        <div class="info-item" v-for="info in filteredInfoList" :key="info.label">
          <span class="info-label">{{ info.label }}</span>
          <span class="info-value">{{ info.value }}</span>
        </div>
      </div>
    </div>

    <!-- 下部分：阶段详情 + 执行日志 -->
    <div class="detail-content">
      <!-- 左侧：阶段卡片 + 阶段详情 (65%) -->
      <div class="detail-main">
        <!-- 阶段卡片列表 -->
        <div class="stage-cards">
          <div v-for="(step, index) in currentTask.steps" :key="index"
               :class="['stage-card', step.state, { active: selectedStepIndex === index }]"
               @click="selectStep(index)">
            <div class="card-indicator">
              <svg v-if="step.state === 'completed'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              <svg v-else-if="step.state === 'failed'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              <span v-else-if="step.state === 'active'" class="pulse-dot"></span>
              <span v-else class="step-num">{{ index + 1 }}</span>
            </div>
            <div class="card-info">
              <span class="card-title">{{ step.title }}</span>
              <span class="card-status">{{ getStateLabel(step.state) }}</span>
            </div>
            <div class="card-progress" v-if="step.state === 'active' || step.state === 'completed'">
              <div class="progress-line">
                <div class="progress-fill" :style="{ width: step.progress + '%' }"></div>
              </div>
              <span class="progress-text">{{ step.progress }}%</span>
            </div>
            <div class="card-time" v-if="step.time">{{ step.time }}</div>
          </div>
        </div>

        <!-- 阶段详情 -->
        <div class="stage-detail-panel">
          <div class="panel-header">
            <div class="panel-title-section">
              <div class="panel-icon" :class="currentStep.state">
                <svg v-if="currentStep.state === 'completed'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <svg v-else-if="currentStep.state === 'failed'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                <svg v-else-if="currentStep.state === 'active'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/></svg>
              </div>
              <div class="panel-title-text">
                <h3 class="panel-title">{{ currentStep.title }}</h3>
                <span class="panel-meta">
                  <span class="panel-status">{{ getStateLabel(currentStep.state) }}</span>
                  <span v-if="currentStep.time" class="panel-time">· {{ currentStep.time }}</span>
                </span>
              </div>
            </div>
            <div class="panel-progress" v-if="currentStep.state === 'active'">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: currentStep.progress + '%' }"></div>
              </div>
              <span class="progress-label">{{ currentStep.progress }}%</span>
            </div>
          </div>

          <div class="panel-body">
            <!-- 阶段描述 -->
            <div class="detail-section">
              <p class="detail-description">{{ currentStep.description }}</p>
            </div>

            <!-- 执行数据 -->
            <div class="detail-section" v-if="currentStep.metrics && currentStep.metrics.length">
              <h4 class="section-title">执行数据</h4>
              <div class="metrics-grid">
                <div class="metric-item" v-for="metric in currentStep.metrics" :key="metric.label">
                  <span class="metric-value">{{ metric.value }}</span>
                  <span class="metric-label">{{ metric.label }}</span>
                </div>
              </div>
            </div>

            <!-- ========== 已完成状态专属内容 ========== -->
            <template v-if="currentTask.statusType === 'done'">
              <!-- 结果概览 -->
              <div class="detail-section result-overview" v-if="currentStep.resultOverview">
                <h4 class="section-title">结果概览</h4>
                <div class="result-cards">
                  <div class="result-card" v-for="item in currentStep.resultOverview" :key="item.label">
                    <span class="result-value">{{ item.value }}</span>
                    <span class="result-label">{{ item.label }}</span>
                  </div>
                </div>
              </div>

              <!-- 计算结果下载 -->
              <div class="detail-section download-section" v-if="currentStep.downloadUrl">
                <div class="download-card">
                  <div class="download-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                  </div>
                  <div class="download-info">
                    <span class="download-title">计算结果文件</span>
                    <span class="download-meta">{{ currentStep.downloadSize || '—' }}</span>
                  </div>
                  <button class="download-btn">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    下载
                  </button>
                </div>
              </div>

              <!-- 链上存证 -->
              <div class="detail-section" v-if="currentStep.chainInfo">
                <h4 class="section-title">链上存证</h4>
                <div class="chain-info-card">
                  <div class="chain-row">
                    <span class="chain-label">区块高度</span>
                    <span class="chain-value">{{ currentStep.chainInfo.blockHeight }}</span>
                  </div>
                  <div class="chain-row">
                    <span class="chain-label">交易哈希</span>
                    <span class="chain-value txid">{{ currentStep.chainInfo.txid }}</span>
                  </div>
                  <div class="chain-row">
                    <span class="chain-label">存证时间</span>
                    <span class="chain-value">{{ currentStep.chainInfo.time }}</span>
                  </div>
                  <a class="chain-link" href="#">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    在区块浏览器查看
                  </a>
                </div>
              </div>
            </template>

            <!-- ========== 进行中状态专属内容 ========== -->
            <template v-if="currentTask.statusType === 'running'">
              <!-- 实时计算监控 -->
              <div class="detail-section monitor-section" v-if="currentStep.state === 'active'">
                <h4 class="section-title">实时监控</h4>
                <div class="monitor-grid">
                  <div class="monitor-item">
                    <div class="monitor-header">
                      <span class="monitor-label">数据吞吐量</span>
                      <span class="monitor-trend up">↑ 12%</span>
                    </div>
                    <span class="monitor-value">2.4 GB/s</span>
                  </div>
                  <div class="monitor-item">
                    <div class="monitor-header">
                      <span class="monitor-label">CPU利用率</span>
                    </div>
                    <div class="monitor-bar">
                      <div class="monitor-fill" style="width: 72%"></div>
                    </div>
                    <span class="monitor-percent">72%</span>
                  </div>
                  <div class="monitor-item">
                    <div class="monitor-header">
                      <span class="monitor-label">内存占用</span>
                    </div>
                    <div class="monitor-bar">
                      <div class="monitor-fill" style="width: 58%"></div>
                    </div>
                    <span class="monitor-percent">58%</span>
                  </div>
                </div>
              </div>

              <!-- 节点状态 -->
              <div class="detail-section node-status-section" v-if="currentStep.state === 'active'">
                <h4 class="section-title">参与节点</h4>
                <div class="node-status-list">
                  <div class="node-status-item" v-for="party in currentTask.parties" :key="party.id">
                    <span class="node-dot" :class="party.statusType"></span>
                    <span class="node-name">{{ party.name }}</span>
                    <span class="node-role">{{ party.role }}</span>
                    <span class="node-state" :class="party.statusType">{{ party.status }}</span>
                  </div>
                </div>
              </div>
            </template>

            <!-- ========== 失败状态专属内容 ========== -->
            <template v-if="currentTask.statusType === 'failed'">
              <!-- 失败原因 -->
              <div class="detail-section error-section" v-if="currentStep.state === 'failed' && currentStep.errorMsg">
                <h4 class="section-title error-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  异常详情
                </h4>
                <p class="error-message">{{ currentStep.errorMsg }}</p>
              </div>

              <!-- 错误诊断 -->
              <div class="detail-section" v-if="currentStep.state === 'failed'">
                <h4 class="section-title">错误诊断</h4>
                <div class="diagnosis-list">
                  <div class="diagnosis-item">
                    <span class="diagnosis-icon">1</span>
                    <span class="diagnosis-text">检查网络连接是否稳定</span>
                  </div>
                  <div class="diagnosis-item">
                    <span class="diagnosis-icon">2</span>
                    <span class="diagnosis-text">确认节点硬件状态正常</span>
                  </div>
                  <div class="diagnosis-item">
                    <span class="diagnosis-icon">3</span>
                    <span class="diagnosis-text">验证数据格式是否符合要求</span>
                  </div>
                </div>
              </div>

              <!-- 操作建议 -->
              <div class="detail-section action-section" v-if="currentStep.state === 'failed'">
                <button class="action-btn primary">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
                  重新发起计算
                </button>
                <button class="action-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  获取技术支持
                </button>
              </div>
            </template>

            <!-- ========== 等待中状态专属内容（数据准备阶段） ========== -->
            <template v-if="currentTask.statusType === 'pending' && currentStep.state === 'pending'">
              <!-- 任务初始化：数据准备阶段 -->
              <div class="data-prep-section" v-if="!currentTask.isDataReady">
                <!-- 数据规模和参与机构 -->
                <div class="data-prep-info-bar">
                  <div class="prep-info-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
                    <span class="prep-info-label">数据规模</span>
                    <span class="prep-info-value">{{ dataScale }}</span>
                  </div>
                  <div class="prep-info-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                    <span class="prep-info-label">参与机构</span>
                    <span class="prep-info-value">{{ dataParties }}</span>
                  </div>
                </div>

                <!-- 推荐数据区域 -->
                <div class="detail-section">
                  <div class="section-header">
                    <h4 class="section-title">推荐数据</h4>
                    <span class="section-hint">基于任务类型、企业类型智能推荐</span>
                  </div>
                  <div class="recommended-data-list">
                    <div class="recommended-data-card" v-for="data in recommendedData" :key="data.id">
                      <!-- 已申请等待授权状态 -->
                      <template v-if="data.applyStatus === 'pending'">
                        <div class="data-card-header pending-header">
                          <div class="data-source-icon pending-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7c-2 0-3 1-3 3z"/><path d="M9 12h6M12 9v6"/></svg>
                          </div>
                          <div class="data-card-info">
                            <span class="data-name">{{ data.name }}</span>
                            <span class="data-provider">{{ data.provider }} · {{ data.category }}</span>
                          </div>
                          <div class="pending-status-badge">
                            <span class="pulse-dot"></span>
                            等待授权
                          </div>
                        </div>
                        <div class="data-card-body">
                          <div class="data-desc">{{ data.description }}</div>
                          <div class="data-tags">
                            <span class="data-tag" v-for="tag in data.tags" :key="tag">{{ tag }}</span>
                          </div>
                          <div class="data-meta">
                            <span class="meta-item">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                              {{ data.size }}
                            </span>
                            <span class="meta-item">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                              {{ data.authLevel }}
                            </span>
                          </div>
                          <div class="pending-hint">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                            请等待数据提供方审批授权
                          </div>
                          <div class="cancel-apply-wrapper">
                            <button class="cancel-apply-btn" @click="cancelApply(data)">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                              撤销申请
                            </button>
                          </div>
                        </div>
                      </template>
                      <!-- 正常未申请状态 -->
                      <template v-else-if="data.applyStatus !== 'approved'">
                        <div class="data-card-header">
                          <div class="data-source-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7c-2 0-3 1-3 3z"/><path d="M9 12h6M12 9v6"/></svg>
                          </div>
                          <div class="data-card-info">
                            <span class="data-name">{{ data.name }}</span>
                            <span class="data-provider">{{ data.provider }} · {{ data.category }}</span>
                          </div>
                          <button class="apply-btn" @click="openApplyModal(data)" :class="{ 'public-btn': data.authLevel === '公开数据' }">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-if="data.authLevel === '公开数据'"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><polyline points="9 15 12 18 15 15"/><line x1="12" y1="12" x2="12" y2="18"/></svg>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-else><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
                            {{ data.authLevel === '公开数据' ? '申请使用' : '申请授权' }}
                          </button>
                        </div>
                        <div class="data-card-body">
                          <div class="data-desc">{{ data.description }}</div>
                          <div class="data-tags">
                            <span class="data-tag" v-for="tag in data.tags" :key="tag">{{ tag }}</span>
                          </div>
                          <div class="data-meta">
                            <span class="meta-item">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                              {{ data.size }}
                            </span>
                            <span class="meta-item">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                              {{ data.authLevel }}
                            </span>
                          </div>
                        </div>
                      </template>
                      <!-- 已授权状态 -->
                      <template v-else>
                        <div class="data-card-header approved-header">
                          <div class="data-source-icon approved-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7c-2 0-3 1-3 3z"/><path d="M9 12h6M12 9v6"/></svg>
                          </div>
                          <div class="data-card-info">
                            <span class="data-name">{{ data.name }}</span>
                            <span class="data-provider">{{ data.provider }} · {{ data.category }}</span>
                          </div>
                          <div class="approved-status-badge">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                            已授权
                          </div>
                        </div>
                        <div class="data-card-body">
                          <div class="data-desc">{{ data.description }}</div>
                          <div class="data-tags">
                            <span class="data-tag" v-for="tag in data.tags" :key="tag">{{ tag }}</span>
                          </div>
                          <div class="data-meta">
                            <span class="meta-item">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                              {{ data.size }}
                            </span>
                            <span class="meta-item">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                              {{ data.authLevel }}
                            </span>
                          </div>
                          <div class="approved-info">
                            <div class="approved-info-item">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                              <span>授权时间：2026-04-08</span>
                            </div>
                            <div class="approved-info-item">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                              <span>授权权限：数据查询、计算调用</span>
                            </div>
                          </div>
                          <div class="approved-actions">
                            <button class="add-to-selection-btn" @click="toggleDataSelection(data.id)" :class="{ added: selectedData.includes(data.id) }">
                              <svg v-if="!selectedData.includes(data.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                              {{ selectedData.includes(data.id) ? '已添加' : '添加至数据源' }}
                            </button>
                          </div>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>

                <!-- 已授权数据区域 -->
                <div class="detail-section authorized-section">
                  <div class="section-header">
                    <h4 class="section-title">已授权数据</h4>
                    <span class="section-hint">已获得授权可直接使用的数据</span>
                  </div>
                  <div class="authorized-data-list" v-if="authorizedData.length > 0">
                    <div class="authorized-data-item" 
                         v-for="data in authorizedData" :key="data.id"
                         :class="{ selected: selectedData.includes(data.id) }"
                         @click="toggleDataSelection(data.id)">
                      <div class="checkbox-wrapper">
                        <div class="checkbox" :class="{ checked: selectedData.includes(data.id) }">
                          <svg v-if="selectedData.includes(data.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                      </div>
                      <div class="authorized-data-info">
                        <span class="data-name">{{ data.name }}</span>
                        <span class="data-provider">{{ data.provider }}</span>
                      </div>
                      <div class="data-size-badge">{{ data.size }}</div>
                    </div>
                  </div>
                  <div class="empty-state" v-else>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    <span>暂无已授权数据</span>
                  </div>
                </div>

                <!-- 上传自有数据区域 -->
                <div class="detail-section upload-section" style="margin-top: 16px;">
                  <div class="section-header">
                    <h4 class="section-title">上传自有数据</h4>
                    <span class="section-hint">支持CSV、Excel等格式</span>
                  </div>
                  <div class="upload-area" 
                       :class="{ dragging: isDragging }"
                       @dragover.prevent="isDragging = true"
                       @dragleave="isDragging = false"
                       @drop.prevent="handleFileDrop">
                    <input type="file" ref="fileInput" @change="handleFileSelect" accept=".csv,.xlsx,.xls" style="display: none">
                    <div class="upload-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    </div>
                    <div class="upload-text">
                      <span class="upload-main">拖拽文件到此处，或<span class="upload-link" @click="triggerFileInput">点击上传</span></span>
                      <span class="upload-sub">支持 .csv, .xlsx, .xls 格式，单文件不超过 2GB</span>
                    </div>
                  </div>
                  <!-- 已上传文件列表 -->
                  <div class="uploaded-files" v-if="uploadedFiles.length > 0">
                    <div class="uploaded-file-item" v-for="file in uploadedFiles" :key="file.name">
                      <div class="file-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                      </div>
                      <div class="file-info">
                        <span class="file-name">{{ file.name }}</span>
                        <span class="file-size">{{ file.size }}</span>
                      </div>
                      <div class="file-status" :class="file.status">
                        <svg v-if="file.status === 'success'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                        <div v-else-if="file.status === 'uploading'" class="upload-progress-ring">
                          <svg viewBox="0 0 36 36">
                            <path class="progress-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                            <path class="progress-fill" :stroke-dasharray="`${file.progress}, 100`" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                          </svg>
                        </div>
                        <span v-else class="file-status-text">{{ file.progress }}%</span>
                      </div>
                      <button class="file-remove" @click="removeFile(file)">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- 底部操作区 -->
                <div class="data-prep-footer">
                  <div class="selection-summary">
                    <span class="summary-text">
                      已选择 <strong>{{ selectedData.length + uploadedFiles.length }}</strong> 个数据源
                    </span>
                  </div>
                  <button class="next-step-btn"
                          :disabled="selectedData.length === 0 && uploadedFiles.length === 0"
                          @click="proceedToNext">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                    下一步
                  </button>
                </div>
              </div>

              <!-- 数据准备进度（已选择数据后） -->
              <div class="data-progress-summary" v-else>
                <div class="progress-header">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <span>数据已就绪</span>
                </div>
                <div class="selected-data-tags">
                  <span class="data-tag selected" v-for="id in selectedData" :key="id">
                    {{ authorizedData.find(d => d.id === id)?.name }}
                  </span>
                  <span class="data-tag uploaded" v-for="file in uploadedFiles" :key="file.name">
                    {{ file.name }}
                  </span>
                </div>
              </div>
            </template>

            <!-- 普通等待中状态内容 -->
            <template v-if="currentTask.statusType === 'pending' && currentStep.state !== 'pending'">
              <!-- 等待提示 -->
              <div class="detail-section waiting-section" v-if="currentStep.waitingHint">
                <div class="waiting-hint">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  <span>{{ currentStep.waitingHint }}</span>
                </div>
              </div>

              <!-- 数据准备进度 -->
              <div class="detail-section data-progress" v-if="currentStep.state === 'pending'">
                <h4 class="section-title">数据准备进度</h4>
                <div class="data-parties">
                  <div class="data-party" v-for="party in currentTask.parties" :key="party.id">
                    <div class="data-party-header">
                      <span class="party-name">{{ party.name }}</span>
                      <span class="party-status" :class="party.statusType">{{ party.status }}</span>
                    </div>
                    <div class="data-party-progress">
                      <div class="data-progress-bar">
                        <div class="data-progress-fill" :style="{ width: party.progress || 0 + '%' }"></div>
                      </div>
                      <span class="data-percent">{{ party.progress || 0 }}%</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 预计时间 -->
              <div class="detail-section estimate-section" v-if="currentStep.state === 'pending'">
                <h4 class="section-title">预计时间</h4>
                <div class="estimate-card">
                  <div class="estimate-item">
                    <span class="estimate-label">预计开始</span>
                    <span class="estimate-value">约 {{ currentTask.estimateStart || '—' }}</span>
                  </div>
                  <div class="estimate-item">
                    <span class="estimate-label">预计耗时</span>
                    <span class="estimate-value">{{ currentTask.estimateDuration || '30-50 分钟' }}</span>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- 右侧：执行日志 (%) -->
      <div class="detail-sidebar">
        <div class="log-panel">
          <div class="panel-header">
            <h3 class="panel-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              执行日志
            </h3>
            <span class="log-count">{{ currentTask.logs.length }} 条</span>
          </div>
          <div class="log-timeline">
            <div v-for="(log, index) in currentTask.logs" :key="index" :class="['log-item', log.type]">
              <div class="log-marker">
                <span class="log-dot"></span>
                <span class="log-connector" v-if="index < currentTask.logs.length - 1"></span>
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

    <!-- 申请授权弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showApplyModal" class="modal-mask" @click.self="closeApplyModal">
          <Transition name="modal-pop" appear>
            <div v-if="showApplyModal" class="modal-box apply-modal-box">
              <div class="modal-head">
                <div class="modal-head-left">
                  <div class="modal-dot"></div>
                  <h3 class="modal-head-title">{{ applyModalTitle }}</h3>
                </div>
                <button class="modal-close" @click="closeApplyModal" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <div class="modal-form">
            <!-- 数据基本信息 -->
            <div class="modal-section">
              <h4 class="modal-section-title">数据简介</h4>
              <div class="data-info-card">
                <div class="data-info-header">
                  <div class="data-source-icon large">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7c-2 0-3 1-3 3z"/><path d="M9 12h6M12 9v6"/></svg>
                  </div>
                  <div class="data-info-text">
                    <span class="data-name">{{ applyTargetData?.name }}</span>
                    <span class="data-provider">{{ applyTargetData?.provider }}</span>
                  </div>
                </div>
                <p class="data-info-desc">{{ applyTargetData?.description }}</p>
                <div class="data-info-meta">
                  <span class="meta-badge">{{ applyTargetData?.category }}</span>
                  <span class="meta-badge">{{ applyTargetData?.size }}</span>
                  <span class="meta-badge auth" :class="{ 'meta-badge-public': applyTargetData?.authLevel === '公开数据', 'meta-badge-restricted': applyTargetData?.authLevel === '受限访问' }">{{ applyTargetData?.authLevel }}</span>
                </div>
              </div>
            </div>

            <!-- 申请用途 -->
            <div class="modal-section" v-if="applyTargetData?.authLevel !== '公开数据'">
              <h4 class="modal-section-title">申请用途 <span class="required">*</span></h4>
              <div class="purpose-options">
                <label class="purpose-option" :class="{ selected: applyForm.purpose === 'joint_modeling' }">
                  <input type="radio" v-model="applyForm.purpose" value="joint_modeling">
                  <div class="option-content">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                    <span class="option-title">联合建模</span>
                    <span class="option-desc">用于多方数据协同训练模型</span>
                  </div>
                </label>
                <label class="purpose-option" :class="{ selected: applyForm.purpose === 'joint_statistics' }">
                  <input type="radio" v-model="applyForm.purpose" value="joint_statistics">
                  <div class="option-content">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                    <span class="option-title">联合统计</span>
                    <span class="option-desc">用于多方数据汇总统计分析</span>
                  </div>
                </label>
                <label class="purpose-option" :class="{ selected: applyForm.purpose === 'risk_control' }">
                  <input type="radio" v-model="applyForm.purpose" value="risk_control">
                  <div class="option-content">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    <span class="option-title">风控评估</span>
                    <span class="option-desc">用于信用评估和风险预测</span>
                  </div>
                </label>
              </div>
            </div>

            <!-- 申请调用权限 -->
            <div class="modal-section">
              <h4 class="modal-section-title">申请调用权限 <span class="required">*</span></h4>
              <div class="permission-list">
                <!-- 数据查询 -->
                <div class="permission-item" :class="{
                  selected: applyForm.permissions.includes('read'),
                  disabled: applyTargetData?.authLevel === '受限访问'
                }">
                  <input type="checkbox" v-model="applyForm.permissions" value="read"
                    :disabled="applyTargetData?.authLevel === '受限访问'">
                  <div class="permission-content">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    <span>数据查询</span>
                  </div>
                  <span v-if="applyTargetData?.authLevel === '受限访问'" class="permission-tag">不可用</span>
                </div>
                <!-- 计算调用 -->
                <div class="permission-item" :class="{
                  selected: applyForm.permissions.includes('compute'),
                  'restricted-selected': applyTargetData?.authLevel === '受限访问'
                }">
                  <input type="checkbox" v-model="applyForm.permissions" value="compute"
                    :disabled="applyTargetData?.authLevel === '受限访问'">
                  <div class="permission-content">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>
                    <span>计算调用</span>
                  </div>
                  <span v-if="applyTargetData?.authLevel === '受限访问'" class="permission-tag">唯一可用</span>
                </div>
                <!-- 结果导出 -->
                <div class="permission-item" :class="{
                  selected: applyForm.permissions.includes('export'),
                  disabled: applyTargetData?.authLevel === '受限访问'
                }">
                  <input type="checkbox" v-model="applyForm.permissions" value="export"
                    :disabled="applyTargetData?.authLevel === '受限访问'">
                  <div class="permission-content">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    <span>结果导出</span>
                  </div>
                  <span v-if="applyTargetData?.authLevel === '受限访问'" class="permission-tag">不可用</span>
                </div>
              </div>
              <!-- 受限访问说明 -->
              <div v-if="applyTargetData?.authLevel === '受限访问'" class="restricted-notice mt-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <div class="restricted-notice-content">
                  <span class="restricted-desc">该数据仅支持计算调用权限，用于多方安全计算场景。</span>
                </div>
              </div>
            </div>

            <!-- 附加说明 -->
            <div class="modal-section">
              <h4 class="modal-section-title">附加说明</h4>
              <textarea class="apply-textarea" 
                        v-model="applyForm.reason"
                        placeholder="请简要说明数据使用计划（可选）..."
                        rows="3"></textarea>
            </div>
          </div>
              <div class="modal-foot">
                <button class="btn-cancel" @click="closeApplyModal">取消</button>
                <button class="btn-submit" 
                        :disabled="!canSubmitApply"
                        @click="submitApply">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                  {{ applyTargetData?.authLevel === '公开数据' ? '确认使用' : '提交申请' }}
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 全局确认删除弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showConfirmModal" class="modal-mask" @click.self="closeConfirmModal">
          <Transition name="modal-pop" appear>
            <div v-if="showConfirmModal" class="modal-box confirm-modal-box">
              <div class="modal-head">
                <div class="modal-head-left">
                  <div class="modal-dot"></div>
                  <h3 class="modal-head-title">确认删除</h3>
                </div>
                <button class="modal-close" @click="closeConfirmModal" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <div class="modal-form confirm-content">
                <div class="confirm-icon warning">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
                <p class="confirm-message">{{ confirmMessage }}</p>
              </div>
              <div class="modal-foot">
                <button class="btn-cancel" @click="closeConfirmModal">取消</button>
                <button class="btn-submit btn-danger" @click="handleConfirm">确认删除</button>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DetailPageHeader } from '@/components/common'

const route = useRoute()
const router = useRouter()
const selectedStepIndex = ref(0)

// 详情页头部元信息
const headerMetaItems = computed(() => [
  { value: '#' + currentTask.value?.id },
  { value: currentTask.value?.engine },
  { value: currentTask.value?.taskType },
  { value: currentTask.value?.createTime }
])

// 模拟进度定时器
let simulationTimer = null

// 加载任务数据到可变ref
const taskData = ref({
  name: '',
  status: '',
  statusType: '',
  id: '',
  engine: '',
  taskType: '',
  createTime: '',
  dataSize: '',
  steps: [],
  infoList: [],
  quickStats: [],
  logs: [],
  parties: [],
  selectedStepIndex: 0
})

const loadTaskData = (id) => {
  const data = getTaskData(id)
  if (data) {
    taskData.value = data
    selectedStepIndex.value = data.selectedStepIndex || 0
  }
}

// 替换 currentTask 为从 taskData 读取
const currentTask = computed(() => taskData.value || {})

// 过滤后的基础信息（排除数据规模和参与机构）
const filteredInfoList = computed(() => {
  if (!currentTask.value?.infoList || !Array.isArray(currentTask.value.infoList)) return []
  return currentTask.value.infoList.filter(info =>
    info.label !== '数据规模' && info.label !== '参与机构'
  )
})

// 数据准备模块的动态数据
const dataScale = computed(() => {
  if (!currentTask.value?.infoList) return '—'
  const info = currentTask.value.infoList.find(i => i.label === '数据规模')
  return info?.value || '—'
})

const dataParties = computed(() => {
  if (!currentTask.value?.infoList) return '—'
  const info = currentTask.value.infoList.find(i => i.label === '参与机构')
  return info?.value || '—'
})

const getStateLabel = (state) => {
  const labels = {
    completed: '已完成',
    active: '进行中',
    failed: '执行失败',
    pending: '等待中',
    cancelled: '已取消'
  }
  return labels[state] || '未知'
}

// ========== 数据准备阶段相关 ==========

// 推荐数据列表
const recommendedData = ref([
  {
    id: 'rec-001',
    name: '企业工商信息数据集',
    provider: '国家工商总局',
    category: '企业信息',
    description: '覆盖全国超过5000万家企业的工商登记信息，包括注册资本、经营范围、股东信息等核心字段。数据经过脱敏处理，符合数据安全要求。',
    size: '2.8 GB',
    authLevel: '授权使用',
    tags: ['企业信息', '工商数据', '信用评估'],
    applyStatus: null // null: 未申请, pending: 等待授权, approved: 已授权
  },
  {
    id: 'rec-002',
    name: '金融机构交易流水',
    provider: '中国银联',
    category: '金融交易',
    description: '匿名化处理后的跨行交易数据，包含交易金额、时间、类型等要素，适用于反欺诈和风控建模场景。',
    size: '15.6 GB',
    authLevel: '受限访问',
    tags: ['交易数据', '风控建模', '反欺诈'],
    applyStatus: 'pending'
  },
  {
    id: 'rec-003',
    name: '行业产能利用率统计',
    provider: '国家统计局',
    category: '宏观统计',
    description: '各行业产能利用率月度统计数据，适用于宏观经济分析和行业趋势预测。',
    size: '156 MB',
    authLevel: '公开数据',
    tags: ['宏观数据', '行业统计'],
    applyStatus: null
  }
])

// 已授权数据列表
const authorizedData = ref([
  { id: 'auth-001', name: '企业信用评分数据', provider: '征信中心', size: '890 MB' },
  { id: 'auth-002', name: '历史信贷记录', provider: '央行征信', size: '2.3 GB' }
])

// 已选中的数据（勾选）
const selectedData = ref([])

// 上传的文件列表
const uploadedFiles = ref([])
const isDragging = ref(false)
const fileInput = ref(null)

// 弹窗相关
const showApplyModal = ref(false)
const applyTargetData = ref(null)
const applyForm = ref({
  purpose: '',
  permissions: [],
  reason: ''
})

// ========== 全局确认删除弹窗 ==========
const showConfirmModal = ref(false)
const confirmMessage = ref('')
const confirmCallback = ref(null)

const openConfirmModal = (message, callback) => {
  confirmMessage.value = message
  confirmCallback.value = callback
  showConfirmModal.value = true
}

const closeConfirmModal = () => {
  showConfirmModal.value = false
  confirmMessage.value = ''
  confirmCallback.value = null
}

const handleConfirm = () => {
  if (confirmCallback.value) {
    confirmCallback.value()
  }
  closeConfirmModal()
}

// 弹窗标题
const applyModalTitle = computed(() => {
  if (!applyTargetData.value) return '申请数据授权'
  const authLevel = applyTargetData.value.authLevel
  if (authLevel === '公开数据') return '申请使用公开数据'
  if (authLevel === '受限访问') return '申请受限访问数据'
  return '申请数据授权'
})

// 计算是否可提交申请
const canSubmitApply = computed(() => {
  // 公开数据只需要选择用途
  if (applyTargetData.value?.authLevel === '公开数据') {
    return !!applyForm.value.purpose
  }
  // 受限访问只需要选择用途（权限默认只有计算调用）
  if (applyTargetData.value?.authLevel === '受限访问') {
    return !!applyForm.value.purpose
  }
  // 授权使用需要选择用途和至少一个权限
  return applyForm.value.purpose && applyForm.value.permissions.length > 0
})

// 切换数据选中状态
const toggleDataSelection = (dataId) => {
  const index = selectedData.value.indexOf(dataId)
  if (index > -1) {
    selectedData.value.splice(index, 1)
  } else {
    selectedData.value.push(dataId)
  }
}

// 打开申请弹窗
const openApplyModal = (data) => {
  applyTargetData.value = data
  // 受限访问默认选中计算调用
  const defaultPermissions = data.authLevel === '受限访问' ? ['compute'] : []
  applyForm.value = {
    purpose: '',
    permissions: defaultPermissions,
    reason: ''
  }
  showApplyModal.value = true
}

// 关闭申请弹窗
const closeApplyModal = () => {
  showApplyModal.value = false
  applyTargetData.value = null
}

// 提交申请
const submitApply = () => {
  if (!canSubmitApply.value) return

  const dataIndex = recommendedData.value.findIndex(d => d.id === applyTargetData.value.id)
  if (dataIndex > -1) {
    const authLevel = applyTargetData.value.authLevel
    // 公开数据直接授权通过
    if (authLevel === '公开数据') {
      recommendedData.value[dataIndex].applyStatus = 'approved'
      // 自动添加到已选数据
      if (!selectedData.value.includes(applyTargetData.value.id)) {
        selectedData.value.push(applyTargetData.value.id)
      }
    } else {
      // 其他类型需要等待授权
      recommendedData.value[dataIndex].applyStatus = 'pending'
    }
  }

  closeApplyModal()
  // 可以在这里添加 toast 提示
}

// 撤销申请
const cancelApply = (data) => {
  const dataIndex = recommendedData.value.findIndex(d => d.id === data.id)
  if (dataIndex > -1) {
    recommendedData.value[dataIndex].applyStatus = null
  }
}

// 触发文件选择
const triggerFileInput = () => {
  fileInput.value?.click()
}

// 处理文件选择
const handleFileSelect = (event) => {
  const files = event.target.files
  if (files.length > 0) {
    addFiles(Array.from(files))
  }
}

// 处理拖拽上传
const handleFileDrop = (event) => {
  isDragging.value = false
  const files = event.dataTransfer.files
  if (files.length > 0) {
    addFiles(Array.from(files))
  }
}

// 添加文件到列表
const addFiles = (files) => {
  files.forEach(file => {
    const fileObj = {
      name: file.name,
      size: formatFileSize(file.size),
      status: 'uploading',
      progress: 0,
      rawFile: file
    }
    uploadedFiles.value.push(fileObj)
    
    // 模拟上传进度
    simulateUpload(fileObj)
  })
}

// 模拟上传进度
const simulateUpload = (fileObj) => {
  const interval = setInterval(() => {
    fileObj.progress += Math.random() * 20
    if (fileObj.progress >= 100) {
      fileObj.progress = 100
      fileObj.status = 'success'
      clearInterval(interval)
    }
  }, 200)
}

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
}

// 移除文件
const removeFile = (file) => {
  const index = uploadedFiles.value.indexOf(file)
  if (index > -1) {
    uploadedFiles.value.splice(index, 1)
  }
}

// 删除任务
const deleteTask = () => {
  openConfirmModal('确定要删除该任务吗？删除后无法恢复。', () => {
    router.push('/tasks')
  })
}

// 下一步 - 推进到下一个阶段
const proceedToNext = () => {
  if (!taskData.value) return
  
  const steps = taskData.value.steps
  if (!steps) return
  
  const currentIdx = selectedStepIndex.value
  
  // 停止当前模拟
  if (simulationTimer) {
    clearInterval(simulationTimer)
    simulationTimer = null
  }
  
  // 标记当前阶段为已完成
  if (steps[currentIdx]) {
    steps[currentIdx].state = 'completed'
    steps[currentIdx].progress = 100
    steps[currentIdx].time = new Date().toLocaleTimeString('zh-CN', { hour12: false })
  }
  
  // 如果还有下一个阶段，进入下一个阶段
  if (currentIdx < steps.length - 1) {
    const nextIdx = currentIdx + 1
    selectedStepIndex.value = nextIdx
    taskData.value.selectedStepIndex = nextIdx
    
    // 如果是进行中状态，启动模拟进度
    if (steps[nextIdx].state !== 'completed') {
      steps[nextIdx].state = 'active'
      startSimulation(nextIdx)
    }
  }
  
  // 更新任务状态
  updateTaskStatus()
}

// 启动阶段模拟进度
const startSimulation = (stepIndex) => {
  if (!taskData.value || !taskData.value.steps[stepIndex]) return
  
  const step = taskData.value.steps[stepIndex]
  step.state = 'active'
  
  // 清除之前的定时器
  if (simulationTimer) {
    clearInterval(simulationTimer)
  }
  
  // 模拟进度更新
  simulationTimer = setInterval(() => {
    if (!taskData.value || !taskData.value.steps[stepIndex]) {
      clearInterval(simulationTimer)
      return
    }
    
    const currentStep = taskData.value.steps[stepIndex]
    if (currentStep.progress < 100) {
      // 随机增加 5-15%
      const increment = Math.floor(Math.random() * 11) + 5
      currentStep.progress = Math.min(100, currentStep.progress + increment)
    }
    
    // 如果达到100%，自动完成阶段
    if (currentStep.progress >= 100) {
      clearInterval(simulationTimer)
      simulationTimer = null
      currentStep.progress = 100
      currentStep.state = 'completed'
      currentStep.time = new Date().toLocaleTimeString('zh-CN', { hour12: false })
      
      // 自动进入下一步（如果有）
      if (stepIndex < taskData.value.steps.length - 1) {
        setTimeout(() => {
          if (selectedStepIndex.value === stepIndex) {
            selectedStepIndex.value = stepIndex + 1
            taskData.value.selectedStepIndex = stepIndex + 1
            startSimulation(stepIndex + 1)
          }
        }, 500)
      }
      
      updateTaskStatus()
    }
  }, 300)
}

// 更新任务总状态
const updateTaskStatus = () => {
  if (!taskData.value || !taskData.value.steps) return
  
  const completedCount = taskData.value.steps.filter(s => s.state === 'completed').length
  const totalCount = taskData.value.steps.length
  
  if (completedCount === totalCount) {
    taskData.value.status = '已完成'
    taskData.value.statusType = 'done'
  } else if (taskData.value.steps.some(s => s.state === 'active')) {
    taskData.value.status = '进行中'
    taskData.value.statusType = 'running'
  } else {
    taskData.value.status = '待开始'
    taskData.value.statusType = 'pending'
  }
}

// 根据任务ID和状态返回不同数据
function getTaskData(id) {
  const taskConfigs = {
    // 旧版ID兼容
    '00829': { status: 'running-warn', stepIndex: 2 },
    '00830': { status: 'pending', stepIndex: 0 },
    '00827': { status: 'failed', stepIndex: 2 },
    '00828': { status: 'done', stepIndex: 4 },
    // 新版任务ID映射
    'T20240001': { status: 'running-warn', stepIndex: 2 },  // 场景二：异常降级运行中
    'T20240002': { status: 'done', stepIndex: 4 },           // 场景一：正常完成
    'T20240003': { status: 'failed', stepIndex: 2 },          // 场景三：计算失败
    'T20240004': { status: 'running-normal', stepIndex: 2 },  // 场景一：正常运行中
    'T20240005': { status: 'done-warn', stepIndex: 4 }        // 场景二终态：异常归档但成功
  }
  
  const config = taskConfigs[id] || taskConfigs['T20240001']
  selectedStepIndex.value = config.stepIndex
  
  const tasksData = {
    // 场景一：正常流程运行中（无异常）
    'running-normal': {
      id: 'T20240004',
      name: '能源消耗预测',
      status: '运行中',
      statusType: 'running',
      engine: '联邦学习 FL',
      taskType: '能源电力',
      algorithm: '时序预测',
      node: 'Node-20260420001',
      createTime: '2026-04-25 10:00:00',
      dataSize: '256 TB',
      quickStats: [
        { value: '34%', label: '计算进度' },
        { value: '约17秒', label: '预计剩余' },
        { value: '2/2', label: '节点在线' }
      ],
      infoList: [
        { label: '计算引擎', value: '联邦学习 FL' },
        { label: '任务类型', value: '能源电力' },
        { label: '算法类型', value: '时序预测' },
        { label: '可信节点', value: 'Node-20260420001' },
        { label: '数据规模', value: '256 TB' },
        { label: '参与机构', value: '2 家' }
      ],
      steps: [
        { title: '数据准备', state: 'completed', time: '14:30:00', summary: '各方数据已就绪，等待计算', progress: 100,
          description: '已完成各参与方的数据准备工作，包括数据格式校验、字段映射及质量检测。各方数据源已就位，校验通过后可发起计算。',
          metrics: [{ label: '数据条数', value: '1,284,592' }, { label: '数据质量', value: '98.5%' }, { label: '校验耗时', value: '2s' }] },
        { title: '加密传输', state: 'completed', time: '14:30:02', summary: '数据加密完成，安全传输就绪', progress: 100,
          description: '使用同态加密技术对原始数据进行加密处理，通过安全通道传输至计算节点。全程数据处于密文状态，任何节点无法获取原始数据。',
          metrics: [{ label: '加密算法', value: 'Paillier' }, { label: '密钥分片', value: '2/2' }, { label: '传输耗时', value: '2s' }] },
        { title: '多方计算', state: 'active', time: '进行中', summary: '正在执行联邦学习训练', progress: 34, waitingHint: '多方节点正在协同计算中...',
          description: '各参与方节点正在执行联邦学习训练，进度加载指令 Load-001 正常返回数据，中间结果 Mid-001~Mid-002 已生成。',
          metrics: [{ label: '当前进度', value: '34%' }, { label: '中间结果', value: 'Mid-002' }, { label: 'CPU', value: '42%' }] },
        { title: '结果解密', state: 'pending', time: '', summary: '等待计算完成后解密结果', progress: 0, waitingHint: '等待多方计算阶段完成',
          description: '待多方计算完成后，使用分布式密钥对结果进行解密还原，生成最终的明文统计结果。' },
        { title: '存证上链', state: 'pending', time: '', summary: '将结果哈希写入区块链', progress: 0, waitingHint: '等待解密结果',
          description: '将计算结果及过程哈希值写入区块链存证，确保计算过程可追溯、结果不可篡改。' }
      ],
      parties: [
        { id: 1, name: '华东能源集团', role: '数据提供方', node: 'Node-20260420001', status: '计算中', statusType: 'active', color: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' },
        { id: 2, name: '气象数据中心', role: '数据提供方', node: 'Node-20260420002', status: '已连接', statusType: 'connected', color: 'linear-gradient(135deg, #8B9DC3 0%, #667eea 100%)' }
      ],
      logs: [
        { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
        { time: '14:30:05', type: 'info', message: '进度加载指令 Load-001 首次成功获取数据，当前进度 ~10%，中间结果 Mid-001 已生成' },
        { time: '14:30:08', type: 'info', message: '多方安全计算执行中，当前步骤 Step-002，中间结果 Mid-002，进度 ~30%' },
        { time: '14:30:11', type: 'info', message: '中间结果交互正常，Mid-003 已生成，进度 ~50%，CPU 42%/内存 48%' }
      ]
    },
    // 场景二：异常-重试-降级运行中（进度加载异常，主计算正常）
    'running-warn': {
      id: 'T20240001',
      name: '跨域数据融合分析',
      status: '运行中',
      statusType: 'running',
      engine: '联邦学习 FL',
      taskType: '能源电力',
      algorithm: '联邦学习，学习率0.01',
      node: 'Node-20260420001',
      createTime: '2026-04-20 14:30:00',
      dataSize: '256 TB',
      quickStats: [
        { value: '65%', label: '计算进度' },
        { value: '约9秒', label: '预计剩余' },
        { value: '2/2', label: '节点在线' }
      ],
      infoList: [
        { label: '计算引擎', value: '联邦学习 FL' },
        { label: '任务类型', value: '能源电力' },
        { label: '算法类型', value: '联邦学习，学习率0.01' },
        { label: '可信节点', value: 'Node-20260420001' },
        { label: '数据规模', value: '256 TB' },
        { label: '参与机构', value: '2 家' }
      ],
      steps: [
        { title: '数据准备', state: 'completed', time: '14:30:00', summary: '各方数据已就绪，等待计算', progress: 100,
          description: '已完成各参与方的数据准备工作，包括数据格式校验、字段映射及质量检测。各方数据源已就位，校验通过后可发起计算。',
          metrics: [{ label: '数据条数', value: '1,284,592' }, { label: '数据质量', value: '98.5%' }, { label: '校验耗时', value: '2s' }] },
        { title: '加密传输', state: 'completed', time: '14:30:02', summary: '数据加密完成，安全传输就绪', progress: 100,
          description: '使用同态加密技术对原始数据进行加密处理，通过安全通道传输至计算节点。全程数据处于密文状态，任何节点无法获取原始数据。',
          metrics: [{ label: '加密算法', value: 'Paillier' }, { label: '密钥分片', value: '2/2' }, { label: '传输耗时', value: '2s' }] },
        { title: '多方计算', state: 'active', time: '进行中', summary: '加密运算正常执行，进度加载异常降级运行', progress: 65, waitingHint: '进度加载异常（Err-001），主计算流程不受影响，运算持续执行中...',
          description: '各参与方节点正在执行密态下的联合统计计算。进度加载指令 Load-001 持续返回"无动态数据反馈"，重试3次均失败，已终止重试并备案（Record-001）。主计算流程不受影响，中间结果 Mid-001~Mid-005 正常生成。',
          metrics: [{ label: '当前进度', value: '65%（间接统计）' }, { label: '中间结果', value: 'Mid-003' }, { label: '异常状态', value: '进度加载降级' }] },
        { title: '结果解密', state: 'pending', time: '', summary: '等待计算完成后解密结果', progress: 0, waitingHint: '等待多方计算阶段完成',
          description: '待多方计算完成后，使用分布式密钥对结果进行解密还原，生成最终的明文统计结果。解密过程需多方密钥共同参与。' },
        { title: '存证上链', state: 'pending', time: '', summary: '将结果哈希写入区块链', progress: 0, waitingHint: '等待解密结果',
          description: '将计算结果及过程哈希值写入区块链存证，确保计算过程可追溯、结果不可篡改。' }
      ],
      parties: [
        { id: 1, name: '华东能源集团', role: '数据提供方', node: 'Node-20260420001', status: '计算中', statusType: 'active', color: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' },
        { id: 2, name: '气象数据中心', role: '数据提供方', node: 'Node-20260420002', status: '已连接', statusType: 'connected', color: 'linear-gradient(135deg, #8B9DC3 0%, #667eea 100%)' }
      ],
      logs: [
        { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
        { time: '14:30:05', type: 'warn', message: '进度加载指令 Load-001 返回"无动态数据反馈"，标记进度加载异常（Err-001），自动重试 1/3' },
        { time: '14:30:08', type: 'warn', message: '进度加载第2次重试仍无反馈（2/3），累计异常2次，中间结果 Mid-002 正常，加密运算持续执行' },
        { time: '14:30:11', type: 'warn', message: '进度加载第3次重试失败（3/3），终止重试，异常备案 Record-001，间接统计完成率 65%' }
      ]
    },
    // 场景一终态：正常完成（全顺无异常）
    done: {
      id: 'T20240002',
      name: '用户画像模型训练',
      status: '已完成',
      statusType: 'done',
      engine: '联邦学习 FL',
      taskType: '医疗健康',
      algorithm: '联合建模',
      node: 'Node-20260420001',
      createTime: '2026-04-19 09:00:00',
      dataSize: '128 TB',
      quickStats: [
        { value: '100%', label: '完成度' },
        { value: '25.555s', label: '总耗时' },
        { value: '2/2', label: '参与方' }
      ],
      infoList: [
        { label: '计算引擎', value: '联邦学习 FL' },
        { label: '任务类型', value: '医疗健康' },
        { label: '算法类型', value: '联合建模' },
        { label: '可信节点', value: 'Node-20260420001' },
        { label: '数据规模', value: '128 TB' },
        { label: '参与机构', value: '2 家' }
      ],
      steps: [
        { title: '数据准备', state: 'completed', time: '14:30:00', summary: '医疗数据脱敏处理完成', progress: 100,
          description: '完成医疗数据的脱敏处理和特征工程，包括患者画像构建、疾病编码标准化等准备工作。符合HIPAA数据安全标准。',
          metrics: [{ label: '数据条数', value: '856,234' }, { label: '特征维度', value: '128' }, { label: '脱敏方式', value: 'k-匿名' }] },
        { title: '加密传输', state: 'completed', time: '14:30:02', summary: '数据加密完成，安全传输就绪', progress: 100,
          description: '使用同态加密技术对原始数据进行加密处理，通过安全通道传输至计算节点。全程数据处于密文状态，任何节点无法获取原始数据。',
          metrics: [{ label: '加密算法', value: 'Paillier' }, { label: '密钥分片', value: '2/2' }, { label: '传输耗时', value: '2s' }] },
        { title: '多方计算', state: 'completed', time: '14:30:25', summary: '联邦训练收敛完成，进度加载全程正常', progress: 100,
          description: '加密计算完成，结果标识 Res-001，耗时 25.555 秒。进度加载指令 Load-001 全程正常返回数据，中间结果 Mid-001~Mid-004 均正常生成。',
          metrics: [{ label: '迭代轮数', value: '50轮' }, { label: '模型精度', value: '94.2%' }, { label: '收敛阈值', value: '0.001' }],
          resultOverview: [{ label: 'AUC指标', value: '0.942' }, { label: '召回率', value: '91.3%' }, { label: '精确率', value: '89.7%' }] },
        { title: '结果解密', state: 'completed', time: '14:30:26', summary: '全局模型聚合成功', progress: 100,
          description: '聚合后的全局模型参数已解密完成，模型参数已安全导出，可供数据使用方下载使用。',
          metrics: [{ label: '模型大小', value: '256 MB' }, { label: '参数量', value: '1.2M' }],
          downloadUrl: '/downloads/model_v1.zip',
          downloadSize: '256 MB' },
        { title: '存证上链', state: 'completed', time: '14:30:26', summary: '结果已铸造成数据通证并上链存证', progress: 100,
          description: '计算结果哈希及模型指纹已写入区块链存证，同时铸造数据通证 Token-Res-001。全程可追溯、不可篡改。',
          metrics: [{ label: '区块高度', value: '18,592,847' }, { label: 'TXID', value: '0x7f3a...' }, { label: '通证ID', value: 'Token-Res-001' }],
          chainInfo: { blockHeight: '18,592,847', txid: '0x7f3a8b2c...', time: '14:30:26' } }
      ],
      parties: [
        { id: 1, name: '中山医院', role: '数据提供方', node: 'Node-20260420001', status: '已完成', statusType: 'done', color: 'linear-gradient(135deg, #8FAE8B 0%, #6E8E6C 100%)' },
        { id: 2, name: '气象数据中心', role: '数据提供方', node: 'Node-20260420002', status: '已完成', statusType: 'done', color: 'linear-gradient(135deg, #8B9DC3 0%, #667eea 100%)' }
      ],
      logs: [
        { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
        { time: '14:30:05', type: 'info', message: '进度加载指令 Load-001 首次成功获取数据，当前进度 ~10%，中间结果 Mid-001 已生成' },
        { time: '14:30:08', type: 'info', message: '多方安全计算执行中，当前步骤 Step-002，中间结果 Mid-002，进度 ~30%' },
        { time: '14:30:11', type: 'info', message: '中间结果交互正常，Mid-003 已生成，进度 ~50%，CPU 42%/内存 48%' },
        { time: '14:30:20', type: 'info', message: '运算接近完成，Mid-004 已生成，进度 ~85%，CPU 48%/内存 52%' },
        { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载全程正常' },
        { time: '14:30:26', type: 'success', message: '计算结果已铸造成数据通证，通证ID：Token-Res-001' }
      ]
    },
    // 场景三：异常-重试失败-计算失败
    failed: {
      id: 'T20240003',
      name: '能源消耗联合统计',
      status: '失败',
      statusType: 'failed',
      engine: 'TEE 可信执行环境',
      taskType: '能源电力',
      algorithm: '联合统计',
      node: 'Node-20260420001',
      createTime: '2026-04-18 16:45:00',
      dataSize: '512 TB',
      quickStats: [
        { value: '45%', label: '中断进度' },
        { value: '14:30:25', label: '故障时间' },
        { value: 'Err-003', label: '异常ID' }
      ],
      infoList: [
        { label: '计算引擎', value: 'TEE 可信执行环境' },
        { label: '任务类型', value: '能源电力' },
        { label: '算法类型', value: '联合统计' },
        { label: '可信节点', value: 'Node-20260420001' },
        { label: '数据规模', value: '512 TB' },
        { label: '参与机构', value: '2 家' }
      ],
      steps: [
        { title: '数据准备', state: 'completed', time: '14:30:00', summary: '能源数据采集完成', progress: 100,
          description: '能源消耗数据采集和清洗完成，包括工业用电、居民用电等各类数据源。数据已按统一格式规范化处理。',
          metrics: [{ label: '数据条数', value: '2,847,293' }, { label: '数据源', value: '12 个' }] },
        { title: '加密传输', state: 'completed', time: '14:30:02', summary: '数据已传入TEE环境', progress: 100,
          description: '数据已加密传输至TEE可信执行环境，硬件级安全保障。远程认证通过，enclave运行正常。',
          metrics: [{ label: '传输方式', value: 'TLS 1.3' }, { label: 'enclave ID', value: 'enf-8a2c...' }] },
        { title: '多方计算', state: 'failed', time: '14:30:25', summary: '中间结果校验失败，计算中断', progress: 45,
          description: '计算过程中 Node-20260420002 连接超时（Err-002），部分恢复后二次异常：中间结果校验失败，哈希不匹配（Err-003）。重试3次均失败，判定为不可恢复错误。',
          errorMsg: '中间结果校验失败：哈希不匹配（Err-003），节点 Node-20260420002 连接超时后恢复但数据完整性校验未通过，重试3次均失败，任务终止（备案ID：Record-002）',
          metrics: [{ label: '错误码', value: 'Err-003' }, { label: '故障节点', value: 'Node-20260420002' }, { label: '备案ID', value: 'Record-002' }] },
        { title: '结果解密', state: 'cancelled', time: '', summary: '因前置阶段失败已取消', progress: 0,
          description: '因前置阶段失败，此阶段已取消。计算结果未生成，无需解密。' },
        { title: '存证上链', state: 'cancelled', time: '', summary: '因前置阶段失败已取消', progress: 0,
          description: '因前置阶段失败，此阶段已取消。未产生有效的计算结果可供存证。' }
      ],
      parties: [
        { id: 1, name: '华东能源集团', role: '数据提供方', node: 'Node-20260420001', status: '已断开', statusType: 'disconnected', color: 'linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%)' },
        { id: 2, name: '气象数据中心', role: '数据提供方', node: 'Node-20260420002', status: '连接超时', statusType: 'disconnected', color: 'linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%)' }
      ],
      logs: [
        { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
        { time: '14:30:05', type: 'info', message: '计算环境初始化完成，开始运算，中间结果 Mid-001 已生成，进度 ~15%' },
        { time: '14:30:08', type: 'error', message: '检测到计算节点异常：Node-20260420002 连接超时（Err-002）' },
        { time: '14:30:11', type: 'warn', message: '自动重试 1/3：尝试重新建立节点连接' },
        { time: '14:30:14', type: 'info', message: '节点连接恢复，继续计算，中间结果 Mid-002 已生成' },
        { time: '14:30:18', type: 'error', message: '二次异常：中间结果校验失败，哈希不匹配（Err-003）' },
        { time: '14:30:21', type: 'error', message: '第2次重试失败（2/3）：重新传输数据并校验，仍然失败' },
        { time: '14:30:24', type: 'error', message: '第3次重试失败（3/3）：判定为不可恢复错误，异常备案 Record-002' },
        { time: '14:30:25', type: 'error', message: '计算失败，任务终止，通证未铸造，他人资产调用次数已消耗' }
      ]
    },
    pending: {
      id: '00830',
      name: '金融联合风控建模',
      status: '等待中',
      statusType: 'pending',
      engine: '联邦学习 FL',
      taskType: '金融风控',
      algorithm: '联合建模',
      node: '西南0327节点',
      createTime: '2026-04-08 09:15:00',
      dataSize: '64 TB',
      estimateStart: '09:20',
      estimateDuration: '30-50 分钟',
      isDataReady: false, // 标识是否已完成数据准备阶段
      quickStats: [
        { value: '0%', label: '完成度' },
        { value: '待开始', label: '状态' },
        { value: '2/3', label: '数据就绪' }
      ],
      infoList: [
        { label: '计算引擎', value: '联邦学习 FL' },
        { label: '任务类型', value: '金融风控' },
        { label: '算法类型', value: '联合建模' },
        { label: '可信节点', value: '西南0327节点' },
        { label: '数据规模', value: '64 TB' },
        { label: '参与机构', value: '3 家' }
      ],
      steps: [
        { title: '数据准备', state: 'pending', time: '', summary: '项目初始化，等待数据就绪', progress: 0, waitingHint: '请选择数据源或上传自有数据...',
          description: '请为计算任务添加所需数据。支持从推荐数据中选择外部数据，或上传自有数据。确认数据后点击"下一步"。',
          metrics: [] },
        { title: '加密传输', state: 'pending', time: '', summary: '待数据准备完成后执行', progress: 0, waitingHint: '等待数据准备阶段完成',
          description: '待数据准备完成后，将对数据进行加密处理并传输至计算节点。采用同态加密确保计算过程隐私。' },
        { title: '多方计算', state: 'pending', time: '', summary: '待加密传输完成后执行', progress: 0, waitingHint: '等待加密传输阶段完成',
          description: '执行联邦学习训练，迭代优化风控模型参数。预计需要30-50轮迭代收敛。' },
        { title: '结果解密', state: 'pending', time: '', summary: '待计算完成后执行', progress: 0, waitingHint: '等待多方计算阶段完成',
          description: '计算完成后，解密并导出最终的风控模型。模型将用于信用评估和风险预测。' },
        { title: '存证上链', state: 'pending', time: '', summary: '待结果生成后执行', progress: 0, waitingHint: '等待结果解密阶段完成',
          description: '将模型参数哈希及计算记录上链存证。存证可用于监管合规和审计追溯。' }
      ],
      parties: [
        { id: 1, name: '招商银行', role: '数据提供方', node: '华东0324', status: '上传中 45%', statusType: 'pending', progress: 45, color: 'linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%)' },
        { id: 2, name: '平安科技', role: '数据提供方', node: '华南0325', status: '待上传', statusType: 'pending', progress: 0, color: 'linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%)' },
        { id: 3, name: '风控联盟', role: '计算节点', node: '西南0327', status: '就绪', statusType: 'ready', progress: 100, color: 'linear-gradient(135deg, #A68B6A 0%, #C4A98C 100%)' }
      ],
      logs: [
        { time: '09:15:00', type: 'info', message: '任务已创建，等待数据提供方就绪' },
        { time: '09:15:05', type: 'info', message: '风控联盟计算节点已就绪' },
        { time: '09:15:10', type: 'warn', message: '等待招商银行上传数据...' },
        { time: '09:16:30', type: 'info', message: '招商银行数据校验中' }
      ]
    },
    // 场景二终态：异常归档但计算成功
    'done-warn': {
      id: 'T20240005',
      name: '跨域数据融合分析（异常归档）',
      status: '已完成',
      statusType: 'done',
      engine: '联邦学习 FL',
      taskType: '能源电力',
      algorithm: '联邦学习，学习率0.01',
      node: 'Node-20260420001',
      createTime: '2026-04-20 14:30:00',
      dataSize: '256 TB',
      quickStats: [
        { value: '100%', label: '完成度' },
        { value: '25.555s', label: '总耗时' },
        { value: 'Err-001', label: '异常归档' }
      ],
      infoList: [
        { label: '计算引擎', value: '联邦学习 FL' },
        { label: '任务类型', value: '能源电力' },
        { label: '算法类型', value: '联邦学习，学习率0.01' },
        { label: '可信节点', value: 'Node-20260420001' },
        { label: '数据规模', value: '256 TB' },
        { label: '参与机构', value: '2 家' }
      ],
      steps: [
        { title: '数据准备', state: 'completed', time: '14:30:00', summary: '各方数据已就绪，等待计算', progress: 100,
          description: '已完成各参与方的数据准备工作，包括数据格式校验、字段映射及质量检测。各方数据源已就位，校验通过后可发起计算。',
          metrics: [{ label: '数据条数', value: '1,284,592' }, { label: '数据质量', value: '98.5%' }, { label: '校验耗时', value: '2s' }] },
        { title: '加密传输', state: 'completed', time: '14:30:02', summary: '数据加密完成，安全传输就绪', progress: 100,
          description: '使用同态加密技术对原始数据进行加密处理，通过安全通道传输至计算节点。全程数据处于密文状态，任何节点无法获取原始数据。',
          metrics: [{ label: '加密算法', value: 'Paillier' }, { label: '密钥分片', value: '2/2' }, { label: '传输耗时', value: '2s' }] },
        { title: '多方计算', state: 'completed', time: '14:30:25', summary: '加密计算完成（进度加载异常已归档）', progress: 100,
          description: '加密计算完成，结果标识 Res-001，耗时 25.555 秒。进度加载指令 Load-001 全程返回"无动态数据反馈"，重试3次均失败，已终止重试并备案（Record-001/Err-001）。主计算流程不受影响，中间结果 Mid-001~Mid-005 正常生成。',
          metrics: [{ label: '迭代轮数', value: '50轮' }, { label: '模型精度', value: '94.2%' }, { label: '异常归档', value: 'Record-001' }],
          resultOverview: [{ label: 'AUC指标', value: '0.942' }, { label: '召回率', value: '91.3%' }, { label: '精确率', value: '89.7%' }] },
        { title: '结果解密', state: 'completed', time: '14:30:26', summary: '全局模型聚合成功', progress: 100,
          description: '聚合后的全局模型参数已解密完成，模型参数已安全导出，可供数据使用方下载使用。',
          metrics: [{ label: '模型大小', value: '256 MB' }, { label: '参数量', value: '1.2M' }],
          downloadUrl: '/downloads/model_v1.zip',
          downloadSize: '256 MB' },
        { title: '存证上链', state: 'completed', time: '14:30:27', summary: '结果已铸造成数据通证并上链存证，异常日志已归档', progress: 100,
          description: '计算结果哈希及模型指纹已写入区块链存证，同时铸造数据通证 Token-Res-001。异常日志已同步推送至资产链管中心存档（备案ID：Record-001），用于后续故障排查。',
          metrics: [{ label: '区块高度', value: '18,592,847' }, { label: '通证ID', value: 'Token-Res-001' }, { label: '异常备案', value: 'Record-001' }],
          chainInfo: { blockHeight: '18,592,847', txid: '0x7f3a8b2c...', time: '14:30:27' } }
      ],
      parties: [
        { id: 1, name: '华东能源集团', role: '数据提供方', node: 'Node-20260420001', status: '已完成', statusType: 'done', color: 'linear-gradient(135deg, #8FAE8B 0%, #6E8E6C 100%)' },
        { id: 2, name: '气象数据中心', role: '数据提供方', node: 'Node-20260420002', status: '已完成', statusType: 'done', color: 'linear-gradient(135deg, #8B9DC3 0%, #667eea 100%)' }
      ],
      logs: [
        { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发（指令ID：Load-001），计算任务 Task-20260420001 已初始化' },
        { time: '14:30:05', type: 'warn', message: '进度加载指令 Load-001 返回"无动态数据反馈"，标记进度加载异常（Err-001），自动重试 1/3' },
        { time: '14:30:08', type: 'warn', message: '进度加载第2次重试仍无反馈（2/3），累计异常2次，中间结果 Mid-002 正常，加密运算持续执行' },
        { time: '14:30:11', type: 'warn', message: '进度加载第3次重试失败（3/3），终止重试，异常备案 Record-001，间接统计完成率 65%' },
        { time: '14:30:20', type: 'info', message: '运算收尾阶段，中间结果 Mid-005 汇总中，间接统计完成率 95%，进度加载异常未影响主流程' },
        { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载异常已归档（Err-001/Record-001）' },
        { time: '14:30:26', type: 'success', message: '计算结果已铸造成数据通证，通证ID：Token-Res-001' },
        { time: '14:30:27', type: 'warn', message: '异常日志已同步推送至资产链管中心存档，备案ID：Record-001，用于后续故障排查' }
      ]
    }
  }
  
  const result = tasksData[config.status]
  result.selectedStepIndex = config.stepIndex
  return result
}

const currentStep = computed(() => {
  if (!taskData.value?.steps || !Array.isArray(taskData.value.steps) || taskData.value.steps.length === 0) return {}
  if (selectedStepIndex.value >= 0 && selectedStepIndex.value < taskData.value.steps.length) {
    return taskData.value.steps[selectedStepIndex.value]
  }
  return taskData.value.steps[0] || {}
})

const selectStep = (index) => {
  selectedStepIndex.value = index
}

// 页面加载时初始化
onMounted(() => {
  if (route.params.id) {
    loadTaskData(route.params.id)
  }
})

// 监听路由变化
watch(() => route.params.id, (newId, oldId) => {
  if (newId && newId !== oldId) {
    // 停止之前的模拟
    if (simulationTimer) {
      clearInterval(simulationTimer)
      simulationTimer = null
    }
    loadTaskData(newId)
  }
})
</script>

<style>
/* 引入公共样式 */
@import '../styles/variables.css';
@import '../styles/common.css';
@import '../styles/components.css';
</style>

<style scoped>
.task-detail-view {
  --color-primary: #6B7B8C;
  --color-accent: #8B9DC3;
  --color-bg: #F7F8FA;
  --color-card: #FFFFFF;
  --color-border: #E8EAEE;
  --color-text: #3D4551;
  --color-text-light: #8A9199;
  --color-success: #8FAE8B;
  --color-warning: #C4A98C;
  --color-danger: #C49A9A;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  color: var(--color-text);
  line-height: 1.5;
  background: var(--color-bg);
  min-height: 100vh;
  padding: 24px 32px;
}

/* 加载保护状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 16px;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  animation: spin 1s linear infinite;
}

.loading-spinner svg {
  width: 100%;
  height: 100%;
  color: var(--color-accent);
}

.loading-text {
  font-size: 14px;
  color: var(--color-text-light);
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 上部分：计算项目总览 */
.project-overview {
  background: var(--color-card);
  border-radius: 12px;
  margin-bottom: 24px;
  padding: 24px;
  border: 1px solid #e8eaee;
}

.overview-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.back-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: var(--color-bg);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--color-text-light);
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.back-btn:hover {
  background: var(--color-border);
  color: var(--color-text);
}

.back-btn svg {
  width: 20px;
  height: 20px;
}

.project-title-section {
  flex: 1;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.project-name {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text);
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.status-badge.running {
  background: rgba(196, 169, 140, 0.12);
  color: #A68B6A;
}

.status-badge.running .badge-dot {
  animation: pulse-dot 1.5s ease-in-out infinite;
}

.status-badge.done {
  background: rgba(143, 174, 139, 0.12);
  color: #6E8E6C;
}

.status-badge.failed {
  background: rgba(196, 154, 154, 0.12);
  color: #A67A7A;
}

.status-badge.pending {
  background: rgba(107, 123, 140, 0.1);
  color: var(--color-text-light);
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--color-text-light);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.meta-item svg {
  width: 14px;
  height: 14px;
}

.meta-sep {
  opacity: 0.5;
}

/* 基础信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  color: var(--color-text-light);
}

.info-value {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text);
}

/* 下部分：阶段详情 + 执行日志 */
.detail-content {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 24px;
}

.detail-main {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 阶段卡片列表 */
.stage-cards {
  display: flex;
  gap: 12px;
}

.stage-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--color-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
  cursor: pointer;
  transition: all 0.25s ease;
}

.stage-card:hover {
  border-color: var(--color-accent);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.stage-card.active {
  border-color: var(--color-accent);
  background: linear-gradient(135deg, rgba(139, 157, 195, 0.04) 0%, rgba(139, 157, 195, 0.08) 100%);
}

.stage-card.completed .card-indicator {
  background: var(--color-success);
  color: white;
}

.stage-card.active .card-indicator {
  background: var(--color-warning);
  color: white;
}

.stage-card.failed .card-indicator {
  background: var(--color-danger);
  color: white;
}

.stage-card.pending .card-indicator {
  background: var(--color-border);
  color: var(--color-text-light);
}

.card-indicator {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-indicator svg {
  width: 18px;
  height: 18px;
}

.pulse-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: white;
  animation: pulse-ring 1.5s ease-in-out infinite;
}

@keyframes pulse-ring {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.7; }
}

.step-num {
  font-size: 14px;
  font-weight: 600;
}

.card-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.card-status {
  font-size: 12px;
  color: var(--color-text-light);
}

.card-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-line {
  flex: 1;
  height: 4px;
  background: var(--color-border);
  border-radius: 2px;
  overflow: hidden;
}

.progress-line .progress-fill {
  height: 100%;
  background: var(--color-success);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.stage-card.active .progress-line .progress-fill {
  background: linear-gradient(90deg, var(--color-warning) 0%, #D4C4A8 100%);
}

.progress-text {
  font-size: 11px;
  font-weight: 600;
  color: var(--color-text-light);
  min-width: 32px;
  text-align: right;
}

.card-time {
  font-size: 11px;
  color: var(--color-text-light);
}

/* 阶段详情面板 */
.stage-detail-panel {
  background: var(--color-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(to bottom, #FAFBFC, #F7F8FA);
}

.panel-title-section {
  display: flex;
  align-items: center;
  gap: 14px;
}

.panel-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
  color: var(--color-text-light);
}

.panel-icon.completed {
  background: rgba(143, 174, 139, 0.12);
  color: var(--color-success);
}

.panel-icon.active {
  background: rgba(196, 169, 140, 0.12);
  color: var(--color-warning);
}

.panel-icon.failed {
  background: rgba(196, 154, 154, 0.12);
  color: var(--color-danger);
}

.panel-icon svg {
  width: 22px;
  height: 22px;
}

.panel-title-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.panel-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
}

.panel-meta {
  font-size: 12px;
  color: var(--color-text-light);
}

.panel-status {
  font-weight: 500;
}

.panel-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  width: 120px;
  height: 6px;
  background: var(--color-border);
  border-radius: 3px;
  overflow: hidden;
}

.progress-bar .progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-warning) 0%, #D4C4A8 100%);
  border-radius: 3px;
  transition: width 0.4s ease;
}

.progress-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-warning);
  min-width: 36px;
}

.panel-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text-light);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-description {
  font-size: 14px;
  line-height: 1.7;
  color: var(--color-text);
  padding: 16px;
  background: var(--color-bg);
  border-radius: 8px;
}

.metrics-grid {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 18px;
  background: var(--color-bg);
  border-radius: 8px;
  min-width: 100px;
}

.metric-value {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text);
}

.metric-label {
  font-size: 11px;
  color: var(--color-text-light);
}

.error-section {
  padding: 16px;
  background: rgba(196, 154, 154, 0.06);
  border: 1px solid rgba(196, 154, 154, 0.2);
  border-radius: 8px;
}

.error-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-danger);
  text-transform: none;
}

.error-title svg {
  width: 16px;
  height: 16px;
}

.error-message {
  font-size: 13px;
  line-height: 1.6;
  color: var(--color-text);
  font-family: 'SF Mono', Monaco, monospace;
}

.waiting-section {
  padding: 16px;
  background: rgba(107, 123, 140, 0.06);
  border-radius: 8px;
}

.waiting-hint {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: var(--color-text-light);
}

.waiting-hint svg {
  width: 18px;
  height: 18px;
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ========== 已完成状态专属样式 ========== */
.result-overview .result-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.result-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px;
  background: linear-gradient(135deg, rgba(143, 174, 139, 0.08) 0%, rgba(143, 174, 139, 0.04) 100%);
  border: 1px solid rgba(143, 174, 139, 0.15);
  border-radius: 8px;
  text-align: center;
}

.result-value {
  font-size: 22px;
  font-weight: 700;
  color: var(--color-success);
}

.result-label {
  font-size: 11px;
  color: var(--color-text-light);
}

.download-section .download-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: var(--color-bg);
  border-radius: 8px;
}

.download-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: rgba(139, 157, 195, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-accent);
  flex-shrink: 0;
}

.download-icon svg {
  width: 22px;
  height: 22px;
}

.download-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.download-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text);
}

.download-meta {
  font-size: 12px;
  color: var(--color-text-light);
}

.download-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 500;
  background: var(--color-accent);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.download-btn:hover {
  background: #7A8CB2;
}

.download-btn svg {
  width: 16px;
  height: 16px;
}

.chain-info-card {
  padding: 16px;
  background: var(--color-bg);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.chain-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chain-label {
  font-size: 12px;
  color: var(--color-text-light);
}

.chain-value {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text);
  font-family: 'SF Mono', Monaco, monospace;
}

.chain-value.txid {
  font-size: 12px;
  color: var(--color-accent);
}

.chain-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-accent);
  background: rgba(139, 157, 195, 0.08);
  border-radius: 6px;
  text-decoration: none;
  transition: all 0.2s ease;
  margin-top: 4px;
}

.chain-link:hover {
  background: rgba(139, 157, 195, 0.15);
}

.chain-link svg {
  width: 14px;
  height: 14px;
}

/* ========== 进行中状态专属样式 ========== */
.monitor-section .monitor-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.monitor-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
  background: var(--color-bg);
  border-radius: 8px;
}

.monitor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.monitor-label {
  font-size: 11px;
  color: var(--color-text-light);
}

.monitor-trend {
  font-size: 11px;
  font-weight: 600;
}

.monitor-trend.up {
  color: var(--color-success);
}

.monitor-trend.down {
  color: var(--color-danger);
}

.monitor-value {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text);
}

.monitor-bar {
  height: 6px;
  background: var(--color-border);
  border-radius: 3px;
  overflow: hidden;
}

.monitor-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-warning) 0%, #D4C4A8 100%);
  border-radius: 3px;
}

.monitor-percent {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text);
}

.node-status-section .node-status-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.node-status-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: var(--color-bg);
  border-radius: 8px;
  font-size: 12px;
}

.node-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.node-dot.connected,
.node-dot.active,
.node-dot.done,
.node-dot.ready {
  background: var(--color-success);
}

.node-dot.disconnected {
  background: var(--color-danger);
}

.node-dot.pending {
  background: var(--color-text-light);
}

.node-name {
  font-weight: 500;
  color: var(--color-text);
  flex: 1;
}

.node-role {
  color: var(--color-text-light);
}

.node-state {
  font-weight: 500;
}

.node-state.connected,
.node-state.active,
.node-state.done,
.node-state.ready {
  color: var(--color-success);
}

.node-state.disconnected {
  color: var(--color-danger);
}

.node-state.pending {
  color: var(--color-text-light);
}

/* ========== 失败状态专属样式 ========== */
.diagnosis-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.diagnosis-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: var(--color-text);
}

.diagnosis-icon {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: var(--color-text-light);
  flex-shrink: 0;
}

.action-section {
  flex-direction: row;
  gap: 10px;
}

.action-section .action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  font-size: 13px;
  font-weight: 500;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-card);
  color: var(--color-text);
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-section .action-btn:hover {
  background: var(--color-bg);
  border-color: var(--color-accent);
}

.action-section .action-btn.primary {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: white;
}

.action-section .action-btn.primary:hover {
  background: #7A8CB2;
}

.action-section .action-btn svg {
  width: 16px;
  height: 16px;
}

/* ========== 等待中状态专属样式（数据准备阶段） ========== */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.section-hint {
  font-size: 11px;
  color: var(--color-text-light);
}

/* 数据准备信息栏 */
.data-prep-info-bar {
  display: flex;
  align-items: center;
  gap: 32px;
  padding: 14px 18px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%);
  border: 1px solid var(--color-border);
  border-radius: 10px;
}

.prep-info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.prep-info-item svg {
  width: 18px;
  height: 18px;
  color: var(--color-accent);
}

.prep-info-label {
  font-size: 12px;
  color: var(--color-text-light);
}

.prep-info-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

/* 推荐数据列表 */
.recommended-data-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recommended-data-card {
  background: var(--color-bg);
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  transition: all 0.2s ease;
}

.recommended-data-card:hover {
  border-color: var(--color-accent);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.data-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-card);
}

.data-source-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: rgba(139, 157, 195, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-accent);
  flex-shrink: 0;
}

.data-source-icon svg {
  width: 18px;
  height: 18px;
}

.data-source-icon.large {
  width: 48px;
  height: 48px;
  border-radius: 12px;
}

.data-source-icon.large svg {
  width: 24px;
  height: 24px;
}

.data-card-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.data-card-info .data-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.data-card-info .data-provider {
  font-size: 12px;
  color: var(--color-text-light);
}

.apply-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 500;
  background: var(--color-accent);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.apply-btn:hover {
  background: #7A8CB2;
}

.apply-btn svg {
  width: 14px;
  height: 14px;
}

.apply-btn.public-btn {
  background: var(--color-success);
}

.apply-btn.public-btn:hover {
  background: #5A8F5C;
}

.data-card-body {
  padding: 14px 16px;
}

.data-desc {
  font-size: 13px;
  line-height: 1.6;
  color: var(--color-text);
  margin-bottom: 12px;
}

.data-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.data-tag {
  padding: 4px 10px;
  font-size: 11px;
  background: rgba(139, 157, 195, 0.1);
  color: var(--color-accent);
  border-radius: 4px;
}

.data-tag.selected {
  background: rgba(143, 174, 139, 0.15);
  color: var(--color-success);
}

.data-tag.uploaded {
  background: rgba(196, 169, 140, 0.15);
  color: #A68B6A;
}

.data-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.data-meta .meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--color-text-light);
}

.data-meta .meta-item svg {
  width: 12px;
  height: 12px;
}

.data-meta .meta-item.status-pending {
  color: #C4A98C;
}

.data-meta .meta-item.status-approved {
  color: var(--color-success);
}

/* 等待授权状态样式 */
.pending-header {
  background: linear-gradient(135deg, #FDF8F3 0%, #FAF5EF 100%);
}

.pending-icon {
  background: rgba(196, 169, 140, 0.2);
  color: #C4A98C;
}

.pending-status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  background: #FFF8F0;
  color: #C4A98C;
  border: 1px solid rgba(196, 169, 140, 0.3);
  border-radius: 20px;
}

.pending-status-badge .pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #C4A98C;
  animation: pulse-animate 1.5s ease-in-out infinite;
}

@keyframes pulse-animate {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.2); }
}

.pending-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  margin-top: 12px;
  font-size: 12px;
  background: rgba(196, 169, 140, 0.08);
  color: #A68B6A;
  border-radius: 6px;
  border-left: 3px solid #C4A98C;
}

.pending-hint svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.cancel-apply-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--color-border);
}

.cancel-apply-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  font-size: 12px;
  color: var(--color-text-light);
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-apply-btn:hover {
  color: #E55D53;
  border-color: #E55D53;
  background: rgba(229, 93, 83, 0.05);
}

.cancel-apply-btn svg {
  width: 12px;
  height: 12px;
}

/* 已授权状态样式 */
.approved-header {
  background: linear-gradient(135deg, #F2F8F2 0%, #EBF5EB 100%);
}

.approved-icon {
  background: rgba(143, 174, 139, 0.2);
  color: var(--color-success);
}

.approved-status-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  background: rgba(143, 174, 139, 0.15);
  color: var(--color-success);
  border-radius: 20px;
}

.approved-status-badge svg {
  width: 14px;
  height: 14px;
}

.approved-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  margin-top: 12px;
  background: rgba(143, 174, 139, 0.08);
  border-radius: 6px;
  border-left: 3px solid var(--color-success);
}

.approved-info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #5A7A5B;
}

.approved-info-item svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.approved-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--color-border);
}

.add-to-selection-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-success);
  background: rgba(143, 174, 139, 0.12);
  border: 1px solid rgba(143, 174, 139, 0.3);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-to-selection-btn:hover {
  background: rgba(143, 174, 139, 0.2);
  border-color: var(--color-success);
}

.add-to-selection-btn.added {
  background: var(--color-success);
  color: white;
  border-color: var(--color-success);
}

.add-to-selection-btn svg {
  width: 14px;
  height: 14px;
}

.data-size-badge {
  padding: 4px 10px;
  font-size: 11px;
  background: var(--color-bg);
  color: var(--color-text-light);
  border-radius: 4px;
}

/* 已授权数据区域 */
.authorized-section {
  margin-top: 16px;
}

.authorized-data-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.authorized-data-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.authorized-data-item:hover {
  border-color: var(--color-accent);
}

.authorized-data-item.selected {
  border-color: var(--color-success);
  background: rgba(143, 174, 139, 0.06);
}

.checkbox-wrapper {
  flex-shrink: 0;
}

.checkbox {
  width: 18px;
  height: 18px;
  border: 2px solid var(--color-border);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.checkbox.checked {
  background: var(--color-success);
  border-color: var(--color-success);
}

.checkbox svg {
  width: 12px;
  height: 12px;
  color: white;
}

.authorized-data-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.authorized-data-info .data-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text);
}

.authorized-data-info .data-provider {
  font-size: 11px;
  color: var(--color-text-light);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 32px;
  background: var(--color-bg);
  border-radius: 8px;
  color: var(--color-text-light);
}

.empty-state svg {
  width: 32px;
  height: 32px;
  opacity: 0.5;
}

.empty-state span {
  font-size: 13px;
}

/* 上传区域 */
.upload-area {
  border: 2px dashed var(--color-border);
  border-radius: 10px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  background: var(--color-bg);
  transition: all 0.2s ease;
  cursor: pointer;
}

.upload-area:hover,
.upload-area.dragging {
  border-color: var(--color-accent);
  background: rgba(139, 157, 195, 0.04);
}

.upload-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(139, 157, 195, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-accent);
}

.upload-icon svg {
  width: 24px;
  height: 24px;
}

.upload-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
}

.upload-main {
  font-size: 13px;
  color: var(--color-text);
}

.upload-link {
  color: var(--color-accent);
  cursor: pointer;
  font-weight: 500;
}

.upload-link:hover {
  text-decoration: underline;
}

.upload-sub {
  font-size: 11px;
  color: var(--color-text-light);
}

/* 已上传文件列表 */
.uploaded-files {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.uploaded-file-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: var(--color-bg);
  border-radius: 8px;
}

.file-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: rgba(139, 157, 195, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-accent);
  flex-shrink: 0;
}

.file-icon svg {
  width: 16px;
  height: 16px;
}

.file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.file-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-size {
  font-size: 11px;
  color: var(--color-text-light);
}

.file-status {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.file-status.success svg {
  width: 16px;
  height: 16px;
  color: var(--color-success);
}

.file-status-text {
  font-size: 11px;
  color: var(--color-text-light);
}

.upload-progress-ring {
  width: 24px;
  height: 24px;
}

.upload-progress-ring svg {
  width: 24px;
  height: 24px;
  transform: rotate(-90deg);
}

.progress-bg {
  fill: none;
  stroke: var(--color-border);
  stroke-width: 3;
}

.progress-fill {
  fill: none;
  stroke: var(--color-accent);
  stroke-width: 3;
  stroke-linecap: round;
}

.file-remove {
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  color: var(--color-text-light);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.file-remove:hover {
  background: rgba(196, 154, 154, 0.15);
  color: var(--color-danger);
}

.file-remove svg {
  width: 14px;
  height: 14px;
}

/* 数据准备底部操作区 */
.data-prep-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  border-top: 1px solid var(--color-border);
  margin-top: 16px;
}

.delete-task-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  font-size: 13px;
  color: #DC2626;
  background: rgba(220, 38, 38, 0.05);
  border: 1px solid rgba(220, 38, 38, 0.2);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.delete-task-btn:hover {
  background: rgba(220, 38, 38, 0.1);
  border-color: rgba(220, 38, 38, 0.3);
}

.delete-task-btn svg {
  width: 16px;
  height: 16px;
}

.selection-summary {
  display: flex;
  align-items: center;
  gap: 8px;
}

.summary-text {
  font-size: 13px;
  color: var(--color-text-light);
}

.summary-text strong {
  color: var(--color-accent);
  font-weight: 600;
}

.next-step-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 500;
  background: var(--color-accent);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.next-step-btn:hover:not(:disabled) {
  background: #7A8CB2;
}

.next-step-btn:disabled {
  background: var(--color-border);
  color: var(--color-text-light);
  cursor: not-allowed;
}

.next-step-btn svg {
  width: 16px;
  height: 16px;
}

/* 数据准备就绪状态 */
.data-progress-summary {
  padding: 20px;
  background: rgba(143, 174, 139, 0.08);
  border: 1px solid rgba(143, 174, 139, 0.2);
  border-radius: 10px;
}

.progress-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-success);
}

.progress-header svg {
  width: 20px;
  height: 20px;
}

.selected-data-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* ========== 弹窗通用样式（与创建数据资产弹窗统一） ========== */
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
.modal-box { background: #FFFFFF; border-radius: 10px; width: 100%; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 4px 20px rgba(0,0,0,0.15); }
.confirm-modal-box { max-width: 420px; }
.apply-modal-box { max-width: 520px; }
.modal-head { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid #E5E7EB; }
.modal-head-left { display: flex; align-items: center; gap: 10px; }
.modal-dot { width: 8px; height: 8px; background: #6B7B8C; border-radius: 50%; }
.modal-head-title { font-size: 16px; font-weight: 600; color: #1F2937; margin: 0; }
.modal-close { width: 28px; height: 28px; border: none; background: transparent; border-radius: 6px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #9CA3AF; transition: all 0.2s ease; }
.modal-close:hover { background: #F3F4F6; color: #6B7280; }
.modal-close svg { width: 18px; height: 18px; }
.modal-form { padding: 24px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 20px; }
.modal-foot { display: flex; justify-content: flex-end; gap: 12px; padding: 20px 24px; border-top: 1px solid #E5E7EB; background: #FAFAFA; }
.btn-cancel, .btn-submit { padding: 9px 20px; font-size: 14px; font-family: inherit; font-weight: 500; border-radius: 6px; cursor: pointer; transition: all 0.2s ease; }
.btn-cancel { color: #6B7280; background: #FFFFFF; border: 1px solid #D1D5DB; }
.btn-cancel:hover { background: #F9FAFB; color: #374151; }
.btn-submit { color: #FFFFFF; background: #2563EB; border: none; }
.btn-submit:hover { background: #1D4ED8; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37,99,235,0.3); }
.btn-submit.btn-danger { background: #EF4444; }
.btn-submit.btn-danger:hover { background: #DC2626; box-shadow: 0 4px 12px rgba(239,68,68,0.3); }
.btn-submit:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }

/* 确认弹窗内容 */
.confirm-content { padding: 32px 24px; display: flex; flex-direction: column; align-items: center; }
.confirm-icon { width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; }
.confirm-icon.warning { background: #FFF2F0; color: #FF4D4F; }
.confirm-icon svg { width: 28px; height: 28px; }
.confirm-message { font-size: 15px; color: #374151; line-height: 1.6; text-align: center; margin: 0; }

/* 动画 */
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.modal-pop-enter-active { transition: all 0.25s ease-out; }
.modal-pop-leave-active { transition: all 0.2s ease-in; }
.modal-pop-enter-from { transform: scale(0.95); opacity: 0; }
.modal-pop-leave-to { transform: scale(0.95); opacity: 0; }

.modal-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-section-title {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  margin: 0 0 0.5rem 0;
}

/* 弹窗内数据信息卡片 */
.data-info-card {
  background: #F9FAFB;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  padding: 1rem;
}

.data-info-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.data-info-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.data-info-text .data-name {
  font-size: 15px;
  font-weight: 600;
  color: #1F2937;
}

.data-info-text .data-provider {
  font-size: 12px;
  color: #6B7280;
}

.data-info-desc {
  font-size: 13px;
  line-height: 1.6;
  color: #374151;
  margin-bottom: 12px;
}

.data-info-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.meta-badge {
  padding: 4px 10px;
  font-size: 11px;
  background: white;
  color: #6B7280;
  border: 1px solid #E5E7EB;
  border-radius: 4px;
}

.meta-badge.auth {
  background: rgba(139, 157, 195, 0.12);
  color: #6B7B8C;
  border-color: transparent;
}

.meta-badge.meta-badge-public {
  background: rgba(143, 174, 139, 0.15);
  color: var(--color-success);
}

.meta-badge.meta-badge-restricted {
  background: rgba(196, 169, 140, 0.15);
  color: #A68B6A;
}

/* 权限标签 */
.permission-tag {
  padding: 2px 8px;
  font-size: 10px;
  background: rgba(196, 169, 140, 0.2);
  color: #A68B6A;
  border-radius: 4px;
}

/* 受限访问提示 */
.restricted-notice {
  display: flex;
  gap: 12px;
  padding: 12px 14px;
  background: rgba(196, 169, 140, 0.08);
  border-radius: 8px;
  margin-bottom: 12px;
}

.restricted-notice svg {
  width: 20px;
  height: 20px;
  color: #A68B6A;
  flex-shrink: 0;
}

.restricted-notice-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.restricted-title {
  font-size: 13px;
  font-weight: 500;
  color: #A68B6A;
}

.restricted-desc {
  font-size: 12px;
  color: #8B7355;
}

/* 公开数据提示 */
.public-notice {
  display: flex;
  gap: 12px;
  padding: 12px 14px;
  background: rgba(143, 174, 139, 0.08);
  border-radius: 8px;
  margin-bottom: 12px;
}

.public-notice svg {
  width: 20px;
  height: 20px;
  color: var(--color-success);
  flex-shrink: 0;
}

.public-notice-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.public-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-success);
}

.public-desc {
  font-size: 12px;
  color: #5A7A5B;
}

/* 必填项红色星星 */
.modal-section-title .required {
  color: #EF4444;
  margin-left: 2px;
  font-size: 14px;
}

/* 用途选项 */
.purpose-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.purpose-option {
  display: flex;
  cursor: pointer;
}

.purpose-option input {
  display: none;
}

.purpose-option .option-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: white;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  transition: all 0.2s ease;
}

/* 鼠标移入效果 */
.purpose-option:hover .option-content {
  border-color: #6B7B8C;
  background: #FAFBFC;
}

/* 突出的选中效果 */
.purpose-option.selected .option-content {
  border-color: #2563EB;
  border-width: 2px;
  background: #EFF6FF;
}

.option-content svg {
  width: 20px;
  height: 20px;
  color: #6B7280;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.purpose-option.selected .option-content svg {
  color: #2563EB;
}

.option-content .option-title {
  font-size: 13px;
  font-weight: 500;
  color: #3D4551;
}

.option-content .option-desc {
  font-size: 11px;
  color: #8A9199;
  margin-left: auto;
}

/* 权限列表 */
.permission-list {
  display: flex;
  gap: 10px;
}

.permission-item {
  flex: 1;
  cursor: pointer;
}

.permission-item input {
  display: none;
}

.permission-item .permission-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 10px;
  background: white;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  transition: all 0.2s ease;
}

/* 鼠标移入效果 */
.permission-item:hover .permission-content {
  border-color: #6B7B8C;
  background: #FAFBFC;
}

/* 突出的选中效果 */
.permission-item.selected .permission-content {
  border-color: #2563EB;
  border-width: 2px;
  background: #EFF6FF;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
}

.permission-item.selected .permission-content svg {
  color: #2563EB;
}

/* 禁用状态 */
.permission-item.disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.permission-item.disabled .permission-content {
  border-color: #D1D5DB;
  background: #F9FAFB;
}

.permission-item.disabled:hover .permission-content {
  border-color: #D1D5DB;
  background: #F9FAFB;
}

/* 受限访问选中状态（计算调用） */
.permission-item.restricted-selected .permission-content {
  border-color: #C4A98C;
  border-width: 2px;
  background: rgba(196, 169, 140, 0.08);
}

.permission-item.restricted-selected .permission-content svg {
  color: #8B7355;
}

.permission-content svg {
  width: 22px;
  height: 22px;
  color: #6B7280;
  transition: all 0.2s ease;
}

.permission-item.selected .permission-content svg {
  color: #2563EB;
}

.permission-content span {
  font-size: 12px;
  color: #3D4551;
}

/* 申请说明文本框 */
.apply-textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: #334155;
  background: white;
  border: 1px solid #CBD5E1;
  border-radius: 0.5rem;
  resize: none;
  font-family: inherit;
  transition: all 0.2s ease;
  line-height: 1.5;
}

.apply-textarea:focus {
  outline: none;
  border-color: #2563EB;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.apply-textarea::placeholder {
  color: #94A3B8;
}

.btn-submit svg {
  width: 16px;
  height: 16px;
}
.data-progress .data-parties {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.data-party {
  padding: 14px;
  background: var(--color-bg);
  border-radius: 8px;
}

.data-party-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.data-party .party-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text);
}

.data-party .party-status {
  font-size: 12px;
  font-weight: 500;
}

.data-party .party-status.pending {
  color: var(--color-text-light);
}

.data-party .party-status.ready {
  color: var(--color-success);
}

.data-party-progress {
  display: flex;
  align-items: center;
  gap: 10px;
}

.data-progress-bar {
  flex: 1;
  height: 6px;
  background: var(--color-border);
  border-radius: 3px;
  overflow: hidden;
}

.data-progress-fill {
  height: 100%;
  background: var(--color-accent);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.data-percent {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text-light);
  min-width: 32px;
  text-align: right;
}

.estimate-section .estimate-card {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.estimate-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  background: var(--color-bg);
  border-radius: 8px;
}

.estimate-label {
  font-size: 11px;
  color: var(--color-text-light);
}

.estimate-value {
  font-size: 15px;
  font-weight: 500;
  color: var(--color-text);
}

/* 右侧：执行日志 */
.detail-sidebar {
  display: flex;
  flex-direction: column;
}

.log-panel {
  background: var(--color-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
  overflow: hidden;
}

.log-panel .panel-header {
  padding: 16px 20px;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.panel-title svg {
  width: 18px;
  height: 18px;
  color: var(--color-accent);
}

.log-count {
  font-size: 12px;
  color: var(--color-text-light);
  background: var(--color-bg);
  padding: 4px 10px;
  border-radius: 12px;
}

.log-timeline {
  padding: 16px 20px;
  max-height: calc(100vh - 350px);
  overflow-y: auto;
}

.log-item {
  display: flex;
  gap: 14px;
  position: relative;
}

.log-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
}

.log-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-border);
  flex-shrink: 0;
}

.log-item.info .log-dot { background: var(--color-accent); }
.log-item.success .log-dot { background: var(--color-success); }
.log-item.warn .log-dot { background: var(--color-warning); }
.log-item.error .log-dot { background: var(--color-danger); }

.log-connector {
  width: 2px;
  flex: 1;
  min-height: 24px;
  background: var(--color-border);
  margin: 4px 0;
}

.log-content {
  flex: 1;
  padding-bottom: 16px;
}

.log-item:last-child .log-content {
  padding-bottom: 0;
}

.log-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.log-time {
  font-size: 11px;
  color: var(--color-text-light);
  font-family: 'SF Mono', Monaco, monospace;
}

.log-level {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
}

.log-level.info {
  background: rgba(139, 157, 195, 0.15);
  color: var(--color-accent);
}

.log-level.success {
  background: rgba(143, 174, 139, 0.15);
  color: var(--color-success);
}

.log-level.warn {
  background: rgba(196, 169, 140, 0.15);
  color: #A68B6A;
}

.log-level.error {
  background: rgba(196, 154, 154, 0.15);
  color: #A67A7A;
}

.log-message {
  font-size: 12px;
  line-height: 1.5;
  color: var(--color-text);
}

/* 响应式 */
@media (max-width: 1200px) {
  .info-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .detail-content {
    grid-template-columns: 1fr;
  }
  
  .stage-cards {
    flex-wrap: wrap;
  }
  
  .stage-card {
    min-width: calc(50% - 6px);
  }
}

@media (max-width: 768px) {
  .task-detail-view {
    padding: 16px;
  }
  
  .overview-header {
    flex-direction: column;
    gap: 12px;
  }
  
  .info-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stage-cards {
    flex-direction: column;
  }
  
  .stage-card {
    min-width: 100%;
  }
  
  .log-timeline {
    max-height: 400px;
  }
}
</style>
