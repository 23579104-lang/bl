<template>
  <div class="trading-product-detail">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-state">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>

    <!-- 未找到 -->
    <div v-if="!isLoading && !currentProduct" class="not-found-message">
      <div class="not-found-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
      <h2>未找到该交易产品</h2>
      <button class="back-btn" @click="router.push('/asset-trading')">返回交易中心</button>
    </div>

    <template v-if="!isLoading && currentProduct">
      <!-- 上部分：数据基本信息 -->
      <div class="project-overview">
        <div class="overview-header">
          <DetailPageHeader
            :title="currentProduct.name"
            :status="currentProduct.status"
            :status-type="getStatusType(currentProduct.status)"
            :meta-items="[
              { value: '#' + currentProduct.id },
              { value: currentProduct.tokenId },
              { value: currentProduct.category },
              { value: currentProduct.valuation }
            ]"
          />
        </div>

        <!-- 基础信息网格 -->
        <div class="info-grid">
          <div class="info-item" v-for="info in infoList" :key="info.label">
            <span class="info-label">{{ info.label }}</span>
            <span class="info-value" :class="info.class">{{ info.value }}</span>
          </div>
        </div>
      </div>

      <!-- 下部分：详情内容 -->
      <div class="detail-content">
        <!-- 左侧：流程卡片 + 流程详情 -->
        <div class="detail-main">
          <!-- 流程阶段卡片列表 -->
          <StageCards
            v-model="selectedStepIndex"
            :steps="flowSteps"
            :show-progress="true"
          />

          <!-- 阶段详情内容 -->
          <div class="module-content">
            <!-- 阶段一：资产登记 -->
            <div v-show="selectedStepIndex === 0" class="module-panel">
              <div class="panel-header-simple">
                <h3 class="panel-title">资产登记
                  <span :class="['panel-status-badge', flowSteps[0]?.state]">{{ getStepStateLabel(flowSteps[0]?.state) }}</span>
                </h3>
              </div>
              <div class="panel-body-compact">
                <!-- 已完成：展示存证信息 -->
                <template v-if="flowSteps[0]?.state === 'completed'">
                  <div class="completed-info-card">
                    <div class="info-icon-wrap success">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div class="info-text-block">
                      <span class="info-title">资产登记已完成</span>
                      <span class="info-desc">数据资产基本信息已提交</span>
                    </div>
                  </div>
                  <!-- 登记信息 -->
                  <div class="detail-grid-2col">
                    <div class="detail-field">
                      <span class="field-label">资产名称</span>
                      <span class="field-value">{{ currentProduct.registerInfo?.assetName || currentProduct.name }}</span>
                    </div>
                    <div class="detail-field">
                      <span class="field-label">数据分类</span>
                      <span class="field-value">{{ currentProduct.registerInfo?.category || currentProduct.category }}</span>
                    </div>
                    <div class="detail-field">
                      <span class="field-label">数据类型</span>
                      <span class="field-value">{{ currentProduct.registerInfo?.dataType || currentProduct.category }}</span>
                    </div>
                    <div class="detail-field">
                      <span class="field-label">安全等级</span>
                      <span class="field-value">{{ currentProduct.registerInfo?.securityLevel || '-' }}</span>
                    </div>
                    <div class="detail-field">
                      <span class="field-label">更新频率</span>
                      <span class="field-value">{{ currentProduct.registerInfo?.updateCycle || '-' }}</span>
                    </div>
                    <div class="detail-field">
                      <span class="field-label">数据来源</span>
                      <span class="field-value">{{ currentProduct.registerInfo?.dataSource || '-' }}</span>
                    </div>
                    <div class="detail-field" v-if="currentProduct.registerInfo?.assetDescription">
                      <span class="field-label">资产介绍</span>
                      <span class="field-value">{{ currentProduct.registerInfo.assetDescription }}</span>
                    </div>
                    <div class="detail-field">
                      <span class="field-label">使用范围</span>
                      <span class="field-value">{{ currentProduct.registerInfo?.usageScope || '-' }}</span>
                    </div>
                    <div class="detail-field">
                      <span class="field-label">合法授权证明</span>
                      <span class="field-value success">已标注</span>
                    </div>
                  </div>
                </template>
                <!-- 进行中/待处理：录入登记表单 -->
                <template v-else>
                  <div class="register-form">
                    <div class="form-section-title">录入基本信息</div>
                    <div class="form-grid-2col">
                      <div class="form-group">
                        <label class="form-label">资产名称 <span class="required">*</span></label>
                        <input class="form-input" v-model="registerForm.assetName" placeholder="请输入资产名称" />
                      </div>
                      <div class="form-group">
                        <label class="form-label">数据分类 <span class="form-label-readonly">（不可修改）</span></label>
                        <input class="form-input readonly" :value="registerForm.category" readonly tabindex="-1" />
                      </div>
                      <div class="form-group">
                        <label class="form-label">数据类型 <span class="form-label-readonly">（不可修改）</span></label>
                        <input class="form-input readonly" :value="registerForm.dataType" readonly tabindex="-1" />
                      </div>
                      <div class="form-group">
                        <label class="form-label">安全等级 <span class="form-label-readonly">（不可修改）</span></label>
                        <input class="form-input readonly" :value="registerForm.securityLevel" readonly tabindex="-1" />
                      </div>
                      <div class="form-group">
                        <label class="form-label">更新频率 <span class="form-label-readonly">（不可修改）</span></label>
                        <input class="form-input readonly" :value="registerForm.updateCycle" readonly tabindex="-1" />
                      </div>
                      <div class="form-group">
                        <label class="form-label">数据来源</label>
                        <input class="form-input" v-model="registerForm.dataSource" placeholder="如：公开数据采集/授权获取" />
                      </div>
                      <div class="form-group full-width">
                        <label class="form-label">资产介绍</label>
                        <textarea class="form-textarea" v-model="registerForm.assetDescription" placeholder="请输入数据资产的介绍说明" rows="3"></textarea>
                      </div>
                      <div class="form-group full-width">
                        <label class="form-label">使用范围</label>
                        <textarea class="form-textarea" v-model="registerForm.usageScope" placeholder="描述数据资产的使用范围和限制条件" rows="3"></textarea>
                      </div>
                    </div>
                    <div class="form-auth-row">
                      <label class="form-checkbox-label">
                        <input type="checkbox" v-model="registerForm.hasAuthorization" />
                        <span>标注合法授权证明</span>
                      </label>
                    </div>
                    <div class="form-actions">
                      <button class="btn-submit-register" @click="submitRegister" :disabled="isRegistering">
                        <span v-if="isRegistering" class="btn-spinner"></span>
                        {{ isRegistering ? '提交中...' : '提交资产登记' }}
                      </button>
                    </div>
                  </div>
                </template>
              </div>
            </div>

            <!-- 阶段二：多方共证 -->
            <div v-show="selectedStepIndex === 1" class="module-panel">
              <div class="panel-header-simple">
                <h3 class="panel-title">多方共证
                  <span :class="['panel-status-badge', flowSteps[1]?.state]">{{ getStepStateLabel(flowSteps[1]?.state) }}</span>
                </h3>
              </div>
              <div class="panel-body-compact">
                <!-- 已完成 -->
                <template v-if="flowSteps[1]?.state === 'completed'">
                  <div class="completed-info-card">
                    <div class="info-icon-wrap success">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div class="info-text-block">
                      <span class="info-title">多方共证已完成</span>
                      <span class="info-desc">全部审计项已通过，可以进入交易所挂牌阶段</span>
                    </div>
                  </div>
                </template>
                <!-- 进行中 -->
                <template v-else-if="flowSteps[1]?.state === 'active'">
                  <div class="active-progress-card">
                    <div class="progress-icon">
                      <div class="spinner-ring"></div>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    </div>
                    <div class="progress-info">
                      <span class="progress-label">共证进行中...</span>
                      <div class="progress-bar-container">
                        <div class="progress-bar-track">
                          <div class="progress-bar-fill" :style="{ width: certProgress + '%' }"></div>
                        </div>
                        <span class="progress-percent">{{ certProgress }}%</span>
                      </div>
                      <span class="progress-detail">{{ completedCertCount }}/{{ totalCertCount }} 项认证已完成</span>
                    </div>
                  </div>
                </template>
                <!-- 待处理 -->
                <template v-else>
                  <div class="pending-content">
                    <span class="pending-text">多方共证强化确权公信力，锚定资产价值</span>
                    <div class="pending-rules">
                      <span class="rule-tag">财务审计</span>
                      <span class="rule-tag">合规审计</span>
                      <span class="rule-tag">安全审计</span>
                      <span class="rule-tag">价值评估</span>
                    </div>
                  </div>
                </template>

                <!-- 审计项目列表 -->
                <div class="cert-section" v-if="currentProduct.certItems?.length > 0">
                  <h4 class="section-subtitle">审计项目</h4>
                  <div class="cert-list">
                    <div v-for="cert in currentProduct.certItems" :key="cert.type" class="cert-list-item-v2">
                      <div class="cert-type-header">
                        <span class="cert-type-name">{{ cert.label }}</span>
                        <button v-if="cert.status !== 'completed' && flowSteps[1]?.state !== 'completed'" class="cert-action-btn" @click="openProviderModal(cert.type)">{{ cert.providers?.length > 0 ? '追加机构' : '选择机构' }}</button>
                      </div>
                      <div v-if="cert.providers?.length > 0" class="cert-providers-list">
                        <div v-for="p in cert.providers" :key="p.id" class="cert-provider-row">
                          <div class="cert-provider-status">
                            <svg v-if="p.status === 'completed'" class="cert-status-icon completed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                            <div v-else-if="p.status === 'processing'" class="cert-processing-spinner-sm"></div>
                            <span v-else class="cert-pending-dot-sm"></span>
                          </div>
                          <span class="cert-provider-name">{{ p.name }}</span>
                          <span :class="['cert-provider-state', p.status]">{{ getProviderStatusLabel(p.status) }}</span>
                          <button v-if="p.status === 'completed' && p.reportId" class="cert-report-link" @click="viewAuditReport(cert, p)">查看报告</button>
                        </div>
                      </div>
                      <div v-else class="cert-empty-hint">暂未选择审计机构</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 阶段三：资产挂牌 -->
            <div v-show="selectedStepIndex === 2" class="module-panel">
              <div class="panel-header-simple">
                <h3 class="panel-title">资产挂牌
                  <span :class="['panel-status-badge', flowSteps[2]?.state]">{{ getStepStateLabel(flowSteps[2]?.state) }}</span>
                </h3>
              </div>
              <div class="panel-body-compact">
                <!-- 已完成 -->
                <template v-if="flowSteps[2]?.state === 'completed'">
                  <div class="completed-info-card">
                    <div class="info-icon-wrap success">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div class="info-text-block">
                      <span class="info-title">已成功挂牌</span>
                      <span class="info-desc">产品已在交易所成功挂牌，可进行交易</span>
                    </div>
                  </div>
                  <!-- 挂牌标准信息 -->
                  <div class="listed-standards-section" v-if="currentProduct.standardsInfo">
                    <h4 class="section-subtitle">挂牌标准</h4>
                    <div class="detail-grid-2col">
                      <div class="detail-field">
                        <span class="field-label">产品使用权限</span>
                        <span class="field-value">{{ currentProduct.standardsInfo.usagePermission || '-' }}</span>
                      </div>
                      <div class="detail-field">
                        <span class="field-label">交易方式</span>
                        <span class="field-value">{{ currentProduct.standardsInfo.tradeMethod || '-' }}</span>
                      </div>
                      <div class="detail-field">
                        <span class="field-label">收益分配规则</span>
                        <span class="field-value primary">{{ currentProduct.standardsInfo.profitRule || '-' }}</span>
                      </div>
                      <div class="detail-field">
                        <span class="field-label">授权期限</span>
                        <span class="field-value">{{ currentProduct.standardsInfo.authPeriod || '-' }}</span>
                      </div>
                      <div class="detail-field full-width" v-if="currentProduct.standardsInfo.usageRestriction">
                        <span class="field-label">使用限制说明</span>
                        <span class="field-value">{{ currentProduct.standardsInfo.usageRestriction }}</span>
                      </div>
                    </div>
                  </div>
                  <!-- 挂牌信息 -->
                  <div class="listed-exchanges-section">
                    <h4 class="section-subtitle">挂牌交易所</h4>
                    <div class="listed-exchange-list">
                      <div v-for="ex in currentProduct.listedExchanges" :key="ex.id" class="listed-exchange-item">
                        <div class="listed-exchange-icon">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                        </div>
                        <div class="listed-exchange-info">
                          <span class="listed-exchange-name">{{ ex.name }}</span>
                          <span class="listed-exchange-time">挂牌时间：{{ ex.listedTime }}</span>
                        </div>
                        <span class="listed-proof-tag" @click="viewListingProof(ex)">查看挂牌证明</span>
                      </div>
                    </div>
                  </div>
                </template>
                <!-- 进行中：选择交易所 -->
                <template v-else-if="flowSteps[2]?.state === 'active'">
                  <div class="pending-content">
                    <span class="pending-text">选择交易所进行挂牌交易（支持多选）</span>
                    <div class="pending-rules">
                      <span class="rule-tag">交易所选择</span>
                      <span class="rule-tag">合规审查</span>
                      <span class="rule-tag">挂牌交易</span>
                    </div>
                  </div>
                  <div class="exchange-select-section">
                    <h4 class="section-subtitle">选择交易所</h4>
                    <div class="exchange-select-grid">
                      <div v-for="exchange in exchanges" :key="exchange.id"
                           :class="['exchange-select-card', { selected: selectedExchangeIds.includes(exchange.id) }]"
                           @click="toggleExchange(exchange.id)">
                        <div class="exchange-select-header">
                          <span class="exchange-select-name">{{ exchange.name }}</span>
                          <div :class="['exchange-checkbox', { checked: selectedExchangeIds.includes(exchange.id) }]">
                            <svg v-if="selectedExchangeIds.includes(exchange.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                          </div>
                        </div>
                        <div class="exchange-select-meta">
                          <span>{{ exchange.region }}</span>
                          <span class="rating-star"><svg class="star-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> {{ exchange.rating }}</span>
                        </div>
                        <div class="exchange-select-fee">手续费：{{ exchange.fee }}</div>
                      </div>
                    </div>

                    <!-- 挂牌标准 -->
                    <h4 class="section-subtitle" style="margin-top: 24px;">挂牌标准</h4>
                    <div class="listing-standards-form">
                      <div class="provider-form-row">
                        <div class="provider-form-group">
                          <label class="provider-form-label">产品使用权限 <span class="required">*</span></label>
                          <select class="form-select" v-model="listingStandards.usagePermission">
                            <option value="">请选择</option>
                            <option value="exclusive">独占使用权</option>
                            <option value="limited">限定范围使用权</option>
                            <option value="non-exclusive">非独占使用权</option>
                            <option value="shared">共享使用权</option>
                          </select>
                        </div>
                        <div class="provider-form-group">
                          <label class="provider-form-label">交易方式 <span class="required">*</span></label>
                          <select class="form-select" v-model="listingStandards.tradeMethod">
                            <option value="">请选择</option>
                            <option value="listing">挂牌交易</option>
                            <option value="agreement">协议交易</option>
                            <option value="auction">竞价交易</option>
                            <option value="listing-agreement">挂牌+协议</option>
                          </select>
                        </div>
                      </div>
                      <div class="provider-form-row">
                        <div class="provider-form-group">
                          <label class="provider-form-label">收益分配规则</label>
                          <select class="form-select" v-model="listingStandards.profitRule">
                            <option value="">请选择</option>
                            <option value="70-30">7:3 分成（数据方 70%）</option>
                            <option value="80-20">8:2 分成（数据方 80%）</option>
                            <option value="60-40">6:4 分成（数据方 60%）</option>
                            <option value="90-10">9:1 分成（数据方 90%）</option>
                            <option value="custom">自定义</option>
                          </select>
                        </div>
                        <div class="provider-form-group">
                          <label class="provider-form-label">授权期限</label>
                          <select class="form-select" v-model="listingStandards.authPeriod">
                            <option value="">请选择</option>
                            <option value="6months">6个月</option>
                            <option value="1year">1年</option>
                            <option value="2years">2年</option>
                            <option value="permanent">永久授权</option>
                          </select>
                        </div>
                      </div>
                      <div class="provider-form-group full-width">
                        <label class="provider-form-label">使用限制说明</label>
                        <textarea class="form-textarea" v-model="listingStandards.usageRestriction" placeholder="填写产品使用的限制条件、禁止场景等" rows="2"></textarea>
                      </div>
                    </div>

                    <div class="exchange-confirm-actions" v-if="selectedExchangeIds.length > 0">
                      <span class="selected-count">已选 {{ selectedExchangeIds.length }} 个交易所</span>
                      <button class="btn-confirm-listing" @click="confirmListing">确认挂牌</button>
                    </div>
                  </div>
                </template>
                <!-- 未开始 -->
                <template v-else>
                  <div class="pending-content">
                    <span class="pending-text">资产挂牌实现确权落地，打通价值流通</span>
                    <div class="pending-rules">
                      <span class="rule-tag">权威背书</span>
                      <span class="rule-tag">合规审查</span>
                      <span class="rule-tag">挂牌交易</span>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧：通证信息 + 数字证书 -->
        <div class="detail-sidebar">
          <!-- 上部分：通证信息 -->
          <div class="sidebar-card">
            <div class="sidebar-title-row">
              <h4 class="sidebar-title">通证信息</h4>
              <button class="btn-view-cert" @click="showCertPreview = true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                查看证书
              </button>
            </div>
            <!-- <div class="token-id-block">
              <div class="token-icon-wrap">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v12"/><path d="M8 10h8"/><path d="M8 14h8"/></svg>
              </div>
              <span class="token-id">{{ currentProduct.tokenId }}</span>
            </div> -->
            <div class="sidebar-fields">
              <div class="sidebar-field">
                <span class="s-label">证书编号</span>
                <span class="s-value mono">CERT-20260416-001</span>
              </div>
              <div class="sidebar-field">
                <span class="s-label">区块链网络</span>
                <span class="s-value">星继链网 Bisyn</span>
              </div>
              <div class="sidebar-field">
                <span class="s-label">合约地址</span>
                <span class="s-value hash mono">0x7f4e...3b9c</span>
              </div>
              <div class="sidebar-field">
                <span class="s-label">存证哈希</span>
                <span class="s-value hash mono">0xa3f8c2d1...7e4b</span>
              </div>
              <div class="sidebar-field">
                <span class="s-label">存证时间</span>
                <span class="s-value">{{ currentProduct.mintTime || '-' }}</span>
              </div>
              <div class="sidebar-field">
                <span class="s-label">区块高度</span>
                <span class="s-value mono">#18920340</span>
              </div>
              <div class="sidebar-field">
                <span class="s-label">数据估值</span>
                <span class="s-value primary">{{ currentProduct.valuation }}</span>
              </div>
              <div class="sidebar-field">
                <span class="s-label">共证进度</span>
                <span class="s-value">{{ completedCertCount }}/{{ totalCertCount }}</span>
              </div>
            </div>
          </div>

          <!-- 下部分：数字证书 -->
          <!-- <div class="sidebar-card cert-card">
            <h4 class="sidebar-title">数字证书</h4>
            <div class="cert-thumb" @click="showCertPreview = true">
              <img src="/images/djzs.png" alt="数据资产权属登记证书" />
              <div class="cert-thumb-overlay">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                <span>点击查看大图</span>
              </div>
            </div>
          </div> -->

          <!-- <div class="sidebar-card" v-if="canContinueFlow">
            <h4 class="sidebar-title">快捷操作</h4>
            <div class="sidebar-actions">
              <button class="sidebar-action-btn primary" @click="continueFlow">
                {{ continueFlowLabel }}
              </button>
            </div>
          </div> -->
        </div>
      </div>
    </template>

    <!-- 财务审计机构选择弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showFinancialModal" class="modal-mask" @click.self="showFinancialModal = false">
          <Transition name="modal-pop" appear>
            <div class="modal-box provider-modal-box" v-if="showFinancialModal">
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">选择财务审计机构</h3>
                </div>
                <button class="modal-close" @click="showFinancialModal = false" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <div class="modal-form">
                <div class="provider-form-section">
                  <div class="provider-form-row">
                    <div class="provider-form-group">
                      <label class="provider-form-label">审计范围 <span class="required">*</span></label>
                      <select class="form-select" v-model="financialForm.auditScope">
                        <option value="">请选择</option>
                        <option value="full">全面财务审计</option>
                        <option value="revenue">收入审计</option>
                        <option value="asset">资产审计</option>
                      </select>
                    </div>
                    <div class="provider-form-group">
                      <label class="provider-form-label">审计周期</label>
                      <select class="form-select" v-model="financialForm.auditPeriod">
                        <option value="">请选择</option>
                        <option value="quarterly">季度审计</option>
                        <option value="yearly">年度审计</option>
                        <option value="special">专项审计</option>
                      </select>
                    </div>
                  </div>
                  <div class="provider-form-group full-width">
                    <label class="provider-form-label">备注说明</label>
                    <textarea class="form-textarea" v-model="financialForm.remark" placeholder="填写审计特殊要求或说明" rows="2"></textarea>
                  </div>
                </div>
                <h4 class="provider-list-title">选择审计机构（支持多选）</h4>
                <div class="provider-list">
                  <div v-for="provider in financialProviders" :key="provider.id"
                       :class="['provider-item', { selected: selectedFinancialIds.includes(provider.id), 'already-added': getExistingProviderIds('financial').includes(provider.id) && !selectedFinancialIds.includes(provider.id) }]"
                       @click="toggleProviderSelection('financial', provider.id)">
                    <div :class="['provider-checkbox', { checked: selectedFinancialIds.includes(provider.id) }]">
                      <svg v-if="selectedFinancialIds.includes(provider.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div class="provider-avatar">{{ provider.logo }}</div>
                    <div class="provider-info">
                      <span class="provider-name">{{ provider.name }}<span v-if="provider.isDemo" class="demo-badge">演示</span></span>
                      <div class="provider-meta">
                        <span class="provider-rating"><svg class="star-icon-sm" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> {{ provider.rating }}</span>
                        <span class="provider-projects">已完成 {{ provider.completedProjects }} 个项目</span>
                      </div>
                    </div>
                    <div class="provider-price">审计费用：{{ provider.priceRange }}</div>
                    <span v-if="getExistingProviderIds('financial').includes(provider.id) && !selectedFinancialIds.includes(provider.id)" class="already-added-tag">已添加</span>
                  </div>
                </div>
              </div>
              <div class="modal-foot">
                <span class="selected-count" v-if="selectedFinancialIds.length > 0">已选 {{ selectedFinancialIds.length }} 个机构</span>
                <span class="selected-count" v-else style="color: #9CA3AF;">请选择审计机构</span>
                <div class="modal-foot-actions">
                  <button class="btn-cancel" @click="showFinancialModal = false">取消</button>
                  <button class="btn-submit" @click="confirmProviderSelection('financial')" :disabled="selectedFinancialIds.length === 0">确认提交</button>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 合规审计机构选择弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showComplianceModal" class="modal-mask" @click.self="showComplianceModal = false">
          <Transition name="modal-pop" appear>
            <div class="modal-box provider-modal-box" v-if="showComplianceModal">
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">选择合规审计机构</h3>
                </div>
                <button class="modal-close" @click="showComplianceModal = false" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <div class="modal-form">
                <div class="provider-form-section">
                  <div class="provider-form-row">
                    <div class="provider-form-group">
                      <label class="provider-form-label">合规类型 <span class="required">*</span></label>
                      <select class="form-select" v-model="complianceForm.complianceType">
                        <option value="">请选择</option>
                        <option value="data">数据合规</option>
                        <option value="privacy">隐私保护合规</option>
                        <option value="industry">行业规范合规</option>
                        <option value="crossborder">跨境数据合规</option>
                      </select>
                    </div>
                    <div class="provider-form-group">
                      <label class="provider-form-label">法规依据</label>
                      <select class="form-select" v-model="complianceForm.regulation">
                        <option value="">请选择</option>
                        <option value="pia">个人信息保护法</option>
                        <option value="dsl">数据安全法</option>
                        <option value="cyber">网络安全法</option>
                      </select>
                    </div>
                  </div>
                  <div class="provider-form-group full-width">
                    <label class="provider-form-label">备注说明</label>
                    <textarea class="form-textarea" v-model="complianceForm.remark" placeholder="填写合规审计特殊要求或说明" rows="2"></textarea>
                  </div>
                </div>
                <h4 class="provider-list-title">选择审计机构（支持多选）</h4>
                <div class="provider-list">
                  <div v-for="provider in complianceProviders" :key="provider.id"
                       :class="['provider-item', { selected: selectedComplianceIds.includes(provider.id), 'already-added': getExistingProviderIds('compliance').includes(provider.id) && !selectedComplianceIds.includes(provider.id) }]"
                       @click="toggleProviderSelection('compliance', provider.id)">
                    <div :class="['provider-checkbox', { checked: selectedComplianceIds.includes(provider.id) }]">
                      <svg v-if="selectedComplianceIds.includes(provider.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div class="provider-avatar">{{ provider.logo }}</div>
                    <div class="provider-info">
                      <span class="provider-name">{{ provider.name }}<span v-if="provider.isDemo" class="demo-badge">演示</span></span>
                      <div class="provider-meta">
                        <span class="provider-rating"><svg class="star-icon-sm" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> {{ provider.rating }}</span>
                        <span class="provider-projects">已完成 {{ provider.completedProjects }} 个项目</span>
                      </div>
                    </div>
                    <div class="provider-price">审计费用：{{ provider.priceRange }}</div>
                    <span v-if="getExistingProviderIds('compliance').includes(provider.id) && !selectedComplianceIds.includes(provider.id)" class="already-added-tag">已添加</span>
                  </div>
                </div>
              </div>
              <div class="modal-foot">
                <span class="selected-count" v-if="selectedComplianceIds.length > 0">已选 {{ selectedComplianceIds.length }} 个机构</span>
                <span class="selected-count" v-else style="color: #9CA3AF;">请选择审计机构</span>
                <div class="modal-foot-actions">
                  <button class="btn-cancel" @click="showComplianceModal = false">取消</button>
                  <button class="btn-submit" @click="confirmProviderSelection('compliance')" :disabled="selectedComplianceIds.length === 0">确认提交</button>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 安全审计机构选择弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showSecurityModal" class="modal-mask" @click.self="showSecurityModal = false">
          <Transition name="modal-pop" appear>
            <div class="modal-box provider-modal-box" v-if="showSecurityModal">
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">选择安全审计机构</h3>
                </div>
                <button class="modal-close" @click="showSecurityModal = false" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <div class="modal-form">
                <div class="provider-form-section">
                  <div class="provider-form-row">
                    <div class="provider-form-group">
                      <label class="provider-form-label">安全等级 <span class="required">*</span></label>
                      <select class="form-select" v-model="securityForm.securityLevel">
                        <option value="">请选择</option>
                        <option value="level1">一级安全审计</option>
                        <option value="level2">二级安全审计</option>
                        <option value="level3">三级安全审计</option>
                      </select>
                    </div>
                    <div class="provider-form-group">
                      <label class="provider-form-label">审计方式</label>
                      <select class="form-select" v-model="securityForm.auditMethod">
                        <option value="">请选择</option>
                        <option value="penetration">渗透测试</option>
                        <option value="vulnerability">漏洞扫描</option>
                        <option value="comprehensive">综合安全评估</option>
                      </select>
                    </div>
                  </div>
                  <div class="provider-form-group full-width">
                    <label class="provider-form-label">备注说明</label>
                    <textarea class="form-textarea" v-model="securityForm.remark" placeholder="填写安全审计特殊要求或说明" rows="2"></textarea>
                  </div>
                </div>
                <h4 class="provider-list-title">选择审计机构（支持多选）</h4>
                <div class="provider-list">
                  <div v-for="provider in securityProviders" :key="provider.id"
                       :class="['provider-item', { selected: selectedSecurityIds.includes(provider.id), 'already-added': getExistingProviderIds('security').includes(provider.id) && !selectedSecurityIds.includes(provider.id) }]"
                       @click="toggleProviderSelection('security', provider.id)">
                    <div :class="['provider-checkbox', { checked: selectedSecurityIds.includes(provider.id) }]">
                      <svg v-if="selectedSecurityIds.includes(provider.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div class="provider-avatar">{{ provider.logo }}</div>
                    <div class="provider-info">
                      <span class="provider-name">{{ provider.name }}<span v-if="provider.isDemo" class="demo-badge">演示</span></span>
                      <div class="provider-meta">
                        <span class="provider-rating"><svg class="star-icon-sm" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> {{ provider.rating }}</span>
                        <span class="provider-projects">已完成 {{ provider.completedProjects }} 个项目</span>
                      </div>
                    </div>
                    <div class="provider-price">审计费用：{{ provider.priceRange }}</div>
                    <span v-if="getExistingProviderIds('security').includes(provider.id) && !selectedSecurityIds.includes(provider.id)" class="already-added-tag">已添加</span>
                  </div>
                </div>
              </div>
              <div class="modal-foot">
                <span class="selected-count" v-if="selectedSecurityIds.length > 0">已选 {{ selectedSecurityIds.length }} 个机构</span>
                <span class="selected-count" v-else style="color: #9CA3AF;">请选择审计机构</span>
                <div class="modal-foot-actions">
                  <button class="btn-cancel" @click="showSecurityModal = false">取消</button>
                  <button class="btn-submit" @click="confirmProviderSelection('security')" :disabled="selectedSecurityIds.length === 0">确认提交</button>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 价值评估机构选择弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showValuationModal" class="modal-mask" @click.self="showValuationModal = false">
          <Transition name="modal-pop" appear>
            <div class="modal-box provider-modal-box" v-if="showValuationModal">
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">选择价值评估机构</h3>
                </div>
                <button class="modal-close" @click="showValuationModal = false" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <div class="modal-form">
                <div class="provider-form-section">
                  <div class="provider-form-row">
                    <div class="provider-form-group">
                      <label class="provider-form-label">评估方法 <span class="required">*</span></label>
                      <select class="form-select" v-model="valuationForm.method">
                        <option value="">请选择</option>
                        <option value="market">市场法</option>
                        <option value="income">收益法</option>
                        <option value="cost">成本法</option>
                        <option value="comprehensive">综合评估法</option>
                      </select>
                    </div>
                    <div class="provider-form-group">
                      <label class="provider-form-label">评估范围</label>
                      <select class="form-select" v-model="valuationForm.scope">
                        <option value="">请选择</option>
                        <option value="single">单项资产评估</option>
                        <option value="portfolio">资产组合评估</option>
                        <option value="full">全量资产评估</option>
                      </select>
                    </div>
                  </div>
                  <div class="provider-form-group full-width">
                    <label class="provider-form-label">备注说明</label>
                    <textarea class="form-textarea" v-model="valuationForm.remark" placeholder="填写价值评估特殊要求或说明" rows="2"></textarea>
                  </div>
                </div>
                <h4 class="provider-list-title">选择评估机构（支持多选）</h4>
                <div class="provider-list">
                  <div v-for="provider in valuationProviders" :key="provider.id"
                       :class="['provider-item', { selected: selectedValuationIds.includes(provider.id), 'already-added': getExistingProviderIds('valuation').includes(provider.id) && !selectedValuationIds.includes(provider.id) }]"
                       @click="toggleProviderSelection('valuation', provider.id)">
                    <div :class="['provider-checkbox', { checked: selectedValuationIds.includes(provider.id) }]">
                      <svg v-if="selectedValuationIds.includes(provider.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div class="provider-avatar">{{ provider.logo }}</div>
                    <div class="provider-info">
                      <span class="provider-name">{{ provider.name }}<span v-if="provider.isDemo" class="demo-badge">演示</span></span>
                      <div class="provider-meta">
                        <span class="provider-rating"><svg class="star-icon-sm" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> {{ provider.rating }}</span>
                        <span class="provider-projects">已完成 {{ provider.completedProjects }} 个项目</span>
                      </div>
                    </div>
                    <div class="provider-price">审计费用：{{ provider.priceRange }}</div>
                    <span v-if="getExistingProviderIds('valuation').includes(provider.id) && !selectedValuationIds.includes(provider.id)" class="already-added-tag">已添加</span>
                  </div>
                </div>
              </div>
              <div class="modal-foot">
                <span class="selected-count" v-if="selectedValuationIds.length > 0">已选 {{ selectedValuationIds.length }} 个机构</span>
                <span class="selected-count" v-else style="color: #9CA3AF;">请选择审计机构</span>
                <div class="modal-foot-actions">
                  <button class="btn-cancel" @click="showValuationModal = false">取消</button>
                  <button class="btn-submit" @click="confirmProviderSelection('valuation')" :disabled="selectedValuationIds.length === 0">确认提交</button>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 审计报告弹窗 -->
    <!-- 审计报告弹窗 -->
    <ReportViewModal
      v-model:visible="showAuditReportModal"
      title="审计报告书"
      :files="auditReportFiles"
    />

    <!-- 挂牌证明弹窗 -->
    <ReportViewModal
      v-model:visible="showListingProofModal"
      title="数据资产挂牌证明"
      :files="listingProofFiles"
    />

    <!-- 附件预览弹窗 -->
    <ReportViewModal
      v-model:visible="showAttachmentPreview"
      :title="previewingFile?.name || '附件预览'"
      :files="attachmentPreviewFiles"
    />

    <!-- 数字证书预览弹窗 -->
    <ReportViewModal
      v-model:visible="showCertPreview"
      title="数据资产权属证书"
      preview-type="css"
      :html-content="certHtmlContent"
      :files="certFiles"
      @download="downloadCertificate"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { assetStore } from '@/store'
import { DetailPageHeader, StageCards, ReportViewModal } from '@/components/common'
import { DataFlowService } from '@/services/dataFlowService'
import { PODA_STATUS } from '@/db/database'

const route = useRoute()
const router = useRouter()

const isLoading = ref(true)
const selectedStepIndex = ref(0)

const setPageTitle = inject('setPageTitle', null)

// ========== 产品数据 ==========
const currentProduct = ref(null)

// 默认 Mock 数据 - 按照三种状态设计
const defaultProducts = [
  {
    id: 'P20240001', name: '华东能源-电力消费数据产品', tokenId: '#TK2024001',
    category: '能源数据', valuation: '估值 5000万', status: '已挂牌',
    dataSize: '2.3TB', dataRows: '1.5亿条', tokenStandard: 'ERC-721', mintTime: '2026-03-15 14:30',
    icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    iconBg: 'linear-gradient(135deg, #FFB020 0%, #FF8C00 100%)',
    completedCert: 4, totalCert: 4,
    registerInfo: {
      assetName: '华东能源-电力消费数据产品', dataSource: '国家电网授权采集',
      dataType: '能源数据', processMethod: '清洗加工', usageScope: '限电力行业研究使用',
      hasAuthorization: true, certHash: '0x7f3a8b2c1d4e5f6a7b8c9d0e1f2a3b4c', certTime: '2026-03-20 10:15',
      blockHeight: '#18,234,567'
    },
    certItems: [
      { type: 'financial', label: '财务审计', status: 'completed', providers: [{ id: 'cp001', name: '德勤审计', status: 'completed', reportId: 'RPT-20260320-001', isDemo: false }] },
      { type: 'compliance', label: '合规审计', status: 'completed', providers: [{ id: 'cp004', name: '毕马威', status: 'completed', reportId: 'RPT-20260321-002', isDemo: false }] },
      { type: 'security', label: '安全审计', status: 'completed', providers: [{ id: 'cp006', name: '启明星辰', status: 'completed', reportId: 'RPT-20260322-003', isDemo: false }] },
      { type: 'valuation', label: '价值评估', status: 'completed', providers: [{ id: 'cp008', name: '中国信达', status: 'completed', reportId: 'RPT-20260323-004', isDemo: false }] }
    ],
    flowSteps: [
      { title: '资产登记', state: 'completed', progress: 100, time: '2026-03-20' },
      { title: '多方共证', state: 'completed', progress: 100, time: '2026-03-25' },
      { title: '资产挂牌', state: 'completed', progress: 100, time: '2026-04-14' }
    ],
    listedExchanges: [
      { id: 'ex001', name: '上海数据交易所', abbr: 'SHDE', listedTime: '2026-04-14 16:30', proofId: 'LPT-SHDE-20260414-001' },
      { id: 'ex003', name: '深圳数据交易所', abbr: 'SZDE', listedTime: '2026-04-15 09:00', proofId: 'LPT-SZDE-20260415-002' }
    ]
  },
  {
    id: 'P20240002', name: '智慧城市-交通流量数据', tokenId: '#TK2024002',
    category: '交通数据', valuation: '估值 8000万', status: '共证中',
    dataSize: '5.1TB', dataRows: '3.2亿条', tokenStandard: 'ERC-721', mintTime: '2026-04-01 11:20',
    icon: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    iconBg: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
    completedCert: 2, totalCert: 4,
    registerInfo: {
      assetName: '智慧城市-交通流量数据', dataSource: '城市交通管理局授权',
      dataType: '交通数据', processMethod: '融合计算', usageScope: '限城市规划与交通研究',
      hasAuthorization: true, certHash: '0x2b4c6d8e0f1a3c5e7d9b1a3c5e7f9d1b', certTime: '2026-04-05 09:00',
      blockHeight: '#18,345,678'
    },
    certItems: [
      { type: 'financial', label: '财务审计', status: 'completed', providers: [{ id: 'cp002', name: '普华永道', status: 'completed', reportId: 'RPT-20260406-001', isDemo: false }] },
      { type: 'compliance', label: '合规审计', status: 'completed', providers: [{ id: 'cp005', name: '中伦律所', status: 'completed', reportId: 'RPT-20260407-002', isDemo: false }] },
      { type: 'security', label: '安全审计', status: 'processing', providers: [{ id: 'cp006', name: '启明星辰', status: 'processing', reportId: null, isDemo: false }] },
      { type: 'valuation', label: '价值评估', status: 'pending', providers: [] }
    ],
    flowSteps: [
      { title: '资产登记', state: 'completed', progress: 100, time: '2026-04-05' },
      { title: '多方共证', state: 'active', progress: 50, time: null },
      { title: '资产挂牌', state: 'pending', progress: 0, time: null }
    ]
  },
  {
    id: 'P20240003', name: '医疗健康-患者画像数据', tokenId: '#TK2024003',
    category: '医疗数据', valuation: '估值 1.2亿', status: '登记中',
    dataSize: '8.7TB', dataRows: '5.6亿条', tokenStandard: 'ERC-721', mintTime: '2026-04-10 16:45',
    icon: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    completedCert: 0, totalCert: 4,
    registerInfo: null,
    certItems: [],
    flowSteps: [
      { title: '资产登记', state: 'active', progress: 30, time: null },
      { title: '多方共证', state: 'pending', progress: 0, time: null },
      { title: '资产挂牌', state: 'pending', progress: 0, time: null }
    ],
    listedExchanges: []
  },
  {
    id: 'P20240004', name: '金融科技-消费信贷数据', tokenId: '#TK2024004',
    category: '金融数据', valuation: '估值 2亿', status: '未登记',
    dataSize: '3.4TB', dataRows: '2.8亿条', tokenStandard: 'ERC-721', mintTime: '2026-04-12 08:30',
    icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
    completedCert: 0, totalCert: 4,
    registerInfo: null,
    certItems: [],
    flowSteps: [
      { title: '资产登记', state: 'pending', progress: 0, time: null },
      { title: '多方共证', state: 'pending', progress: 0, time: null },
      { title: '资产挂牌', state: 'pending', progress: 0, time: null }
    ],
    listedExchanges: []
  },
  {
    id: 'P20240005', name: '零售电商-用户行为分析', tokenId: '#TK2024005',
    category: '商业数据', valuation: '估值 3000万', status: '共证中',
    dataSize: '1.6TB', dataRows: '0.9亿条', tokenStandard: 'ERC-721', mintTime: '2026-04-08 15:10',
    icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    iconBg: 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)',
    completedCert: 1, totalCert: 4,
    registerInfo: {
      assetName: '零售电商-用户行为分析', dataSource: '电商平台脱敏数据',
      dataType: '商业数据', processMethod: '模型输出', usageScope: '限市场研究与用户分析',
      hasAuthorization: true, certHash: '0x5e7f9a1b3c5d7e9f1a3b5c7d9e1f3a5b', certTime: '2026-04-09 14:00',
      blockHeight: '#18,456,789'
    },
    certItems: [
      { type: 'financial', label: '财务审计', status: 'completed', providers: [{ id: 'cp003', name: '安永咨询', status: 'completed', reportId: 'RPT-20260410-001', isDemo: false }] },
      { type: 'compliance', label: '合规审计', status: 'pending', providers: [] },
      { type: 'security', label: '安全审计', status: 'pending', providers: [] },
      { type: 'valuation', label: '价值评估', status: 'pending', providers: [] }
    ],
    flowSteps: [
      { title: '资产登记', state: 'completed', progress: 100, time: '2026-04-09' },
      { title: '多方共证', state: 'active', progress: 25, time: null },
      { title: '资产挂牌', state: 'pending', progress: 0, time: null }
    ],
    listedExchanges: []
  }
]

// ========== 初始化 ==========
onMounted(async () => {
  const id = String(route.params.id)

  // 先尝试从数据库加载（包含用户操作后的最新状态）
  let product = null
  try {
    const dbProduct = await DataFlowService.getPodaProduct(id)
    if (dbProduct) {
      const podaStatusMap = {
        [PODA_STATUS.UNREGISTERED]: '未登记',
        [PODA_STATUS.REGISTERING]: '登记中',
        [PODA_STATUS.CERTIFYING]: '共证中',
        [PODA_STATUS.PENDING_LIST]: '待挂牌',
        [PODA_STATUS.LISTED]: '已挂牌'
      }
      product = {
        ...dbProduct,
        status: podaStatusMap[dbProduct.status] || dbProduct.status || '未登记',
        icon: dbProduct.icon || '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
        iconBg: dbProduct.iconBg || 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
        valuation: dbProduct.valuation || '估值待定',
        dataSize: dbProduct.dataSize || '-',
        dataRows: dbProduct.dataRows || '-',
        tokenStandard: 'ERC-721',
        mintTime: dbProduct.createdAt ? new Date(dbProduct.createdAt).toLocaleString('zh-CN') : '-',
        certItems: dbProduct.certItems || [],
        totalCert: dbProduct.totalCert || 4,
        completedCert: dbProduct.completedCert || 0,
        flowSteps: normalizeFlowSteps(dbProduct.flowSteps, dbProduct.status),
        listedExchanges: dbProduct.listedExchanges || [],
        registerInfo: dbProduct.registerInfo || null
      }
    }
  } catch (e) {
    console.warn('[数据流转] 从数据库加载PODA产品失败:', e)
  }

  // DB中无数据时，回退到 defaultProducts
  if (!product) {
    product = defaultProducts.find(p => String(p.id) === id)
  }

  currentProduct.value = product || null
  isLoading.value = false

  // 从sourceMeta预填登记表单（DB流转过来的数据）
  if (product?.sourceMeta) {
    initRegisterFormFromSourceMeta(product.sourceMeta)
  }

  if (product?.flowSteps) {
    const activeIdx = product.flowSteps.findIndex(s => s.state === 'active')
    if (activeIdx >= 0) selectedStepIndex.value = activeIdx
    else {
      const lastCompleted = product.flowSteps.map((s, i) => s.state === 'completed' ? i : -1).filter(i => i >= 0)
      selectedStepIndex.value = lastCompleted.length > 0 ? lastCompleted[lastCompleted.length - 1] : 0
    }
  }

  // 动态设置顶部标题为资产名称
  if (setPageTitle && product?.name) {
    setPageTitle(product.name)
  }
})

watch(() => route.params.id, async (newId) => {
  if (newId) {
    isLoading.value = true
    let product = null

    // 先尝试从数据库加载（包含用户操作后的最新状态）
    try {
      const dbProduct = await DataFlowService.getPodaProduct(newId)
      if (dbProduct) {
        const podaStatusMap = {
          [PODA_STATUS.UNREGISTERED]: '未登记',
          [PODA_STATUS.REGISTERING]: '登记中',
          [PODA_STATUS.CERTIFYING]: '共证中',
          [PODA_STATUS.PENDING_LIST]: '待挂牌',
          [PODA_STATUS.LISTED]: '已挂牌'
        }
        product = {
          ...dbProduct,
          status: podaStatusMap[dbProduct.status] || dbProduct.status || '未登记',
          icon: dbProduct.icon || '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
          iconBg: dbProduct.iconBg || 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
          valuation: dbProduct.valuation || '估值待定',
          dataSize: dbProduct.dataSize || '-',
          dataRows: dbProduct.dataRows || '-',
          tokenStandard: 'ERC-721',
          mintTime: dbProduct.createdAt ? new Date(dbProduct.createdAt).toLocaleString('zh-CN') : '-',
          certItems: dbProduct.certItems || [],
          totalCert: dbProduct.totalCert || 4,
          completedCert: dbProduct.completedCert || 0,
          flowSteps: normalizeFlowSteps(dbProduct.flowSteps, dbProduct.status),
          listedExchanges: dbProduct.listedExchanges || [],
          registerInfo: dbProduct.registerInfo || null
        }
      }
    } catch (e) {
      console.warn('[数据流转] 从数据库加载PODA产品失败:', e)
    }

    // DB中无数据时，回退到 defaultProducts
    if (!product) {
      product = defaultProducts.find(p => String(p.id) === String(newId))
    }

    currentProduct.value = product || null
    selectedStepIndex.value = 0

    // 从sourceMeta预填登记表单（DB流转过来的数据）
    if (product?.sourceMeta) {
      initRegisterFormFromSourceMeta(product.sourceMeta)
    }

    if (setPageTitle && product?.name) {
      setPageTitle(product.name)
    } else if (setPageTitle && !product) {
      setPageTitle('交易产品详情')
    }
    setTimeout(() => { isLoading.value = false }, 100)
  }
})

// 组件卸载时保存当前产品状态到DB
onUnmounted(() => {
  if (currentProduct.value?.id) {
    const statusToEnum = {
      '未登记': PODA_STATUS.UNREGISTERED,
      '登记中': PODA_STATUS.REGISTERING,
      '共证中': PODA_STATUS.CERTIFYING,
      '待挂牌': PODA_STATUS.PENDING_LIST,
      '已挂牌': PODA_STATUS.LISTED
    }
    const dbStatus = statusToEnum[currentProduct.value.status] || PODA_STATUS.UNREGISTERED
    DataFlowService.updatePodaProduct(currentProduct.value.id, {
      name: currentProduct.value.name,
      status: dbStatus,
      flowSteps: currentProduct.value.flowSteps,
      certItems: currentProduct.value.certItems,
      registerInfo: currentProduct.value.registerInfo,
      completedCert: currentProduct.value.completedCert,
      totalCert: currentProduct.value.totalCert,
      listedExchanges: currentProduct.value.listedExchanges
    }).catch(e => console.warn('[数据流转] 组件卸载时保存PODA产品状态失败:', e))
  }
})

// ========== 计算属性 ==========
const flowSteps = computed(() => currentProduct.value?.flowSteps || [])

const completedCertCount = computed(() => currentProduct.value?.certItems?.filter(c => c.status === 'completed').length || 0)
const totalCertCount = computed(() => currentProduct.value?.totalCert || currentProduct.value?.certItems?.length || 0)
const certProgress = computed(() => {
  if (totalCertCount.value === 0) return 0
  return Math.round((completedCertCount.value / totalCertCount.value) * 100)
})

const infoList = computed(() => {
  if (!currentProduct.value) return []
  const p = currentProduct.value
  return [
    { label: '通证ID', value: p.tokenId },
    { label: '铸造时间', value: p.mintTime || '-' },
    { label: '数据类别', value: p.category },
    // { label: '数据估值', value: p.valuation, class: 'primary' },
    { label: '当前状态', value: p.status },
    { label: '数据规模', value: p.dataSize || '-' },
  ]
})

const canContinueFlow = computed(() => {
  const s = currentProduct.value?.status
  return s === '未登记' || s === '登记中' || s === '共证中' || s === '待挂牌'
})

const continueFlowLabel = computed(() => {
  const s = currentProduct.value?.status
  if (s === '未登记') return '开始登记'
  if (s === '登记中') return '提交存证'
  if (s === '共证中') return '继续共证'
  if (s === '待挂牌') return '选择交易所'
  return ''
})

const exchanges = computed(() => assetStore.state.exchanges)

// ========== 状态显示 ==========
const getStatusType = (status) => {
  const typeMap = {
    '未登记': 'status-unregistered',
    '登记中': 'status-registering',
    '共证中': 'status-certifying',
    '待挂牌': 'status-pending',
    '已挂牌': 'status-listed'
  }
  return typeMap[status] || 'status-default'
}

const getStepStateLabel = (state) => {
  const labels = { completed: '已完成', active: '进行中', pending: '等待中' }
  return labels[state] || '未知'
}

// 规范化flowSteps：兼容DB旧格式({label,active,completed,desc})和新格式({title,state,progress,time})
const normalizeFlowSteps = (steps, podaStatus) => {
  const defaultSteps = [
    { title: '资产登记', state: 'pending', progress: 0, time: null },
    { title: '多方共证', state: 'pending', progress: 0, time: null },
    { title: '资产挂牌', state: 'pending', progress: 0, time: null }
  ]
  if (!steps || !Array.isArray(steps) || steps.length === 0) return defaultSteps

  // 检测旧格式：有label但无title
  const isOldFormat = steps[0]?.label && !steps[0]?.title
  if (isOldFormat) {
    // 将旧格式({label,active,completed,desc})转为新格式({title,state,progress,time})
    return defaultSteps.map((ds, i) => {
      const old = steps[i]
      if (old?.completed) return { ...ds, state: 'completed', progress: 100 }
      if (old?.active) return { ...ds, state: 'active', progress: 50 }
      return ds
    })
  }

  // 新格式但可能state为空，补充默认值
  return steps.map((s, i) => ({
    title: s.title || defaultSteps[i]?.title || '未知阶段',
    state: s.state || 'pending',
    progress: s.progress || 0,
    time: s.time || null
  }))
}

// ========== 登记表单 ==========
const registerForm = ref({
  assetName: '',
  category: '',
  dataType: '',
  securityLevel: '',
  updateCycle: '',
  dataSource: '',
  assetDescription: '',
  usageScope: '',
  hasAuthorization: false
})
const isRegistering = ref(false)

// 从DB加载的sourceMeta初始化表单，同时从currentProduct补充缺失字段
const initRegisterFormFromSourceMeta = (sourceMeta) => {
  const p = currentProduct.value
  if (sourceMeta || p) {
    registerForm.value.assetName = sourceMeta?.assetName || p?.name || ''
    registerForm.value.category = sourceMeta?.category || p?.category || ''
    registerForm.value.dataType = sourceMeta?.dataType || p?.type || p?.dataType || ''
    registerForm.value.securityLevel = sourceMeta?.securityLevel || p?.sensitivity || p?.securityLevel || ''
    registerForm.value.updateCycle = sourceMeta?.updateCycle || p?.updateCycle || ''
    registerForm.value.dataSource = sourceMeta?.dataSource || p?.source || p?.provider || ''
    registerForm.value.assetDescription = sourceMeta?.assetDescription || p?.description || ''
    registerForm.value.usageScope = sourceMeta?.usageScope || p?.usageScope || ''
    registerForm.value.hasAuthorization = !!(sourceMeta?.hasAuthorization ?? p?.hasAuthorization)
  }
}

const submitRegister = async () => {
  if (!registerForm.value.assetName) {
    ElMessage.warning('请填写资产名称')
    return
  }
  isRegistering.value = true
  setTimeout(async () => {
    const p = currentProduct.value
    p.registerInfo = {
      assetName: registerForm.value.assetName || p.name,
      category: registerForm.value.category,
      dataType: registerForm.value.dataType,
      securityLevel: registerForm.value.securityLevel,
      updateCycle: registerForm.value.updateCycle,
      dataSource: registerForm.value.dataSource || '数据流转',
      assetDescription: registerForm.value.assetDescription || '',
      usageScope: registerForm.value.usageScope || '未限定',
      hasAuthorization: registerForm.value.hasAuthorization,
      certHash: '',
      certTime: new Date().toLocaleString('zh-CN'),
      blockHeight: ''
    }

    // 如果资产名称被修改，更新产品名称
    if (registerForm.value.assetName && registerForm.value.assetName !== p.name) {
      p.name = registerForm.value.assetName
      // 同步更新BORA侧的资产名称
      try {
        await DataFlowService.syncBoraAssetName(p.sourceAssetId || p.id, p.name)
      } catch (e) {
        console.warn('[数据流转] 同步BORA资产名称失败:', e)
      }
    }
    p.status = '共证中'
    p.flowSteps[0] = { title: '数据登记', state: 'completed', progress: 100, time: new Date().toLocaleDateString('zh-CN') }
    p.flowSteps[1] = { title: '多方共证', state: 'pending', progress: 0, time: null }
    p.certItems = [
      { type: 'financial', label: '财务审计', status: 'pending', providers: [] },
      { type: 'compliance', label: '合规审计', status: 'pending', providers: [] },
      { type: 'security', label: '安全审计', status: 'pending', providers: [] },
      { type: 'valuation', label: '价值评估', status: 'pending', providers: [] }
    ]
    p.totalCert = 4
    p.completedCert = 0
    selectedStepIndex.value = 1
    isRegistering.value = false
    ElMessage.success('资产登记已提交')

    // ====== 新增：同步更新DB状态 ======
    try {
      await DataFlowService.updatePodaProduct(currentProduct.value.id, {
        name: p.name,
        status: PODA_STATUS.CERTIFYING,
        registerInfo: p.registerInfo,
        flowSteps: p.flowSteps,
        certItems: p.certItems
      })
    } catch (e) {
      console.warn('[数据流转] 更新PODA登记状态失败:', e)
    }
  }, 800)
}

// ========== 审计机构选择 ==========
const showFinancialModal = ref(false)
const showComplianceModal = ref(false)
const showSecurityModal = ref(false)
const showValuationModal = ref(false)
const currentCertType = ref('')

// 各类型弹窗表单
const financialForm = ref({ auditScope: '', auditPeriod: '', remark: '' })
const complianceForm = ref({ complianceType: '', regulation: '', remark: '' })
const securityForm = ref({ securityLevel: '', auditMethod: '', remark: '' })
const valuationForm = ref({ method: '', scope: '', remark: '' })

// 各类型审计机构列表
const financialProviders = computed(() => assetStore.state.certificationProviders.filter(p => p.type === 'financial'))
const complianceProviders = computed(() => assetStore.state.certificationProviders.filter(p => p.type === 'compliance'))
const securityProviders = computed(() => assetStore.state.certificationProviders.filter(p => p.type === 'security'))
const valuationProviders = computed(() => assetStore.state.certificationProviders.filter(p => p.type === 'valuation'))

const openProviderModal = (certType) => {
  currentCertType.value = certType
  
  // 预选已有机构（追加场景）
  const certItem = currentProduct.value.certItems?.find(c => c.type === certType)
  const existingIds = (certItem?.providers || []).map(p => p.id)
  const idsRef = getSelectedIdsRef(certType)
  idsRef.value = [...existingIds]
  
  if (certType === 'financial') showFinancialModal.value = true
  else if (certType === 'compliance') showComplianceModal.value = true
  else if (certType === 'security') showSecurityModal.value = true
  else if (certType === 'valuation') showValuationModal.value = true
}

const selectedProvider = ref(null)

// 各类型弹窗已选机构ID列表
const selectedFinancialIds = ref([])
const selectedComplianceIds = ref([])
const selectedSecurityIds = ref([])
const selectedValuationIds = ref([])

const getSelectedIdsRef = (certType) => {
  if (certType === 'financial') return selectedFinancialIds
  if (certType === 'compliance') return selectedComplianceIds
  if (certType === 'security') return selectedSecurityIds
  if (certType === 'valuation') return selectedValuationIds
  return ref([])
}

const getExistingProviderIds = (certType) => {
  const certItem = currentProduct.value?.certItems?.find(c => c.type === certType)
  return (certItem?.providers || []).map(p => p.id)
}

const toggleProviderSelection = (certType, providerId) => {
  const idsRef = getSelectedIdsRef(certType)
  const idx = idsRef.value.indexOf(providerId)
  if (idx >= 0) {
    idsRef.value.splice(idx, 1)
  } else {
    idsRef.value.push(providerId)
  }
}

const confirmProviderSelection = async (certType) => {
  // 关闭对应弹窗
  if (certType === 'financial') showFinancialModal.value = false
  else if (certType === 'compliance') showComplianceModal.value = false
  else if (certType === 'security') showSecurityModal.value = false
  else if (certType === 'valuation') showValuationModal.value = false

  currentCertType.value = certType
  const idsRef = getSelectedIdsRef(certType)
  const selectedIds = [...idsRef.value]
  if (selectedIds.length === 0) return

  // 选择机构后，将共证阶段设为进行中
  if (currentProduct.value.flowSteps[1].state === 'pending') {
    currentProduct.value.flowSteps[1] = { title: '多方共证', state: 'active', progress: 0, time: null }
    currentProduct.value.status = '共证中'
  }

  // 获取选中的机构详情
  const allProviders = assetStore.state.certificationProviders.filter(p => p.type === certType)
  const selectedProviders = allProviders.filter(p => selectedIds.includes(p.id))

  // 更新certItem
  const certItem = currentProduct.value.certItems.find(c => c.type === certType)
  if (!certItem) return

  // 初始化 providers 数组
  if (!certItem.providers) certItem.providers = []

  // 找出新增的机构
  const newProviders = selectedProviders.filter(p => !certItem.providers.find(ep => ep.id === p.id))
  // 找出被移除的机构
  const removedIds = certItem.providers.filter(ep => !selectedIds.includes(ep.id)).map(ep => ep.id)
  // 移除被取消选择的机构
  certItem.providers = certItem.providers.filter(ep => !removedIds.includes(ep.id))

  newProviders.forEach(provider => {
    const isDemo = provider.isDemo === true
    certItem.providers.push({
      id: provider.id,
      name: provider.name,
      status: 'processing',
      reportId: null,
      isDemo: isDemo
    })
  })

  // 更新certItem状态：取所有provider中最优状态
  updateCertItemStatus(certItem)
  saveProductData()

  // ====== 同步更新DB：共证阶段数据 ======
  try {
    await DataFlowService.updatePodaProduct(currentProduct.value.id, {
      status: PODA_STATUS.CERTIFYING,
      flowSteps: currentProduct.value.flowSteps,
      certItems: currentProduct.value.certItems,
      completedCert: currentProduct.value.completedCert,
      totalCert: currentProduct.value.totalCert
    })
  } catch (e) {
    console.warn('[数据流转] 更新PODA共证数据失败:', e)
  }

  if (newProviders.length > 0) {
    const providerNames = newProviders.map(p => p.name).join('、')
    ElMessage.info(`已向 ${providerNames} 提交审计申请`)
  }

  // 清空选中
  idsRef.value = []

  // 模拟审计过程 - 仅对新添加的机构
  newProviders.forEach(provider => {
    const providerEntry = certItem.providers.find(p => p.id === provider.id)
    if (!providerEntry) return

    if (provider.isDemo) {
      // 演示机构：模拟审计过程后完成（仅当前演示机构）
      setTimeout(() => {
        providerEntry.status = 'completed'
        if (!providerEntry.reportId) providerEntry.reportId = 'RPT-' + Date.now() + '-' + providerEntry.id
        updateCertItemStatus(certItem)
        checkAllCertCompleted()
        saveProductData()
        ElMessage.success(`${provider.name} 审计已完成`)
      }, 800)
    }
    // 正常机构：保持"审计中"状态，不自动完成，模拟真实审计周期
  })
}

// 根据providers数组更新certItem的status
const updateCertItemStatus = (certItem) => {
  if (!certItem.providers || certItem.providers.length === 0) {
    certItem.status = 'pending'
    return
  }
  const hasCompleted = certItem.providers.some(p => p.status === 'completed')
  const hasProcessing = certItem.providers.some(p => p.status === 'processing')
  // 只要有一个机构审计完成，该审计项就算完成（演示机构可推进进度）
  if (hasCompleted) {
    certItem.status = 'completed'
  } else if (hasProcessing) {
    certItem.status = 'processing'
  } else {
    certItem.status = 'pending'
  }
}

const getProviderStatusLabel = (status) => {
  const map = { pending: '待审计', processing: '审计中', completed: '审计完成' }
  return map[status] || '未知'
}



const checkAllCertCompleted = async () => {
  const allCompleted = currentProduct.value.certItems.every(c => c.status === 'completed')
  if (allCompleted) {
    currentProduct.value.status = '待挂牌'
    currentProduct.value.flowSteps[1] = { title: '多方共证', state: 'completed', progress: 100, time: new Date().toLocaleDateString('zh-CN') }
    currentProduct.value.flowSteps[2] = { title: '资产挂牌', state: 'active', progress: 0, time: null }
    selectedStepIndex.value = 2
    ElMessage.success('全部审计通过，可以开始挂牌')

    // ====== 新增：同步更新DB状态 ======
    try {
      await DataFlowService.updatePodaProduct(currentProduct.value.id, {
        status: PODA_STATUS.PENDING_LIST,
        flowSteps: currentProduct.value.flowSteps,
        certItems: currentProduct.value.certItems
      })
    } catch (e) {
      console.warn('[数据流转] 更新PODA共证状态失败:', e)
    }
  }
  // 更新共证进度
  currentProduct.value.completedCert = currentProduct.value.certItems.filter(c => c.status === 'completed').length
}

// ========== 审计报告弹窗 ==========
const showAuditReportModal = ref(false)
const auditReportStatus = ref('processing')
const auditReportId = ref('')
const currentAttachments = ref([])

const viewAuditReport = (cert, provider) => {
  selectedProvider.value = { name: provider.name }
  auditReportId.value = provider.reportId || 'RPT-' + Date.now()
  currentCertType.value = cert.type
  auditReportStatus.value = 'completed'
  const today = new Date().toLocaleDateString('zh-CN')

  // 附件数据 - 根据审计类型匹配对应PDF
  const pdfMap = {
    security: { name: '数据资产安全审计报告', size: '2.4 MB', url: '/pdf/数据资产安全审计报告.pdf' },
    financial: { name: '数据资产财务审计报告', size: '3.1 MB', url: '/pdf/数据资产财务审计报告.pdf' },
    compliance: { name: '数据资产合规审计报告', size: '1.8 MB', url: '/pdf/数据资产合规审计报告.pdf' },
    valuation: { name: '数据资产评估报告', size: '2.6 MB', url: '/pdf/数据资产评估报告.pdf' }
  }
  const matchedPdf = pdfMap[cert.type]
  currentAttachments.value = matchedPdf
    ? [{ name: matchedPdf.name, type: 'pdf', size: matchedPdf.size, url: matchedPdf.url, fileNo: auditReportId.value, issuer: provider.name, issueDate: today }]
    : []

  showAuditReportModal.value = true
}

const auditReportFiles = computed(() => {
  return currentAttachments.value.map(f => ({
    ...f,
    fileNo: f.fileNo || auditReportId.value,
    issuer: f.issuer || selectedProvider.value?.name,
    issueDate: f.issueDate || new Date().toLocaleDateString('zh-CN')
  }))
})

// ========== 附件预览 ==========
const showAttachmentPreview = ref(false)
const previewingFile = ref(null)

const attachmentPreviewFiles = computed(() => {
  if (!previewingFile.value) return []
  return [{
    ...previewingFile.value,
    fileNo: previewingFile.value.fileNo || '-',
    issuer: previewingFile.value.issuer || '-',
    issueDate: previewingFile.value.issueDate || new Date().toLocaleDateString('zh-CN')
  }]
})

const previewAttachment = (file) => {
  previewingFile.value = file
  showAttachmentPreview.value = true
}

// ========== 交易所选择 ==========
const selectedExchangeIds = ref([])

// 挂牌标准表单
const listingStandards = ref({
  usagePermission: '',
  tradeMethod: '',
  profitRule: '',
  authPeriod: '',
  usageRestriction: ''
})

const toggleExchange = (id) => {
  const idx = selectedExchangeIds.value.indexOf(id)
  if (idx >= 0) {
    selectedExchangeIds.value.splice(idx, 1)
  } else {
    selectedExchangeIds.value.push(id)
  }
}

const confirmListing = async () => {
  if (selectedExchangeIds.value.length === 0) {
    ElMessage.warning('请选择至少一个交易所')
    return
  }
  if (!listingStandards.value.usagePermission) {
    ElMessage.warning('请选择产品使用权限')
    return
  }
  if (!listingStandards.value.tradeMethod) {
    ElMessage.warning('请选择交易方式')
    return
  }

  const selectedExchanges = exchanges.value.filter(e => selectedExchangeIds.value.includes(e.id))
  const now = new Date().toLocaleString('zh-CN')

  // 使用权限/交易方式的中文映射
  const permissionMap = { exclusive: '独占使用权', limited: '限定范围使用权', 'non-exclusive': '非独占使用权', shared: '共享使用权' }
  const tradeMethodMap = { listing: '挂牌交易', agreement: '协议交易', auction: '竞价交易', 'listing-agreement': '挂牌+协议' }
  const profitRuleMap = { '70-30': '7:3 分成', '80-20': '8:2 分成', '60-40': '6:4 分成', '90-10': '9:1 分成', custom: '自定义' }
  const authPeriodMap = { '6months': '6个月', '1year': '1年', '2years': '2年', permanent: '永久授权' }

  const standardsInfo = {
    usagePermission: permissionMap[listingStandards.value.usagePermission] || '',
    tradeMethod: tradeMethodMap[listingStandards.value.tradeMethod] || '',
    profitRule: profitRuleMap[listingStandards.value.profitRule] || '',
    authPeriod: authPeriodMap[listingStandards.value.authPeriod] || '',
    usageRestriction: listingStandards.value.usageRestriction || ''
  }

  currentProduct.value.listedExchanges = selectedExchanges.map(ex => ({
    id: ex.id,
    name: ex.name,
    abbr: ex.abbr,
    listedTime: now,
    proofId: `LPT-${ex.abbr}-${Date.now()}`
  }))

  currentProduct.value.standardsInfo = standardsInfo
  currentProduct.value.status = '已挂牌'
  currentProduct.value.flowSteps[2] = { title: '资产挂牌', state: 'completed', progress: 100, time: new Date().toLocaleDateString('zh-CN') }

  // 同步到 assetStore
  selectedExchanges.forEach(ex => {
    assetStore.addListedAsset({
      id: currentProduct.value.id,
      name: currentProduct.value.name,
      tokenId: currentProduct.value.tokenId,
      valuation: currentProduct.value.valuation,
      exchange: ex.name,
      listedTime: now
    })
  })

  selectedExchangeIds.value = []
  listingStandards.value = { usagePermission: '', tradeMethod: '', profitRule: '', authPeriod: '', usageRestriction: '' }
  saveProductData()
  ElMessage.success('挂牌成功')

  // ====== 同步更新DB：挂牌完成 ======
  try {
    await DataFlowService.updatePodaProduct(currentProduct.value.id, {
      name: currentProduct.value.name,
      status: PODA_STATUS.LISTED,
      flowSteps: currentProduct.value.flowSteps,
      certItems: currentProduct.value.certItems,
      registerInfo: currentProduct.value.registerInfo,
      completedCert: currentProduct.value.completedCert,
      totalCert: currentProduct.value.totalCert,
      listedExchanges: currentProduct.value.listedExchanges
    })
  } catch (e) {
    console.warn('[数据流转] 更新PODA挂牌状态失败:', e)
  }

  // ====== 新增：挂牌完成 → 流转到SODA待评级 ======
  try {
    await DataFlowService.podaToSoda(currentProduct.value)
    console.log('[数据流转] 挂牌完成，资产已流转到SODA金融中心')
  } catch (error) {
    console.error('[数据流转] 流转到SODA失败:', error)
  }

  // ====== 新增：挂牌完成 → 同时发布到TDS数据产品市场 ======
  try {
    await DataFlowService.podaToTds(currentProduct.value)
    console.log('[数据流转] 已发布到TDS数据产品市场')
  } catch (error) {
    console.error('[数据流转] 发布到TDS失败:', error)
  }
}

// ========== 挂牌证明弹窗 ==========
const showListingProofModal = ref(false)
const listingProofData = ref({})

const listingProofFiles = computed(() => {
  const today = new Date().toLocaleDateString('zh-CN')
  return [{
    name: '数据资产挂牌证明',
    type: 'image',
    size: '',
    url: '/images/gpzs.png',
    fileNo: 'GP-' + Date.now().toString().slice(-8),
    issuer: '数据交易所',
    issueDate: today
  }]
})

// ========== 数字证书预览 ==========
const showCertPreview = ref(false)

// 为证书预览准备数据
const certificateDataForPreview = computed(() => {
  const p = currentProduct.value
  if (!p) return {}

  return {
    companyName: '数联智信科技有限公司',
    creditCode: '91110108MA7L2X9B3K',
    assetName: p.name || '数据资产',
    dataSource: p.registerInfo?.dataSource || '未知',
    evidenceHash: p.tokenInfo?.tokenHash || '0x7f4e...3b9c',
    evidenceTime: p.registerInfo?.certTime || new Date().toLocaleString('zh-CN'),
    issuer: '智元数联(上海)科技有限公司',
    blockchainName: '星继链网 Bisyn',
    certificateNo: p.tokenInfo?.tokenId || `DATA-${Date.now()}`
  }
})

const certFiles = computed(() => {
  const d = certificateDataForPreview.value
  if (!d.companyName) return []
  return [{
    name: '数据资产权属证书',
    fileNo: d.certificateNo || '',
    issuer: d.issuer || '智元数联(上海)科技有限公司',
    issueDate: (d.evidenceTime || '').split(' ')[0] || new Date().toLocaleDateString('zh-CN')
  }]
})

const certHtmlContent = computed(() => {
  const d = certificateDataForPreview.value
  if (!d.companyName) return ''
  const evidenceDate = (d.evidenceTime || '').split(' ')[0] || new Date().toISOString().split('T')[0]
  return `<div class="certificate-container"><div class="certificate-wrapper"><img src="/images/zsmd.png" alt="证书背景" class="certificate-bg" /><div class="certificate-content"><div class="cert-header"><h1 class="cert-title">数据产权存证证书</h1><div class="cert-no">登记编号：${d.certificateNo || ''}</div></div><div class="cert-body"><div class="cert-item"><span class="cert-label">登记主体</span><span class="cert-value">${d.companyName}</span></div><div class="cert-item"><span class="cert-label">统一信用代码</span><span class="cert-value">${d.creditCode}</span></div><div class="cert-item"><span class="cert-label">数据名称</span><span class="cert-value">${d.assetName}</span></div><div class="cert-item"><span class="cert-label">数据来源</span><span class="cert-value">${d.dataSource}</span></div><div class="cert-item"><span class="cert-label">存证哈希</span><span class="cert-value">${d.evidenceHash}</span></div><div class="cert-item"><span class="cert-label">存证时间</span><span class="cert-value">${d.evidenceTime || ''}</span></div><div class="cert-item"><span class="cert-label">发证单位</span><span class="cert-value">${d.issuer}</span></div></div><div class="cert-footer"><div class="cert-qr-section"><div class="cert-qr-code"><img src="/images/ewm.png" alt="二维码" /></div><span class="saoma">扫码查看更多信息</span></div><div class="cert-stamp"><div class="gongzhang1">发证时间：${evidenceDate}</div><div class="gongzhang2">${d.blockchainName || '星继链网 Bisyn'}</div><img class="cert-seal" src="/images/z1.png" alt="印章" /></div></div></div></div></div>`
})

// 下载证书
const downloadCertificate = (data) => {
  const certContent = `数据资产权属登记证书

证书编号: ${data.certificateNo || ''}
登记主体: ${data.companyName || ''}
统一信用代码: ${data.creditCode || ''}
数据名称: ${data.assetName || ''}
数据来源: ${data.dataSource || ''}
存证哈希: ${data.evidenceHash || ''}
存证时间: ${data.evidenceTime || ''}
发证单位: ${data.issuer || ''}
区块链网络: ${data.blockchainName || ''}`

  const blob = new Blob([certContent], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `数据资产权属证书_${data.certificateNo || Date.now()}.txt`
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('证书下载成功')
}

const viewListingProof = (exchange) => {
  listingProofData.value = {
    exchangeName: exchange.name,
    exchangeAbbr: exchange.abbr,
    listedTime: exchange.listedTime,
    proofId: exchange.proofId
  }
  showListingProofModal.value = true
}

// ========== 继续流程 ==========
const continueFlow = async () => {
  const p = currentProduct.value
  if (p.status === '未登记') {
    p.status = '登记中'
    p.flowSteps[0] = { title: '资产登记', state: 'active', progress: 0, time: null }
    selectedStepIndex.value = 0
    saveProductData()
    // 同步DB
    try {
      await DataFlowService.updatePodaProduct(currentProduct.value.id, {
        status: PODA_STATUS.REGISTERING,
        flowSteps: p.flowSteps
      })
    } catch (e) {
      console.warn('[数据流转] 更新PODA登记开始状态失败:', e)
    }
  } else if (p.status === '登记中') {
    selectedStepIndex.value = 0
  } else if (p.status === '共证中') {
    selectedStepIndex.value = 1
    const pendingCert = p.certItems.find(c => c.status === 'pending')
    if (pendingCert) {
      openProviderModal(pendingCert.type)
    }
  } else if (p.status === '待挂牌') {
    selectedStepIndex.value = 2
  }
}
</script>

<style scoped>
/* ========== 加载状态 ========== */
.loading-state {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  min-height: 400px; gap: 12px; color: #6B7280;
}
.loading-spinner {
  width: 32px; height: 32px; border: 3px solid #E5E7EB; border-top-color: #3B82F6;
  border-radius: 50%; animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ========== 未找到 ========== */
.not-found-message {
  flex: 1; display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 4rem; background: white; border-radius: 12px; text-align: center;
}
.not-found-icon { font-size: 4rem; margin-bottom: 1rem; }
.not-found-message h2 { font-size: 1.5rem; color: #1F2937; margin: 0 0 0.5rem 0; }

/* ========== 产品总览 ========== */
.project-overview {
  background: white; border-radius: 12px; padding: 1.5rem 1.75rem;
  margin-bottom: 1rem; border: 1px solid #e8eaee;
}
.overview-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.25rem; }
.status-registering { background: #FEF3C7; color: #D97706; }
.status-certifying { background: #DBEAFE; color: #2563EB; }
.status-pending { background: #F3E8FF; color: #7C3AED; }
.status-listed { background: #D1FAE5; color: #059669; }
.meta-row { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8125rem; color: #6B7280; }
.meta-item { display: flex; align-items: center; gap: 0.25rem; }
.meta-sep { color: #D1D5DB; }

.info-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1rem; }
.info-item { display: flex; flex-direction: column; gap: 0.25rem; }
.info-label { font-size: 0.75rem; color: #9CA3AF; }
.info-value { font-size: 0.875rem; font-weight: 500; color: #374151; }
.info-value.primary { color: #2563EB; }

/* ========== 详情内容区 ========== */
.detail-content { display: flex; gap: 1rem; }
.detail-main { flex: 65; display: flex; flex-direction: column; gap: 1rem; }

/* ========== 模块内容区 ========== */
.module-content { background: white; border-radius: 12px; border: 1px solid #e8eaee; }
.module-panel { padding: 20px; }
.panel-header-simple {
  display: flex; justify-content: space-between;
  margin-bottom: 16px;
}
.panel-title { font-size: 16px; font-weight: 600; color: #262626; display: flex; align-items: center; gap: 10px; }
.panel-status-badge { font-size: 12px; padding: 2px 8px; border-radius: 10px; font-weight: normal; }
.panel-status-badge.completed { background: #f6ffed; color: #52C41A; }
.panel-status-badge.active { background: #e6f7ff; color: #1890ff; }
.panel-status-badge.pending { background: #f5f5f5; color: #8c8c8c; }
.panel-body-compact { padding: 0; position: relative; }

/* ========== 完成状态卡片 ========== */
.completed-info-card {
  display: flex; align-items: center; gap: 14px; padding: 16px;
  background: linear-gradient(135deg, #f6ffed 0%, #e6f7ff 100%); border-radius: 10px; margin-bottom: 16px;
}
.info-icon-wrap {
  width: 40px; height: 40px; border-radius: 8px; display: flex;
  align-items: center; justify-content: center; flex-shrink: 0;
}
.info-icon-wrap.success { background: #52C41A; }
.info-icon-wrap svg { width: 20px; height: 20px; color: #fff; }
.info-text-block { display: flex; flex-direction: column; gap: 2px; }
.info-title { font-size: 14px; font-weight: 500; color: #262626; }
.info-desc { font-size: 12px; color: #8c8c8c; }

.detail-grid-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.detail-field { display: flex; flex-direction: column; gap: 4px; padding: 12px; background: #fafafa; border-radius: 8px; }
.detail-field.full-width { grid-column: 1 / -1; }
.field-label { font-size: 12px; color: #8c8c8c; }
.field-value { font-size: 13px; font-weight: 500; color: #262626; word-break: break-all; }
.field-value.primary { color: #2563EB; }
.field-value.success { color: #52C41A; }
.field-value.mono { font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace; font-size: 12px; }

/* ========== 链上存证 ========== */
.chain-cert-section { margin-top: 20px; padding-top: 16px; border-top: 1px dashed #e8eaee; }

/* ========== 登记表单 ========== */
.register-form { padding: 0; }
.form-section-title { font-size: 15px; font-weight: 600; color: #262626; margin-bottom: 16px; }
.form-grid-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group.full-width { grid-column: 1 / -1; }
.form-label { font-size: 13px; color: #374151; font-weight: 500; }
.form-label-readonly { font-size: 11px; color: #9CA3AF; font-weight: 400; margin-left: 4px; }
.required { color: #EF4444; }
.form-input.readonly {
  background: #F3F4F6; color: #6B7280; cursor: not-allowed; border-color: #E5E7EB;
}
.form-input, .form-select, .form-textarea {
  padding: 8px 12px; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 13px;
  outline: none; transition: border-color 0.2s; background: #fff; color: #1F2937;
}
.form-input:focus, .form-select:focus, .form-textarea:focus { border-color: #3B82F6; box-shadow: 0 0 0 2px rgba(59,130,246,0.1); }
.form-textarea { resize: vertical; min-height: 60px; }
.form-select {
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 30px;
}
.form-auth-row { margin: 16px 0; }
.form-checkbox-label {
  display: flex; align-items: center; gap: 8px; font-size: 13px; color: #374151; cursor: pointer;
}
.form-checkbox-label input[type="checkbox"] { width: 16px; height: 16px; accent-color: #3B82F6; }
.form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
.btn-submit-register {
  display: inline-flex; align-items: center; gap: 8px; padding: 10px 28px;
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%); border: none;
  color: #fff; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer;
  transition: all 0.2s;
}
.btn-submit-register:hover { filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(59,130,246,0.3); }
.btn-submit-register:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
.btn-spinner {
  width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff;
  border-radius: 50%; animation: spin 0.6s linear infinite; display: inline-block;
}

/* ========== 待处理状态 ========== */
.pending-content { text-align: center; padding: 32px 20px; }
.pending-text { font-size: 15px; color: #2563EB; display: block; margin-bottom: 16px; }
.pending-rules { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
.rule-tag { font-size: 12px; padding: 4px 10px; background: #f5f5f5; border-radius: 4px; color: #595959; }

/* ========== 进行中状态 ========== */
.active-progress-card {
  display: flex; gap: 16px; padding: 20px;
  background: linear-gradient(135deg, #e6f7ff 0%, #f0f7ff 100%); border-radius: 12px; margin-bottom: 16px;
}
.progress-icon { width: 48px; height: 48px; position: relative; }
.spinner-ring {
  position: absolute; inset: 0; border: 3px solid #e0e0e0; border-top-color: #3B82F6;
  border-radius: 50%; animation: spin 1s linear infinite;
}
.progress-icon svg { position: absolute; inset: 0; margin: auto; width: 24px; height: 24px; color: #3B82F6; }
.progress-info { flex: 1; }
.progress-label { font-size: 14px; font-weight: 500; color: #262626; }
.progress-bar-container { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.progress-bar-track { flex: 1; height: 8px; background: #e0e0e0; border-radius: 4px; overflow: hidden; }
.progress-bar-fill { height: 100%; background: linear-gradient(90deg, #3B82F6, #10B981); border-radius: 4px; transition: width 0.3s; }
.progress-percent { font-size: 14px; font-weight: 600; color: #3B82F6; min-width: 40px; }
.progress-detail { font-size: 12px; color: #8c8c8c; margin-top: 8px; display: block; }

/* ========== 审计列表 ========== */
.cert-section { margin-top: 16px; }
.section-subtitle { font-size: 14px; font-weight: 500; color: #262626; margin-bottom: 10px; }
.cert-list { display: flex; flex-direction: column; gap: 12px; }
.cert-list-item-v2 {
  padding: 16px; background: #fafafa; border-radius: 10px;
  border: 1px solid #E5E7EB;
}
.cert-type-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.cert-type-name { font-size: 14px; font-weight: 500; color: #262626; }
.cert-providers-list { display: flex; flex-direction: column; gap: 8px; }
.cert-provider-row {
  display: flex; align-items: center; gap: 10px; padding: 8px 12px;
  background: #fff; border-radius: 6px; border: 1px solid #f0f0f0;
}
.cert-provider-status { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.cert-status-icon.completed { width: 16px; height: 16px; color: #10B981; }
.cert-processing-spinner-sm {
  width: 14px; height: 14px; border: 2px solid #E5E7EB; border-top-color: #3B82F6;
  border-radius: 50%; animation: spin 0.8s linear infinite; display: inline-block;
}
.cert-pending-dot-sm { width: 10px; height: 10px; border: 2px solid #D1D5DB; border-radius: 50%; display: inline-block; }
.cert-provider-name { font-size: 13px; color: #262626; flex: 1; font-weight: 500;}
.cert-provider-state {
  font-size: 12px; padding: 2px 8px; border-radius: 4px; font-weight: 500; white-space: nowrap;
}
.cert-provider-state.pending { background: #F3F4F6; color: #6B7280; }
.cert-provider-state.processing { background: #DBEAFE; color: #2563EB; }
.cert-provider-state.completed { background: #D1FAE5; color: #059669; }
.cert-report-link {
  font-size: 12px; color: #2563EB; background: none; border: none; cursor: pointer;
  padding: 2px 8px; white-space: nowrap; text-decoration: underline;
}
.cert-report-link:hover { color: #1D4ED8; }
.cert-empty-hint { font-size: 13px; color: #9CA3AF; padding: 4px 0; }
.cert-action-btn {
  padding: 4px 12px; background: #3B82F6; color: #fff; border: none; border-radius: 6px;
  font-size: 12px; cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.cert-action-btn:hover { background: #2563EB; }

/* ========== 挂牌标准表单 ========== */
.listing-standards-form {
  background: #F9FAFB; border-radius: 10px; padding: 16px; margin-bottom: 16px;
}
.listed-standards-section { margin-top: 16px; }

/* ========== 交易所选择 ========== */
.exchange-select-section { margin-top: 20px; }
.exchange-select-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.exchange-select-card {
  padding: 16px; background: #fafafa; border: 1px solid #e8eaee; border-radius: 10px;
  cursor: pointer; transition: all 0.2s; position: relative;
}
.exchange-select-card:hover { border-color: #3B82F6; background: #f0f7ff; }
.exchange-select-card.selected { border-color: #3B82F6; background: #eff6ff; box-shadow: 0 0 0 1px #3B82F6; }
.exchange-select-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.exchange-select-name { font-size: 14px; font-weight: 500; color: #262626; }
.exchange-checkbox {
  width: 20px; height: 20px; border: 2px solid #D1D5DB; border-radius: 4px;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.exchange-checkbox.checked { background: #3B82F6; border-color: #3B82F6; }
.exchange-checkbox svg { width: 14px; height: 14px; color: #fff; }
.exchange-select-meta { display: flex; gap: 12px; font-size: 12px; color: #8c8c8c; margin-bottom: 6px; }
.exchange-select-fee { font-size: 13px; color: #3B82F6; }
.rating-star { display: inline-flex; align-items: center; gap: 2px; color: #F59E0B; }
.star-icon { width: 14px; height: 14px; fill: #F59E0B; }
.exchange-confirm-actions {
  margin-top: 16px; display: flex; align-items: center; justify-content: space-between;
  padding: 16px; background: #f6ffed; border-radius: 8px;
}
.selected-count { font-size: 13px; color: #374151; }
.btn-confirm-listing {
  padding: 10px 28px; background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  border: none; color: #fff; border-radius: 8px; font-size: 14px; font-weight: 500;
  cursor: pointer; transition: all 0.2s;
}
.btn-confirm-listing:hover { filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(59,130,246,0.3); }

/* ========== 已挂牌交易所 ========== */
.listed-exchanges-section { margin-top: 16px; }
.listed-exchange-list { display: flex; flex-direction: column; gap: 8px; }
.listed-exchange-item {
  display: flex; align-items: center; gap: 12px; padding: 14px 16px;
  background: #fafafa; border-radius: 8px;
}
.listed-exchange-icon {
  width: 36px; height: 36px; background: #D1FAE5; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.listed-exchange-icon svg { width: 18px; height: 18px; color: #059669; }
.listed-exchange-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.listed-exchange-name { font-size: 14px; font-weight: 500; color: #262626; }
.listed-exchange-time { font-size: 12px; color: #8c8c8c; }
.listed-proof-tag {
  font-size: 12px; padding: 4px 12px; background: #DBEAFE; color: #2563EB;
  border-radius: 4px; cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.listed-proof-tag:hover { background: #BFDBFE; }

/* ========== 侧边栏 ========== */
.detail-sidebar { flex: 35; display: flex; flex-direction: column; gap: 1rem; }
.sidebar-card { background: white; border-radius: 12px; border: 1px solid #e8eaee; padding: 20px; }
.sidebar-title-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; }
.sidebar-title { font-size: 14px; font-weight: 600; color: #262626; margin: 0; }
.btn-view-cert {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 12px; background: #f6ffed; border: 1px solid #d9f7be;
  border-radius: 6px; font-size: 12px; color: #52C41A; cursor: pointer;
  transition: all 0.2s; font-weight: 500;
}
.btn-view-cert:hover { border-color: #52C41A; background: #f6ffed; box-shadow: 0 2px 8px rgba(82,196,26,0.15); }
.btn-view-cert svg { width: 14px; height: 14px; }
.token-id-block { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding: 12px; background: #f6ffed; border-radius: 8px; }
.token-icon-wrap {
  width: 36px; height: 36px; background: #52C41A; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.token-icon-wrap svg { width: 18px; height: 18px; color: #fff; }
.token-id { font-size: 15px; font-weight: 600; color: #262626; font-family: 'SF Mono', Monaco, monospace; }
.sidebar-fields { display: flex; flex-direction: column; gap: 24px; }
.sidebar-field { display: flex; justify-content: space-between; align-items: center; }
.s-label { font-size: 12px; color: #9CA3AF; }
.s-value { font-size: 13px; font-weight: 500; color: #262626; }
.s-value.primary { color: #2563EB; }
.s-value.hash { font-family: 'SF Mono', Monaco, monospace; font-size: 12px; color: #1890FF; }
.s-value.mono { font-family: 'SF Mono', Monaco, monospace; font-size: 12px; }
.sidebar-actions { display: flex; flex-direction: column; gap: 8px; }
.sidebar-action-btn {
  width: 100%; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 500;
  cursor: pointer; transition: all 0.2s; border: 1px solid #D1D5DB; background: #fff; color: #374151;
  text-align: center;
}
.sidebar-action-btn:hover { border-color: #9CA3AF; }
.sidebar-action-btn.primary { background: #3B82F6; border-color: #3B82F6; color: #fff; }
.sidebar-action-btn.primary:hover { background: #2563EB; }

/* 数字证书卡片 */
.cert-card { padding: 16px; }
.cert-thumb {
  position: relative; border-radius: 8px; overflow: hidden; cursor: pointer;
  border: 1px solid #e8eaee; transition: all 0.2s;
}
.cert-thumb:hover { border-color: #52C41A; box-shadow: 0 2px 12px rgba(82,196,26,0.12); }
.cert-thumb img {
  width: 100%; height: auto; display: block; max-height: 220px; object-fit: cover;
}
.cert-thumb-overlay {
  position: absolute; inset: 0; background: rgba(0,0,0,0.4);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  opacity: 0; transition: opacity 0.2s; color: #fff;
}
.cert-thumb:hover .cert-thumb-overlay { opacity: 1; }
.cert-thumb-overlay svg { width: 24px; height: 24px; }
.cert-thumb-overlay span { font-size: 12px; }

/* 证书预览弹窗 */
.cert-preview-modal-box { width: 560px; }
.cert-image-container {
  display: flex; justify-content: center; align-items: center; padding: 16px;
}
.cert-preview-image {
  max-width: 100%; max-height: 70vh; border-radius: 6px; object-fit: contain;
}

/* ========== 弹窗基础样式 ========== */
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; }
.modal-box { background: #fff; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.15); width: 600px; max-height: 90vh; display: flex; flex-direction: column; }
.modal-head { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid #E5E7EB; }
.modal-head-left { display: flex; align-items: center; gap: 10px; }
.modal-dot { width: 6px; height: 6px; border-radius: 50%; background: #2563EB; }
.modal-head-title { font-size: 16px; font-weight: 600; color: #111827; margin: 0; }
.modal-close { width: 28px; height: 28px; border: none; background: none; border-radius: 6px; cursor: pointer; color: #9CA3AF; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
.modal-close:hover { background: #F3F4F6; color: #374151; }
.modal-close svg { width: 16px; height: 16px; }
.modal-form { padding: 24px; overflow-y: auto; flex: 1; }
.modal-foot { display: flex; align-items: center; justify-content: flex-end; gap: 12px; padding: 20px 24px; border-top: 1px solid #E5E7EB; background: #FAFAFA; border-radius: 0 0 10px 10px; }
.btn-cancel { padding: 8px 16px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s; background: #FFF; border: 1px solid #D1D5DB; color: #6B7280; }
.btn-cancel:hover { border-color: #9CA3AF; }
.btn-submit { padding: 8px 16px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s; background: #2563EB; border: 1px solid #2563EB; color: #FFF; }
.btn-submit:hover { background: #1D4ED8; }

/* 审计机构弹窗 */
.provider-modal-box { width: 640px; }
.provider-form-section { background: #F9FAFB; border-radius: 10px; padding: 16px; margin-bottom: 20px; }
.provider-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;}
.provider-form-group { display: flex; flex-direction: column; gap: 6px; }
.provider-form-group.full-width { grid-column: 1 / -1; }
.provider-form-label { font-size: 13px; color: #374151; font-weight: 500; }
.provider-list-title { font-size: 14px; font-weight: 500; color: #262626; margin-bottom: 10px; }
.provider-list { display: flex; flex-direction: column; gap: 8px; max-height: 400px; overflow-y: auto; }
.provider-item {
  display: flex; align-items: center; gap: 12px; padding: 16px; background: #F9FAFB;
  border: 1px solid #E5E7EB; border-radius: 10px; cursor: pointer; transition: all 0.2s;
}
.provider-item:hover { border-color: #3B82F6; background: #F0F7FF; }
.provider-item.selected { border-color: #3B82F6; background: #eff6ff; box-shadow: 0 0 0 1px #3B82F6; }
.provider-checkbox {
  width: 20px; height: 20px; border: 2px solid #D1D5DB; border-radius: 4px;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0;
}
.provider-checkbox.checked { background: #3B82F6; border-color: #3B82F6; }
.provider-checkbox svg { width: 14px; height: 14px; color: #fff; }
.demo-badge {
  font-size: 10px; padding: 1px 6px; background: #FEF3C7; color: #D97706;
  border-radius: 3px; margin-left: 6px; font-weight: 500; vertical-align: middle;
}
.modal-foot .selected-count { font-size: 13px; color: #374151; flex: 1; }
.modal-foot-actions { display: flex; gap: 12px; }
.btn-submit:disabled { opacity: 0.5; cursor: not-allowed; background: #93C5FD; border-color: #93C5FD; }
.already-added-tag {
  font-size: 11px; padding: 2px 8px; background: #E5E7EB; color: #6B7280;
  border-radius: 4px; white-space: nowrap; margin-left: auto;
}
.provider-item.already-added { opacity: 0.6; }
.provider-item.already-added:hover { border-color: #D1D5DB; background: #F9FAFB; }
.provider-avatar {
  width: 48px; height: 48px; background: linear-gradient(135deg, #667EEA 0%, #764BA2 100%);
  border-radius: 10px; display: flex; align-items: center; justify-content: center;
  font-size: 18px; font-weight: 600; color: white; flex-shrink: 0;
}
.provider-info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.provider-name { font-size: 15px; font-weight: 500; color: #1F2937; }
.provider-meta { display: flex; align-items: center; gap: 12px; }
.provider-rating { font-size: 12px; color: #F59E0B; display: inline-flex; align-items: center; gap: 2px; }
.star-icon-sm { width: 12px; height: 12px; fill: #F59E0B; }
.provider-projects { font-size: 12px; color: #6B7280; }
.provider-price { font-size: 13px; color: #3B82F6; font-weight: 500; white-space: nowrap; }

/* 审计报告弹窗 */
.audit-report-modal-box { width: 640px; }
.report-processing { text-align: center; padding: 32px 0; }
.processing-spinner {
  width: 48px; height: 48px; border: 4px solid #E5E7EB; border-top-color: #3B82F6;
  border-radius: 50%; margin: 0 auto 16px; animation: spin 1s linear infinite;
}
.processing-text { display: block; font-size: 15px; font-weight: 500; color: #1F2937; margin-bottom: 8px; }
.processing-sub { font-size: 13px; color: #6B7280; }
.report-completed { text-align: center;  }
.report-success-icon {
  width: 64px; height: 64px; background: #D1FAE5; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;
}
.report-success-icon svg { width: 32px; height: 32px; color: #10B981; }
.report-title { display: block; font-size: 18px; font-weight: 600; color: #1F2937; margin-bottom: 20px; }
.report-detail { background: #F9FAFB; border-radius: 10px; padding: 8px 16px; text-align: left; }
.report-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E5E7EB; }
.report-item:last-child { border-bottom: none; }
.report-label { font-size: 13px; color: #6B7280; }
.report-value { font-size: 13px; color: #1F2937; font-weight: 500; }
.report-value.success { color: #10B981; }
.report-value.mono { font-family: 'SF Mono', Monaco, monospace; font-size: 11px; }

/* 报告附件区域 */
.report-attachments-section {
  margin-top: 20px;
  text-align: left;
  background: #fff;
  border-radius: 10px;
  border: 1px solid #E5E7EB;
  overflow: hidden;
}
.attachment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #F9FAFB;
  border-bottom: 1px solid #E5E7EB;
}
.attachment-title {
  font-size: 14px;
  font-weight: 500;
  color: #262626;
  margin: 0;
}
.attachment-count {
  font-size: 12px;
  color: #8c8c8c;
}
.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
  max-height: 320px;
  overflow-y: auto;
}
.attachment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #FAFAFA;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  transition: all 0.2s;
}
.attachment-item:hover {
  border-color: #3B82F6;
  background: #F0F7FF;
}
.attachment-icon {
  width: 36px;
  height: 36px;
  background: #DBEAFE;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.attachment-icon svg {
  width: 18px;
  height: 18px;
  color: #2563EB;
}
.attachment-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.attachment-name {
  font-size: 13px;
  color: #262626;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-size {
  font-size: 11px;
  color: #8c8c8c;
}
.attachment-actions {
  display: flex;
  gap: 6px;
}
.attachment-action-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #D1D5DB;
  background: #fff;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.attachment-action-btn:hover {
  border-color: #3B82F6;
  background: #F0F7FF;
}
.attachment-action-btn svg {
  width: 16px;
  height: 16px;
  color: #6B7280;
}
.attachment-action-btn:hover svg {
  color: #3B82F6;
}
.attachment-action-btn.preview:hover {
  border-color: #10B981;
  background: #F0FDF4;
}
.attachment-action-btn.preview:hover svg {
  color: #10B981;
}

/* 附件预览弹窗 */
.attachment-preview-modal-box { width: 640px; }
.attachment-preview-content {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.pdf-preview {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pdf-iframe {
  width: 100%;
  height: 70vh;
  border: none;
  border-radius: 8px;
}
.pdf-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 48px;
  background: #F9FAFB;
  border-radius: 12px;
  border: 2px dashed #D1D5DB;
}
.pdf-placeholder svg {
  width: 64px;
  height: 64px;
  color: #9CA3AF;
}
.pdf-placeholder p {
  font-size: 16px;
  font-weight: 500;
  color: #6B7280;
  margin: 0;
}
.pdf-placeholder .file-size {
  font-size: 13px;
  color: #9CA3AF;
}
.image-preview {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.image-preview img {
  max-width: 100%;
  max-height: 60vh;
  border-radius: 8px;
  object-fit: contain;
}

/* 挂牌证明弹窗 */
.listing-proof-modal-box { width: 560px; }
.proof-image-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
}
.proof-image {
  max-width: 100%;
  max-height: 70vh;
  border-radius: 8px;
  object-fit: contain;
}

/* 弹窗过渡动画 */
.modal-fade-enter-active { transition: opacity 0.25s ease; }
.modal-fade-leave-active { transition: opacity 0.2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.modal-pop-enter-active { transition: all 0.25s ease; }
.modal-pop-leave-active { transition: all 0.2s ease; }
.modal-pop-enter-from { transform: scale(0.95); opacity: 0; }
.modal-pop-leave-to { transform: scale(0.95); opacity: 0; }

@media (max-width: 1200px) {
  .info-grid { grid-template-columns: repeat(3, 1fr); }
  .exchange-select-grid { grid-template-columns: 1fr; }
}
@media (max-width: 768px) {
  .info-grid { grid-template-columns: 1fr; }
  .detail-content { flex-direction: column; }
  .form-grid-2col { grid-template-columns: 1fr; }
}
</style>
