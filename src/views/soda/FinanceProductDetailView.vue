<template>
  <div class="finance-product-detail">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-state">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>

    <!-- 未找到 -->
    <div v-if="!isLoading && !currentItem" class="not-found-message">
      <div class="not-found-icon">⚠️</div>
      <h2>未找到该金融资产</h2>
      <button class="back-btn" @click="router.push('/asset-finance')">返回金融中心</button>
    </div>

    <template v-if="!isLoading && currentItem">
      <!-- 上部分：业务总览 -->
      <div class="project-overview">
        <div class="overview-header">
          <DetailPageHeader
            :title="currentItem.name || currentItem.assetName || currentItem.planName"
            :status="currentItem.status"
            :status-type="getStatusType(currentItem.status)"
            :meta-items="headerMetaItems"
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
          />

          <!-- 阶段详情内容 -->
          <div class="module-content">
            <!-- 阶段一：资产评级 -->
            <div v-show="selectedStepIndex === 0" class="module-panel">
              <div class="panel-header-simple">
                <h3 class="panel-title">资产评级
                  <span :class="['panel-status-badge', flowSteps[0]?.state]">{{ getStepStateLabel(flowSteps[0]?.state) }}</span>
                </h3>
              </div>
              <div class="panel-body-compact">
                <!-- 待处理状态 -->
                <template v-if="flowSteps[0]?.state === 'pending'">
                  <!-- 基础信息 -->
                  <div class="rating-basic-info">
                    <div class="basic-info-cover">
                      <img src="/images/gpzs.png" alt="封面" class="cover-image" />
                    </div>
                    <div class="basic-info-content">
                      <div class="basic-info-name-row">
                        <span class="basic-info-name">{{ currentItem.assetName }}</span>
                        <span class="rating-status-tag pending">待评级估值</span>
                      </div>
                      <div class="basic-info-grid">
                        <div class="basic-info-field">
                          <span class="basic-label">资产ID</span>
                          <span class="basic-value">{{ currentItem.assetId }}</span>
                        </div>
                        <div class="basic-info-field">
                          <span class="basic-label">数据来源</span>
                          <span class="basic-value">{{ currentItem.source || '-' }}</span>
                        </div>
                        <div class="basic-info-field">
                          <span class="basic-label">数据类型</span>
                          <span class="basic-value">{{ currentItem.category }}</span>
                        </div>
                        <div class="basic-info-field">
                          <span class="basic-label">加工方式</span>
                          <span class="basic-value">{{ currentItem.processingMethod || '-' }}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 核心报告 -->
                  <div class="materials-section">
                    <h5 class="section-title">核心报告</h5>
                    <div class="material-grid">
                      <div v-for="material in coreReportMaterials" :key="material.id" class="material-card" :class="{ 'material-missing': !material.hasFile }" @click="material.hasFile ? previewMaterial(material) : null">
                        <span :class="['material-corner-badge', material.hasFile ? 'submitted' : 'pending']"><span class="corner-badge-text">{{ material.hasFile ? '已提交' : '待提交' }}</span></span>
                        <div class="material-card-top">
                          <span class="material-card-name">{{ material.name }}</span>
                          <template v-if="material.hasFile">
                            <span class="material-card-meta">{{ material.reportId }}</span>
                            <span class="material-card-meta">{{ material.issuer }}</span>
                            <span class="material-card-meta">{{ material.issueDate }}</span>
                          </template>
                        </div>
                        <div class="material-card-preview" :class="{ 'has-file': material.hasFile }">
                          <template v-if="material.hasFile && material.url">
                            <iframe :src="material.url" class="material-thumbnail-iframe" frameborder="0"></iframe>
                          </template>
                          <template v-else-if="material.hasFile">
                            <div class="material-file-icon">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                <polyline points="14 2 14 8 20 8"/>
                              </svg>
                              <span>PDF</span>
                            </div>
                          </template>
                          <template v-else>
                            <div class="material-upload-area" @click.stop="uploadMaterial(material)">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="17 8 12 3 7 8"/>
                                <line x1="12" y1="3" x2="12" y2="15"/>
                              </svg>
                              <span>点击上传文件</span>
                            </div>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 权属材料 -->
                  <div class="materials-section">
                    <h5 class="section-title">权属材料</h5>
                    <div class="material-grid">
                      <div v-for="material in ownershipMaterials" :key="material.id" class="material-card" :class="{ 'material-missing': !material.hasFile }" @click="material.hasFile ? previewMaterial(material) : null">
                        <span :class="['material-corner-badge', material.hasFile ? 'submitted' : 'pending']"><span class="corner-badge-text">{{ material.hasFile ? '已提交' : '待提交' }}</span></span>
                        <div class="material-card-top">
                          <span class="material-card-name">{{ material.name }}</span>
                          <template v-if="material.hasFile">
                            <span class="material-card-meta">{{ material.reportId }}</span>
                            <span class="material-card-meta">{{ material.issuer }}</span>
                            <span class="material-card-meta">{{ material.issueDate }}</span>
                          </template>
                        </div>
                        <div class="material-card-preview" :class="{ 'has-file': material.hasFile }">
                          <template v-if="material.hasFile && material.previewType === 'image'">
                            <img :src="material.url" class="material-thumbnail-img" />
                          </template>
                          <template v-else-if="material.hasFile && material.previewType === 'certificate'">
                            <div v-if="material.thumbnail" class="material-cert-preview">
                              <img :src="material.thumbnail" class="material-thumbnail-img" />
                            </div>
                            <div v-else class="material-cert-preview">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <rect x="3" y="3" width="18" height="18" rx="2"/>
                                <path d="M9 12l2 2 4-4"/>
                              </svg>
                              <span>权属证书</span>
                            </div>
                          </template>
                          <template v-else>
                            <div class="material-upload-area" @click.stop="uploadMaterial(material)">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="17 8 12 3 7 8"/>
                                <line x1="12" y1="3" x2="12" y2="15"/>
                              </svg>
                              <span>点击上传文件</span>
                            </div>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 评级机构 -->
                  <div class="cert-section">
                    <div class="cert-list-item-v2">
                      <div class="cert-type-header">
                        <span class="cert-type-name">评级机构</span>
                        <button class="cert-action-btn" :class="{ 'btn-disabled': !isRatingMaterialComplete }" @click="openRatingAgencyModal">{{ ratingProviders.length > 0 ? '追加机构' : '选择机构' }}</button>
                      </div>
                      <div v-if="!isRatingMaterialComplete" class="cert-material-hint">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                        <span>请补全评级资料后再选择评级机构</span>
                      </div>
                      <div v-if="ratingProviders.length > 0" class="cert-providers-list">
                        <div v-for="p in ratingProviders" :key="p.id" class="cert-provider-row">
                          <div class="cert-provider-status">
                            <svg v-if="p.status === 'completed'" class="cert-status-icon completed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                            <div v-else-if="p.status === 'processing'" class="cert-processing-spinner-sm"></div>
                            <span v-else class="cert-pending-dot-sm"></span>
                          </div>
                          <span class="cert-provider-name">{{ p.name }}</span>
                          <span :class="['cert-provider-state', p.status]">{{ getRatingProviderStatusLabel(p.status) }}</span>
                        </div>
                      </div>
                      <div v-else class="cert-empty-hint">暂未选择评级机构</div>
                    </div>
                  </div>
                </template>

                <!-- 进行中状态 -->
                <template v-else-if="flowSteps[0]?.state === 'active'">
                  <!-- 基础信息 -->
                  <div class="rating-basic-info">
                    <div class="basic-info-cover">
                      <img src="/images/gpzs.png" alt="封面" class="cover-image" />
                    </div>
                    <div class="basic-info-content">
                      <div class="basic-info-name-row">
                        <span class="basic-info-name">{{ currentItem.assetName }}</span>
                        <span class="rating-status-tag active">评级估值中</span>
                      </div>
                      <div class="basic-info-grid">
                        <div class="basic-info-field">
                          <span class="basic-label">资产ID</span>
                          <span class="basic-value">{{ currentItem.assetId }}</span>
                        </div>
                        <div class="basic-info-field">
                          <span class="basic-label">数据来源</span>
                          <span class="basic-value">{{ currentItem.source || '-' }}</span>
                        </div>
                        <div class="basic-info-field">
                          <span class="basic-label">数据类型</span>
                          <span class="basic-value">{{ currentItem.category }}</span>
                        </div>
                        <div class="basic-info-field">
                          <span class="basic-label">加工方式</span>
                          <span class="basic-value">{{ currentItem.processingMethod || '-' }}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 核心报告 -->
                  <div class="materials-section">
                    <h5 class="section-title">核心报告</h5>
                    <div class="material-grid">
                      <div v-for="material in coreReportMaterials" :key="material.id" class="material-card" :class="{ 'material-missing': !material.hasFile }" @click="material.hasFile ? previewMaterial(material) : null">
                        <span :class="['material-corner-badge', material.hasFile ? 'submitted' : 'pending']"><span class="corner-badge-text">{{ material.hasFile ? '已提交' : '待提交' }}</span></span>
                        <div class="material-card-top">
                          <span class="material-card-name">{{ material.name }}</span>
                          <template v-if="material.hasFile">
                            <span class="material-card-meta">{{ material.reportId }}</span>
                            <span class="material-card-meta">{{ material.issuer }}</span>
                            <span class="material-card-meta">{{ material.issueDate }}</span>
                          </template>
                        </div>
                        <div class="material-card-preview" :class="{ 'has-file': material.hasFile }">
                          <template v-if="material.hasFile && material.url">
                            <iframe :src="material.url" class="material-thumbnail-iframe" frameborder="0"></iframe>
                          </template>
                          <template v-else-if="material.hasFile">
                            <div class="material-file-icon">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                <polyline points="14 2 14 8 20 8"/>
                              </svg>
                              <span>PDF</span>
                            </div>
                          </template>
                          <template v-else>
                            <div class="material-upload-area" @click.stop="uploadMaterial(material)">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="17 8 12 3 7 8"/>
                                <line x1="12" y1="3" x2="12" y2="15"/>
                              </svg>
                              <span>点击上传文件</span>
                            </div>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 权属材料 -->
                  <div class="materials-section">
                    <h5 class="section-title">权属材料</h5>
                    <div class="material-grid">
                      <div v-for="material in ownershipMaterials" :key="material.id" class="material-card" :class="{ 'material-missing': !material.hasFile }" @click="material.hasFile ? previewMaterial(material) : null">
                        <span :class="['material-corner-badge', material.hasFile ? 'submitted' : 'pending']"><span class="corner-badge-text">{{ material.hasFile ? '已提交' : '待提交' }}</span></span>
                        <div class="material-card-top">
                          <span class="material-card-name">{{ material.name }}</span>
                          <template v-if="material.hasFile">
                            <span class="material-card-meta">{{ material.reportId }}</span>
                            <span class="material-card-meta">{{ material.issuer }}</span>
                            <span class="material-card-meta">{{ material.issueDate }}</span>
                          </template>
                        </div>
                        <div class="material-card-preview" :class="{ 'has-file': material.hasFile }">
                          <template v-if="material.hasFile && material.previewType === 'image'">
                            <img :src="material.url" class="material-thumbnail-img" />
                          </template>
                          <template v-else-if="material.hasFile && material.previewType === 'certificate'">
                            <div v-if="material.thumbnail" class="material-cert-preview">
                              <img :src="material.thumbnail" class="material-thumbnail-img" />
                            </div>
                            <div v-else class="material-cert-preview">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <rect x="3" y="3" width="18" height="18" rx="2"/>
                                <path d="M9 12l2 2 4-4"/>
                              </svg>
                              <span>权属证书</span>
                            </div>
                          </template>
                          <template v-else>
                            <div class="material-upload-area" @click.stop="uploadMaterial(material)">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="17 8 12 3 7 8"/>
                                <line x1="12" y1="3" x2="12" y2="15"/>
                              </svg>
                              <span>点击上传文件</span>
                            </div>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 评级机构 -->
                  <div class="cert-section">
                    <div class="cert-list-item-v2">
                      <div class="cert-type-header">
                        <span class="cert-type-name">评级机构</span>
                        <button v-if="flowSteps[0]?.state !== 'completed'" class="cert-action-btn" :class="{ 'btn-disabled': !isRatingMaterialComplete }" @click="openRatingAgencyModal">{{ ratingProviders.length > 0 ? '追加机构' : '选择机构' }}</button>
                      </div>
                      <div v-if="!isRatingMaterialComplete && flowSteps[0]?.state !== 'completed'" class="cert-material-hint">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                        <span>请补全评级资料后再选择评级机构</span>
                      </div>
                      <div v-if="ratingProviders.length > 0" class="cert-providers-list">
                        <div v-for="p in ratingProviders" :key="p.id" class="cert-provider-row">
                          <div class="cert-provider-status">
                            <svg v-if="p.status === 'completed'" class="cert-status-icon completed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                            <div v-else-if="p.status === 'processing'" class="cert-processing-spinner-sm"></div>
                            <span v-else class="cert-pending-dot-sm"></span>
                          </div>
                          <span class="cert-provider-name">{{ p.name }}</span>
                          <span :class="['cert-provider-state', p.status]">{{ getRatingProviderStatusLabel(p.status) }}</span>
                          <button v-if="p.status === 'completed' && p.reportId" class="cert-report-link" @click="viewRatingReport(p)">查看报告</button>
                        </div>
                      </div>
                      <div v-else class="cert-empty-hint">暂未选择评级机构</div>
                    </div>
                    <button v-if="allProvidersCompleted" class="btn btn-start-step start-rating-btn" @click="completeRatingPrep">
                      完成资产评级
                    </button>
                  </div>
                </template>

                <!-- 已完成状态 -->
                <template v-else-if="flowSteps[0]?.state === 'completed'">
                  <div class="completed-info-card">
                    <div class="info-icon-wrap success">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div class="info-text-block">
                      <span class="info-title">资产评级已完成</span>
                      <span class="info-desc">评级材料已提交，评级机构已确认</span>
                    </div>
                  </div>

                  <!-- 核心报告 -->
                  <div class="materials-section">
                    <h5 class="section-title">核心报告</h5>
                    <div class="material-grid">
                      <div v-for="material in coreReportMaterials" :key="material.id" class="material-card" :class="{ 'material-missing': !material.hasFile }" @click="material.hasFile ? previewMaterial(material) : null">
                        <span :class="['material-corner-badge', material.hasFile ? 'submitted' : 'pending']"><span class="corner-badge-text">{{ material.hasFile ? '已提交' : '待提交' }}</span></span>
                        <div class="material-card-top">
                          <span class="material-card-name">{{ material.name }}</span>
                          <template v-if="material.hasFile">
                            <span class="material-card-meta">{{ material.reportId }}</span>
                            <span class="material-card-meta">{{ material.issuer }}</span>
                            <span class="material-card-meta">{{ material.issueDate }}</span>
                          </template>
                        </div>
                        <div class="material-card-preview" :class="{ 'has-file': material.hasFile }">
                          <template v-if="material.hasFile && material.url">
                            <iframe :src="material.url" class="material-thumbnail-iframe" frameborder="0"></iframe>
                          </template>
                          <template v-else-if="material.hasFile">
                            <div class="material-file-icon">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                <polyline points="14 2 14 8 20 8"/>
                              </svg>
                              <span>PDF</span>
                            </div>
                          </template>
                          <template v-else>
                            <div class="material-upload-area" @click.stop="uploadMaterial(material)">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="17 8 12 3 7 8"/>
                                <line x1="12" y1="3" x2="12" y2="15"/>
                              </svg>
                              <span>点击上传文件</span>
                            </div>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 权属材料 -->
                  <div class="materials-section">
                    <h5 class="section-title">权属材料</h5>
                    <div class="material-grid">
                      <div v-for="material in ownershipMaterials" :key="material.id" class="material-card" :class="{ 'material-missing': !material.hasFile }" @click="material.hasFile ? previewMaterial(material) : null">
                        <span :class="['material-corner-badge', material.hasFile ? 'submitted' : 'pending']"><span class="corner-badge-text">{{ material.hasFile ? '已提交' : '待提交' }}</span></span>
                        <div class="material-card-top">
                          <span class="material-card-name">{{ material.name }}</span>
                          <template v-if="material.hasFile">
                            <span class="material-card-meta">{{ material.reportId }}</span>
                            <span class="material-card-meta">{{ material.issuer }}</span>
                            <span class="material-card-meta">{{ material.issueDate }}</span>
                          </template>
                        </div>
                        <div class="material-card-preview" :class="{ 'has-file': material.hasFile }">
                          <template v-if="material.hasFile && material.previewType === 'image'">
                            <img :src="material.url" class="material-thumbnail-img" />
                          </template>
                          <template v-else-if="material.hasFile && material.previewType === 'certificate'">
                            <div v-if="material.thumbnail" class="material-cert-preview">
                              <img :src="material.thumbnail" class="material-thumbnail-img" />
                            </div>
                            <div v-else class="material-cert-preview">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <rect x="3" y="3" width="18" height="18" rx="2"/>
                                <path d="M9 12l2 2 4-4"/>
                              </svg>
                              <span>权属证书</span>
                            </div>
                          </template>
                          <template v-else>
                            <div class="material-upload-area" @click.stop="uploadMaterial(material)">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="17 8 12 3 7 8"/>
                                <line x1="12" y1="3" x2="12" y2="15"/>
                              </svg>
                              <span>点击上传文件</span>
                            </div>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 评级机构 -->
                  <div class="cert-section">
                    <div class="cert-list-item-v2">
                      <div class="cert-type-header">
                        <span class="cert-type-name">评级机构</span>
                      </div>
                      <div v-if="ratingProviders.length > 0" class="cert-providers-list">
                        <div v-for="p in ratingProviders" :key="p.id" class="cert-provider-row">
                          <div class="cert-provider-status">
                            <svg v-if="p.status === 'completed'" class="cert-status-icon completed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                            <div v-else-if="p.status === 'processing'" class="cert-processing-spinner-sm"></div>
                            <span v-else class="cert-pending-dot-sm"></span>
                          </div>
                          <span class="cert-provider-name">{{ p.name }}</span>
                          <span :class="['cert-provider-state', p.status]">{{ getRatingProviderStatusLabel(p.status) }}</span>
                          <button v-if="p.status === 'completed' && p.reportId" class="cert-report-link" @click="viewRatingReport(p)">查看报告</button>
                        </div>
                      </div>
                      <div v-else class="cert-empty-hint">暂未选择评级机构</div>
                    </div>
                  </div>
                </template>


              </div>
            </div>

            <!-- 阶段二：评级结果 -->
            <div v-show="selectedStepIndex === 1" class="module-panel">
              <div class="panel-header-simple">
                <h3 class="panel-title">评级结果
                  <span :class="['panel-status-badge', flowSteps[1]?.state]">{{ getStepStateLabel(flowSteps[1]?.state) }}</span>
                </h3>
              </div>
              <div class="panel-body-compact">
                <!-- 已完成 -->
                <template v-if="flowSteps[1]?.state === 'completed'">
                  <!-- 按机构分组展示：每组包含评级结果+评级详情+评级产物 -->
                  <div v-for="(provider, pIdx) in allProviderResults" :key="provider.providerId" class="provider-result-group">
                    <div class="provider-group-header">
                      <span class="provider-group-name">本结果由&nbsp;{{ provider.providerName }}&nbsp;出具</span>
                      <span :class="['provider-group-status', provider.status === 'completed' ? 'completed' : 'processing']">{{ provider.status === 'completed' ? '评级完成' : '评级中' }}</span>
                    </div>

                    <!-- 已完成机构：展示完整评级结果 -->
                    <template v-if="provider.status === 'completed'">
                      <!-- 一、评级结果 -->
                      <div class="rating-result-card">
                        <div class="result-main-row">
                          <span class="result-grade-level" :class="getRatingGradeClass(provider.ratingLevel)">{{ provider.ratingLevel }}</span>
                          <div class="result-grade-right">
                            <span class="result-grade-score">{{ provider.ratingScore }}分</span>
                            <span class="result-grade-desc">{{ getGradeDescription(provider.ratingLevel) }}</span>
                          </div>
                        </div>
                        <div class="result-divider"></div>
                        <div class="result-basic-grid">
                          <div class="result-basic-item">
                            <span class="rb-label">评级机构</span>
                            <span class="rb-value">{{ provider.providerName }}</span>
                          </div>
                          <div class="result-basic-item">
                            <span class="rb-label">评级对象</span>
                            <span class="rb-value">{{ currentItem.assetName }}</span>
                          </div>
                          <div class="result-basic-item">
                            <span class="rb-label">评级方法</span>
                            <span class="rb-value">{{ provider.ratingMethod }}</span>
                          </div>
                          <div class="result-basic-item">
                            <span class="rb-label">评级依据</span>
                            <span class="rb-value">{{ provider.ratingBasis }}</span>
                          </div>
                          <div class="result-basic-item">
                            <span class="rb-label">风险提示</span>
                            <span class="rb-value risk">{{ provider.riskWarning }}</span>
                          </div>
                        </div>
                      </div>

                      <!-- 二、评级详情 -->
                      <div class="rating-detail-section">
                        <h4 class="result-section-title">评级详情</h4>
                        <div class="rating-detail-content">
                          <div class="radar-chart-wrap">
                            <svg viewBox="0 0 240 240" class="radar-chart">
                              <polygon v-for="i in 4" :key="'grid-'+pIdx+'-'+i" :points="getRadarGridPoints(i * 0.25)" fill="none" stroke="#E5E7EB" stroke-width="0.5"/>
                              <polygon :points="provider.radarDataPoints" fill="rgba(37,99,235,0.15)" stroke="#2563EB" stroke-width="1.5"/>
                              <circle v-for="(pt, pi) in provider.radarPointPositions" :key="'pt-'+pIdx+'-'+pi" :cx="pt.x" :cy="pt.y" r="3" fill="#2563EB"/>
                              <text v-for="(pt, pi) in provider.radarLabelPositions" :key="'lbl-'+pIdx+'-'+pi" :x="pt.x" :y="pt.y" class="radar-label">{{ provider.dimensions[pi].name }}</text>
                              <text v-for="(pt, pi) in provider.radarLabelPositions" :key="'score-'+pIdx+'-'+pi" :x="pt.x" :y="pt.y + 13" class="radar-score">{{ provider.dimensions[pi].score }}分</text>
                            </svg>
                          </div>
                          <div class="dimension-bar-list">
                            <div v-for="(dim, di) in provider.dimensions" :key="dim.name" class="dimension-bar-row">
                              <span class="db-label">{{ dim.name }}</span>
                              <div class="db-bar-wrap">
                                <div class="db-bar-fill" :class="'bar-dim-' + (di % 6)" :style="{ width: (dim.score / dim.maxScore * 100) + '%' }"></div>
                              </div>
                              <span class="db-score" :class="'score-dim-' + (di % 6)">{{ dim.score }}分 / {{ dim.maxScore }}分</span>
                            </div>
                          </div>
                        </div>
                      </div> 

                      <!-- 三、评级产物 -->
                      <div class="rating-products-section">
                        <h4 class="result-section-title">评级产物</h4>
                        <div class="rating-products-list">
                          <div v-for="prod in ratingProducts" :key="prod.id" class="rating-product-item">
                            <div class="rp-icon" :class="prod.iconClass">
                              <svg v-if="prod.id === 'report'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                              <svg v-else-if="prod.id === 'certificate'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 15l-2 5 2-1 2 1-2-5z"/></svg>
                              <svg v-else-if="prod.id === 'notice'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                              <svg v-else-if="prod.id === 'chain'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
                            </div>
                            <div class="rp-info">
                              <span class="rp-name">{{ prod.name }}</span>
                              <span class="rp-desc">{{ prod.desc }}</span>
                            </div>
                            <button class="rp-download-btn" @click="viewProductReport(prod)">查看</button>
                          </div>
                        </div>
                      </div>
                  </template>

                    <!-- 进行中机构：展示等待状态 -->
                    <template v-else>
                      <div class="rating-pending-card">
                        <div class="pending-spinner-wrap">
                          <div class="spinner-ring"></div>
                        </div>
                        <span class="pending-main-text">正在评级中，请等待</span>
                        <span class="pending-sub-text">{{ provider.providerName }} 正在综合评估数据资产，评级结果将在完成后自动展示</span>
                      </div>
                    </template>
                  </div>

                  <!-- 四、按钮（评级完成后均可进入金融应用阶段） -->
                  <div class="rating-action-section">
                    <button class="btn btn-start-step apply-finance-btn" @click="applyFinance">查看金融应用</button>
                  </div>
                </template>
                <!-- 评级中：进行中机构展示等待状态 -->
                <template v-else-if="flowSteps[1]?.state === 'active'">
                  <div v-for="provider in allProviderResults" :key="provider.providerId" class="provider-result-group">
                    <div class="provider-group-header">
                      <span class="provider-group-name">本结果由&nbsp;{{ provider.providerName }}&nbsp;出具</span>
                      <span class="provider-group-status processing">评级中</span>
                    </div>
                    <div class="rating-pending-card">
                      <div class="pending-spinner-wrap">
                        <div class="spinner-ring"></div>
                      </div>
                      <span class="pending-main-text">正在评级中，请等待</span>
                      <span class="pending-sub-text">{{ provider.providerName }} 正在综合评估数据资产，评级结果将在完成后自动展示</span>
                    </div>
                  </div>
                  <div v-if="allProviderResults.length === 0" class="pending-content">
                    <span class="pending-text">评级机构正在评估中，评级结果将在完成后自动展示</span>
                    <div class="pending-rules">
                      <span class="rule-tag">信用等级</span>
                      <span class="rule-tag">评级展望</span>
                      <span class="rule-tag">风险评价</span>
                      <span class="rule-tag">资格判定</span>
                    </div>
                  </div>
                </template>
                <!-- 待处理 -->
                <template v-else>
                  <div class="pending-content">
                    <span class="pending-text">完成资产评级后，评级机构将出具评级结果</span>
                    <div class="pending-rules">
                      <span class="rule-tag">信用等级</span>
                      <span class="rule-tag">评级展望</span>
                      <span class="rule-tag">风险评价</span>
                      <span class="rule-tag">资格判定</span>
                    </div>
                  </div>
                </template>
              </div>
            </div>

            <!-- 阶段三：金融应用 -->
            <div v-show="selectedStepIndex === 2" class="module-panel">
              <div class="panel-header-simple">
                <h3 class="panel-title">金融应用
                  <span :class="['panel-status-badge', flowSteps[2]?.state]">{{ getStepStateLabel(flowSteps[2]?.state) }}</span>
                </h3>
                <button v-if="selectedFinanceType && flowSteps[2]?.state !== 'completed'" class="btn-back-select" @click="backToFinanceSelect">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="15 18 9 12 15 6"/></svg>
                  重新选择
                </button>
              </div>
              <div class="panel-body-compact">
                <!-- 待处理 -->
                <template v-if="flowSteps[2]?.state === 'pending'">
                  <div class="pending-content">
                    <span class="pending-text">完成评级后，根据信用等级判定可用的金融应用</span>
                    <div class="pending-rules">
                      <span class="rule-tag">BBB及以上可金融化</span>
                      <span class="rule-tag">BB仅可交易</span>
                    </div>
                  </div>
                </template>

                <!-- 不支持：BB/B评级 - 仅支持数据产品交易 -->
                <template v-else-if="flowSteps[2]?.state === 'unsupported'">
                  <div class="trade-only-scenario">
                      <div class="trade-only-header">
                        <div class="trade-only-icon">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
                        </div>
                        <div class="trade-only-title-block">
                          <span class="trade-only-title">仅支持数据产品交易</span>
                          <span class="trade-only-subtitle">当前信用等级为 <strong>{{ currentItem.ratingLevel }}</strong>，该数据资产仅可在数据交易所进行数据产品交易</span>
                        </div>
                      </div>
                      <div class="trade-only-content">
                        <div class="trade-only-info-card">
                          <div class="trade-info-row">
                            <span class="trade-info-label">可用场景</span>
                            <span class="trade-info-value">数据产品交易</span>
                          </div>
                          <div class="trade-info-row">
                            <span class="trade-info-label">不可用场景</span>
                            <span class="trade-info-value disabled">质押融资、信托服务、保险授信、数据资产入表（需BBB及以上）</span>
                          </div>
                          <div class="trade-info-row">
                            <span class="trade-info-label">资产评级</span>
                            <span class="trade-info-value"><span :class="['rating-grade-inline', getRatingGradeClass(currentItem.ratingLevel)]">{{ currentItem.ratingLevel }}</span> {{ currentItem.ratingScore }}分</span>
                          </div>
                          <div class="trade-info-row">
                            <span class="trade-info-label">评级展望</span>
                            <span class="trade-info-value">{{ currentItem.ratingOutlook || '-' }}</span>
                          </div>
                          <div class="trade-info-row">
                            <span class="trade-info-label">风险等级</span>
                            <span class="trade-info-value">{{ currentItem.riskLevel || '-' }}</span>
                          </div>
                        </div>
                        <div class="trade-only-notice">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                          <span>评级达到BBB及以上后，可解锁质押融资、信托服务、保险授信、数据资产入表等金融化应用</span>
                        </div>
                      </div>
                    </div>
                </template>

                <!-- 投资级（active/completed）：显示四种金融类型tab切换 -->
                <template v-else>
                    <!-- Tab切换头部 -->
                    <div class="finance-tabs">
                      <button 
                        class="finance-tab" 
                        :class="{ active: activeFinanceType === '入表管理' }" 
                        @click="activeFinanceType = '入表管理'"
                      >
                        <div class="tab-icon icon-table"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg></div>
                        <span class="tab-name">数据资产入表</span>
                        <span :class="['tab-status', getFinanceTabState('入表管理')]">{{ getFinanceStateLabel(getFinanceTabState('入表管理')) }}</span>
                      </button>
                      <button 
                        class="finance-tab" 
                        :class="{ active: activeFinanceType === '质押融资' }" 
                        @click="activeFinanceType = '质押融资'"
                      >
                        <div class="tab-icon icon-pledge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg></div>
                        <span class="tab-name">质押融资</span>
                        <span :class="['tab-status', getFinanceTabState('质押融资')]">{{ getFinanceStateLabel(getFinanceTabState('质押融资')) }}</span>
                      </button>
                      <button 
                        class="finance-tab" 
                        :class="{ active: activeFinanceType === '信托服务' }" 
                        @click="activeFinanceType = '信托服务'"
                      >
                        <div class="tab-icon icon-trust"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
                        <span class="tab-name">信托服务</span>
                        <span :class="['tab-status', getFinanceTabState('信托服务')]">{{ getFinanceStateLabel(getFinanceTabState('信托服务')) }}</span>
                      </button>
                      <button 
                        class="finance-tab" 
                        :class="{ active: activeFinanceType === '保险授信' }" 
                        @click="activeFinanceType = '保险授信'"
                      >
                        <div class="tab-icon icon-insurance"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 8v4l3 3"/></svg></div>
                        <span class="tab-name">保险授信</span>
                        <span :class="['tab-status', getFinanceTabState('保险授信')]">{{ getFinanceStateLabel(getFinanceTabState('保险授信')) }}</span>
                      </button>
                    </div>

                    <!-- Tab内容区域 -->
                    <div class="finance-tab-content">
                      <!-- 入表管理 -->
                      <div v-if="activeFinanceType === '入表管理'">
                        <div class="finance-type-header">
                          <h4 class="finance-type-title">数据资产入表</h4>
                          <span class="finance-type-desc">显化资产价值、优化企业资产结构</span>
                        </div>

                        <div class="finance-flow-steps">
                          <div v-for="(step, idx) in tableEntrySubSteps" :key="idx" class="ff-step" :class="{ active: tableEntryStep === idx && tableEntryStep < 2, done: tableEntryStep > idx || (tableEntryStep === 2 && idx === 2) }">
                            <div class="ff-step-dot">{{ (tableEntryStep > idx || (tableEntryStep === 2 && idx === 2)) ? '✓' : idx + 1 }}</div>
                            <span class="ff-step-label">{{ step }}</span>
                          </div>
                        </div>

                        <!-- 子步骤0：委托机构 -->
                        <div v-if="tableEntryStep === 0" class="finance-step-content">
                          <h4 class="step-section-title">选择财务审计机构</h4>
                          <div class="agency-select-grid">
                            <div v-for="agency in tableEntryAgencies" :key="agency.id" class="agency-card" :class="{ selected: tableEntryAgency?.id === agency.id }" @click="tableEntryAgency = agency">
                              <div class="agency-logo">
                                <img v-if="agency.logoType === 'img'" :src="agency.logo" :alt="agency.name" class="agency-logo-img" />
                                <svg v-else-if="agency.logoType === 'svg'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 53" class="agency-logo-svg"><g><g><g><path d="M51.7,30.3c-2.5.4-3.7,2.2-3.7,5.4s1.7,5.4,4.2,5.4,2.3-.4,4.6-1.5v2.6c-2.7,1.3-4.3,1.6-6.6,1.6s-4.1-.6-5.4-2c-1.4-1.4-2.1-3.3-2.1-5.3,0-4.6,3.4-7.7,8.4-7.7s5.6,1.5,5.6,3.7-1.1,2.4-2.6,2.4-1.5-.2-2.3-.7v-3.9h0ZM39.6,36.4c2.2-2.8,3-3.9,3-5.3s-1.1-2.5-2.5-2.5-1.7.4-2.1.9v5.7l-3.6,4.8v-11h-3.4l-5.7,9.5v-9.5h-2l-5.2,1.3v1.3l2.8.3v11.6h3.7l5.5-9v9h4l5.6-7.1h-.1ZM7.2,32c.8,0,1.3-.2,1.7-.2,2.4,0,3.7,1.6,3.7,4.6s-1.6,5.4-4.5,5.4-.4,0-.8,0v-9.7h0ZM7.2,43.4c.9,0,1.9,0,2.4,0,4.9,0,8-3.1,8-7.8s-2.3-6.9-5.5-6.9-2.3.3-4.9,1.9v-1.9h-1.5l-5.7,1.7v1.4h2.4v16.2l-2.1.5v1.3h9.3v-1.3l-2.4-.5v-4.7h0Z"/><path style="fill:#fd5108" d="M49.1,24.8h-15.5l2.6-4.4h15.5l-2.6,4.4ZM69.9,16h-15.5l-2.6,4.4h15.5l2.6-4.4Z"/></g></g></g></svg>
                                <span v-else>{{ agency.logo }}</span>
                              </div>
                              <span class="agency-name">{{ agency.name }}</span>
                              <span class="agency-desc">{{ agency.desc }}</span>
                              <div class="agency-meta">
                                <span class="agency-rating">{{ '★'.repeat(Math.floor(agency.rating)) }}<span class="rating-half">★</span> {{ agency.rating }}</span>
                                <span class="agency-served">已服务{{ agency.servedCompanies }}企业</span>
                              </div>
                            </div>
                          </div>
                          <button class="btn btn-start-step finance-action-btn" :disabled="!tableEntryAgency" @click="confirmTableEntryAgency">确认委托</button>
                        </div>

                        <!-- 子步骤1：入表申请 -->
                        <div v-if="tableEntryStep === 1" class="finance-step-content">
                          <div class="step-processing-card">
                            <div class="spinner-ring-sm"></div>
                            <div class="processing-info">
                              <span class="processing-title">正在向税务部门、财政部门提交入表申请</span>
                              <span class="processing-desc">委托机构：{{ tableEntryAgency?.name }}，已提交数据资产入表申请</span>
                            </div>
                          </div>
                          <button class="btn btn-start-step finance-action-btn" @click="simulateTableEntryApply">模拟审核通过</button>
                        </div>

                        <!-- 子步骤2：等待复核 -->
                        <div v-if="tableEntryStep === 2" class="finance-step-content">
                          <div class="step-result-card success">
                            <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
                            <div class="result-info">
                              <span class="result-title">复核通过</span>
                              <span class="result-desc">税务部门与财政部门已审核通过入表申请</span>
                            </div>
                          </div>
                          <button class="btn btn-start-step finance-action-btn" @click="tableEntryStep = 3">进入正式入表</button>
                        </div>

                        <!-- 子步骤3：正式入表 -->
                        <div v-if="tableEntryStep === 3" class="finance-step-content">
                          <div class="step-result-card success">
                            <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
                            <div class="result-info">
                              <span class="result-title">数据资产已正式入表</span>
                              <span class="result-desc">数据资产已正式纳入企业资产负债表</span>
                            </div>
                          </div>
                          <div class="chain-evidence-card">
                            <div class="evidence-header"><span class="evidence-title">区块链存证信息</span><button class="btn-cert-view" @click="viewTableEntryCert">查看存证证书</button></div>
                            <div class="evidence-items">
                              <div class="evidence-item"><span class="ev-label">资产名称</span><span class="ev-value">{{ currentItem.assetName }}</span></div>
                              <div class="evidence-item"><span class="ev-label">入表金额</span><span class="ev-value primary">{{ currentItem.valuation || '3000万' }}</span></div>
                              <div class="evidence-item"><span class="ev-label">审计机构</span><span class="ev-value">{{ tableEntryAgency?.name }}</span></div>
                              <div class="evidence-item"><span class="ev-label">存证哈希</span><span class="ev-value mono">0x{{ tableEntryCertHash }}</span></div>
                              <div class="evidence-item"><span class="ev-label">存证时间</span><span class="ev-value">{{ formatNow() }}</span></div>
                            </div>
                          </div>
                          <!-- <button class="btn btn-start-step finance-action-btn" @click="completeTableEntry">完成入表</button> -->
                        </div>
                      </div>

                      <!-- 质押融资 -->
                      <div v-else-if="activeFinanceType === '质押融资'">
                        <div class="finance-type-header">
                          <h4 class="finance-type-title">数据资产质押融资</h4>
                          <span class="finance-type-desc">金融化增信助力企业融资</span>
                        </div>
                        <div class="finance-flow-steps">
                          <div v-for="(step, idx) in pledgeSubSteps" :key="idx" class="ff-step" :class="{ active: pledgeStep === idx && pledgeStep < 2, done: pledgeStep > idx || (pledgeStep === 2 && idx === 2) }">
                            <div class="ff-step-dot">{{ (pledgeStep > idx || (pledgeStep === 2 && idx === 2)) ? '✓' : idx + 1 }}</div>
                            <span class="ff-step-label">{{ step }}</span>
                          </div>
                        </div>

                        <!-- 子步骤0：委托机构 -->
                        <div v-if="pledgeStep === 0" class="finance-step-content">
                          <h4 class="step-section-title">选择金融机构</h4>
                          <div class="agency-select-grid">
                            <div v-for="agency in pledgeAgencies" :key="agency.id" class="agency-card" :class="{ selected: pledgeAgency?.id === agency.id }" @click="pledgeAgency = agency">
                              <div class="agency-logo">
                                <img v-if="agency.logoType === 'img'" :src="agency.logo" :alt="agency.name" class="agency-logo-img" />
                                <svg v-else-if="agency.logoType === 'svg'" class="agency-logo-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" v-html="agency.logo"></svg>
                                <span v-else>{{ agency.logo }}</span>
                              </div>
                              <span class="agency-name">{{ agency.name }}</span>
                              <span class="agency-desc">{{ agency.desc }}</span>
                              <div class="agency-meta">
                                <span class="agency-rating">{{ '★'.repeat(Math.floor(agency.rating)) }}<span class="rating-half">★</span> {{ agency.rating }}</span>
                                <span class="agency-served">已服务{{ agency.servedCompanies }}企业</span>
                              </div>
                            </div>
                          </div>
                          <div class="finance-input-row">
                            <label class="finance-input-label">融资目标（万元）</label>
                            <input v-model="pledgeAmount" class="finance-input" type="number" placeholder="请输入融资目标金额" />
                          </div>
                          <button class="btn btn-start-step finance-action-btn" :disabled="!pledgeAgency || !pledgeAmount" @click="confirmPledgeAgency">确认委托</button>
                        </div>

                        <!-- 子步骤1：协议签署 -->
                        <template v-if="pledgeStep === 1">
                          <!-- 状态1：等待尽调 -->
                          <div v-if="pledgeSignState === 'investigating'" class="finance-step-content">
                            <div class="step-processing-card">
                              <div class="spinner-ring-sm"></div>
                              <div class="processing-info">
                                <span class="processing-title">等待机构尽调</span>
                                <span class="processing-desc">{{ pledgeAgency?.name }} 正在进行尽职调查，请耐心等待</span>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" @click="simulatePledgeInvestigate">模拟尽调完成</button>
                          </div>

                          <!-- 状态2：尽调通过 -->
                          <div v-else-if="pledgeSignState === 'approved'" class="finance-step-content">
                            <div class="step-result-card success">
                              <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
                              <div class="result-info">
                                <span class="result-title">尽调通过，融资方案已出具</span>
                                <span class="result-desc">请尽快签署协议</span>
                              </div>
                            </div>
                            <div class="finance-detail-card">
                              <h5 class="detail-card-title">融资方案</h5>
                              <div class="detail-items">
                                <div class="detail-item"><span class="di-label">融资额度</span><span class="di-value primary">{{ pledgeResult.amount }}</span></div>
                                <div class="detail-item"><span class="di-label">年化利率</span><span class="di-value">{{ pledgeResult.rate }}</span></div>
                                <div class="detail-item"><span class="di-label">还款方式</span><span class="di-value">{{ pledgeResult.repayMethod }}</span></div>
                                <div class="detail-item"><span class="di-label">质押期限</span><span class="di-value">{{ pledgeResult.term }}</span></div>
                                <div class="detail-item"><span class="di-label">出具机构</span><span class="di-value">{{ pledgeAgency?.name }}</span></div>
                              </div>
                            </div>
                            <div class="finance-detail-card">
                              <h5 class="detail-card-title">协议签署</h5>
                              <div class="agreement-file-row">
                                <div class="agreement-file-info">
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                  <span class="agreement-name">《数据资产质押合同》</span>
                                </div>
                                <button class="btn-download-file" @click="downloadPledgeAgreement">下载</button>
                              </div>
                              <div class="upload-section">
                                <label class="upload-label">上传签署后的文件</label>
                                <button class="btn-upload-file" @click="uploadPledgeSigned">
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                                  {{ pledgeSignedUploaded ? '已上传签署文件' : '点击上传' }}
                                </button>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" :disabled="!pledgeSignedUploaded" @click="pledgeStep = 2">确认签署，进入权利公示</button>
                          </div>

                          <!-- 状态3：不予受理 -->
                          <div v-else-if="pledgeSignState === 'rejected'" class="finance-step-content">
                            <div class="step-result-card warning">
                              <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div>
                              <div class="result-info">
                                <span class="result-title">尽调结果：不予受理</span>
                                <span class="result-desc">{{ pledgeAgency?.name }} 认为当前资产不满足质押融资条件</span>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" @click="pledgeStep = 0; pledgeSignState = 'investigating'; pledgeAgency = null">重新选择机构</button>
                          </div>
                        </template>

                        <!-- 子步骤2：权利公示 -->
                        <template v-if="pledgeStep === 2">
                          <!-- 状态1：等待公示 -->
                          <div v-if="pledgePublicityState === 'pending'" class="finance-step-content">
                            <div class="step-processing-card">
                              <div class="spinner-ring-sm"></div>
                              <div class="processing-info">
                                <span class="processing-title">权利公示中</span>
                                <span class="processing-desc">质押信息正在公示系统备案，请等待</span>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" @click="simulatePledgePublicity">模拟公示完成</button>
                          </div>

                          <!-- 状态2：公示完成 -->
                          <div v-else class="finance-step-content">
                            <div class="step-result-card success">
                              <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
                              <div class="result-info">
                                <span class="result-title">权利公示完成</span>
                                <span class="result-desc">等待金融机构核查登记信息无误后，按协议约定发放融资款项</span>
                              </div>
                            </div>
                            <div class="finance-detail-card">
                              <h5 class="detail-card-title">公示结果 · 区块链存证信息<button class="btn-cert-view" @click="viewPledgeCert">查看存证证书</button></h5>
                              <div class="detail-items">
                                <div class="detail-item"><span class="di-label">质押方</span><span class="di-value">{{ currentItem.company || '数联智信科技有限公司' }}</span></div>
                                <div class="detail-item"><span class="di-label">质权人</span><span class="di-value">{{ pledgeAgency?.name }}</span></div>
                                <div class="detail-item"><span class="di-label">融资额度</span><span class="di-value primary">{{ pledgeResult.amount }}</span></div>
                                <div class="detail-item"><span class="di-label">年化利率</span><span class="di-value">{{ pledgeResult.rate }}</span></div>
                                <div class="detail-item"><span class="di-label">还款方式</span><span class="di-value">{{ pledgeResult.repayMethod }}</span></div>
                                <div class="detail-item"><span class="di-label">质押期限</span><span class="di-value">{{ pledgeResult.term }}</span></div>
                                <div class="detail-item"><span class="di-label">存证证书</span><span class="di-value mono">{{ pledgeCertNo }}</span></div>
                              </div>
                            </div>
                            <div class="external-link-card">
                              <span class="el-desc">请前往动产融资统一登记公示系统完成质押登记，取得登记证明</span>
                              <button class="btn-external-link" @click="simulatePledgeRegister">模拟完成登记</button>
                            </div>
                            <!-- <button class="btn btn-start-step finance-action-btn" @click="completePledge">完成质押融资</button> -->
                        </div>
                      </template>
                      </div>

                      <!-- 信托服务 -->
                      <div v-else-if="activeFinanceType === '信托服务'">
                        <div class="finance-type-header">
                          <h4 class="finance-type-title">数据资产信托服务</h4>
                          <span class="finance-type-desc">实现数据资产的保值增值</span>
                        </div>
                        <div class="finance-flow-steps">
                          <div v-for="(step, idx) in trustSubSteps" :key="idx" class="ff-step" :class="{ active: trustStep === idx && trustStep < 2, done: trustStep > idx || (trustStep === 2 && idx === 2) }">
                            <div class="ff-step-dot">{{ (trustStep > idx || (trustStep === 2 && idx === 2)) ? '✓' : idx + 1 }}</div>
                            <span class="ff-step-label">{{ step }}</span>
                          </div>
                        </div>

                        <!-- 子步骤0：委托机构 -->
                        <div v-if="trustStep === 0" class="finance-step-content">
                          <h4 class="step-section-title">选择信托机构</h4>
                          <div class="agency-select-grid">
                            <div v-for="agency in trustAgencies" :key="agency.id" class="agency-card" :class="{ selected: trustAgency?.id === agency.id }" @click="trustAgency = agency">
                              <div class="agency-logo">
                                <img v-if="agency.logoType === 'img'" :src="agency.logo" :alt="agency.name" class="agency-logo-img" />
                                <svg v-else-if="agency.logoType === 'svg'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 201 60" class="agency-logo-svg agency-logo-svg--citic"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"><g transform="translate(0,0)"><path d="M73.2,47.7c0,.9.1,1.6.4,2.3.3.7.6,1.3 1.1,1.7.4.5 1,.8 1.5,1 .6.2 1.2.4 1.8.4.5 0 .9-.1 1.3-.2.4-.2.8-.4 1.1-.7.4-.3.7-.6 1-1 .3-.4.6-.7.9-1.2l1.4,1c-.3.5-.7.9-1.1,1.4-.4.4-.9.8-1.4,1.2-.5.3-1.1.6-1.7.8-.6.2-1.3.3-2 .3-1.2 0-2.2-.2-3.2-.5-1-.3-1.8-.8-2.6-1.4-.7-.6-1.3-1.4-1.7-2.2-.4-.9-.6-1.8-.6-2.9 0-1 .2-2 .6-2.8.4-.9.9-1.6 1.6-2.2.7-.6 1.5-1.1 2.5-1.5 1-.3 2-.5 3.2-.5.8 0 1.5.1 2.2.3.6.2 1.2.4 1.7.7.5.3 1 .7 1.4 1.2.4.4.7.9 1 1.5l-1.4,1c-.3-.4-.6-.8-1-1.1-.3-.4-.7-.7-1.1-.9-.4-.3-.8-.5-1.2-.6-.4-.2-.9-.2-1.3-.2-.6 0-1.2.1-1.8.3-.6.2-1 .6-1.5 1-.4.5-.8 1-1 1.7-.3.7-.4 1.5-.4 2.3M86.6,41h3.3v13.5h-3.3V41ZM104.8,41v1.2h-4.7v12.3h-3.3V42.2h-4.7V41h12.8ZM106.9,41h3.3v13.5h-3.3V41ZM117,47.7c0,.9.1,1.6.4,2.3.3.7.6,1.3 1.1,1.7.4.5 1,.8 1.5,1 .6.2 1.2.4 1.8.4.5 0 .9-.1 1.3-.2.4-.2.8-.4 1.1-.7.4-.3.7-.6 1-1 .3-.4.6-.7.9-1.2l1.4,1c-.3.5-.7.9-1.1,1.4-.4.4-.9.8-1.4,1.2-.5.3-1.1.6-1.7.8-.6.2-1.3.3-2 .3-1.2 0-2.2-.2-3.2-.5-1-.3-1.8-.8-2.6-1.4-.7-.6-1.3-1.4-1.7-2.2-.4-.9-.6-1.8-.6-2.9 0-1 .2-2 .6-2.8.4-.9.9-1.6 1.6-2.2.7-.6 1.5-1.1 2.5-1.5 1-.3 2-.5 3.2-.5.8 0 1.5.1 2.2.3.6.2 1.2.4 1.7.7.5.3 1 .7 1.4 1.2.4.4.7.9 1 1.5l-1.4,1c-.3-.4-.6-.8-1-1.1-.3-.4-.7-.7-1.1-.9-.4-.3-.8-.5-1.2-.6-.4-.2-.9-.2-1.3-.2-.6 0-1.2.1-1.8.3-.6.2-1 .6-1.5 1-.4.5-.8 1-1 1.7-.3.7-.4 1.5-.4 2.3M145.2,41v1.2h-4.7v12.3h-3.3V42.2h-4.7V41h12.8ZM147.2,41h5.1c.9 0 1.7.1 2.3.3.7.2 1.2.4 1.7.7.4.3.8.7 1 1.2.2.5.3 1 .3 1.5 0 .4-.1.8-.2 1.1-.2.3-.4.6-.7.9-.3.3-.6.5-1 .7-.4.2-.8.4-1.3.5l4.9 6.5h-3.6l-4.6-6.1h-.6v6.1h-3.4V41ZM150.6,47.2h.7c.4 0 .8-.1 1.1-.2.3-.1.6-.3.9-.5.3-.2.5-.5.6-.8.1-.3.2-.7.2-1.1 0-.4 0-.7-.1-1-.1-.3-.3-.6-.5-.8-.2-.2-.4-.4-.7-.5-.3-.1-.6-.2-1-.2h-1.1v5ZM160.3,41h3.4v8.7c0,.5.1 1 .2 1.5.2.5.4.9.7 1.2.3.4.7.6 1.1.8.4.2.9.3 1.5.3.5 0 1-.1 1.4-.3.4-.2.8-.5 1.1-.8.3-.4.6-.8.7-1.2.2-.5.2-1 .2-1.5V41h2.1v8.7c0 .7-.1 1.3-.3 1.9-.2.6-.6 1.2-1.1 1.6-.5.5-1.2.8-2 1.1-.8.3-1.8.4-2.9.4-1 0-1.9-.1-2.7-.4-.8-.3-1.4-.6-2-1.1-.5-.5-.9-1.1-1.2-1.7-.3-.6-.4-1.3-.4-2V41ZM180.9,54.7c-.8 0-1.5-.1-2.2-.3-.6-.2-1.1-.5-1.6-.8-.4-.3-.8-.7-1-1.2-.3-.5-.4-1-.5-1.6h2.3c.1.3.2.7.4 1 .2.3.4.6.6.8.2.2.5.4.9.5.3.1.7.2 1.1.2.3 0 .6 0 .9-.1.3-.1.5-.2.7-.3.2-.2.4-.3.5-.6.1-.2.2-.5.2-.9 0-.4-.1-.7-.3-1-.2-.3-.4-.6-.8-.8-.3-.3-.7-.5-1.2-.7-.4-.2-.9-.4-1.4-.7-.5-.2-.9-.5-1.3-.7-.4-.3-.7-.6-1-.9-.3-.3-.5-.7-.7-1.1-.2-.4-.2-.9-.2-1.4 0-.5.1-1 .4-1.5.3-.5.6-.9 1.1-1.2.5-.3 1.1-.6 1.8-.8.7-.2 1.4-.3 2.3-.3.7 0 1.3.1 1.9.3.6.2 1 .4 1.5.8.4.3.8.7 1 1.2.3.5.5 1 .6 1.5h-2.1c-.1-.3-.2-.6-.4-.9-.2-.3-.4-.5-.6-.7-.2-.2-.5-.4-.9-.5-.3-.1-.7-.2-1.2-.2-.4 0-.8.1-1.1.2-.3.1-.5.3-.7.5-.2.2-.3.4-.4.6-.1.2-.1.5-.1.7 0 .4.1.7.3 1 .2.3.5.6.9.8.3.2.7.5 1.2.7.5.2.9.5 1.4.7.5.2.9.5 1.4.8.5.3.9.5 1.2.9.4.3.7.7.9 1.1.2.4.3.9.3 1.4 0 .6-.1 1.1-.4 1.5-.3.5-.6.9-1.1 1.2-.5.4-1.2.6-1.9.8-.7.2-1.5.3-2.4.3M200.8,41v1.2h-4.7v12.3h-3.3V42.2h-4.7V41h12.8Z" fill="#231815" fill-rule="nonzero"/><path d="M96.2,13.1c-.2.2-.6.5-1.2.7v9.8c0,.2-2.3,1-3.9,1h-.8v-2.5h-5.8v10.5c0,.5-2,1.6-3.8,1.6h-.9V22h-5.7v1.6c0,.5-2.1,1.5-3.9,1.5h-.7V10.3l5,1.9h5.4V5.3l5.8.5c-.1.4-.3.8-1.1.9v5.4h5.5l2-2.2 4.2,3.2ZM79.8,13h-5.7v8.1h5.7V13ZM90.3,13h-5.8v8.1h5.8V13ZM113.6,6.9c-.1.4-.5.7-1.2.7-.8,2.3-1.8,4.4-2.9,6.3l1.6.6c-.1.3-.3.5-1,.6v17.8c-.1.3-1.8,1.2-3.5,1.2h-.8V19c-1,1.1-2.1,2.1-3.3,3l-.3-.2c2.2-4.1 4.4-10.5 5.4-16.6l6,1.8ZM127.9,8.2c0 0 2.4 2 3.8 3.3-.1.3-.4.5-.9.5h-19.4l-.2-.8h14.6l2.1-2.9ZM113.3,16.2l-.2-.8h11.3l1.9-2.7c0 0 2.2 1.8 3.5 3-.1.3-.4.5-.8.5h-15.6ZM113.5,20.6l-.2-.8h11l2-2.7c0 0 2.2 1.8 3.5,3-.1.3-.4.5-.8.5h-15.4ZM126.1,21.6l4,3c-.2.2-.6.5-1.2.7v7.3c0 .3-2.1,1.1-3.6,1.1h-.8v-2.3h-6.7v1.4c0 .4-1.9,1.3-3.7,1.3h-.6V22l4.5,1.7h6.2l1.9-2.1ZM117.5,5.1c9.8.2 6.1,7.9 2.1,5.1-.2-1.8-1.2-3.7-2.3-4.9l.2-.2ZM124.4,24.6h-6.7v5.9h6.7v-5.9ZM148.2,6.9c-.1.4-.5.7-1.2.7-.8,2.3-1.8,4.4-2.9,6.3l1.6.6c-.1.3-.3.5-1 .6v17.8c-.1.3-1.8,1.2-3.5,1.2h-.8V19c-1,1.1-2.1,2.1-3.3,3l-.3-.2c2.2-4.1 4.4-10.5 5.4-16.6l6,1.8ZM162.6,8.2c0 0 2.4 2 3.8,3.3-.1.3-.4.5-.9.5h-19.4l-.2-.8h14.6l2.1-2.9ZM147.9,16.2l-.2-.8h11.3l1.9-2.7c0 0 2.2,1.8 3.5,3-.1.3-.4.5-.8.5h-15.6ZM148.2,20.6l-.2-.8h11l2-2.7c0 0 2.2,1.8 3.5,3-.1.3-.4.5-.8.5h-15.4ZM160.7,21.6l4,3c-.2.2-.6.5-1.2.7v7.3c0 .3-2.1,1.1-3.6,1.1h-.8v-2.3h-6.7v1.4c0 .4-1.9,1.3-3.7,1.3h-.6V22l4.5,1.7h6.2l1.9-2.1ZM152.1,5.1c9.8.2 6.1,7.9 2.1,5.1-.2-1.8-1.2-3.7-2.3-4.9l.2-.2ZM159.1,24.6h-6.7v5.9h6.7v-5.9ZM191.9,19.9v8c0 .6.2.8 1 .8h2c.6 0 1.1 0 1.5 0 .4 0 .6-.1.9-.5.4-.7 1-2.6 1.7-4.7h.3l.2,4.9c1.1.5 1.4 1 1.4 1.9 0 1.8-1.4 2.6-6.4 2.6h-2.6c-3.3 0-4.3-.8-4.3-3.8v-8.7l-4.6.6-.3-.8 4.9-.7v-8.4c-1.3.2-2.5.4-3.8.5.4.4.7.8 1 1.1-.1.3-.4.5-.8.5h-4v4.4c1.5-.4 3-.8 4.5-1.1v.3c-1.1.8-2.7 1.9-4.5 3.1v9.2c0 2.8-.6 4.3-4.9 4.7-.1-1.3-.2-2.3-.7-2.9-.4-.6-1-1-2.4-1.3v-.4s2.6.2 3.2.2c.4 0 .6-.1.6-.5V22.6c-.6.4-1.3.7-2 1.1-.2.4-.5.7-.9.8l-1.6-4.9c.9-.2 2.6-.5 4.5-1v-5.4h-3.8l-.2-.8h4.1V5.3l5.2.5c-.1.5-.4.7-1.1.8v5.1h1.7l1.7-2.8c0 0 .9.9 1.8 1.9 3.9-1.6 8.8-4.2 11.2-6.1l4.7,3.8c-.4.4-1.1.4-2.2.1-1.4.5-3.3.9-5.3,1.3v.7 7.9l3-.4 1.7-3.3c0 0 2.7 1.7 4.3 2.8 0 .3-.3.5-.8.6l-8.3,1.2ZM124.4,24.6h-6.7v5.9h6.7v-5.9Z" fill="#231815" fill-rule="nonzero"/><path d="M30.3,0C47.1,0 60.6,13.4 60.6,30 60.6,46.6 47.1,60 30.3,60 13.6,60 0,46.6 0,30 0,13.4 13.6,0 30.3,0ZM30.3,2.5C15,2.5 2.5,14.8 2.5,30 2.5,45.2 15,57.5 30.3,57.5 45.7,57.5 58.1,45.2 58.1,30 58.1,14.8 45.7,2.5 30.3,2.5ZM30.3,4.3c3.7 0 7.1.7 10.3,2.1.5.3 1.1.7 1.1,1.5 0 1.4-1.9 1.1-4.3,2.9-2.1,1.7-3.3,4-3.3,6.7v37.6c-1.2.2-2.5.3-3.7.3-1.1 0-2.1-.1-3.1-.2l-.6-.1V17.5c0-2.7-1.1-5-3.3-6.7-2.4-1.9-4.3-1.5-4.3-2.9 0-.8.7-1.2 1.2-1.5 3.1-1.3 6.6-2.1 10.3-2.1ZM19,11.5c.5.2 1.6.7 2.5,1.4 1.8,1.4 2.7,3.2 2.7,5.7v30.8c-1.8-.4-3.5-1.1-5.2-1.9V11.5ZM41.7,11.5v36c-1.4.7-3,1.3-4.6,1.7l-.6.2V18.5c0-2.5.9-4.3 2.7-5.7.9-.7 1.9-1.2 2.5-1.4ZM16.4,8.3v20.1c-3-.1-4-1.9-4.4-2.5-.3-.6-.4-1.2-1-1.2-.8 0-1.5,2.4-1.5,5.5 0,3 .7,5.5 1.5,5.5.5 0 .7-.6 1-1.2.3-.7 1.3-2.5 4.4-2.5v19.6C9.2,47.1 4.4,39.1 4.4,30 4.4,20.9 9.2,12.9 16.4,8.3ZM44.2,8.3c6.8,4.3 11.5,11.7 12,20.1-2.8-.1-3.9-1.9-4.2-2.5-.3-.6-.4-1.2-1-1.2-.9 0-1.5,2.4-1.5,5.5 0,3 .7,5.5 1.5,5.5.5 0 .7-.6 1-1.2.3-.7 1.4-2.4 4.2-2.5-.7,8.3-5.3,15.4-12,21.3V8.3Z" fill="#D7000F"/></g></g></svg>
                                <span v-else>{{ agency.logo }}</span>
                              </div>
                              <span class="agency-name">{{ agency.name }}</span>
                              <span class="agency-desc">{{ agency.desc }}</span>
                              <div class="agency-meta">
                                <span class="agency-rating">{{ '★'.repeat(Math.floor(agency.rating)) }}<span class="rating-half">★</span> {{ agency.rating }}</span>
                                <span class="agency-served">已服务{{ agency.servedCompanies }}企业</span>
                              </div>
                            </div>
                          </div>
                          <button class="btn btn-start-step finance-action-btn" :disabled="!trustAgency" @click="confirmTrustAgency">确认委托</button>
                        </div>

                        <!-- 子步骤1：签署协议 -->
                        <template v-if="trustStep === 1">
                          <!-- 状态1：等待尽调 -->
                          <div v-if="trustSignState === 'investigating'" class="finance-step-content">
                            <div class="step-processing-card">
                              <div class="spinner-ring-sm"></div>
                              <div class="processing-info">
                                <span class="processing-title">等待机构尽调</span>
                                <span class="processing-desc">{{ trustAgency?.name }} 正在进行尽职调查，请耐心等待</span>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" @click="simulateTrustInvestigate">模拟尽调完成</button>
                          </div>

                          <!-- 状态2：尽调通过 -->
                          <div v-else-if="trustSignState === 'approved'" class="finance-step-content">
                            <div class="step-result-card success">
                              <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
                              <div class="result-info">
                                <span class="result-title">尽调通过，信托方案已出具</span>
                                <span class="result-desc">数据资产已正式纳入企业资产负债表</span>
                              </div>
                            </div>
                            <div class="finance-detail-card">
                              <h5 class="detail-card-title">信托方案</h5>
                              <div class="detail-items">
                                <div class="detail-item"><span class="di-label">委托方</span><span class="di-value">{{ currentItem.company || '数联智信科技有限公司' }}</span></div>
                                <div class="detail-item"><span class="di-label">受托方权利义务</span><span class="di-value">{{ trustResult.trusteeDuty }}</span></div>
                                <div class="detail-item"><span class="di-label">信托期限</span><span class="di-value">{{ trustResult.term }}</span></div>
                                <div class="detail-item"><span class="di-label">收益分配规则</span><span class="di-value">{{ trustResult.profitRule }}</span></div>
                                <div class="detail-item"><span class="di-label">运营权限</span><span class="di-value">{{ trustResult.operationRight }}</span></div>
                                <div class="detail-item"><span class="di-label">风险承担方式</span><span class="di-value">{{ trustResult.riskMode }}</span></div>
                              </div>
                            </div>
                            <div class="finance-detail-card">
                              <h5 class="detail-card-title">协议签署</h5>
                              <div class="agreement-file-row">
                                <div class="agreement-file-info">
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                  <span class="agreement-name">《数据资产信托协议》</span>
                                </div>
                                <button class="btn-download-file" @click="downloadTrustAgreement">下载</button>
                              </div>
                              <div class="upload-section">
                                <label class="upload-label">上传签署后的文件</label>
                                <button class="btn-upload-file" @click="uploadTrustSigned">
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                                  {{ trustSignedUploaded ? '已上传签署文件' : '点击上传' }}
                                </button>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" :disabled="!trustSignedUploaded" @click="trustStep = 2">确认签署，进入资产交付</button>
                          </div>

                          <!-- 状态3：不予受理 -->
                          <div v-else-if="trustSignState === 'rejected'" class="finance-step-content">
                            <div class="step-result-card warning">
                              <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div>
                              <div class="result-info">
                                <span class="result-title">尽调结果：不予受理</span>
                                <span class="result-desc">{{ trustAgency?.name }} 认为当前资产不满足信托服务条件</span>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" @click="trustStep = 0; trustSignState = 'investigating'; trustAgency = null">重新选择机构</button>
                          </div>
                        </template>

                        <!-- 子步骤2：资产交付 -->
                        <div v-if="trustStep === 2" class="finance-step-content">
                          <div class="step-result-card success">
                            <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
                            <div class="result-info">
                              <span class="result-title">资产交付完成</span>
                              <span class="result-desc">线下与信托机构办理资产交接手续</span>
                            </div>
                          </div>
                          <div class="finance-detail-card">
                            <h5 class="detail-card-title">区块链存证信息<button class="btn-cert-view" @click="viewTrustCert">查看存证证书</button></h5>
                            <div class="detail-items">
                              <div class="detail-item"><span class="di-label">委托方</span><span class="di-value">{{ currentItem.company || '数联智信科技有限公司' }}</span></div>
                              <div class="detail-item"><span class="di-label">受托方</span><span class="di-value">{{ trustAgency?.name }}</span></div>
                              <div class="detail-item"><span class="di-label">信托期限</span><span class="di-value">{{ trustResult.term }}</span></div>
                              <div class="detail-item"><span class="di-label">收益分配规则</span><span class="di-value">{{ trustResult.profitRule }}</span></div>
                              <div class="detail-item"><span class="di-label">运营权限</span><span class="di-value">{{ trustResult.operationRight }}</span></div>
                              <div class="detail-item"><span class="di-label">风险承担方式</span><span class="di-value">{{ trustResult.riskMode }}</span></div>
                              <div class="detail-item"><span class="di-label">存证证书</span><span class="di-value mono">{{ trustCertNo }}</span></div>
                            </div>
                          </div>
                          <!-- <button class="btn btn-start-step finance-action-btn" @click="completeTrust">完成信托服务</button> -->
                        </div>
                      </div>

                      <!-- 保险授信 -->
                      <div v-else-if="activeFinanceType === '保险授信'">
                        <div class="finance-type-header">
                          <h4 class="finance-type-title">数据资产保险授信</h4>
                          <span class="finance-type-desc">为金融化应用提供风险缓释支持</span>
                        </div>
                        <div class="finance-flow-steps">
                          <div v-for="(step, idx) in insuranceSubSteps" :key="idx" class="ff-step" :class="{ active: insuranceStep === idx && insuranceStep < 2, done: insuranceStep > idx || (insuranceStep === 2 && idx === 2) }">
                            <div class="ff-step-dot">{{ (insuranceStep > idx || (insuranceStep === 2 && idx === 2)) ? '✓' : idx + 1 }}</div>
                            <span class="ff-step-label">{{ step }}</span>
                          </div>
                        </div>

                        <!-- 子步骤0：选择机构 -->
                        <div v-if="insuranceStep === 0" class="finance-step-content">
                          <h4 class="step-section-title">选择保险公司</h4>
                          <div class="agency-select-grid">
                            <div v-for="agency in insuranceAgencies" :key="agency.id" class="agency-card" :class="{ selected: insuranceAgency?.id === agency.id }" @click="insuranceAgency = agency">
                              <div class="agency-logo">
                                <img v-if="agency.logoType === 'img'" :src="agency.logo" :alt="agency.name" class="agency-logo-img" />
                                <span v-else>{{ agency.logo }}</span>
                              </div>
                              <span class="agency-name">{{ agency.name }}</span>
                              <span class="agency-desc">{{ agency.desc }}</span>
                              <div class="agency-meta">
                                <span class="agency-rating">{{ '★'.repeat(Math.floor(agency.rating)) }}<span class="rating-half">★</span> {{ agency.rating }}</span>
                                <span class="agency-served">已服务{{ agency.servedCompanies }}企业</span>
                              </div>
                            </div>
                          </div>
                          <button class="btn btn-start-step finance-action-btn" :disabled="!insuranceAgency" @click="confirmInsuranceAgency">确认选择</button>
                        </div>

                        <!-- 子步骤1：签署协议 -->
                        <template v-if="insuranceStep === 1">
                          <!-- 状态1：等待对接 -->
                          <div v-if="insuranceSignState === 'connecting'" class="finance-step-content">
                            <div class="step-processing-card">
                              <div class="spinner-ring-sm"></div>
                              <div class="processing-info">
                                <span class="processing-title">等待保险公司对接</span>
                                <span class="processing-desc">{{ insuranceAgency?.name }} 正在进行审核对接，请耐心等待</span>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" @click="simulateInsuranceConnect">模拟对接完成</button>
                          </div>

                          <!-- 状态2：对接通过 -->
                          <div v-else-if="insuranceSignState === 'approved'" class="finance-step-content">
                            <div class="step-result-card success">
                              <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
                              <div class="result-info">
                                <span class="result-title">对接通过，授信方案已出具</span>
                                <span class="result-desc">数据资产已正式纳入企业资产负债表</span>
                              </div>
                            </div>
                            <div class="finance-detail-card">
                              <h5 class="detail-card-title">授信结果</h5>
                              <div class="detail-items">
                                <div class="detail-item"><span class="di-label">授信额度</span><span class="di-value primary">{{ insuranceResult.creditAmount }}</span></div>
                                <div class="detail-item"><span class="di-label">保险费率</span><span class="di-value">{{ insuranceResult.premiumRate }}</span></div>
                                <div class="detail-item"><span class="di-label">理赔流程</span><span class="di-value">{{ insuranceResult.claimProcess }}</span></div>
                                <div class="detail-item"><span class="di-label">授信期限</span><span class="di-value">{{ insuranceResult.creditTerm }}</span></div>
                              </div>
                            </div>
                            <div class="finance-detail-card">
                              <h5 class="detail-card-title">协议签署</h5>
                              <div class="agreement-file-row">
                                <div class="agreement-file-info">
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                  <span class="agreement-name">《数据资产保险授信协议》</span>
                                </div>
                                <button class="btn-download-file" @click="downloadInsuranceAgreement">下载</button>
                              </div>
                              <div class="upload-section">
                                <label class="upload-label">上传签署后的文件</label>
                                <button class="btn-upload-file" @click="uploadInsuranceSigned">
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                                  {{ insuranceSignedUploaded ? '已上传签署文件' : '点击上传' }}
                                </button>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" :disabled="!insuranceSignedUploaded" @click="insuranceStep = 2">确认签署，进入授信保单</button>
                          </div>

                          <!-- 状态3：不予承保 -->
                          <div v-else-if="insuranceSignState === 'rejected'" class="finance-step-content">
                            <div class="step-result-card warning">
                              <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div>
                              <div class="result-info">
                                <span class="result-title">对接结果：不予承保</span>
                                <span class="result-desc">{{ insuranceAgency?.name }} 认为当前资产不满足承保条件</span>
                              </div>
                            </div>
                            <button class="btn btn-start-step finance-action-btn" @click="insuranceStep = 0; insuranceSignState = 'connecting'; insuranceAgency = null">重新选择机构</button>
                          </div>
                        </template>

                        <!-- 子步骤2：授信保单 -->
                        <div v-if="insuranceStep === 2" class="finance-step-content">
                          <div class="step-result-card success">
                            <div class="result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
                            <div class="result-info">
                              <span class="result-title">保险授信保单已生成<button class="btn-cert-view" style="margin-left: 12px;" @click="viewInsurancePolicy">查看保单</button></span>
                              <span class="result-desc">等待保险公司出具保险单后授信额度正式生效</span>
                            </div>
                          </div>
                          <div class="finance-detail-card">
                            <h5 class="detail-card-title">区块链存证信息<button class="btn-cert-view" @click="viewInsuranceCert">查看存证证书</button></h5>
                            <div class="detail-items">
                              <div class="detail-item"><span class="di-label">保险人</span><span class="di-value">{{ insuranceAgency?.name }}</span></div>
                              <div class="detail-item"><span class="di-label">被保险人</span><span class="di-value">{{ currentItem.company || '数联智信科技有限公司' }}</span></div>
                              <div class="detail-item"><span class="di-label">授信额度</span><span class="di-value primary">{{ insuranceResult.creditAmount }}</span></div>
                              <div class="detail-item"><span class="di-label">保险费率</span><span class="di-value">{{ insuranceResult.premiumRate }}</span></div>
                              <div class="detail-item"><span class="di-label">授信期限</span><span class="di-value">{{ insuranceResult.creditTerm }}</span></div>
                              <div class="detail-item"><span class="di-label">保单编号</span><span class="di-value mono">{{ insurancePolicyNo }}</span></div>
                              <div class="detail-item"><span class="di-label">存证证书</span><span class="di-value mono">{{ insuranceCertNo }}</span></div>
                            </div>
                          </div>

                        </div>
                      </div>  <!-- 保险授信 -->
                    </div>  <!-- finance-tab-content -->
                </template>  <!-- v-else: 投资级金融应用 -->
              </div>  <!-- panel-body-compact -->
            </div>  <!-- module-panel -->
          </div>  <!-- module-content -->
        </div>  <!-- detail-main -->

        <!-- 右侧：资产信息 -->
        <div class="detail-sidebar">
          <div class="sidebar-card">
            <h4 class="sidebar-title">{{ isPendingRating ? '资产信息' : isRating ? '评级信息' : isInsurance ? '保单信息' : isTrust ? '信托信息' : isTableEntry ? '入表信息' : '融资信息' }}</h4>
            <!-- 待评级 / 资产评级：分状态展示 -->
            <template v-if="isPendingRating || isRating">
              <!-- 未评级 -->
              <div v-if="sidebarRatingState === 'noRating'" class="sidebar-no-rating">
                <div class="no-rating-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                </div>
                <span class="no-rating-text">暂无评级信息</span>
              </div>
              <!-- 已评级：展示评级结果 -->
              <div v-else-if="sidebarBestRating" class="sidebar-rating-info">
                <div class="rating-info-header">
                  <span class="rating-grade-badge" :class="getRatingGradeClass(sidebarBestRating.ratingLevel)">{{ sidebarBestRating.ratingLevel }}</span>
                  <div class="rating-info-right">
                    <span class="rating-score">{{ sidebarBestRating.ratingScore }}分</span>
                    <span class="rating-grade-desc">{{ getGradeDescription(sidebarBestRating.ratingLevel).split('，')[0] }}</span>
                  </div>
                </div>
                <div class="rating-info-fields">
                  <div class="rating-info-field">
                    <span class="ri-label">评级机构</span>
                    <span class="ri-value">{{ sidebarBestRating.providerName }}</span>
                  </div>
                  <div class="rating-info-field">
                    <span class="ri-label">评级日期</span>
                    <span class="ri-value">{{ sidebarBestRating.ratingDate || '-' }}</span>
                  </div>
                </div>
                <div v-if="allProviderResults.filter(p => p.status === 'completed').length > 1" class="rating-info-tip">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                  <span>展示最高分评级结果</span>
                </div>
              </div>
            </template>
            <!-- 其他业务类型：保持原有展示 -->
            <template v-else>
              <div class="token-info-block" :class="sidebarIconClass">
                <div class="token-icon-wrap">
                  <svg v-if="isInsurance" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 8v4l3 3"/></svg>
                  <svg v-else-if="isTrust" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  <svg v-else-if="isTableEntry" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                </div>
                <span class="token-id">{{ sidebarMainLabel }}</span>
              </div>
              <div class="sidebar-fields">
                <div class="sidebar-field" v-for="field in sidebarFields" :key="field.label">
                  <span class="s-label">{{ field.label }}</span>
                  <span class="s-value" :class="{ primary: field.primary }">{{ field.value }}</span>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </template>

    <!-- 评级机构选择弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showRatingAgencyModal" class="modal-mask" @click.self="showRatingAgencyModal = false">
          <Transition name="modal-pop" appear>
            <div class="modal-box provider-modal-box" v-if="showRatingAgencyModal">
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">选择评级机构（支持多选）</h3>
                </div>
                <button class="modal-close" @click="showRatingAgencyModal = false" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <div class="modal-form">
                <h4 class="provider-list-title">选择评级机构</h4>
                <div class="provider-list">
                  <div v-for="agency in ratingAgencies" :key="agency.id"
                       :class="['provider-item', { selected: selectedAgencyIds.includes(agency.id), 'already-added': getExistingAgencyIds().includes(agency.id) && !selectedAgencyIds.includes(agency.id) }]"
                       @click="toggleAgencySelection(agency.id)">
                    <div :class="['provider-checkbox', { checked: selectedAgencyIds.includes(agency.id) }]">
                      <svg v-if="selectedAgencyIds.includes(agency.id)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div class="provider-avatar">{{ agency.logo }}</div>
                    <div class="provider-info">
                      <span class="provider-name">{{ agency.name }}<span v-if="agency.isDemo" class="demo-badge">演示</span></span>
                      <div class="provider-meta">
                        <span class="provider-rating"><svg class="star-icon-sm" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> {{ agency.rating }}</span>
                        <span class="provider-projects">已完成 {{ agency.completedProjects }} 个项目</span>
                      </div>
                    </div>
                    <div class="provider-price">评级费用：{{ agency.priceRange }}</div>
                    <span v-if="getExistingAgencyIds().includes(agency.id) && !selectedAgencyIds.includes(agency.id)" class="already-added-tag">已添加</span>
                  </div>
                </div>
              </div>
              <div class="modal-foot">
                <span class="selected-count" v-if="selectedAgencyIds.length > 0">已选 {{ selectedAgencyIds.length }} 个机构</span>
                <span class="selected-count" v-else style="color: #9CA3AF;">请选择评级机构</span>
                <div class="modal-foot-actions">
                  <button class="btn-cancel" @click="showRatingAgencyModal = false">取消</button>
                  <button class="btn-submit" @click="confirmRatingAgencySelection" :disabled="selectedAgencyIds.length === 0">确认提交</button>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 材料预览弹窗（核心报告 PDF 等） -->
    <ReportViewModal
      v-model:visible="materialPreviewVisible"
      :title="materialPreviewTitle"
      :files="materialPreviewFiles"
    />

    <!-- 权属证书预览 -->
    <ReportViewModal
      v-model:visible="showCertPreviewModal"
      title="数据资产权属证书"
      preview-type="css"
      :html-content="certHtmlContent"
      :files="certFiles"
      @download="downloadCert"
    />

    <!-- 权属材料图片预览弹窗 -->
    <ReportViewModal
      v-model:visible="imagePreviewVisible"
      :title="imagePreviewTitle"
      :files="imagePreviewFiles"
    />

    <!-- 评级报告弹窗 -->
    <ReportViewModal
      v-model:visible="showRatingReportModal"
      :title="reportModalTitle"
      :files="ratingAttachments"
    />

    <!-- 保险授信保单弹窗 -->
    <ReportViewModal
      v-model:visible="showInsurancePolicyModal"
      title="保险授信保单"
      :files="insurancePolicyAttachments"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { StageCards, DetailPageHeader } from '@/components/common'
import ReportViewModal from '@/components/common/ReportViewModal.vue'
import { DataFlowService } from '@/services/dataFlowService'

const route = useRoute()
const router = useRouter()

// 获取父组件提供的标题设置方法
const setPageTitle = inject('setPageTitle', null)

const isLoading = ref(true)
const selectedStepIndex = ref(0)

// ========== 资产评级相关数据 ==========
// 评级机构列表（国内持牌评级公司）
const ratingAgencies = ref([
  { id: 'monijigou', name: '模拟评级机构', logo: 'test', rating: 5.0, completedProjects: 580, priceRange: '免费', isDemo: true },
  { id: 'lianzixin', name: '联合资信', logo: '联', rating: 4.8, completedProjects: 580, priceRange: '10-20万', isDemo: false },
  { id: 'zhongchengxin', name: '中诚信', logo: '诚', rating: 4.9, completedProjects: 720, priceRange: '12-25万', isDemo: false },
  { id: 'dongfangjincheng', name: '东方金诚', logo: '东', rating: 4.7, completedProjects: 450, priceRange: '8-18万', isDemo: false }
])

// 已选评级机构列表（存储到currentItem中）
const ratingProviders = computed(() => currentItem.value?.ratingProviders || [])

// 评级报告弹窗
const showRatingReportModal = ref(false)
const reportModalTitle = ref('评级报告书')
const ratingAttachments = ref([])

// 核心报告
const coreReportMaterials = ref([
  { id: 'fin-audit', name: '财务审计报告', hasFile: true, issuer: '德勤会计师事务所', issueDate: '2024-03-15', reportId: 'RPT-FIN-2024-001', url: '/pdf/数据资产财务审计报告.pdf', previewType: 'pdf' },
  { id: 'compliance-audit', name: '合规审计报告', hasFile: true, issuer: '毕马威会计师事务所', issueDate: '2024-03-10', reportId: 'RPT-COM-2024-002', url: '/pdf/数据资产合规审计报告.pdf', previewType: 'pdf' },
  { id: 'security-audit', name: '安全审计报告', hasFile: true, issuer: '安永信息技术', issueDate: '2024-03-18', reportId: 'RPT-SEC-2024-004', url: '/pdf/数据资产安全审计报告.pdf', previewType: 'pdf' },
  { id: 'asset-eval', name: '数据资产评估报告', hasFile: true, issuer: '中诚信评估', issueDate: '2024-03-12', reportId: 'RPT-EVAL-2024-003', url: '/pdf/数据资产评估报告.pdf', previewType: 'pdf' }
])

// 权属材料
const ownershipMaterials = ref([
  { id: 'ownership-cert', name: '数据资产权属证明', hasFile: true, issuer: '智元数联', issueDate: '2024-03-08', reportId: 'OWN-2024-001', url: '', previewType: 'certificate', thumbnail: '/images/ylzs.png' },
  { id: 'register-cert', name: '数据资产登记凭证', hasFile: true, issuer: '上海数据交易所', issueDate: '2024-03-06', reportId: 'REG-2024-001', url: '/images/djzs.png', previewType: 'image' },
  { id: 'listing-cert', name: '交易所挂牌证明', hasFile: true, issuer: '上海数据交易所', issueDate: '2024-03-05', reportId: 'LST-2024-001', url: '/images/gpzs.png', previewType: 'image' }
])

// 检查评级材料是否齐全（核心报告+权属材料全部已提交）
const isRatingMaterialComplete = computed(() => {
  const allCoreSubmitted = coreReportMaterials.value.every(m => m.hasFile)
  const allOwnershipSubmitted = ownershipMaterials.value.every(m => m.hasFile)
  return allCoreSubmitted && allOwnershipSubmitted
})

// ========== 数据加载 ==========
const currentItem = ref(null)
const STORAGE_KEY = 'tds_finance_items'

// 处理 allData 中的 id 前缀（如 'pr-1', 'r-2', 't-3', 'f-1', 'tr-1', 'i-1', 'fa-xxx'）
const normalizeId = (id) => {
  const s = String(id)
  return s.replace(/^(pr-|r-|t-|f-|tr-|i-|fa-)/, '')
}

const loadItemData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const items = JSON.parse(saved)
      const id = normalizeId(route.params.id)
      const type = route.query.type
      return items.find(p => String(p.id) === id && (!type || p.businessType === type))
    }
  } catch (e) {
    console.warn('加载金融资产数据失败:', e)
  }
  return null
}

// Mock 数据
const defaultItems = [
  // 已评级数据（BBB级）
  {
    id: 7, businessType: '资产评级', assetName: '零售电商-用户行为分析', assetId: 'P20240005',
    category: '商业数据', ratingLevel: 'BBB', ratingScore: 70, ratingAgency: '联合资信',
    valuation: '3000万', ratingDate: '2024-04-08', status: '已评级',
    source: '上海数据交易所', processingMethod: '脱敏聚合',
    ratingOutlook: '稳定', riskLevel: '中低风险', validUntil: '1年',
    marketLiquidity: '一般', dataCompleteness: '85%',
    description: '基于用户浏览、购买、评价等行为数据构建的用户画像产品',
    dataSize: '1500万条', dataQuality: '优秀', complianceStatus: '已通过合规审查',
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'BBB', ratingScore: 70, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 16, security: 15, quality: 14, value: 13, ownership: 8 } }
    ],
    radarScores: { compliance: 16, security: 15, quality: 14, value: 13, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 70, creditAmount: '3000万', evalDate: '2024-04-06'
  },
  {
    id: 2, businessType: '待评级', assetName: '物流运输-轨迹数据产品', assetId: 'P20240006',
    category: '物流数据', valuation: '4500万', source: '北京国际大数据交易所',
    applyDate: '2024-03-28', status: '待评级', processingMethod: '实时采集',
    description: '全国物流运输车辆轨迹实时数据，支持路径优化分析',
    dataSize: '800万条/日', dataQuality: '良好', complianceStatus: '已通过合规审查',
    flowSteps: [
      { title: '资产评级', state: 'pending' },
      { title: '评级结果', state: 'pending' },
      { title: '金融应用', state: 'pending' }
    ]
  },
  {
    id: 3, businessType: '待评级', assetName: '农业科技-土壤检测数据', assetId: 'P20240007',
    category: '农业数据', valuation: '1800万', source: '深圳数据交易所',
    applyDate: '2024-04-01', status: '待评级', processingMethod: '采样检测',
    description: '覆盖主要农业产区的土壤养分、酸碱度等检测数据',
    dataSize: '50万条', dataQuality: '优秀', complianceStatus: '合规审查中',
    flowSteps: [
      { title: '资产评级', state: 'pending' },
      { title: '评级结果', state: 'pending' },
      { title: '金融应用', state: 'pending' }
    ]
  },
  // 已评级数据（BBB级，可进入金融应用）
  {
    id: 6, businessType: '资产评级', assetName: '智能制造-产线监控数据', assetId: 'P20240008',
    category: '工业数据', ratingLevel: 'BBB', ratingScore: 72, ratingAgency: '东方金诚',
    valuation: '4000万', ratingDate: '2024-04-10', status: '已评级',
    source: '广州数据交易所', processingMethod: '传感器采集',
    ratingOutlook: '稳定', riskLevel: '中低风险', validUntil: '1年',
    marketLiquidity: '一般', dataCompleteness: '85%',
    description: '工业产线设备运行监控数据，支持预测性维护',
    dataSize: '2000万条', dataQuality: '良好', complianceStatus: '已通过合规审查',
    ratingProviders: [
      { id: 'dongfangjincheng', name: '东方金诚', status: 'completed', ratingLevel: 'BBB', ratingScore: 72, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 } }
    ],
    radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 72, creditAmount: '4000万', evalDate: '2024-04-08'
  },
  // 资产评级数据
  {
    id: 1, businessType: '资产评级', assetName: '华东能源-电力消费数据产品', assetId: 'P20240001',
    category: '能源数据', ratingLevel: 'AAA', ratingScore: 92, ratingAgency: '中诚信国际',
    valuation: '5000万', ratingDate: '2024-02-20', status: '已评级',
    source: '上海数据交易所', processingMethod: '脱敏聚合',
    ratingOutlook: '稳定', riskLevel: '低风险', validUntil: '1年',
    marketLiquidity: '优秀', dataCompleteness: '95%',
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 92, creditAmount: '5000万', evalDate: '2024-02-18'
  },
  {
    id: 2, businessType: '资产评级', assetName: '医疗健康-患者画像数据', assetId: 'P20240003',
    category: '医疗数据', ratingLevel: 'AA', ratingScore: 85, ratingAgency: '联合资信',
    valuation: '1.2亿', ratingDate: '2024-03-10', status: '已评级',
    source: '北京国际大数据交易所', processingMethod: '匿名化处理',
    ratingOutlook: '正面', riskLevel: '中低风险', validUntil: '1年',
    marketLiquidity: '良好', dataCompleteness: '92%',
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 85, creditAmount: '1.2亿', evalDate: '2024-03-08'
  },
  {
    id: 3, businessType: '资产评级', assetName: '智慧城市-交通流量数据', assetId: 'P20240002',
    category: '交通数据', ratingLevel: 'A', ratingScore: 78, ratingAgency: '中诚信国际',
    valuation: '8000万', ratingDate: '2024-03-15', status: '已评级',
    source: '深圳数据交易所', processingMethod: '实时采集',
    ratingOutlook: '稳定', riskLevel: '低风险', validUntil: '1年',
    marketLiquidity: '良好', dataCompleteness: '88%',
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'A', ratingScore: 78, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 19, security: 18, quality: 15, value: 14, ownership: 8 } },
      { id: 'dongfangjincheng', name: '东方金诚', status: 'completed', ratingLevel: 'A', ratingScore: 76, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 7 } },
      { id: 'dagong', name: '大公国际', status: 'processing' }
    ],
    radarScores: { compliance: 19, security: 18, quality: 15, value: 14, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 78, creditAmount: '8000万', evalDate: '2024-03-13'
  },
  {
    id: 4, businessType: '资产评级', assetName: '金融科技-消费信贷数据', assetId: 'P20240004',
    category: '金融数据', ratingLevel: 'BBB', ratingScore: 68, ratingAgency: '大公国际',
    valuation: '2亿', ratingDate: '2024-03-18', status: '已评级',
    source: '广州数据交易所', processingMethod: '脱敏聚合',
    ratingOutlook: '负面', riskLevel: '中等风险', validUntil: '1年',
    marketLiquidity: '一般', dataCompleteness: '82%',
    ratingProviders: [
      { id: 'dagong', name: '大公国际', status: 'completed', ratingLevel: 'BBB', ratingScore: 68, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 } }
    ],
    radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 68, creditAmount: '2亿', evalDate: '2024-03-16'
  },
  // ========== 金融化应用数据（独立资产，与资产评级不重叠） ==========
  // 入表数据
  {
    id: 1, businessType: '入表管理', name: '通信科技-5G基站运营数据', assetId: 'F20240001',
    tableType: '无形资产', amount: '6000万', reportType: '资产负债表',
    tableDate: '2024-03-15', status: '已入表',
    source: '上海数据交易所', processingMethod: '实时采集',
    ratingLevel: 'AAA', ratingAgency: '中诚信国际', ratingScore: 91,
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'AAA', ratingScore: 91, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 22, security: 21, quality: 18, value: 17, ownership: 10 } }
    ],
    radarScores: { compliance: 22, security: 21, quality: 18, value: 17, ownership: 10 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'completed' }
    ],
    creditScore: 91, creditAmount: '6000万', evalDate: '2024-03-14', rate: '-'
  },
  {
    id: 2, businessType: '入表管理', name: '教育培训-在线学习行为数据', assetId: 'F20240002',
    tableType: '数据资产', amount: '1.5亿', reportType: '利润表',
    tableDate: '2024-03-20', status: '审核中',
    source: '北京国际大数据交易所', processingMethod: '脱敏聚合',
    ratingLevel: 'AA', ratingAgency: '联合资信', ratingScore: 84,
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'AA', ratingScore: 84, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 20, security: 19, quality: 16, value: 16, ownership: 9 } }
    ],
    radarScores: { compliance: 20, security: 19, quality: 16, value: 16, ownership: 9 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 84, creditAmount: '1.5亿', evalDate: '2024-03-19', rate: '-'
  },
  {
    id: 3, businessType: '入表管理', name: '新能源-光伏发电监测数据', assetId: 'F20240003',
    tableType: '无形资产', amount: '9000万', reportType: '资产负债表',
    tableDate: '2024-02-28', status: '已入表',
    source: '深圳数据交易所', processingMethod: '传感器采集',
    ratingLevel: 'A', ratingAgency: '中诚信国际', ratingScore: 77,
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'A', ratingScore: 77, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 8 } }
    ],
    radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'completed' }
    ],
    creditScore: 77, creditAmount: '9000万', evalDate: '2024-02-20', rate: '-'
  },
  {
    id: 4, businessType: '入表管理', name: '房地产-商业地产交易数据', assetId: 'F20240004',
    tableType: '数据资产', amount: '3500万', reportType: '经营表',
    tableDate: '2024-03-25', status: '审核中',
    source: '上海数据交易所', processingMethod: '脱敏聚合',
    ratingLevel: 'BBB+', ratingAgency: '东方金诚', ratingScore: 73,
    ratingProviders: [
      { id: 'dongfangjincheng', name: '东方金诚', status: 'completed', ratingLevel: 'BBB+', ratingScore: 73, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 } }
    ],
    radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 73, creditAmount: '3500万', evalDate: '2024-04-06', rate: '-'
  },
  {
    id: 5, businessType: '入表管理', name: '文旅消费-景区客流数据', assetId: 'F20240005',
    tableType: '数据资产', amount: '2800万', reportType: '资产负债表',
    tableDate: '2024-04-12', status: '审核中',
    source: '广州数据交易所', processingMethod: '实时采集',
    ratingLevel: 'BBB', ratingAgency: '联合资信', ratingScore: 69,
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'BBB', ratingScore: 69, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 } }
    ],
    radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 69, creditAmount: '2800万', evalDate: '2024-04-08', rate: '-'
  },
  {
    id: 6, businessType: '入表管理', name: '餐饮服务-食品安全检测数据', assetId: 'F20240006',
    tableType: '数据资产', amount: '1200万', reportType: '经营表',
    tableDate: '', status: '待提交',
    source: '深圳数据交易所', processingMethod: '采样检测',
    ratingLevel: 'BB',
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 52, creditAmount: '1200万', evalDate: '2024-04-01', rate: '-'
  },
  // 质押融资
  {
    id: 1, businessType: '质押融资', assetName: '通信科技-5G基站运营数据',
    amount: '4200万', valuation: '6000万', pledgeRate: '70%', term: '12个月',
    rate: '4.5%', institution: '浦发银行', applyDate: '2024-03-10', status: '融资中',
    source: '上海数据交易所', processingMethod: '实时采集',
    ratingLevel: 'AAA', ratingAgency: '中诚信国际', ratingScore: 91,
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'AAA', ratingScore: 91, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 22, security: 21, quality: 18, value: 17, ownership: 10 } }
    ],
    radarScores: { compliance: 22, security: 21, quality: 18, value: 17, ownership: 10 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 91, creditAmount: '4200万', evalDate: '2024-03-08'
  },
  {
    id: 2, businessType: '质押融资', assetName: '教育培训-在线学习行为数据',
    amount: '9750万', valuation: '1.5亿', pledgeRate: '65%', term: '6个月',
    rate: '4.8%', institution: '招商银行', applyDate: '2024-03-15', status: '权利公示中',
    source: '北京国际大数据交易所', processingMethod: '脱敏聚合',
    ratingLevel: 'AA', ratingAgency: '联合资信', ratingScore: 84,
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'AA', ratingScore: 84, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 20, security: 19, quality: 16, value: 16, ownership: 9 } }
    ],
    radarScores: { compliance: 20, security: 19, quality: 16, value: 16, ownership: 9 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 84, creditAmount: '9750万', evalDate: '2024-03-12'
  },
  {
    id: 3, businessType: '质押融资', assetName: '新能源-光伏发电监测数据',
    amount: '5400万', valuation: '9000万', pledgeRate: '60%', term: '12个月',
    rate: '5.5%', institution: '兴业银行', applyDate: '2024-03-22', status: '审批中',
    source: '深圳数据交易所', processingMethod: '传感器采集',
    ratingLevel: 'A', ratingAgency: '中诚信国际', ratingScore: 77,
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'A', ratingScore: 77, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 8 } }
    ],
    radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 77, creditAmount: '5400万', evalDate: '2024-03-21'
  },
  {
    id: 5, businessType: '质押融资', assetName: '房地产-商业地产交易数据',
    amount: '1925万', valuation: '3500万', pledgeRate: '55%', term: '12个月',
    rate: '5.0%', institution: '建设银行', applyDate: '2024-03-25', status: '融资中',
    source: '上海数据交易所', processingMethod: '脱敏聚合',
    ratingLevel: 'BBB+', ratingAgency: '东方金诚', ratingScore: 73,
    ratingProviders: [
      { id: 'dongfangjincheng', name: '东方金诚', status: 'completed', ratingLevel: 'BBB+', ratingScore: 73, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 } }
    ],
    radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 73, creditAmount: '1925万', evalDate: '2024-03-23'
  },
  {
    id: 6, businessType: '质押融资', assetName: '文旅消费-景区客流数据',
    amount: '1400万', valuation: '2800万', pledgeRate: '50%', term: '18个月',
    rate: '5.5%', institution: '交通银行', applyDate: '2024-04-05', status: '审批中',
    source: '广州数据交易所', processingMethod: '实时采集',
    ratingLevel: 'BBB', ratingAgency: '联合资信', ratingScore: 69,
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'BBB', ratingScore: 69, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 } }
    ],
    radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 69, creditAmount: '1400万', evalDate: '2024-04-03'
  },
  // 信托
  {
    id: 1, businessType: '信托服务', planName: '通信数据收益权信托计划001',
    assetName: '通信科技-5G基站运营数据',
    trustee: '中信信托', scale: '6000万', assets: '3个资产包', term: '24个月',
    progress: 45, createDate: '2023-06-15', status: '运行中',
    source: '上海数据交易所', processingMethod: '实时采集',
    ratingLevel: 'AAA', ratingAgency: '中诚信国际', ratingScore: 91,
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'AAA', ratingScore: 91, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 22, security: 21, quality: 18, value: 17, ownership: 10 } }
    ],
    radarScores: { compliance: 22, security: 21, quality: 18, value: 17, ownership: 10 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'completed' }
    ],
    creditScore: 90, creditAmount: '6000万', evalDate: '2023-06-10', institution: '中信信托'
  },
  {
    id: 2, businessType: '信托服务', planName: '教育数据保全信托计划002',
    assetName: '教育培训-在线学习行为数据',
    trustee: '平安信托', scale: '1.5亿', assets: '2个资产包', term: '12个月',
    progress: 0, createDate: '2024-03-20', status: '筹备中',
    source: '北京国际大数据交易所', processingMethod: '脱敏聚合',
    ratingLevel: 'AA', ratingAgency: '联合资信', ratingScore: 84,
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'AA', ratingScore: 84, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 20, security: 19, quality: 16, value: 16, ownership: 9 } }
    ],
    radarScores: { compliance: 20, security: 19, quality: 16, value: 16, ownership: 9 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 82, creditAmount: '1.5亿', evalDate: '2024-03-18', institution: '平安信托'
  },
  {
    id: 4, businessType: '信托服务', planName: '新能源数据信托计划004',
    assetName: '新能源-光伏发电监测数据',
    trustee: '华润信托', scale: '9000万', assets: '2个资产包', term: '18个月',
    progress: 0, createDate: '2024-04-01', status: '筹备中',
    source: '深圳数据交易所', processingMethod: '传感器采集',
    ratingLevel: 'A', ratingAgency: '中诚信国际', ratingScore: 77,
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'A', ratingScore: 77, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 8 } }
    ],
    radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 76, creditAmount: '9000万', evalDate: '2024-03-28', institution: '华润信托'
  },
  {
    id: 5, businessType: '信托服务', planName: '房地产数据信托计划005',
    assetName: '房地产-商业地产交易数据',
    trustee: '外贸信托', scale: '3500万', assets: '1个资产包', term: '12个月',
    progress: 0, createDate: '2024-04-08', status: '筹备中',
    source: '上海数据交易所', processingMethod: '脱敏聚合',
    ratingLevel: 'BBB+', ratingAgency: '东方金诚', ratingScore: 73,
    ratingProviders: [
      { id: 'dongfangjincheng', name: '东方金诚', status: 'completed', ratingLevel: 'BBB+', ratingScore: 73, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 } }
    ],
    radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 72, creditAmount: '3500万', evalDate: '2024-04-06', institution: '外贸信托'
  },
  {
    id: 6, businessType: '信托服务', planName: '文旅数据信托计划006',
    assetName: '文旅消费-景区客流数据',
    trustee: '中粮信托', scale: '2800万', assets: '1个资产包', term: '12个月',
    progress: 0, createDate: '2024-04-10', status: '筹备中',
    source: '广州数据交易所', processingMethod: '实时采集',
    ratingLevel: 'BBB', ratingAgency: '联合资信', ratingScore: 69,
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'BBB', ratingScore: 69, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 } }
    ],
    radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 69, creditAmount: '2800万', evalDate: '2024-04-08', institution: '中粮信托'
  },
  // 保险
  {
    id: 1, businessType: '保险授信', assetName: '通信科技-5G基站运营数据',
    insuranceType: '数据安全险', policyNo: 'DSI-2024-001',
    insurer: '太平洋保险', coverage: '6000万', premium: '18万/年',
    expireDate: '2025-03-15', status: '生效中',
    source: '上海数据交易所', processingMethod: '实时采集',
    ratingLevel: 'AAA', ratingAgency: '中诚信国际', ratingScore: 91,
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'AAA', ratingScore: 91, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 22, security: 21, quality: 18, value: 17, ownership: 10 } }
    ],
    radarScores: { compliance: 22, security: 21, quality: 18, value: 17, ownership: 10 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'completed' }
    ],
    creditScore: 88, creditAmount: '6000万', evalDate: '2024-03-12', institution: '太平洋保险'
  },
  {
    id: 2, businessType: '保险授信', assetName: '教育培训-在线学习行为数据',
    insuranceType: '数据泄露险', policyNo: 'DLI-2024-002',
    source: '北京国际大数据交易所', processingMethod: '脱敏聚合',
    insurer: '人保财险', coverage: '1.5亿', premium: '45万/年',
    expireDate: '2025-02-28', status: '生效中',
    ratingLevel: 'AA', ratingAgency: '联合资信', ratingScore: 84,
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'AA', ratingScore: 84, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 20, security: 19, quality: 16, value: 16, ownership: 9 } }
    ],
    radarScores: { compliance: 20, security: 19, quality: 16, value: 16, ownership: 9 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'completed' }
    ],
    creditScore: 80, creditAmount: '1.5亿', evalDate: '2024-02-25', institution: '人保财险'
  },
  {
    id: 4, businessType: '保险授信', assetName: '新能源-光伏发电监测数据',
    insuranceType: '数据安全险', policyNo: 'DSI-2024-003',
    source: '深圳数据交易所', processingMethod: '传感器采集',
    insurer: '中国人寿', coverage: '9000万', premium: '28万/年',
    expireDate: '2025-04-01', status: '生效中',
    ratingLevel: 'A', ratingAgency: '中诚信国际', ratingScore: 77,
    ratingProviders: [
      { id: 'zhongchengxin', name: '中诚信国际', status: 'completed', ratingLevel: 'A', ratingScore: 77, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 8 } }
    ],
    radarScores: { compliance: 18, security: 17, quality: 15, value: 14, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'completed' }
    ],
    creditScore: 76, creditAmount: '9000万', evalDate: '2024-03-28', institution: '中国人寿'
  },
  {
    id: 5, businessType: '保险授信', assetName: '房地产-商业地产交易数据',
    insuranceType: '数据价值险', policyNo: 'DVI-2024-005',
    source: '上海数据交易所', processingMethod: '脱敏聚合',
    insurer: '平安保险', coverage: '3500万', premium: '12万/年',
    expireDate: '2025-03-14', status: '生效中',
    ratingLevel: 'BBB+', ratingAgency: '东方金诚', ratingScore: 73,
    ratingProviders: [
      { id: 'dongfangjincheng', name: '东方金诚', status: 'completed', ratingLevel: 'BBB+', ratingScore: 73, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 } }
    ],
    radarScores: { compliance: 17, security: 16, quality: 14, value: 13, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'completed' }
    ],
    creditScore: 75, creditAmount: '3500万', evalDate: '2024-03-10', institution: '平安保险'
  },
  {
    id: 6, businessType: '保险授信', assetName: '文旅消费-景区客流数据',
    insuranceType: '数据泄露险', policyNo: 'DLI-2024-004',
    source: '广州数据交易所', processingMethod: '实时采集',
    insurer: '新华保险', coverage: '2800万', premium: '9万/年',
    expireDate: '2025-04-08', status: '生效中',
    ratingLevel: 'BBB', ratingAgency: '联合资信', ratingScore: 69,
    ratingProviders: [
      { id: 'lianzixin', name: '联合资信', status: 'completed', ratingLevel: 'BBB', ratingScore: 69, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规', radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 } }
    ],
    radarScores: { compliance: 16, security: 15, quality: 13, value: 12, ownership: 8 },
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'completed' }
    ],
    creditScore: 72, creditAmount: '2800万', evalDate: '2024-04-06', institution: '新华保险'
  },
  // ========== 餐饮服务-食品安全检测数据（BB评级，被拒绝场景） ==========
  // 质押融资（已拒绝）
  {
    id: 4, businessType: '质押融资', assetName: '餐饮服务-食品安全检测数据',
    amount: '0', valuation: '1200万', pledgeRate: '0%', term: '-',
    rate: '-', institution: '工商银行', applyDate: '2024-04-01', status: '已拒绝',
    rejectReason: '信用评级BB，未达到质押融资门槛（需BBB及以上）',
    ratingLevel: 'BB',
    source: '深圳数据交易所', processingMethod: '采样检测',
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 52, creditAmount: '0', evalDate: '2024-04-01'
  },
  // 信托服务（已拒绝）
  {
    id: 3, businessType: '信托服务', planName: '餐饮数据信托计划003',
    assetName: '餐饮服务-食品安全检测数据',
    trustee: '中融信托', scale: '1200万', assets: '1个资产包', term: '12个月',
    progress: 0, createDate: '2024-03-25', status: '已拒绝',
    rejectReason: '资产评级未达信托门槛（需BBB及以上）',
    ratingLevel: 'BB',
    source: '深圳数据交易所', processingMethod: '采样检测',
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 52, creditAmount: '0', evalDate: '2024-03-25', institution: '中融信托'
  },
  // 保险授信（已拒绝）
  {
    id: 3, businessType: '保险授信', assetName: '餐饮服务-食品安全检测数据',
    insuranceType: '数据价值险', policyNo: '-',
    source: '深圳数据交易所', processingMethod: '采样检测',
    insurer: '太平洋保险', coverage: '0', premium: '-',
    expireDate: '-', status: '已拒绝',
    rejectReason: '资产评级BB，不符合承保条件（需BBB及以上）',
    ratingLevel: 'BB',
    flowSteps: [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ],
    creditScore: 52, creditAmount: '0', evalDate: '2024-04-01', institution: '太平洋保险'
  }
]

// 根据 financeStates 更新 item 的 status
const updateItemStatusFromFinanceStates = (item, financeType, fs) => {
  if (!item || !financeType || !fs || !fs[financeType]) return
  const fState = fs[financeType]
  if (fState.completed) {
    if (financeType === '入表管理') item.status = '已入表'
    else if (financeType === '质押融资') item.status = '已还款'
    else if (financeType === '信托服务') item.status = '运行中'
    else if (financeType === '保险授信') item.status = '生效中'
  } else if (fState.state === 'processing') {
    if (financeType === '入表管理') item.status = '审核中'
    else if (financeType === '质押融资') item.status = '审批中'
    else if (financeType === '信托服务') item.status = '筹备中'
    else if (financeType === '保险授信') item.status = '已到期'
  }
}

const saveItemData = () => {
  // 同步保存金融化状态到 Dexie DB
  saveFinanceToDB()
}

// 保存金融化应用状态到 Dexie DB
// 将 financeStates reactive 对象深拷贝为可序列化的普通对象
const serializeFinanceStates = () => {
  return JSON.parse(JSON.stringify(financeStates))
}

const saveFinanceToDB = async () => {
  const item = currentItem.value
  if (!item) return
  const dbId = Number(item.id)
  if (isNaN(dbId)) return // 非DB数据（mock数据）不保存
  try {
    const serializedFlowSteps = item.flowSteps
      ? JSON.parse(JSON.stringify(item.flowSteps))
      : [
        { title: '资产评级', state: 'pending' },
        { title: '评级结果', state: 'pending' },
        { title: '金融应用', state: 'pending' }
      ]
    await DataFlowService.updateSodaAsset(dbId, {
      financeStates: serializeFinanceStates(),
      flowSteps: serializedFlowSteps
    })
  } catch (e) {
    console.warn('[SODA金融化] 保存金融化状态到DB失败:', e)
  }
}

// ========== 根据 status 推断 flowSteps ==========
const INVESTMENT_GRADES = ['AAA', 'AA', 'A', 'BBB']

const isInvestmentGrade = computed(() => {
  const level = currentItem.value?.ratingLevel
  return !!level && INVESTMENT_GRADES.includes(level)
})

const inferFlowSteps = (item) => {
  const s = item.status
  const bt = item.businessType
  if (bt === '待评级') {
    if (s === '评级中') {
      return [
        { title: '资产评级', state: 'active' },
        { title: '评级结果', state: 'active' },
        { title: '金融应用', state: 'pending' }
      ]
    }
    return [
      { title: '资产评级', state: 'pending' },
      { title: '评级结果', state: 'pending' },
      { title: '金融应用', state: 'pending' }
    ]
  }
  if (bt === '资产评级') {
    if (s === '已评级') {
      // BB/B评级 → 金融应用不支持
      const level = item.ratingLevel
      const isUnsupported = level && !INVESTMENT_GRADES.includes(level)
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: isUnsupported ? 'unsupported' : 'active' }
      ]
    }
    return [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'active' },
      { title: '金融应用', state: 'pending' }
    ]
  }
  if (bt === '入表管理') {
    if (s === '已入表') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'completed' }
      ]
    }
    if (s === '审核中') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'active' }
      ]
    }
    return [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ]
  }
  if (bt === '质押融资') {
    if (s === '已还款') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'completed' }
      ]
    }
    if (s === '融资中' || s === '审批中') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'active' }
      ]
    }
    if (s === '已拒绝') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'active' }
      ]
    }
    return [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ]
  }
  if (bt === '信托服务') {
    if (s === '运行中') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'completed' }
      ]
    }
    if (s === '已拒绝') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'active' }
      ]
    }
    return [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ]
  }
  if (bt === '保险授信') {
    if (s === '已拒绝') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'active' }
      ]
    }
    if (s === '生效中') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'completed' }
      ]
    }
    if (s === '已到期') {
      return [
        { title: '资产评级', state: 'completed' },
        { title: '评级结果', state: 'completed' },
        { title: '金融应用', state: 'active' }
      ]
    }
    return [
      { title: '资产评级', state: 'completed' },
      { title: '评级结果', state: 'completed' },
      { title: '金融应用', state: 'active' }
    ]
  }
  return [
    { title: '资产评级', state: 'pending' },
    { title: '评级结果', state: 'pending' },
    { title: '金融应用', state: 'pending' }
  ]
}

// ========== 初始化 ==========
onMounted(async () => {
  const id = normalizeId(route.params.id)
  const type = route.query.type
  let item = defaultItems.find(p => String(p.id) === id && (!type || p.businessType === type))

  // 从 DB 加载 financeStates 和 flowSteps（用于自建资产的金融化状态恢复）
  const dbId = Number(id)
  if (!isNaN(dbId)) {
    try {
      const dbAsset = await DataFlowService.getSodaAsset(dbId)
      if (dbAsset) {
        if (dbAsset.financeStates) {
          item = item || {}
          item.financeStates = dbAsset.financeStates
          const financeType = type || item.businessType
          updateItemStatusFromFinanceStates(item, financeType, dbAsset.financeStates)
        }
        if (dbAsset.flowSteps) {
          item = item || {}
          item.flowSteps = dbAsset.flowSteps
        }
      }
    } catch (e) {
      console.warn('[SODA金融化] 从DB加载金融化状态失败:', e)
    }
  }
  if (item && !item.flowSteps) {
    const defaultItem = defaultItems.find(p => String(p.id) === id && (!type || p.businessType === type))
    if (defaultItem?.flowSteps) {
      item.flowSteps = defaultItem.flowSteps
    } else {
      item.flowSteps = inferFlowSteps(item)
    }
  }
  currentItem.value = item || null
  isLoading.value = false

  // 自动选中当前阶段
  if (item?.flowSteps) {
    const activeIdx = item.flowSteps.findIndex(s => s.state === 'active')
    if (activeIdx >= 0) selectedStepIndex.value = activeIdx
    else {
      const lastCompleted = item.flowSteps.map((s, i) => s.state === 'completed' ? i : -1).filter(i => i >= 0)
      selectedStepIndex.value = lastCompleted.length > 0 ? lastCompleted[lastCompleted.length - 1] : 0
    }
  }

  // 修正：资产评级类型的已评级数据，默认选中评级结果TAB（index=1），而非金融应用TAB
  // 同时修正BB/B评级的金融应用状态为unsupported
  if (item && item.businessType === '资产评级' && item.status === '已评级' && item.flowSteps) {
    selectedStepIndex.value = 1
    const level = item.ratingLevel
    const isUnsupported = level && !INVESTMENT_GRADES.includes(level)
    if (isUnsupported && item.flowSteps[2] && item.flowSteps[2].state !== 'unsupported') {
      item.flowSteps[2] = { title: '金融应用', state: 'unsupported' }
    }
  }

  // 初始化资产评级机构状态
  if (item?.flowSteps?.[0]?.state === 'active' || item?.flowSteps?.[0]?.state === 'completed') {
    if (!item.ratingProviders || item.ratingProviders.length === 0) {
      // 从旧数据迁移或初始化
      if (item.ratingAgency) {
        // 有评级机构名称的情况（已评级数据）
        item.ratingProviders = [
          { id: 'tds-rating', name: item.ratingAgency, status: 'completed', reportId: 'RPT-' + Date.now() + '-tds-rating', isDemo: true, ratingLevel: item.ratingLevel, ratingScore: item.ratingScore, ratingMethod: '数据资产信用评级方法', ratingBasis: '《数据资产评估指导意见》及相关法规' }
        ]
      } else {
        // 默认初始化为空
        item.ratingProviders = []
      }
    }
  }

  // 评级结果阶段如果有完成的机构，自动标记为completed
  if (item?.flowSteps?.[1]?.state === 'active') {
    const hasCompleted = (item.ratingProviders || []).some(p => p.status === 'completed')
    if (hasCompleted) {
      item.flowSteps[1] = { title: '评级结果', state: 'completed' }
    }
  }

  // 初始化金融应用tab：如果type是金融资产类型，默认选中该tab
  const financeTypes = ['入表管理', '质押融资', '信托服务', '保险授信']
  if (type && financeTypes.includes(type)) {
    activeFinanceType.value = type
  }

  // 根据实际数据初始化金融状态
  initFinanceStates()

  // 从 defaultItems 加载同一资产在各业务类型的机构信息
  const assetName = item?.assetName || item?.name || item?.planName
  if (assetName) {
    // 质押融资机构
    const pledgeItem = defaultItems.find(p => p.businessType === '质押融资' && (p.assetName === assetName || p.name === assetName))
    if (pledgeItem && pledgeItem.institution) {
      const found = pledgeAgencies.find(a => a.name === pledgeItem.institution)
      pledgeAgency.value = found || { id: 'custom', name: pledgeItem.institution, logo: '', logoType: 'text', desc: '', rating: 0, servedCompanies: 0 }
      pledgeAmount.value = String(pledgeItem.valuation || pledgeItem.amount || '').replace(/[^0-9.]/g, '')
    }
    // 信托机构
    const trustItem = defaultItems.find(p => p.businessType === '信托服务' && (p.assetName === assetName || p.planName === assetName))
    if (trustItem && trustItem.trustee) {
      const found = trustAgencies.find(a => a.name === trustItem.trustee)
      trustAgency.value = found || { id: 'custom', name: trustItem.trustee, logo: '', logoType: 'text', desc: '', rating: 0, servedCompanies: 0 }
      if (trustItem.status === '筹备中') trustSignState.value = 'approved'
    }
    // 保险机构
    const insuranceItem = defaultItems.find(p => p.businessType === '保险授信' && (p.assetName === assetName))
    if (insuranceItem && insuranceItem.insurer) {
      const found = insuranceAgencies.find(a => a.name === insuranceItem.insurer)
      insuranceAgency.value = found || { id: 'custom', name: insuranceItem.insurer, logo: '', logoType: 'text', desc: '', rating: 0, servedCompanies: 0 }
      if (insuranceItem.status === '生效中') insuranceSignState.value = 'approved'
    }
  }

  // 初始化核心报告：待评级资产无数据资产评估报告
  if (item?.businessType === '待评级') {
    const evalReport = coreReportMaterials.value.find(m => m.id === 'asset-eval')
    if (evalReport) evalReport.hasFile = false
  }
})

// 页面卸载时保存金融化状态到数据库
onUnmounted(() => {
  const item = currentItem.value
  if (!item) return

  // 同步 financeStates 到 currentItem
  item.financeStates = serializeFinanceStates()

  // 同步更新 currentItem 的 status 为当前金融化类型的最新状态
  const financeType = item.businessType || route.query.type
  updateItemStatusFromFinanceStates(item, financeType, financeStates)

  // 同步更新 flowSteps 到 currentItem（深拷贝，避免 reactive 代理对象导致 DB 序列化失败）
  if (item.flowSteps && flowSteps.value) {
    item.flowSteps = JSON.parse(JSON.stringify(flowSteps.value))
  }

  // 保存到 Dexie 数据库
  saveFinanceToDB()
})

watch(() => route.params.id, async (newId) => {
  if (newId) {
    isLoading.value = true
    const id = normalizeId(newId)
    const type = route.query.type
    let item = defaultItems.find(p => String(p.id) === id && (!type || p.businessType === type))

    // 从 DB 加载 financeStates 和 flowSteps
    const dbId = Number(id)
    if (!isNaN(dbId)) {
      try {
        const dbAsset = await DataFlowService.getSodaAsset(dbId)
        if (dbAsset) {
          if (dbAsset.financeStates) {
            item = item || {}
            item.financeStates = dbAsset.financeStates
            const financeType = type || item.businessType
            updateItemStatusFromFinanceStates(item, financeType, dbAsset.financeStates)
          }
          if (dbAsset.flowSteps) {
            item = item || {}
            item.flowSteps = dbAsset.flowSteps
          }
        }
      } catch (e) {
        console.warn('[SODA金融化] 从DB加载金融化状态失败:', e)
      }
    }

    // 如果缺少 flowSteps，从 defaultItems 补充
    if (item && !item.flowSteps) {
      const defaultItem = defaultItems.find(p => String(p.id) === id && (!type || p.businessType === type))
      if (defaultItem?.flowSteps) {
        item.flowSteps = defaultItem.flowSteps
      } else {
        item.flowSteps = inferFlowSteps(item)
      }
    }
    currentItem.value = item || null
    selectedStepIndex.value = 0

    // 初始化金融应用状态（从 DB 恢复）
    const financeTypes = ['入表管理', '质押融资', '信托服务', '保险授信']
    const routeType = route.query.type
    if (routeType && financeTypes.includes(routeType)) {
      activeFinanceType.value = routeType
    }
    initFinanceStates()

    // 修正：资产评级类型的已评级数据，默认选中评级结果TAB（index=1）
    // 同时修正BB/B评级的金融应用状态为unsupported
    if (item && item.businessType === '资产评级' && item.status === '已评级') {
      selectedStepIndex.value = 1
      const level = item.ratingLevel
      const isUnsupported = level && !INVESTMENT_GRADES.includes(level)
      if (isUnsupported && item.flowSteps && item.flowSteps[2] && item.flowSteps[2].state !== 'unsupported') {
        item.flowSteps[2] = { title: '金融应用', state: 'unsupported' }
      }
    }

    // 重新初始化核心报告
    const evalReport = coreReportMaterials.value.find(m => m.id === 'asset-eval')
    if (evalReport) evalReport.hasFile = item?.businessType !== '待评级'

    // 动态设置顶部标题为资产名称
    if (setPageTitle) {
      const itemName = item?.name || item?.assetName || item?.planName || '金融产品详情'
      setPageTitle(itemName)
    }

    setTimeout(() => { isLoading.value = false }, 100)
  }
})

// ========== 计算属性 ==========
const flowSteps = computed(() => currentItem.value?.flowSteps || [])

const isInsurance = computed(() => currentItem.value?.businessType === '保险授信')
const isTrust = computed(() => currentItem.value?.businessType === '信托服务')
const isTableEntry = computed(() => currentItem.value?.businessType === '入表管理')
const isPendingRating = computed(() => currentItem.value?.businessType === '待评级')
const isRating = computed(() => currentItem.value?.businessType === '资产评级')

// 详情页头部元信息
const headerMetaItems = computed(() => {
  const item = currentItem.value
  if (!item) return []
  return [
    { value: item.id ? '#' + item.id : '', icon: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>' },
    { value: item.assetId },
    { value: item.businessType },
    { value: item.institution }
  ].filter(m => m.value)
})

const infoList = computed(() => {
  if (!currentItem.value) return []
  const item = currentItem.value
  if (isPendingRating.value) {
    return [
      { label: '资产类别', value: item.category || '-' },
      { label: '资产估值', value: item.valuation || '-', class: 'primary' },
      { label: '数据规模', value: item.dataSize || '-' },
      { label: '数据质量', value: item.dataQuality || '-' },
      { label: '挂牌交易所', value: item.source || '-' },
      { label: '申请时间', value: item.applyDate || '-' }
    ]
  }
  if (isRating.value) {
    return [
      { label: '评级等级', value: item.ratingLevel || '-', class: 'primary' },
      { label: '信用评分', value: item.ratingScore || '-' },
      { label: '评级机构', value: item.ratingAgency || '-' },
      { label: '资产估值', value: item.valuation || '-' },
      { label: '评级日期', value: item.ratingDate || '-' },
      { label: '当前状态', value: item.status || '-' }
    ]
  }
  if (isInsurance.value) {
    return [
      { label: '保单编号', value: item.policyNo || '-' },
      { label: '保险类型', value: item.insuranceType || '-' },
      { label: '保障金额', value: item.coverage || '-', class: 'primary' },
      { label: '年保费', value: item.premium || '-' },
      { label: '保险公司', value: item.insurer || '-' },
      { label: '到期时间', value: item.expireDate || '-' }
    ]
  }
  if (isTrust.value) {
    return [
      { label: '信托规模', value: item.scale || '-', class: 'primary' },
      { label: '入池资产', value: item.assets || '-' },
      { label: '信托期限', value: item.term || '-' },
      { label: '受托人', value: item.trustee || '-' },
      { label: '运行进度', value: (item.progress || 0) + '%' },
      { label: '成立时间', value: item.createDate || '-' }
    ]
  }
  if (isTableEntry.value) {
    return [
      { label: '入表类型', value: item.tableType || '-' },
      { label: '入表金额', value: item.amount || '-', class: 'primary' },
      { label: '报表类型', value: item.reportType || '-' },
      { label: '资产ID', value: item.assetId || '-' },
      { label: '入表时间', value: item.tableDate || '-' },
      { label: '当前状态', value: item.status || '-' }
    ]
  }
  // 质押融资
  return [
    { label: '融资金额', value: item.amount || '-', class: 'primary' },
    { label: '质押估值', value: item.valuation || '-' },
    { label: '质押率', value: item.pledgeRate || '-' },
    { label: '融资期限', value: item.term || '-' },
    { label: '年利率', value: item.rate || '-' },
    { label: '放款机构', value: item.institution || '-' }
  ]
})

const sidebarMainLabel = computed(() => {
  const item = currentItem.value
  if (!item) return ''
  if (isPendingRating.value) {
    return sidebarRatingState.value === 'noRating' ? '暂无评级' : (sidebarBestRating.value?.ratingLevel || '待评级资产')
  }
  if (isRating.value) {
    return sidebarRatingState.value === 'noRating' ? '暂无评级' : (sidebarBestRating.value?.ratingLevel || '资产评级')
  }
  if (isInsurance.value) return item.insuranceType || '保险保单'
  if (isTrust.value) return item.trustee || '信托计划'
  if (isTableEntry.value) return item.tableType || '入表资产'
  return item.institution || '融资业务'
})

const sidebarIconClass = computed(() => {
  if (isPendingRating.value) return 'icon-pending'
  if (isRating.value) return 'icon-rating'
  if (isInsurance.value) return 'icon-insurance'
  if (isTrust.value) return 'icon-trust'
  if (isTableEntry.value) return 'icon-table'
  return 'icon-finance'
})

// 侧边栏评级状态：noRating(未评级) | hasRating(已评级)
const sidebarRatingState = computed(() => {
  if (!isPendingRating.value && !isRating.value) return null
  const results = allProviderResults.value.filter(p => p.status === 'completed')
  if (results.length === 0 && !currentItem.value?.ratingLevel) return 'noRating'
  return 'hasRating'
})

// 侧边栏最高分评级结果（多个时取最高分）
const sidebarBestRating = computed(() => {
  const results = allProviderResults.value.filter(p => p.status === 'completed')
  if (results.length === 0) {
    // 兼容旧数据
    if (currentItem.value?.ratingLevel) {
      return {
        providerName: currentItem.value.ratingAgency || '评级机构',
        ratingLevel: currentItem.value.ratingLevel,
        ratingScore: currentItem.value.ratingScore || 80,
        ratingDate: currentItem.value.ratingDate || '-'
      }
    }
    return null
  }
  if (results.length === 1) return results[0]
  // 多个取最高分
  return results.reduce((best, cur) => (cur.ratingScore > best.ratingScore ? cur : best), results[0])
})

const sidebarFields = computed(() => {
  const item = currentItem.value
  if (!item) return []
  const fields = []
  if (isPendingRating.value) {
    // 待评级时不再显示资产信息字段，由模板分状态处理
    return []
  } else if (isRating.value) {
    // 已评级时不再显示字段，由模板分状态处理
    return []
  } else if (isInsurance.value) {
    fields.push({ label: '保单编号', value: item.policyNo || '-' })
    fields.push({ label: '保障金额', value: item.coverage || '-', primary: true })
    fields.push({ label: '年保费', value: item.premium || '-' })
    fields.push({ label: '到期时间', value: item.expireDate || '-' })
  } else if (isTrust.value) {
    fields.push({ label: '信托规模', value: item.scale || '-', primary: true })
    fields.push({ label: '入池资产', value: item.assets || '-' })
    fields.push({ label: '运行进度', value: (item.progress || 0) + '%' })
    fields.push({ label: '成立时间', value: item.createDate || '-' })
  } else if (isTableEntry.value) {
    fields.push({ label: '入表金额', value: item.amount || '-', primary: true })
    fields.push({ label: '报表类型', value: item.reportType || '-' })
    fields.push({ label: '入表时间', value: item.tableDate || '-' })
  } else {
    fields.push({ label: '融资金额', value: item.amount || '-', primary: true })
    fields.push({ label: '质押率', value: item.pledgeRate || '-' })
    fields.push({ label: '年利率', value: item.rate || '-' })
    fields.push({ label: '融资期限', value: item.term || '-' })
  }
  return fields
})

const canContinueFlow = computed(() => {
  const s = currentItem.value?.status
  return s === '待评级' || s === '评级中' || s === '待提交' || s === '审核中' || s === '审批中' || s === '筹备中'
})

const continueFlowLabel = computed(() => {
  const s = currentItem.value?.status
  const steps = currentItem.value?.flowSteps || []
  if (steps[0]?.state === 'active' && allProvidersCompleted.value) return '完成资产评级'
  if (s === '待评级') return '发起评级'
  if (s === '评级中') return '继续评级'
  if (s === '待提交') return '提交申请'
  if (s === '审核中' || s === '审批中') return '继续评估'
  if (s === '筹备中') return '开始筹备'
  return ''
})

// ========== 状态显示 ==========
const getStatusType = (status) => {
  const typeMap = {
    '待评级': 'status-draft',
    '评级中': 'status-pending',
    '已评级': 'status-completed',
    '已入表': 'status-completed',
    '审核中': 'status-pending',
    '待提交': 'status-draft',
    '融资中': 'status-financing',
    '已还款': 'status-completed',
    '审批中': 'status-pending',
    '运行中': 'status-running',
    '筹备中': 'status-preparing',
    '生效中': 'status-active',
    '已到期': 'status-expired',
    '已拒绝': 'status-rejected'
  }
  return typeMap[status] || 'status-default'
}

const getStepStateLabel = (state) => {
  const labels = { completed: '已完成', active: '进行中', pending: '未开始', unsupported: '不支持' }
  return labels[state] || '未知'
}

// ========== 评级机构选择弹窗 ==========
const showRatingAgencyModal = ref(false)
const selectedAgencyIds = ref([])

// 获取已有机构ID列表
const getExistingAgencyIds = () => {
  return (currentItem.value?.ratingProviders || []).map(p => p.id)
}

// 打开评级机构选择弹窗
const openRatingAgencyModal = () => {
  // 校验：核心报告和权属材料必须全部提交
  if (!isRatingMaterialComplete.value) {
    ElMessage.warning('请补全评级资料后再选择评级机构')
    return
  }
  // 预选已有机构（追加场景）
  const existingIds = getExistingAgencyIds()
  selectedAgencyIds.value = [...existingIds]
  showRatingAgencyModal.value = true
}

// 切换机构选择
const toggleAgencySelection = (agencyId) => {
  const idx = selectedAgencyIds.value.indexOf(agencyId)
  if (idx >= 0) {
    selectedAgencyIds.value.splice(idx, 1)
  } else {
    selectedAgencyIds.value.push(agencyId)
  }
}

// 确认选择评级机构
const confirmRatingAgencySelection = () => {
  showRatingAgencyModal.value = false
  const selectedIds = [...selectedAgencyIds.value]
  if (selectedIds.length === 0) return

  if (!currentItem.value.ratingProviders) currentItem.value.ratingProviders = []

  // 选择机构后，将评级阶段设为进行中
  if (currentItem.value.flowSteps[0].state === 'pending') {
    currentItem.value.flowSteps[0] = { title: '资产评级', state: 'active' }
    currentItem.value.flowSteps[1] = { title: '评级结果', state: 'active' }
    currentItem.value.status = '评级中'
  }

  // 获取选中的机构详情
  const selectedProviders = ratingAgencies.value.filter(a => selectedIds.includes(a.id))

  // 找出新增的机构
  const newProviders = selectedProviders.filter(a => !currentItem.value.ratingProviders.find(ep => ep.id === a.id))
  // 找出被移除的机构
  const removedIds = currentItem.value.ratingProviders.filter(ep => !selectedIds.includes(ep.id)).map(ep => ep.id)
  // 移除被取消选择的机构
  currentItem.value.ratingProviders = currentItem.value.ratingProviders.filter(ep => !removedIds.includes(ep.id))

  newProviders.forEach(agency => {
    currentItem.value.ratingProviders.push({
      id: agency.id,
      name: agency.name,
      status: 'processing',
      reportId: null,
      isDemo: agency.isDemo || false
    })
  })

  saveItemData()

  if (newProviders.length > 0) {
    const providerNames = newProviders.map(p => p.name).join('、')
    ElMessage.info(`已向 ${providerNames} 提交评级申请`)
  }

  // 清空选中
  selectedAgencyIds.value = []

  // 模拟评级过程 - 仅对新添加的机构
  newProviders.forEach(agency => {
    const providerEntry = currentItem.value.ratingProviders.find(p => p.id === agency.id)
    if (!providerEntry) return

    if (agency.isDemo) {
      setTimeout(() => {
        providerEntry.status = 'completed'
        if (!providerEntry.reportId) providerEntry.reportId = 'RPT-' + Date.now() + '-' + providerEntry.id

        // 每个机构独立生成评级结果
        const grades = ['AAA', 'AA', 'A', 'BBB', 'BB']
        const gradeScoreMap = { AAA: [90, 100], AA: [80, 89], A: [70, 79], BBB: [60, 69], BB: [50, 59] }
        const grade = grades[Math.floor(Math.random() * grades.length)]
        const [minS, maxS] = gradeScoreMap[grade]
        const score = Math.floor(Math.random() * (maxS - minS + 1)) + minS
        providerEntry.ratingLevel = grade
        providerEntry.ratingScore = score
        providerEntry.ratingMethod = '数据资产信用评级方法'
        providerEntry.ratingBasis = '《数据资产评估指导意见》及相关法规'

        // 为每个机构生成独立的雷达图评分
        const baseMap = { AAA: 22, AA: 20, A: 17, BBB: 15, BB: 10, B: 8 }
        const base = baseMap[grade] || 10
        providerEntry.radarScores = {
          compliance: base + Math.floor(Math.random() * 3),
          security: base - 1 + Math.floor(Math.random() * 3),
          quality: Math.min(base, 17) + Math.floor(Math.random() * 3),
          value: Math.min(base - 1, 16) + Math.floor(Math.random() * 3),
          ownership: Math.min(base - 3, 10) + Math.floor(Math.random() * 2)
        }

        checkRatingCompleted()
        saveItemData()
        ElMessage.success(`${agency.name} 评级已完成，等级：${grade}`)
      }, 800)
    }
  })
}

// 检查评级是否有机构完成
const checkRatingCompleted = async () => {
  if (!currentItem.value?.ratingProviders) return
  const hasCompleted = currentItem.value.ratingProviders.some(p => p.status === 'completed')
  if (hasCompleted) {
    // 有机构完成评级，直接展示评级结果
    currentItem.value.flowSteps[0] = { title: '资产评级', state: 'completed' }
    currentItem.value.flowSteps[1] = { title: '评级结果', state: 'completed' }
    // 取第一个完成机构的结果作为全局评级
    const completedProvider = currentItem.value.ratingProviders.find(p => p.status === 'completed')
    if (completedProvider?.ratingLevel) {
      currentItem.value.ratingLevel = completedProvider.ratingLevel
      currentItem.value.ratingScore = completedProvider.ratingScore
      currentItem.value.ratingAgency = completedProvider.name
      if (!currentItem.value.ratingDate) {
        currentItem.value.ratingDate = new Date().toLocaleDateString('zh-CN')
      }
      currentItem.value.ratingOutlook = '稳定'
      currentItem.value.riskLevel = completedProvider.ratingLevel === 'AAA' || completedProvider.ratingLevel === 'AA' ? '低风险' : '中低风险'
      currentItem.value.validUntil = '1年'
    }
    // 生成雷达图评分
    if (!currentItem.value.radarScores) {
      const level = currentItem.value.ratingLevel || 'BBB'
      const baseMap = { AAA: 22, AA: 20, A: 17, BBB: 15, BB: 10, B: 8 }
      const base = baseMap[level] || 10
      currentItem.value.radarScores = {
        compliance: base + Math.floor(Math.random() * 3),
        security: base - 1 + Math.floor(Math.random() * 3),
        quality: Math.min(base, 17) + Math.floor(Math.random() * 3),
        value: Math.min(base - 1, 16) + Math.floor(Math.random() * 3),
        ownership: Math.min(base - 3, 10) + Math.floor(Math.random() * 2)
      }
    }
    if (currentItem.value.status !== '已评级') {
      currentItem.value.status = '已评级'
      // BB/B评级 → 金融应用不支持，否则金融应用开放
      const grade = currentItem.value.ratingLevel
      const isUnsupported = grade && !INVESTMENT_GRADES.includes(grade)
      currentItem.value.flowSteps[2] = { title: '金融应用', state: isUnsupported ? 'unsupported' : 'active' }
      selectedStepIndex.value = 1
      // 评级完成后自动提交数据资产评估报告
      const evalReport = coreReportMaterials.value.find(m => m.id === 'asset-eval')
      if (evalReport && !evalReport.hasFile) {
        evalReport.hasFile = true
        evalReport.issuer = completedProvider.name
        evalReport.issueDate = new Date().toLocaleDateString('zh-CN')
        evalReport.reportId = 'RPT-EVAL-' + Date.now().toString().slice(-6)
      }
      ElMessage.success('评级结果已出，请查看评级详情')

      // ====== 新增：评级完成 → 同步到数据库 ======
      try {
        await DataFlowService.completeRating(
          currentItem.value.id,
          currentItem.value.ratingLevel,
          currentItem.value.ratingScore,
          currentItem.value.ratingAgency
        )
        console.log('[数据流转] 评级完成，已同步到数据库:', currentItem.value.ratingLevel)
      } catch (e) {
        console.warn('[数据流转] 评级结果同步数据库失败:', e)
      }
    }
    saveItemData()
  }
}

// 获取评级机构状态标签
const getRatingProviderStatusLabel = (status) => {
  const map = { pending: '待评级', processing: '评级中', completed: '评级完成' }
  return map[status] || '未知'
}

// 查看评级报告
const viewRatingReport = (provider) => {
  reportModalTitle.value = '评级报告书'
  const today = new Date().toLocaleDateString('zh-CN')
  const reportId = provider.reportId || 'RPT-' + Date.now().toString().slice(-8)
  ratingAttachments.value = [
    { name: '数据资产安全审计报告', type: 'pdf', size: '2.4 MB', url: '/pdf/数据资产安全审计报告.pdf', fileNo: reportId, issuer: provider.name, issueDate: today },
    { name: '数据资产财务审计报告', type: 'pdf', size: '3.1 MB', url: '/pdf/数据资产财务审计报告.pdf', fileNo: 'RPT-F-' + reportId.slice(-6), issuer: provider.name, issueDate: today },
    { name: '数据资产合规审计报告', type: 'pdf', size: '1.8 MB', url: '/pdf/数据资产合规审计报告.pdf', fileNo: 'RPT-C-' + reportId.slice(-6), issuer: provider.name, issueDate: today },
    { name: '数据资产评估报告', type: 'pdf', size: '2.6 MB', url: '/pdf/数据资产评估报告.pdf', fileNo: 'RPT-V-' + reportId.slice(-6), issuer: provider.name, issueDate: today }
  ]
  showRatingReportModal.value = true
}

// ========== 材料预览弹窗（ReportViewModal） ==========
const materialPreviewVisible = ref(false)
const materialPreviewTitle = ref('材料预览')
const materialPreviewFiles = ref([])

// 权属证书预览
const showCertPreviewModal = ref(false)
const certPreviewData = ref({})

const certNo = computed(() => {
  const now = new Date()
  const ds = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`
  return `DATA-${ds}-${Math.random().toString(36).substring(2,6).toUpperCase()}`
})

const certFiles = computed(() => [{
  name: '数据资产权属证书',
  fileNo: certNo.value,
  issuer: '智元数联(上海)科技有限公司',
  issueDate: new Date().toLocaleDateString('zh-CN')
}])

const certHtmlContent = computed(() => {
  const d = certPreviewData.value
  const now = new Date()
  const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
  const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`
  const hash = '0x'+Math.random().toString(16).slice(2,10)+'...'+Math.random().toString(16).slice(2,6)
  return `<div class="certificate-container"><div class="certificate-wrapper"><img src="/images/zsmd.png" alt="证书背景" class="certificate-bg" /><div class="certificate-content"><div class="cert-header"><h1 class="cert-title">数据产权存证证书</h1><div class="cert-no">登记编号：${certNo.value}</div></div><div class="cert-body"><div class="cert-item"><span class="cert-label">登记主体</span><span class="cert-value">${d.companyName||'数联智信科技有限公司'}</span></div><div class="cert-item"><span class="cert-label">统一信用代码</span><span class="cert-value">${d.creditCode||'91110108MA7L2X9B3K'}</span></div><div class="cert-item"><span class="cert-label">数据名称</span><span class="cert-value">${d.assetName||'数据资产'}</span></div><div class="cert-item"><span class="cert-label">数据来源</span><span class="cert-value">${d.dataSource||'未知'}</span></div><div class="cert-item"><span class="cert-label">存证哈希</span><span class="cert-value">${hash}</span></div><div class="cert-item"><span class="cert-label">存证时间</span><span class="cert-value">${dateStr} ${timeStr}</span></div><div class="cert-item"><span class="cert-label">发证单位</span><span class="cert-value">智元数联(上海)科技有限公司</span></div></div><div class="cert-footer"><div class="cert-qr-section"><div class="cert-qr-code"><img src="/images/ewm.png" alt="二维码" /></div><span class="saoma">扫码查看更多信息</span></div><div class="cert-stamp"><div class="gongzhang1">发证时间：${dateStr}</div><div class="gongzhang2">星继链网 Bisyn</div><img class="cert-seal" src="/images/z1.png" alt="印章" /></div></div></div></div></div>`
})

const downloadCert = () => {
  const d = certPreviewData.value
  const certContent = `数据资产权属登记证书\n\n登记主体: ${d.companyName || '数联智信科技有限公司'}\n统一信用代码: ${d.creditCode || '91110108MA7L2X9B3K'}\n数据名称: ${d.assetName || '数据资产'}\n数据来源: ${d.dataSource || '未知'}`
  const blob = new Blob([certContent], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `数据资产权属证书.txt`
  a.click()
  URL.revokeObjectURL(url)
}

// 图片预览弹窗
const imagePreviewVisible = ref(false)
const imagePreviewTitle = ref('图片预览')
const imagePreviewFiles = ref([])

// 预览材料
const previewMaterial = (material) => {
  if (material.previewType === 'certificate') {
    certPreviewData.value = {
      assetName: currentItem.value?.assetName || '数据资产',
      companyName: currentItem.value?.company || '数联智信科技有限公司',
      dataSource: currentItem.value?.source || '企业自有数据',
      creditCode: currentItem.value?.creditCode || '91110108MA7L2X9B3K'
    }
    showCertPreviewModal.value = true
  } else if (material.previewType === 'image' && material.url) {
    imagePreviewTitle.value = material.name
    imagePreviewFiles.value = [{
      name: material.name,
      type: 'image',
      url: material.url,
      fileNo: material.reportId,
      issuer: material.issuer,
      issueDate: material.issueDate
    }]
    imagePreviewVisible.value = true
  } else if (material.url) {
    materialPreviewTitle.value = material.name
    materialPreviewFiles.value = [{
      name: material.name,
      type: material.previewType || 'pdf',
      url: material.url,
      fileNo: material.reportId,
      issuer: material.issuer,
      issueDate: material.issueDate
    }]
    materialPreviewVisible.value = true
  } else if (material.hasFile) {
    ElMessage.info(`预览材料：${material.name}`)
  }
}

// 上传材料
const uploadMaterial = (material) => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.pdf,.doc,.docx,.jpg,.png'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file) {
      material.hasFile = true
      material.issuer = material.issuer || '当前用户'
      material.issueDate = new Date().toLocaleDateString('zh-CN')
      material.reportId = material.reportId || 'UP-' + Date.now()
      ElMessage.success(`${material.name} 上传成功`)
      saveItemData()
    }
  }
  input.click()
}

// 获取评级等级样式类
const getRatingGradeClass = (grade) => {
  if (!grade) return ''
  const gradeClass = {
    'AAA': 'grade-aaa',
    'AA': 'grade-aa',
    'A': 'grade-a',
    'BBB': 'grade-bbb',
    'BB': 'grade-bb',
    'B': 'grade-b'
  }
  return gradeClass[grade] || ''
}

// 判断是否具备金融资格（BBB及以上）
const isEligibleForFinance = (grade) => {
  if (!grade) return false
  const eligibleGrades = ['AAA', 'AA', 'A', 'BBB']
  return eligibleGrades.includes(grade)
}

// ========== 评级结果数据（多机构，按组展示） ==========
const allProviderResults = computed(() => {
  const providers = currentItem.value?.ratingProviders || []
  if (providers.length === 0) {
    // 兼容旧数据：没有 ratingProviders 时，用 currentItem 的评级数据生成一个结果
    if (currentItem.value?.ratingLevel) {
      const dims = buildDimensions(currentItem.value.radarScores)
      return [{
        providerId: 'default',
        providerName: currentItem.value.ratingAgency || '评级机构',
        status: 'completed',
        ratingLevel: currentItem.value.ratingLevel,
        ratingScore: currentItem.value.ratingScore || 80,
        ratingMethod: '数据资产信用评级方法',
        ratingBasis: '《数据资产评估指导意见》及相关法规',
        riskWarning: getRiskWarning(currentItem.value.ratingLevel),
        dimensions: dims,
        ...computeRadarGeometry(dims)
      }]
    }
    return []
  }
  return providers.map(p => {
    if (p.status === 'completed') {
      const dims = buildDimensions(p.radarScores, p.ratingLevel)
      return {
        providerId: p.id,
        providerName: p.name,
        status: 'completed',
        ratingLevel: p.ratingLevel || currentItem.value.ratingLevel || 'BBB',
        ratingScore: p.ratingScore || currentItem.value.ratingScore || 75,
        ratingMethod: p.ratingMethod || '数据资产信用评级方法',
        ratingBasis: p.ratingBasis || '《数据资产评估指导意见》及相关法规',
        riskWarning: getRiskWarning(p.ratingLevel || currentItem.value.ratingLevel || 'BBB'),
        dimensions: dims,
        ...computeRadarGeometry(dims)
      }
    }
    // 进行中的机构
    return {
      providerId: p.id,
      providerName: p.name,
      status: p.status
    }
  })
})

const getGradeDescription = (grade) => {
  const descMap = {
    'AAA': '最高等级，偿债/履约能力极强，风险极低，可全额质押、入表、开展所有金融化业务',
    'AA': '优秀，风险低，质押率90%以上，可正常开展入表、融资等业务',
    'A': '良好，风险可控，质押率70%-80%，可入表、融资',
    'BBB': '合格，风险可接受，质押率50%-60%，可入表、限制融资额度',
    'BB': '投机级，不可入表、不可融资，仅可交易',
    'B': '投机级，不可入表、不可融资，仅可交易',
    'CCC': '投机级，不可入表、不可融资，仅可交易',
    'CC': '投机级，不可入表、不可融资，仅可交易',
    'C': '投机级，不可入表、不可融资，仅可交易'
  }
  return descMap[grade] || '投机级，仅可交易'
}

const getRiskWarning = (grade) => {
  if (['AAA', 'AA', 'A'].includes(grade)) return '风险极低，适合各类金融应用'
  if (grade === 'BBB') return '风险可接受，部分金融资产需限制额度'
  return '信用风险较高，不建议开展金融化业务'
}

// ========== 雷达图数据 ==========
// 构建维度数据（每个机构可传入不同的 radarScores）
const buildDimensions = (scores, ratingLevel) => {
  return [
    { name: '合规性', maxScore: 25, score: scores?.compliance ?? 22 },
    { name: '安全性', maxScore: 25, score: scores?.security ?? 20 },
    { name: '质量稳定性', maxScore: 20, score: scores?.quality ?? 16 },
    { name: '价值可靠性', maxScore: 20, score: scores?.value ?? 15 },
    { name: '权属清晰度', maxScore: 10, score: scores?.ownership ?? 9 }
  ]
}

// 兼容：当前全局维度数据（用于 getRadarGridPoints）
const radarDimensions = computed(() => {
  const firstCompleted = (currentItem.value?.ratingProviders || []).find(p => p.status === 'completed')
  if (firstCompleted?.radarScores) {
    return buildDimensions(firstCompleted.radarScores, firstCompleted.ratingLevel)
  }
  return buildDimensions(currentItem.value?.radarScores, currentItem.value?.ratingLevel)
})

// 雷达图计算
const RADAR_CENTER = 120
const RADAR_RADIUS = 65

const getRadarGridPoints = (scale) => {
  const dims = radarDimensions.value
  const n = dims.length
  return dims.map((_, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2
    return `${RADAR_CENTER + RADAR_RADIUS * scale * Math.cos(angle)},${RADAR_CENTER + RADAR_RADIUS * scale * Math.sin(angle)}`
  }).join(' ')
}

// 为每个机构计算雷达图几何数据
const computeRadarGeometry = (dims) => {
  const n = dims.length
  const dataPoints = dims.map((dim) => {
    const ratio = dim.score / dim.maxScore
    const angle = (Math.PI * 2 * dims.indexOf(dim)) / n - Math.PI / 2
    return `${RADAR_CENTER + RADAR_RADIUS * ratio * Math.cos(angle)},${RADAR_CENTER + RADAR_RADIUS * ratio * Math.sin(angle)}`
  }).join(' ')

  const pointPositions = dims.map((dim, i) => {
    const ratio = dim.score / dim.maxScore
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2
    return { x: RADAR_CENTER + RADAR_RADIUS * ratio * Math.cos(angle), y: RADAR_CENTER + RADAR_RADIUS * ratio * Math.sin(angle) }
  })

  const labelPositions = dims.map((_, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2
    const labelR = RADAR_RADIUS + 22
    let x = RADAR_CENTER + labelR * Math.cos(angle)
    let y = RADAR_CENTER + labelR * Math.sin(angle)
    if (i === 0) y -= 4
    if (i === 1 || i === 4) y += 2
    if (i === 2 || i === 3) y += 2
    if (i === 1 || i === 2) x += 4
    if (i === 3 || i === 4) x -= 4
    return { x, y }
  })

  return { radarDataPoints: dataPoints, radarPointPositions: pointPositions, radarLabelPositions: labelPositions }
}

// 进度条颜色分级


// ========== 评级产物 ==========
const ratingProducts = computed(() => [
  { id: 'report', name: '评级报告', desc: '数据资产信用评级报告书', iconClass: 'rp-icon-report' },
  { id: 'certificate', name: '等级证书', desc: '数据资产信用等级证书', iconClass: 'rp-icon-cert' },
  { id: 'notice', name: '评级结果通知书', desc: '正式评级结果通知文件', iconClass: 'rp-icon-notice' },
  { id: 'chain', name: '上链存证凭证', desc: '区块链存证哈希凭证', iconClass: 'rp-icon-chain' },
  { id: 'checklist', name: '风险与业务适用清单', desc: '风险提示及适用金融资产清单', iconClass: 'rp-icon-checklist' }
])

const viewProductReport = (prod) => {
  const providerName = currentItem.value?.ratingProviders?.find(p => p.status === 'completed')?.name || '评级机构'
  const reportId = 'RPT-' + Date.now().toString().slice(-8)
  const today = new Date().toLocaleDateString('zh-CN')
  const titleMap = {
    report: '评级报告书',
    certificate: '等级证书',
    notice: '评级结果通知书',
    chain: '上链存证凭证',
    checklist: '风险与业务适用清单'
  }
  const attachmentMap = {
    report: [
      { name: '数据资产信用评级报告', type: 'pdf', size: '2.4 MB', url: '/pdf/数据资产信用评级报告.pdf', fileNo: reportId, issuer: providerName, issueDate: today },
      { name: '评级方法说明', type: 'pdf', size: '1.2 MB', url: '/pdf/评级方法说明.pdf', fileNo: 'MTH-' + reportId.slice(-6), issuer: providerName, issueDate: today }
    ],
    certificate: [
      { name: '数据资产信用等级证书', type: 'pdf', size: '0.8 MB', url: '/pdf/数据资产信用等级证书.pdf', fileNo: 'CERT-' + reportId.slice(-6), issuer: providerName, issueDate: today }
    ],
    notice: [
      { name: '评级结果通知书', type: 'pdf', size: '1.1 MB', url: '/pdf/评级结果通知书.pdf', fileNo: 'NTC-' + reportId.slice(-6), issuer: providerName, issueDate: today }
    ],
    chain: [
      { name: '区块链存证哈希凭证', type: 'pdf', size: '0.5 MB', url: '/pdf/区块链存证哈希凭证.pdf', fileNo: 'CHN-' + reportId.slice(-6), issuer: '长安链', issueDate: today }
    ],
    checklist: [
      { name: '风险提示及适用金融资产清单', type: 'pdf', size: '1.6 MB', url: '/pdf/风险提示及适用金融资产清单.pdf', fileNo: 'RSK-' + reportId.slice(-6), issuer: providerName, issueDate: today }
    ]
  }
  reportModalTitle.value = titleMap[prod.id] || '查看报告'
  ratingAttachments.value = attachmentMap[prod.id] || []
  showRatingReportModal.value = true
}

const applyFinance = () => {
  if (!currentItem.value) return
  saveItemData()
  currentItem.value.flowSteps[2] = { title: '金融应用', state: 'active' }
  saveItemData()
  selectedStepIndex.value = 2
}

// 获取评级展望样式类
const getOutlookClass = (outlook) => {
  if (outlook === '正面') return 'outlook-positive'
  if (outlook === '负面') return 'outlook-negative'
  return 'outlook-stable'
}

const getCreditLevel = (score) => {
  if (score >= 80) return 'A级'
  if (score >= 60) return 'B级'
  return 'C级'
}

const getScoreGradeClass = (score) => {
  if (score >= 80) return 'grade-a'
  if (score >= 60) return 'grade-b'
  return 'grade-c'
}

// ========== 交互逻辑 ==========

const completeContractStep = () => {
  if (!currentItem.value) return
  currentItem.value.flowSteps[2] = { title: '金融应用', state: 'completed' }
  selectedStepIndex.value = 2
  saveItemData()
  ElMessage.success('金融应用已完成')
}

// 新增：完成资产评级
const completeRatingPrep = () => {
  if (!currentItem.value) return
  checkRatingCompleted()
  saveItemData()
}

// ========== 金融应用流程 ==========
const activeFinanceType = ref('入表管理')

// 金融类型状态管理
const financeStates = reactive({
  '入表管理': { state: 'pending', step: 0, completed: false },
  '质押融资': { state: 'pending', step: 0, completed: false },
  '信托服务': { state: 'pending', step: 0, completed: false },
  '保险授信': { state: 'pending', step: 0, completed: false }
})

// 初始化标志：避免 initFinanceStates 中设置步骤变量时触发 watch 导致重复保存
const isInitializingFinance = ref(false)

// 根据currentItem初始化financeStates和步骤变量
const initFinanceStates = () => {
  isInitializingFinance.value = true
  const types = ['入表管理', '质押融资', '信托服务', '保险授信']
  const savedFS = currentItem.value?.financeStates // 来自 DB 的保存状态
  types.forEach(type => {
    // 优先从 DB 保存的 financeStates 恢复
    let tabState = 'pending'
    if (savedFS && savedFS[type]) {
      const dbState = savedFS[type]
      tabState = dbState.completed ? 'completed' : (dbState.state === 'processing' ? 'processing' : 'pending')
    } else {
      tabState = getFinanceTabState(type)
    }
    financeStates[type].state = tabState === 'rejected' ? 'pending' : tabState
    financeStates[type].completed = tabState === 'completed'
    financeStates[type].step = tabState === 'completed' ? (type === '入表管理' ? 3 : 2) : 0

    // 同步初始化步骤变量，确保TAB内容区与状态标签匹配
    if (type === '入表管理') {
      tableEntryStep.value = tabState === 'completed' ? 3 : tabState === 'processing' ? 1 : 0
    } else if (type === '质押融资') {
      if (tabState === 'completed') {
        pledgeStep.value = 2
        pledgePublicityState.value = 'completed'
      } else if (tabState === 'processing') {
        // 根据实际业务状态判断处于哪个子步骤
        const bizStatus = getAssetFinanceItemState(type)
        if (bizStatus === '权利公示中') {
          pledgeStep.value = 2
          pledgePublicityState.value = 'pending'
          pledgeSignState.value = 'approved'
        } else if (bizStatus === '融资中' || bizStatus === '审批中') {
          pledgeStep.value = 1
          pledgeSignState.value = 'approved'
        } else {
          pledgeStep.value = 0
        }
      } else {
        pledgeStep.value = 0
      }
    } else if (type === '信托服务') {
      if (tabState === 'completed') {
        trustStep.value = 2
      } else if (tabState === 'processing') {
        trustStep.value = 1
      } else {
        trustStep.value = 0
      }
    } else if (type === '保险授信') {
      if (tabState === 'completed') {
        insuranceStep.value = 2
      } else if (tabState === 'processing') {
        insuranceStep.value = 1
      } else {
        insuranceStep.value = 0
      }
    }
  })
  // 初始化完成后重置标志，后续用户操作步骤变化时会触发 watch 保存
  isInitializingFinance.value = false
  // 同步 flowSteps[2].state 与 financeStates，确保评级完成后金融应用显示"进行中"而非"未开始"
  updateFlowStepState()
}

// 根据实际数据获取同一资产的金融资产条目状态
const getAssetFinanceItemState = (type) => {
  const item = currentItem.value
  if (!item) return null
  const assetName = item.assetName || item.name || item.planName
  // 合并 localStorage 和 defaultItems：localStorage 优先，defaultItems 补充
  let allItems = [...defaultItems]
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    try {
      const savedItems = JSON.parse(saved)
      // 用 localStorage 中的条目覆盖同 id+businessType 的 defaultItem
      savedItems.forEach(si => {
        const idx = allItems.findIndex(di => String(di.id) === String(si.id) && di.businessType === si.businessType)
        if (idx >= 0) {
          allItems[idx] = si
        } else {
          allItems.push(si)
        }
      })
    } catch (e) { /* ignore */ }
  }
  const matched = allItems.find(p =>
    p.businessType === type &&
    (p.assetName === assetName || p.name === assetName || p.planName === assetName)
  )
  if (!matched) return null
  return matched.status
}

// 将业务状态映射为tab状态（与列表页financeData聚合逻辑一致）
const mapBizStatusToTabState = (bizStatus, bizType) => {
  if (!bizStatus) return null
  // 入表管理
  if (bizType === '入表管理') {
    if (bizStatus === '已入表') return 'completed'
    if (bizStatus === '审核中') return 'processing'
    if (bizStatus === '待提交') return 'pending'
    if (bizStatus === '已拒绝') return 'rejected'
  }
  // 质押融资（与列表页一致：融资中/审批中/权利公示中=processing，已还款=completed）
  if (bizType === '质押融资') {
    if (bizStatus === '已还款') return 'completed'
    if (bizStatus === '融资中' || bizStatus === '审批中' || bizStatus === '权利公示中') return 'processing'
    if (bizStatus === '已拒绝') return 'rejected'
  }
  // 信托服务（与列表页一致：运行中=completed，筹备中=processing）
  if (bizType === '信托服务') {
    if (bizStatus === '运行中') return 'completed'
    if (bizStatus === '筹备中') return 'processing'
    if (bizStatus === '已拒绝') return 'rejected'
  }
  // 保险授信（与列表页一致：生效中=completed，已到期=processing）
  if (bizType === '保险授信') {
    if (bizStatus === '生效中') return 'completed'
    if (bizStatus === '已到期') return 'processing'
    if (bizStatus === '已拒绝') return 'rejected'
  }
  return null
}

// 根据子步骤和实际数据动态获取各金融应用tab状态
const getFinanceTabState = (type) => {
  // 优先从实际数据获取状态
  const bizStatus = getAssetFinanceItemState(type)
  const dataState = mapBizStatusToTabState(bizStatus, type)

  // 如果步骤变量已经被用户交互改变过，使用步骤变量
  if (type === '入表管理') {
    const s = tableEntryStep.value
    if (s > 0) return s >= 3 ? 'completed' : 'processing'
  }
  if (type === '质押融资') {
    const s = pledgeStep.value
    if (s > 0) return s >= 2 ? 'completed' : 'processing'
  }
  if (type === '信托服务') {
    const s = trustStep.value
    if (s > 0) return s >= 2 ? 'completed' : 'processing'
  }
  if (type === '保险授信') {
    const s = insuranceStep.value
    if (s > 0) return s >= 2 ? 'completed' : 'processing'
  }

  // 步骤变量未改变时，使用实际数据状态
  if (dataState) return dataState

  // 兜底：如果当前资产的businessType就是这个类型，用自身状态
  const item = currentItem.value
  if (item?.businessType === type) {
    const selfState = mapBizStatusToTabState(item.status, type)
    if (selfState) return selfState
  }

  return 'pending'
}

// 获取金融类型状态标签
const getFinanceStateLabel = (state) => {
  const stateMap = {
    'pending': '未开始',
    'processing': '进行中',
    'completed': '已完成',
    'rejected': '不予受理'
  }
  return stateMap[state] || state
}

const backToFinanceSelect = () => {
  selectedFinanceType.value = null
}

// 完成入表管理
const completeTableEntry = () => {
  ElMessage.success('入表管理流程已完成')
  financeStates['入表管理'].state = 'completed'
  financeStates['入表管理'].completed = true
  updateFlowStepState()
  saveItemData()
}

// 完成质押融资
const completePledge = () => {
  ElMessage.success('质押融资流程已完成')
  financeStates['质押融资'].state = 'completed'
  financeStates['质押融资'].completed = true
  updateFlowStepState()
  saveItemData()
}

// 完成信托服务
const completeTrust = () => {
  ElMessage.success('信托服务流程已完成')
  financeStates['信托服务'].state = 'completed'
  financeStates['信托服务'].completed = true
  updateFlowStepState()
  saveItemData()
}

// 完成保险授信
const completeInsurance = () => {
  ElMessage.success('保险授信流程已完成')
  financeStates['保险授信'].state = 'completed'
  financeStates['保险授信'].completed = true
  updateFlowStepState()
  saveItemData()
}

// 更新流程步骤状态
const updateFlowStepState = () => {
  if (!flowSteps.value || !flowSteps.value[2]) return
  // 非投资级（BB及以下）始终显示unsupported，仅限数据产品交易
  const level = currentItem.value?.ratingLevel
  const isUnsupported = level && !INVESTMENT_GRADES.includes(level)
  if (isUnsupported) {
    flowSteps.value[2].state = 'unsupported'
    return
  }
  const allStates = Object.values(financeStates)
  const completedTypes = allStates.filter(s => s.completed).length
  const processingTypes = allStates.filter(s => s.state === 'processing').length

  if (completedTypes === 4) {
    flowSteps.value[2].state = 'completed'
  } else if (completedTypes > 0 || processingTypes > 0) {
    flowSteps.value[2].state = 'processing'
  } else {
    const ratingCompleted = flowSteps.value[0]?.state === 'completed' && flowSteps.value[1]?.state === 'completed'
    flowSteps.value[2].state = ratingCompleted ? 'active' : 'pending'
  }
}

const completeFinanceFlow = () => {
  if (!currentItem.value) return
  currentItem.value.flowSteps[2] = { title: '金融应用', state: 'completed' }
  saveItemData()
  ElMessage.success('金融应用已完成')
}

const formatNow = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`
}

const generateHash = () => '0x' + Math.random().toString(16).slice(2,10) + '...' + Math.random().toString(16).slice(2,6)
const generateCertNo = (prefix) => `${prefix}-${Date.now().toString().slice(-8)}`

// ===== 入表管理 =====
const tableEntrySubSteps = ['委托机构', '入表申请', '等待复核', '正式入表']
const tableEntryStep = ref(0)
const tableEntryAgency = ref(null)
const tableEntryCertHash = ref(generateHash())

const tableEntryAgencies = [
  { id: 'lixin', name: '立信会计师事务所', logo: '/images/lixin.png', logoType: 'img', desc: '国内领先审计机构', rating: 4.8, servedCompanies: 1260 },
  { id: 'ruihua', name: '瑞华会计师事务所', logo: '/images/rhkj.png', logoType: 'img', desc: '大型综合性审计机构', rating: 4.5, servedCompanies: 980 },
  { id: 'pwc', name: '普华永道', logo: 'pwc', logoType: 'svg', desc: '国际四大会计师事务所', rating: 4.9, servedCompanies: 2350 }
]

const confirmTableEntryAgency = () => {
  if (!tableEntryAgency.value) return
  tableEntryStep.value = 1
  saveItemData()
}

const simulateTableEntryApply = () => {
  tableEntryStep.value = 2
  saveItemData()
}

const viewTableEntryCert = () => {
  certPreviewData.value = {
    assetName: currentItem.value?.assetName || '数据资产',
    companyName: currentItem.value?.company || '数联智信科技有限公司',
    dataSource: currentItem.value?.source || '企业自有数据',
    creditCode: currentItem.value?.creditCode || '91110108MA7L2X9B3K'
  }
  showCertPreviewModal.value = true
}

// ===== 质押融资 =====
const pledgeSubSteps = ['委托机构', '协议签署', '权利公示']
const pledgeStep = ref(0)
const pledgeAgency = ref(null)
const pledgeAmount = ref('')
const pledgeSignState = ref('investigating') // investigating | approved | rejected
const pledgePublicityState = ref('pending') // pending | completed
const pledgeSignedUploaded = ref(false)
const pledgeCertNo = ref(generateCertNo('PLG'))

const pledgeResult = computed(() => {
  // 优先从 currentItem 获取已有数据
  const item = currentItem.value
  if (item && item.businessType === '质押融资') {
    return {
      amount: item.amount || '0',
      rate: item.rate || '-',
      repayMethod: item.repaymentMethod || '等额本息',
      term: item.term || '-'
    }
  }
  const amt = Number(pledgeAmount.value) || 3000
  return {
    amount: `${amt}万元`,
    rate: '4.8%',
    repayMethod: '等额本息',
    term: '12个月'
  }
})

const pledgeAgencies = [
  { id: 'cmb', name: '招商银行', logo: '/images/zsyh.png', logoType: 'img', desc: '数据资产质押融资专业银行', rating: 4.7, servedCompanies: 1890 },
  { id: 'cib', name: '兴业银行', logo: '/images/xyyh.png', logoType: 'img', desc: '绿色金融与数据资产融资', rating: 4.5, servedCompanies: 1560 },
  { id: 'icbc', name: '工商银行', logo: '/images/gsyh.png', logoType: 'img', desc: '国有大型商业银行', rating: 4.9, servedCompanies: 3200 },
  { id: 'ccb', name: '建设银行', logo: '', logoType: 'text', desc: '基础设施建设融资银行', rating: 4.8, servedCompanies: 2800 },
  { id: 'bocom', name: '交通银行', logo: '', logoType: 'text', desc: '交通行业数据融资', rating: 4.6, servedCompanies: 2100 },
  { id: 'spdb', name: '浦发银行', logo: '', logoType: 'text', desc: '数据资产融资服务', rating: 4.4, servedCompanies: 1680 }
]

const confirmPledgeAgency = () => {
  if (!pledgeAgency.value || !pledgeAmount.value) return
  pledgeStep.value = 1
  pledgeSignState.value = 'investigating'
  saveItemData()
}

const simulatePledgeInvestigate = () => {
  const approved = Math.random() > 0.2
  pledgeSignState.value = approved ? 'approved' : 'rejected'
  saveItemData()
  if (approved) ElMessage.success('尽调通过，融资方案已出具')
  else ElMessage.warning('尽调结果：不予受理')
}

const downloadPledgeAgreement = () => {
  const content = `数据资产质押合同\n\n质权人：${pledgeAgency.value?.name}\n出质人：${currentItem.value?.company || '数联智信科技有限公司'}\n融资额度：${pledgeResult.value.amount}\n年化利率：${pledgeResult.value.rate}\n还款方式：${pledgeResult.value.repayMethod}\n质押期限：${pledgeResult.value.term}`
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = '数据资产质押合同.txt'
  a.click()
  URL.revokeObjectURL(url)
}

const uploadPledgeSigned = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.pdf,.doc,.docx,.jpg,.png'
  input.onchange = (e) => {
    if (e.target.files[0]) {
      pledgeSignedUploaded.value = true
      ElMessage.success('签署文件上传成功')
    }
  }
  input.click()
}

const simulatePledgePublicity = () => {
  pledgePublicityState.value = 'completed'
  saveItemData()
  ElMessage.success('权利公示完成')
}

const simulatePledgeRegister = () => {
  ElMessage.success('质押登记已完成，已取得登记证明')
}

// ===== 信托服务 =====
const trustSubSteps = ['委托机构', '签署协议', '资产交付']
const trustStep = ref(0)
const trustAgency = ref(null)
const trustSignState = ref('investigating') // investigating | approved | rejected
const trustSignedUploaded = ref(false)
const trustCertNo = ref(generateCertNo('TRU'))

const trustResult = computed(() => ({
  trusteeDuty: '按照信托合同约定管理、运营数据资产',
  term: '24个月',
  profitRule: '委托方享有80%收益，受托方享有20%管理费',
  operationRight: '受托方享有日常运营权限，重大决策需委托方同意',
  riskMode: '受托方承担运营风险，委托方承担资产价值波动风险'
}))

const trustAgencies = [
  { id: 'citic', name: '中信信托', logo: 'citic', logoType: 'svg', desc: '国内领先信托管理机构', rating: 4.8, servedCompanies: 1120 },
  { id: 'pingan', name: '平安信托', logo: '/images/pabx.png', logoType: 'img', desc: '综合金融服务信托', rating: 4.6, servedCompanies: 1680 },
  { id: 'zhongrong', name: '中融信托', logo: '/images/zrxt.png', logoType: 'img', desc: '数据资产信托专业机构', rating: 4.4, servedCompanies: 890 },
  { id: 'huarun', name: '华润信托', logo: '', logoType: 'text', desc: '交通数据信托服务', rating: 4.5, servedCompanies: 960 },
  { id: 'waimao', name: '外贸信托', logo: '', logoType: 'text', desc: '工业数据信托服务', rating: 4.3, servedCompanies: 750 }
]

const confirmTrustAgency = () => {
  if (!trustAgency.value) return
  trustStep.value = 1
  trustSignState.value = 'investigating'
  saveItemData()
}

const simulateTrustInvestigate = () => {
  const approved = Math.random() > 0.2
  trustSignState.value = approved ? 'approved' : 'rejected'
  saveItemData()
  if (approved) ElMessage.success('尽调通过，信托方案已出具')
  else ElMessage.warning('尽调结果：不予受理')
}

const downloadTrustAgreement = () => {
  const content = `数据资产信托协议\n\n委托方：${currentItem.value?.company || '数联智信科技有限公司'}\n受托方：${trustAgency.value?.name}\n信托期限：${trustResult.value.term}\n收益分配规则：${trustResult.value.profitRule}\n运营权限：${trustResult.value.operationRight}\n风险承担方式：${trustResult.value.riskMode}`
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = '数据资产信托协议.txt'
  a.click()
  URL.revokeObjectURL(url)
}

const uploadTrustSigned = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.pdf,.doc,.docx,.jpg,.png'
  input.onchange = (e) => {
    if (e.target.files[0]) {
      trustSignedUploaded.value = true
      ElMessage.success('签署文件上传成功')
    }
  }
  input.click()
}

const viewPledgeCert = () => {
  certPreviewData.value = {
    assetName: currentItem.value?.assetName || '数据资产',
    companyName: currentItem.value?.company || '数联智信科技有限公司',
    dataSource: currentItem.value?.source || '企业自有数据',
    creditCode: currentItem.value?.creditCode || '91110108MA7L2X9B3K'
  }
  showCertPreviewModal.value = true
}

const viewTrustCert = () => {
  certPreviewData.value = {
    assetName: currentItem.value?.assetName || '数据资产',
    companyName: currentItem.value?.company || '数联智信科技有限公司',
    dataSource: currentItem.value?.source || '企业自有数据',
    creditCode: currentItem.value?.creditCode || '91110108MA7L2X9B3K'
  }
  showCertPreviewModal.value = true
}

// ===== 保险授信 =====
const insuranceSubSteps = ['选择机构', '签署协议', '授信保单']
const insuranceStep = ref(0)
const insuranceAgency = ref(null)
const insuranceSignState = ref('connecting') // connecting | approved | rejected
const insuranceSignedUploaded = ref(false)
const insurancePolicyNo = ref(generateCertNo('DSI'))
const insuranceCertNo = ref(generateCertNo('INS'))

// ★ 关键：监听金融应用步骤变量变化，自动同步到 financeStates，确保数据持久化正确
// isInitializingFinance 已在 financeStates 附近定义

watch(tableEntryStep, (newVal) => {
  if (isInitializingFinance.value || !currentItem.value) return
  if (newVal >= 3) {
    financeStates['入表管理'].state = 'completed'
    financeStates['入表管理'].completed = true
    financeStates['入表管理'].step = 3
    updateFlowStepState()
  } else if (newVal >= 1) {
    financeStates['入表管理'].state = 'processing'
    financeStates['入表管理'].completed = false
    financeStates['入表管理'].step = newVal
    updateFlowStepState()
  }
  saveItemData()
})

watch(pledgeStep, (newVal) => {
  if (isInitializingFinance.value || !currentItem.value) return
  if (newVal >= 2) {
    financeStates['质押融资'].state = 'completed'
    financeStates['质押融资'].completed = true
    financeStates['质押融资'].step = 2
    updateFlowStepState()
  } else if (newVal >= 1) {
    financeStates['质押融资'].state = 'processing'
    financeStates['质押融资'].completed = false
    financeStates['质押融资'].step = newVal
    updateFlowStepState()
  }
  saveItemData()
})

watch(trustStep, (newVal) => {
  if (isInitializingFinance.value || !currentItem.value) return
  if (newVal >= 2) {
    financeStates['信托服务'].state = 'completed'
    financeStates['信托服务'].completed = true
    financeStates['信托服务'].step = 2
    updateFlowStepState()
  } else if (newVal >= 1) {
    financeStates['信托服务'].state = 'processing'
    financeStates['信托服务'].completed = false
    financeStates['信托服务'].step = newVal
    updateFlowStepState()
  }
  saveItemData()
})

watch(insuranceStep, (newVal) => {
  if (isInitializingFinance.value || !currentItem.value) return
  if (newVal >= 2) {
    financeStates['保险授信'].state = 'completed'
    financeStates['保险授信'].completed = true
    financeStates['保险授信'].step = 2
    updateFlowStepState()
  } else if (newVal >= 1) {
    financeStates['保险授信'].state = 'processing'
    financeStates['保险授信'].completed = false
    financeStates['保险授信'].step = newVal
    updateFlowStepState()
  }
  saveItemData()
})

const insuranceResult = computed(() => ({
  creditAmount: `${currentItem.value?.valuation || '5000万'}`,
  premiumRate: '0.25%',
  claimProcess: '线上申请→材料审核→快速赔付',
  creditTerm: '12个月'
}))

const insuranceAgencies = [
  { id: 'cpic', name: '太平洋保险', logo: '/images/tpybx.png', logoType: 'img', desc: '数据安全险专业承保', rating: 4.6, servedCompanies: 2100 },
  { id: 'picc', name: '人保财险', logo: '/images/rbcx.png', logoType: 'img', desc: '数据泄露险保障', rating: 4.7, servedCompanies: 2850 },
  { id: 'pingan', name: '平安保险', logo: '/images/pabx.png', logoType: 'img', desc: '数据价值险保障', rating: 4.8, servedCompanies: 1920 },
  { id: 'china-life', name: '中国人寿', logo: '', logoType: 'text', desc: '数据安全险保障', rating: 4.5, servedCompanies: 2500 },
  { id: 'nci', name: '新华保险', logo: '', logoType: 'text', desc: '数据泄露险保障', rating: 4.3, servedCompanies: 1200 }
]

const confirmInsuranceAgency = () => {
  if (!insuranceAgency.value) return
  insuranceStep.value = 1
  insuranceSignState.value = 'connecting'
  saveItemData()
}

const simulateInsuranceConnect = () => {
  const approved = Math.random() > 0.2
  insuranceSignState.value = approved ? 'approved' : 'rejected'
  saveItemData()
  if (approved) ElMessage.success('对接通过，授信方案已出具')
  else ElMessage.warning('对接结果：不予承保')
}

const downloadInsuranceAgreement = () => {
  const content = `数据资产保险授信协议\n\n保险人：${insuranceAgency.value?.name}\n被保险人：${currentItem.value?.company || '数联智信科技有限公司'}\n授信额度：${insuranceResult.value.creditAmount}\n保险费率：${insuranceResult.value.premiumRate}\n授信期限：${insuranceResult.value.creditTerm}`
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = '数据资产保险授信协议.txt'
  a.click()
  URL.revokeObjectURL(url)
}

const uploadInsuranceSigned = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.pdf,.doc,.docx,.jpg,.png'
  input.onchange = (e) => {
    if (e.target.files[0]) {
      insuranceSignedUploaded.value = true
      ElMessage.success('签署文件上传成功')
    }
  }
  input.click()
}

const viewInsuranceCert = () => {
  certPreviewData.value = {
    assetName: currentItem.value?.assetName || '数据资产',
    companyName: currentItem.value?.company || '数联智信科技有限公司',
    dataSource: currentItem.value?.source || '企业自有数据',
    creditCode: currentItem.value?.creditCode || '91110108MA7L2X9B3K'
  }
  showCertPreviewModal.value = true
}

const showInsurancePolicyModal = ref(false)
const insurancePolicyAttachments = ref([])

const viewInsurancePolicy = () => {
  const agencyName = insuranceAgency.value?.name || '保险公司'
  const today = new Date().toLocaleDateString('zh-CN')
  insurancePolicyAttachments.value = [
    { name: '数据资产保险授信保单', type: 'pdf', size: '2.1 MB', url: '/pdf/数据资产保险授信保单.pdf', fileNo: insurancePolicyNo.value, issuer: agencyName, issueDate: today }
  ]
  showInsurancePolicyModal.value = true
}

// 新增：所有评级机构已完成
const allProvidersCompleted = computed(() => {
  const providers = currentItem.value?.ratingProviders || []
  return providers.length > 0 && providers.every(p => p.status === 'completed')
})

const continueFlow = () => {
  const item = currentItem.value
  if (!item) return
  const steps = item.flowSteps
  if (steps[0]?.state === 'active') {
    // 资产评级阶段有机构已完成时，完成资产评级
    if (allProvidersCompleted.value) {
      checkRatingCompleted()
      saveItemData()
    }
  } else if (steps[2]?.state === 'active') {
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
.back-btn {
  padding: 0.5rem 1.5rem; background: #3B82F6; color: white; border: none;
  border-radius: 8px; cursor: pointer; font-size: 0.875rem;
}
.back-btn:hover { background: #2563EB; }

/* ========== 业务总览 ========== */
.project-overview {
  background: white; border-radius: 12px; padding: 1.5rem 1.75rem;
  margin-bottom: 1rem; border: 1px solid #e8eaee;
}
.overview-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.25rem; }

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
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 16px; flex-direction: row;
}
.panel-title { font-size: 16px; font-weight: 600; color: #262626; display: flex; align-items: center; gap: 10px; }
.panel-status-badge { font-size: 12px; padding: 2px 8px; border-radius: 10px; font-weight: normal; }
.panel-status-badge.completed { background: #f6ffed; color: #52C41A; }
.panel-status-badge.active { background: #e6f7ff; color: #1890ff; }
.panel-status-badge.pending { background: #f5f5f5; color: #8c8c8c; }
.panel-status-badge.rejected { background: #fff2f0; color: #EF4444; }
.panel-status-badge.unsupported { background: #fffbe6; color: #FAAD14; }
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
.field-label { font-size: 12px; color: #8c8c8c; }
.field-value { font-size: 13px; font-weight: 500; color: #262626; }
.field-value.primary { color: #2563EB; }

/* ========== 资产评级相关样式 ========== */
/* 基础信息 */
.rating-basic-info {
  background: #FFF;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  display: flex;
  gap: 20px;
}

.basic-info-cover {
  flex-shrink: 0;
  width: 120px;
  height: auto;
  border-radius: 8px;
  overflow: hidden;
  background: #F3F4F6;
  display: flex;
  align-items: center;
  justify-content: center;
}

.basic-info-cover .cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.basic-info-content {
  flex: 1;
  min-width: 0;
}

.basic-info-name {
  font-size: 18px;
  font-weight: 600;
  color: #1F2937;
}

.basic-info-name-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #F3F4F6;
}

.rating-status-tag {
  font-size: 12px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 4px;
  white-space: nowrap;
  flex-shrink: 0;
}

.rating-status-tag.pending {
  color: #6B7280;
  background: #F3F4F6;
}

.rating-status-tag.active {
  color: #D97706;
  background: #FEF3C7;
}

.rating-status-tag.completed {
  color: #059669;
  background: #D1FAE5;
}

.basic-info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 24px;
}

.basic-info-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.basic-label {
  font-size: 12px;
  color: #9CA3AF;
  font-weight: 400;
}

.basic-value {
  font-size: 14px;
  color: #1F2937;
  font-weight: 500;
}

.basic-value.primary {
  color: #2563EB;
}

/* 评级机构列表（Trading风格） */
.cert-section { margin-top: 16px; }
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
.cert-action-btn {
  padding: 4px 12px; background: #3B82F6; color: #fff; border: none; border-radius: 6px;
  font-size: 12px; cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.cert-action-btn:hover { background: #2563EB; }
.cert-action-btn.btn-disabled {
  background: #E5E7EB; color: #9CA3AF; cursor: not-allowed;
}
.cert-action-btn.btn-disabled:hover { background: #E5E7EB; }
.cert-material-hint {
  display: flex; align-items: center; gap: 6px; margin-top: 8px;
  font-size: 12px; color: #F59E0B;
}
.cert-material-hint svg { width: 14px; height: 14px; flex-shrink: 0; }

/* 评级机构选择弹窗 */
.provider-modal-box { width: 640px; }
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

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin: 0 0 12px 0;
}

.agency-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.agency-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #F9FAFB;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.agency-item:hover {
  border-color: #3B82F6;
  background: #F0F7FF;
}

.agency-item.selected {
  border-color: #3B82F6;
  background: #EFF6FF;
  box-shadow: 0 0 0 1px #3B82F6;
}

.agency-checkbox {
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

.agency-checkbox.checked {
  background: #3B82F6;
  border-color: #3B82F6;
}

.agency-checkbox svg {
  width: 14px;
  height: 14px;
  color: #FFF;
}

.agency-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667EEA 0%, #764BA2 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  color: #FFF;
  flex-shrink: 0;
}

.agency-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.agency-name {
  font-size: 15px;
  font-weight: 500;
  color: #1F2937;
}



/* 材料部分 */
.materials-section {
  margin-top: 20px;
}

.material-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.material-card {
  background: #FFF;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.material-card:hover {
  border-color: #93C5FD;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.1);
}

.material-card.material-missing {
  border-color: #FECACA;
  background: #FFFBFB;
}

.material-card.material-missing:hover {
  border-color: #FCA5A5;
}

/* 材料三角形角标 */
.material-corner-badge {
  position: absolute;
  top: 0;
  right: 0;
  width: 0;
  height: 0;
  z-index: 2;
}
.material-corner-badge.submitted {
  border-top: 44px solid #10B981;
  border-left: 44px solid transparent;
}
.material-corner-badge.pending {
  border-top: 44px solid #F59E0B;
  border-left: 44px solid transparent;
}
.corner-badge-text {
  position: absolute;
  display: inline-block; /* 必须加！否则旋转不生效 */
  transform: rotate(-45deg); 
  top: -44px;
  right: 10px;
  font-size: 10px;
  color: #FFF;
  font-weight: 500;
  writing-mode: vertical-rl;
  letter-spacing: 1px;
  line-height: 1;
}

.material-card-top {
  padding: 12px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.material-card-name {
  font-size: 13px;
  font-weight: 600;
  color: #1F2937;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.material-card-meta {
  font-size: 11px;
  color: #9CA3AF;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.material-card-preview {
  height: 120px;
  margin: 0 10px 10px;
  border-radius: 8px;
  overflow: hidden;
  /* background: #F3F4F6; */
  position: relative;
}

.material-card-preview.has-file {
  cursor: pointer;
}

.material-thumbnail-iframe {
  width: 100%;
  height: 100%;
  border: none;
  pointer-events: none;
}

.material-thumbnail-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.material-cert-preview {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.material-cert-preview svg {
  width: 32px;
  height: 32px;
  color: #2563EB;
}

.material-cert-preview span {
  font-size: 11px;
  color: #2563EB;
  font-weight: 500;
}

.material-file-icon {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.material-file-icon svg {
  width: 32px;
  height: 32px;
  color: #6B7280;
}

.material-file-icon span {
  font-size: 11px;
  color: #9CA3AF;
  font-weight: 500;
}

.material-upload-area {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s;
  /* border: 2px dashed #D1D5DB;
  border-radius: 8px;
  background: #F9FAFB; */
}

.material-upload-area:hover {
  border-color: #3B82F6;
  background: #EFF6FF;
}

.material-upload-area svg {
  width: 28px;
  height: 28px;
  color: #9CA3AF;
}

.material-upload-area:hover svg {
  color: #3B82F6;
}

.material-upload-area span {
  font-size: 11px;
  color: #9CA3AF;
}

.material-upload-area:hover span {
  color: #3B82F6;
}

/* ========== 评级结果阶段 ========== */
.result-section-title {
  font-size: 14px;
  font-weight: 500;
  color: #262626;
  margin-bottom: 10px;
}

/* 机构分组 */
.provider-result-group {
  margin-bottom: 24px;
  padding: 20px;
  background: #FAFAFA;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
}
.provider-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #E5E7EB;
}
.provider-group-name {
  font-size: 15px;
  font-weight: 600;
  color: #1F2937;
}
.provider-group-status {
  font-size: 12px;
  font-weight: 500;
  padding: 2px 10px;
  border-radius: 12px;
}
.provider-group-status.completed {
  background: #D1FAE5;
  color: #059669;
}
.provider-group-status.processing {
  background: #DBEAFE;
  color: #2563EB;
}
/* 评级等待中 */
.rating-pending-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  gap: 12px;
}
.pending-spinner-wrap {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pending-spinner-wrap .spinner-ring {
  width: 32px;
  height: 32px;
  border: 3px solid #E5E7EB;
  border-top-color: #2563EB;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  position: relative;
}
.pending-main-text {
  font-size: 16px;
  font-weight: 600;
  color: #1F2937;
}
.pending-sub-text {
  font-size: 13px;
  color: #6B7280;
  text-align: center;
  max-width: 400px;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 一、评级结果卡片 */
.rating-result-card {
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 24px;
}
.result-main-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
.result-grade-level {
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
  flex-shrink: 0;
  min-width: 80px;
  text-align: center;
}
.result-grade-level.grade-aaa { color: #059669; }
.result-grade-level.grade-aa { color: #2563EB; }
.result-grade-level.grade-a { color: #7C3AED; }
.result-grade-level.grade-bbb { color: #D97706; }
.result-grade-level.grade-bb, .result-grade-level.grade-b { color: #DC2626; }
.result-grade-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.result-grade-score {
  font-size: 18px;
  font-weight: 600;
  color: #1F2937;
  line-height: 1.2;
}
.result-grade-desc {
  font-size: 13px;
  color: #6B7280;
  line-height: 1.5;
}
.result-divider {
  border-top: 1px dashed #D1D5DB;
  margin: 14px 0;
}
.result-basic-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.result-basic-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.rb-label {
  font-size: 12px;
  color: #9CA3AF;
}
.rb-value {
  font-size: 13px;
  color: #1F2937;
  font-weight: 500;
}
.rb-value.risk {
  color: #D97706;
}

/* 二、评级详情 */
.rating-detail-section {
  margin-bottom: 24px;
}
.rating-detail-content {
  display: flex;
  gap: 24px;
  align-items: stretch;
}
.radar-chart-wrap {
  flex-shrink: 0;
  width: 320px;
  height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  overflow: visible;
  border-right: 1px dashed #dcdfe6;
}
.radar-chart {
  width: 100%;
  height: 100%;
}
.radar-label {
  font-size: 9px;
  fill: #374151;
  text-anchor: middle;
  font-weight: 500;
}
.radar-score {
  font-size: 8px;
  fill: #2563EB;
  text-anchor: middle;
  font-weight: 600;
}
.dimension-bar-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 0;
  justify-content: center;
}
.dimension-bar-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.db-label {
  font-size: 12px;
  color: #374151;
  font-weight: 500;
  min-width: 80px;
  text-align-last: justify;
  flex-shrink: 0;
}
.db-bar-wrap {
  flex: 1;
  height: 10px;
  background: #F3F4F6;
  border-radius: 5px;
  overflow: hidden;
}
.db-bar-fill {
  height: 100%;
  border-radius: 5px;
  transition: width 0.3s ease;
}
.db-bar-fill.bar-dim-0 { background: linear-gradient(90deg, #3B82F6, #60A5FA); }
.db-bar-fill.bar-dim-1 { background: linear-gradient(90deg, #10B981, #34D399); }
.db-bar-fill.bar-dim-2 { background: linear-gradient(90deg, #8B5CF6, #A78BFA); }
.db-bar-fill.bar-dim-3 { background: linear-gradient(90deg, #F59E0B, #FBBF24); }
.db-bar-fill.bar-dim-4 { background: linear-gradient(90deg, #EF4444, #F87171); }
.db-bar-fill.bar-dim-5 { background: linear-gradient(90deg, #06B6D4, #22D3EE); }
.db-score {
  font-size: 14px;
  font-weight: 500;
  min-width: 90px;
  text-align: right;
  flex-shrink: 0;
}
.db-score.score-dim-0 { color: #3B82F6; }
.db-score.score-dim-1 { color: #10B981; }
.db-score.score-dim-2 { color: #8B5CF6; }
.db-score.score-dim-3 { color: #D97706; }
.db-score.score-dim-4 { color: #EF4444; }
.db-score.score-dim-5 { color: #06B6D4; }

/* 三、评级产物 */
.rating-products-section {
  margin-bottom: 24px;
}
.rating-products-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.rating-product-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
}
.rp-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.rp-icon svg { width: 20px; height: 20px; }
.rp-icon-report { background: #DBEAFE; color: #2563EB; }
.rp-icon-cert { background: #D1FAE5; color: #059669; }
.rp-icon-notice { background: #FEF3C7; color: #D97706; }
.rp-icon-chain { background: #EDE9FE; color: #7C3AED; }
.rp-icon-checklist { background: #FCE7F3; color: #DB2777; }
.rp-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.rp-name {
  font-size: 14px;
  font-weight: 500;
  color: #1F2937;
}
.rp-desc {
  font-size: 12px;
  color: #9CA3AF;
}
.rp-download-btn {
  padding: 6px 14px;
  background: transparent;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  color: #2563EB;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  font-weight: 500;
}
.rp-download-btn:hover {
  color: #1D4ED8;
  text-decoration: underline;
}

/* 四、评级操作 */
.rating-action-section {
  padding-top: 16px;
  border-top: 1px solid #E5E7EB;
}
.apply-finance-btn {
  width: 100%;
  padding: 12px;
  font-size: 15px;
}
.speculative-grade-notice {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  background: linear-gradient(135deg, #FEF3C7, #FDE68A);
  border-radius: 10px;
  border: 1px solid #FCD34D;
}
.speculative-grade-notice svg {
  width: 20px;
  height: 20px;
  color: #D97706;
  flex-shrink: 0;
}
.speculative-grade-notice span {
  font-size: 14px;
  color: #92400E;
  font-weight: 500;
}

/* ========== 金融应用阶段 ========== */
.finance-services {
  display: flex;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.finance-service-card {
  display: flex; flex-direction: column; align-items: center;
  gap: 8px; padding: 24px 16px; background: #FAFBFC;
  border: 1px solid #E5E7EB; border-radius: 10px;
  cursor: pointer; transition: all 0.2s; text-align: center;
}
.finance-service-card:hover {
  border-color: #2563EB; background: #EFF6FF;
  transform: translateY(-2px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
}
.finance-service-card.selected { border-color: #2563EB; background: #EFF6FF; }
.fs-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
.fs-icon svg { width: 24px; height: 24px; }
.fs-icon.icon-table { background: #EFF6FF; color: #2563EB; }
.fs-icon.icon-pledge { background: #F0FDF4; color: #059669; }
.fs-icon.icon-trust { background: #FFF7ED; color: #D97706; }
.fs-icon.icon-insurance { background: #FEF2F2; color: #DC2626; }
.fs-name { font-size: 14px; font-weight: 600; color: #1F2937; }
.fs-desc { font-size: 12px; color: #6B7280; line-height: 1.4; }

/* 返回选择按钮 */
.btn-back-select {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 12px; font-size: 12px; color: #6B7280;
  background: #FFF; border: 1px solid #D1D5DB; border-radius: 6px;
  cursor: pointer; transition: all 0.15s;
}
.btn-back-select:hover { border-color: #2563EB; color: #2563EB; }
.btn-back-select svg { width: 14px; height: 14px; }

/* 子步骤进度条 */
.finance-flow-steps {
  display: flex; gap: 0; margin-bottom: 20px;
  background: #F9FAFB; border-radius: 8px; padding: 12px 16px;
  border: 1px solid #E5E7EB;
}
.ff-step {
  flex: 1; display: flex; align-items: center; gap: 8px;
  font-size: 13px; color: #9CA3AF; position: relative;
}
.ff-step::after {
  content: ''; position: absolute; right: -8px; top: 50%;
  width: 16px; height: 1px; background: #D1D5DB;
}
.ff-step:last-child::after { display: none; }
.ff-step.active { color: #2563EB; font-weight: 500; }
.ff-step.done { color: #059669; }
.ff-step-dot {
  width: 22px; height: 22px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 600; flex-shrink: 0;
  background: #F3F4F6; color: #9CA3AF; border: 1.5px solid #D1D5DB;
}
.ff-step.active .ff-step-dot { background: #EFF6FF; color: #2563EB; border-color: #2563EB; }
.ff-step.done .ff-step-dot { background: #F0FDF4; color: #059669; border-color: #059669; }

/* 步骤内容 */
.finance-step-content { margin-top: 4px; }
.step-section-title { font-size: 14px; font-weight: 600; color: #1F2937; margin: 0 0 16px; }

/* 机构选择 */
.agency-select-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 16px;
}
.agency-card {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 16px 12px; background: #FAFBFC; border: 1px solid #E5E7EB;
  border-radius: 8px; cursor: pointer; transition: all 0.15s; text-align: center;
}
.agency-card:hover { border-color: #93C5FD; background: #EFF6FF; }
.agency-card.selected { border-color: #2563EB; background: #EFF6FF; box-shadow: 0 0 0 1px #2563EB; }
.agency-logo {
  width: 80px; height: 60px; border-radius: 8px; color: #2563EB;
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; font-weight: 700; overflow: hidden;
}
.agency-logo-img { width: 100%; height: 100%; object-fit: contain; border-radius: 8px; }
.agency-logo-svg { width: 60px; height: 100%; }
.agency-logo-svg--citic { width: 48px; height: 28px; }
.agency-name { font-size: 13px; font-weight: 600; color: #1F2937; }
.agency-desc { font-size: 11px; color: #6B7280; }
.agency-meta { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 2px; }
.agency-rating { font-size: 11px; color: #F59E0B; letter-spacing: -1px; }
.agency-rating .rating-half { opacity: 0.35; letter-spacing: 0; }
.agency-served { font-size: 10px; color: #9CA3AF; }

/* 输入行 */
.finance-input-row { margin-bottom: 16px; }
.finance-input-label { display: block; font-size: 13px; color: #374151; margin-bottom: 6px; font-weight: 500; }
.finance-input {
  width: 100%; padding: 8px 12px; font-size: 13px;
  border: 1px solid #D1D5DB; border-radius: 6px; outline: none;
  transition: border-color 0.15s; box-sizing: border-box;
}
.finance-input:focus { border-color: #2563EB; box-shadow: 0 0 0 2px rgba(37,99,235,0.1); }

/* 操作按钮 */
.finance-action-btn { margin-top: 12px; width: 100%; }
.finance-action-btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* 处理中卡片 */
.step-processing-card {
  display: flex; align-items: center; gap: 16px;
  padding: 20px; background: linear-gradient(135deg, #EFF6FF, #F0F7FF);
  border-radius: 10px; border: 1px solid #BFDBFE; margin-bottom: 12px;
}
.spinner-ring-sm {
  width: 36px; height: 36px; border: 3px solid #BFDBFE;
  border-top-color: #2563EB; border-radius: 50%;
  animation: spin 1s linear infinite; flex-shrink: 0;
}
@keyframes spin { to { transform: rotate(360deg); } }
.processing-info { display: flex; flex-direction: column; gap: 4px; }
.processing-title { font-size: 14px; font-weight: 600; color: #1E40AF; }
.processing-desc { font-size: 12px; color: #3B82F6; }

/* 结果卡片 */
.step-result-card {
  display: flex; align-items: flex-start; gap: 14px;
  padding: 16px 20px; border-radius: 10px; margin-bottom: 16px;
}
.step-result-card.success { background: #F0FDF4; border: 1px solid #BBF7D0; }
.step-result-card.warning { background: #FEF3C7; border: 1px solid #FDE68A; }
.step-result-card .result-icon { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.step-result-card.success .result-icon { background: #DCFCE7; color: #059669; }
.step-result-card.warning .result-icon { background: #FEF3C7; color: #D97706; }
.step-result-card .result-icon svg { width: 18px; height: 18px; }
.result-info { display: flex; flex-direction: column; gap: 4px; }
.result-title { font-size: 14px; font-weight: 600; }
.step-result-card.success .result-title { color: #065F46; }
.step-result-card.warning .result-title { color: #92400E; }
.result-desc { font-size: 12px; color: #6B7280; }

/* 详情卡片 */
.finance-detail-card {
  background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px;
  padding: 16px; margin-bottom: 12px;
}
.detail-card-title { font-size: 13px; font-weight: 600; color: #1F2937; margin: 0 0 12px; padding-bottom: 8px; border-bottom: 1px dashed #E5E7EB; display: flex; align-items: center; justify-content: space-between; }
.detail-items { display: flex; flex-direction: column; gap: 10px; }
.detail-item { display: flex; justify-content: space-between; align-items: center; }
.di-label { font-size: 12px; color: #6B7280; }
.di-value { font-size: 12px; color: #374151; }
.di-value.primary { color: #2563EB; font-weight: 600; }
.di-value.mono { font-family: 'SF Mono', 'Fira Code', monospace; font-size: 11px; color: #6B7280; }

/* 协议文件行 */
.agreement-file-row {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 14px; background: #FFF; border: 1px solid #E5E7EB;
  border-radius: 6px; margin-bottom: 12px;
}
.agreement-file-info { display: flex; align-items: center; gap: 8px; }
.agreement-file-info svg { width: 16px; height: 16px; color: #6B7280; }
.agreement-name { font-size: 13px; color: #374151; font-weight: 500; }
.btn-download-file {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 12px; font-size: 12px; color: #2563EB;
  background: #EFF6FF; border: 1px solid #BFDBFE;
  border-radius: 4px; cursor: pointer; transition: all 0.15s;
}
.btn-download-file:hover { background: #DBEAFE; border-color: #93C5FD; }

/* 上传区 */
.upload-section { margin-bottom: 4px; }
.upload-label { display: block; font-size: 12px; color: #6B7280; margin-bottom: 6px; }
.btn-upload-file {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 16px; font-size: 12px; color: #374151;
  background: #FFF; border: 1px dashed #D1D5DB; border-radius: 6px;
  cursor: pointer; transition: all 0.15s; width: 100%; justify-content: center;
}
.btn-upload-file:hover { border-color: #2563EB; color: #2563EB; background: #EFF6FF; }
.btn-upload-file svg { width: 14px; height: 14px; }

/* 区块链存证卡片 */
.chain-evidence-card {
  background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px;
  padding: 16px; margin-bottom: 12px;
}
.evidence-header { margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px dashed #E5E7EB; display: flex; align-items: center; justify-content: space-between; }
.evidence-title { font-size: 13px; font-weight: 600; color: #1F2937; }
.evidence-items { display: flex; flex-direction: column; gap: 8px; }
.evidence-item { display: flex; justify-content: space-between; align-items: center; }
.ev-label { font-size: 12px; color: #6B7280; }
.ev-value { font-size: 12px; color: #374151; }
.ev-value.primary { color: #2563EB; font-weight: 600; }
.ev-value.mono { font-family: 'SF Mono', 'Fira Code', monospace; font-size: 11px; color: #6B7280; }

/* 查看证书按钮 */
.btn-cert-view {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 10px; font-size: 12px; color: #059669;
  background: #F0FDF4; border: 1px solid #BBF7D0;
  border-radius: 4px; cursor: pointer; transition: all 0.15s;
  font-weight: 500; flex-shrink: 0;
}
.btn-cert-view:hover { background: #DCFCE7; border-color: #059669; }

/* 外部链接卡片 */
.external-link-card {
  padding: 14px 16px; background: #FFF7ED; border: 1px solid #FED7AA;
  border-radius: 8px; margin-bottom: 12px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
}
.el-desc { font-size: 12px; color: #9A3412; flex: 1; }
.btn-external-link {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 6px 14px; font-size: 12px; color: #FFF;
  background: #D97706; border: none; border-radius: 4px;
  cursor: pointer; transition: all 0.15s; flex-shrink: 0;
}
.btn-external-link:hover { background: #B45309; }

/* ========== BB评级-仅支持数据产品交易场景 ========== */
.trade-only-scenario {
  display: flex; flex-direction: column; gap: 20px;
}
.trade-only-header {
  display: flex; align-items: flex-start; gap: 16px;
  padding: 20px 24px; background: linear-gradient(135deg, #EFF6FF, #DBEAFE);
  border-radius: 12px; border: 1px solid #93C5FD;
}
.trade-only-icon {
  width: 48px; height: 48px; border-radius: 12px; background: #2563EB;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.trade-only-icon svg { width: 24px; height: 24px; color: #FFF; }
.trade-only-title-block { display: flex; flex-direction: column; gap: 4px; }
.trade-only-title { font-size: 16px; font-weight: 600; color: #1E40AF; }
.trade-only-subtitle { font-size: 13px; color: #3B82F6; line-height: 1.5; }
.trade-only-content { display: flex; flex-direction: column; gap: 16px; }
.trade-only-info-card {
  display: flex; flex-direction: column; gap: 12px;
  padding: 20px; background: #FAFBFC; border: 1px solid #E5E7EB; border-radius: 10px;
}
.trade-info-row {
  display: flex; align-items: baseline; gap: 12px;
  padding: 8px 0; border-bottom: 1px solid #F3F4F6;
}
.trade-info-row:last-child { border-bottom: none; }
.trade-info-label {
  width: 90px; flex-shrink: 0; font-size: 13px; color: #9CA3AF; font-weight: 500;
}
.trade-info-value { font-size: 14px; color: #374151; }
.trade-info-value.disabled { color: #9CA3AF; }
.rating-grade-inline {
  display: inline-block; padding: 2px 8px; border-radius: 4px;
  font-size: 13px; font-weight: 700; margin-right: 4px;
}
.rating-grade-inline.grade-bb { background: #FEF3C7; color: #B45309; }
.trade-only-notice {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 14px 18px; background: linear-gradient(135deg, #FEF3C7, #FDE68A);
  border-radius: 10px; border: 1px solid #FCD34D;
}
.trade-only-notice svg { width: 18px; height: 18px; color: #D97706; flex-shrink: 0; margin-top: 1px; }
.trade-only-notice span { font-size: 13px; color: #92400E; line-height: 1.5; }

.no-finance-notice {
  display: flex; align-items: flex-start; gap: 16px;
  padding: 24px; background: linear-gradient(135deg, #FEF3C7, #FDE68A);
  border-radius: 12px; border: 1px solid #F59E0B;
}
.notice-icon-wrap {
  width: 44px; height: 44px; border-radius: 50%; background: #F59E0B;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.notice-icon-wrap svg { width: 22px; height: 22px; color: #FFF; }
.notice-text-block { display: flex; flex-direction: column; gap: 6px; }
.notice-title { font-size: 16px; font-weight: 600; color: #92400E; }
.notice-desc { font-size: 13px; color: #A16207; line-height: 1.6; }
.notice-desc strong { color: #92400E; font-weight: 700; }

.start-rating-btn {
  margin-top: 16px;
  width: 100%;
}

.start-rating-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px dashed #E5E7EB;
}

.btn-start-step {
  background: #2563EB;
  border: none;
  color: #FFF;
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-start-step:hover:not(:disabled) {
  filter: brightness(1.1);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-start-step:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-start-step svg {
  width: 16px;
  height: 16px;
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

/* ========== 结果卡片 ========== */
.eval-result-card { background: #F9FAFB; border-radius: 12px; padding: 24px; margin-top: 16px; }
.eval-score-section { display: flex; align-items: center; justify-content: center; gap: 20px; margin-bottom: 20px; }
.eval-score-circle {
  width: 100px; height: 100px; border-radius: 50%; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
}
.eval-score-circle.grade-a { background: linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%); }
.eval-score-circle.grade-b { background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%); }
.eval-score-circle.grade-c { background: linear-gradient(135deg, #FEE2E2 0%, #FECACA 100%); }
.score-value { font-size: 28px; font-weight: 700; color: var(--color-text, #1F2937); }
.score-label { font-size: 11px; color: #6B7280; }
.eval-grade-badge { font-size: 20px; font-weight: 700; padding: 8px 16px; border-radius: 8px; }
.eval-grade-badge.grade-a { background: #D1FAE5; color: #059669; }
.eval-grade-badge.grade-b { background: #FEF3C7; color: #D97706; }
.eval-grade-badge.grade-c { background: #FEE2E2; color: #DC2626; }
.eval-info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.eval-info-item { display: flex; flex-direction: column; gap: 4px; text-align: left; }
.eval-info-label { font-size: 12px; color: #6B7280; }
.eval-info-value { font-size: 14px; color: #1F2937; font-weight: 500; }

/* ========== 开始按钮 ========== */
.btn-start-step {
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  border: none; color: #fff; padding: 10px 28px; border-radius: 8px;
  font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.2s;
  display: inline-flex; align-items: center; gap: 8px;
}
.btn-start-step:hover { filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(59,130,246,0.3); }

/* ========== 侧边栏 ========== */
.detail-sidebar { flex: 35; display: flex; flex-direction: column; gap: 1rem; }
.sidebar-card { background: white; border-radius: 12px; border: 1px solid #e8eaee; padding: 20px; }
.sidebar-title { font-size: 14px; font-weight: 600; color: #262626; margin: 0 0 16px 0; }
.token-info-block {
  display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding: 12px; border-radius: 8px;
}
.token-info-block.icon-pending { background: #F3F4F6; }
.token-info-block.icon-rating { background: #FEF3C7; }
.token-info-block.icon-insurance { background: #EDE9FE; }
.token-info-block.icon-trust { background: #f6ffed; }
.token-info-block.icon-table { background: #DBEAFE; }
.token-info-block.icon-finance { background: #FEF3C7; }
.token-icon-wrap {
  width: 36px; height: 36px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.icon-pending .token-icon-wrap { background: #6B7280; }
.icon-rating .token-icon-wrap { background: #F59E0B; }
.icon-insurance .token-icon-wrap { background: #7C3AED; }
.icon-trust .token-icon-wrap { background: #059669; }
.icon-table .token-icon-wrap { background: #2563EB; }
.icon-finance .token-icon-wrap { background: #D97706; }
.token-icon-wrap svg { width: 18px; height: 18px; color: #fff; }
.token-id { font-size: 14px; font-weight: 600; color: #262626; }
.sidebar-fields { display: flex; flex-direction: column; gap: 10px; }
.sidebar-field { display: flex; justify-content: space-between; align-items: center; }
.s-label { font-size: 12px; color: #9CA3AF; }
.s-value { font-size: 13px; font-weight: 500; color: #262626; }
.s-value.primary { color: #2563EB; }

/* 右侧评级信息 */
.sidebar-no-rating {
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  padding: 24px 0; color: #9CA3AF;
}
.no-rating-icon {
  width: 40px; height: 40px; background: #F3F4F6; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}
.no-rating-icon svg { width: 20px; height: 20px; color: #9CA3AF; }
.no-rating-text { font-size: 13px; color: #9CA3AF; }

.sidebar-rating-info {
  display: flex; flex-direction: column; gap: 14px;
}
.rating-info-header {
  display: flex; align-items: center; gap: 12px;
  padding: 12px; border-radius: 8px; background: #F9FAFB;
}
.rating-grade-badge {
  display: inline-flex; align-items: center; justify-content: center;
  width: 48px; height: 32px; border-radius: 6px;
  font-size: 16px; font-weight: 800; letter-spacing: 0.5px;
}
.rating-grade-badge.grade-aaa { background: #DBEAFE; color: #1D4ED8; }
.rating-grade-badge.grade-aa { background: #DBEAFE; color: #2563EB; }
.rating-grade-badge.grade-a { background: #DBEAFE; color: #3B82F6; }
.rating-grade-badge.grade-bbb { background: #FEF3C7; color: #B45309; }
.rating-grade-badge.grade-bb { background: #FEE2E2; color: #DC2626; }
.rating-grade-badge.grade-b { background: #FEE2E2; color: #EF4444; }

.rating-info-right {
  display: flex; flex-direction: column; gap: 2px;
}
.rating-score { font-size: 18px; font-weight: 700; color: #262626; }
.rating-grade-desc { font-size: 12px; color: #6B7280; }

.rating-info-fields { display: flex; flex-direction: column; gap: 8px; }
.rating-info-field {
  display: flex; justify-content: space-between; align-items: center;
}
.ri-label { font-size: 12px; color: #9CA3AF; }
.ri-value { font-size: 13px; font-weight: 500; color: #262626; }

.rating-info-tip {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 10px; border-radius: 6px; background: #EFF6FF;
  font-size: 12px; color: #2563EB;
}
.rating-info-tip svg { width: 14px; height: 14px; flex-shrink: 0; }

@media (max-width: 1200px) {
  .info-grid { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 768px) {
  .info-grid { grid-template-columns: 1fr; }
  .detail-content { flex-direction: column; }
  .stage-cards { flex-direction: column; }
}

/* ========== 评级机构选择按钮 ========== */
.btn-select-agency {
  padding: 6px 14px;
  background: #3B82F6;
  color: #FFF;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-select-agency:hover {
  background: #2563EB;
}

/* ========== 机构状态图标 ========== */
.cert-provider-status {
  display: flex;
  align-items: center;
}

.cert-status-icon.completed {
  width: 18px;
  height: 18px;
  color: #52C41A;
}

.cert-processing-spinner-sm {
  width: 16px;
  height: 16px;
  border: 2px solid #E5E7EB;
  border-top-color: #3B82F6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.cert-pending-dot-sm {
  width: 8px;
  height: 8px;
  background: #D1D5DB;
  border-radius: 50%;
}

.cert-provider-name {
flex: 1;
  font-size: 13px;
  font-weight: 500;
  color: #1F2937;
}

.cert-provider-state {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;

}

.cert-provider-state.pending {
  background: #F3F4F6;
  color: #6B7280;
}

.cert-provider-state.processing {
  background: #FEF3C7;
  color: #D97706;
}

.cert-provider-state.completed {
  background: #D1FAE5;
  color: #059669;
}

.cert-report-link {
  font-size: 12px;
  color: #2563EB;
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px 6px;
  text-decoration: underline;
}
.cert-report-link:hover {
  text-decoration: underline;
}

.cert-empty-hint {
  font-size: 13px;
  color: #9CA3AF;
  text-align: center;
  padding: 16px;
}

/* ========== 金融应用tab样式 ========== */
.finance-tabs {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  padding: 0 8px;
}

.finance-tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 12px;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  background: #FFF;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
}

.finance-tab:hover {
  border-color: #9CA3AF;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.finance-tab.active {
  border-color: #2563EB;
  background: #F0F9FF;
  box-shadow: 0 0 0 1px #2563EB;
}

.tab-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: #F3F4F6;
  margin-bottom: 8px;
}

.finance-tab.active .tab-icon {
  background: #DBEAFE;
}

.tab-icon svg {
  width: 18px;
  height: 18px;
  color: #6B7280;
}

.finance-tab.active .tab-icon svg {
  color: #2563EB;
}

.tab-name {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 4px;
}

.tab-status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 12px;
  background: #F3F4F6;
  color: #6B7280;
}

.tab-status.pending {
  background: #FEF3C7;
  color: #D97706;
}

.tab-status.processing {
  background: #DBEAFE;
  color: #2563EB;
}

.tab-status.completed {
  background: #D1FAE5;
  color: #059669;
}

.tab-status.rejected {
  background: #FEE2E2;
  color: #EF4444;
}

.finance-tab-content {
  min-height: 400px;
}

.finance-type-header {
  margin-bottom: 24px;
  padding: 0 8px;
}

.finance-type-title {
  font-size: 18px;
  font-weight: 600;
  color: #1F2937;
  margin: 0 0 8px 0;
}

.finance-type-desc {
  font-size: 14px;
  color: #6B7280;
}

/* ========== 弹窗样式 ========== */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-box {
  background: #FFF;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  width: 640px;
  max-width: 90vw;
}

.provider-modal-box {
  width: 720px;
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #E5E7EB;
}

.modal-head-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.modal-dot {
  width: 6px;
  height: 6px;
  background: #3B82F6;
  border-radius: 50%;
}

.modal-head-title {
  font-size: 16px;
  font-weight: 600;
  color: #1F2937;
  margin: 0;
}

.modal-close {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: #9CA3AF;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.modal-close:hover {
  background: #F3F4F6;
  color: #6B7280;
}
.modal-close svg {
  width: 16px;
  height: 16px;
}

.modal-form {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.modal-foot {
  padding: 20px 24px;
  border-top: 1px solid #E5E7EB;
  background: #FAFAFA;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 0 0 10px 10px;
}

.modal-foot-actions {
  display: flex;
  gap: 10px;
}

.btn-cancel {
  padding: 8px 20px;
  border-radius: 6px;
  border: 1px solid #D1D5DB;
  background: #FFF;
  color: #6B7280;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-cancel:hover {
  border-color: #9CA3AF;
}

.btn-submit {
  padding: 8px 20px;
  border-radius: 6px;
  border: none;
  background: #2563EB;
  color: #FFF;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-submit:hover:not(:disabled) {
  background: #1D4ED8;
}
.btn-submit:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* ========== 弹窗表单 ========== */
.provider-form-section {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px dashed #E5E7EB;
}

.provider-form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.provider-form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.provider-form-group.full-width {
  grid-column: 1 / -1;
}

.provider-form-label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.provider-form-label .required {
  color: #DC2626;
}

.form-select {
  padding: 8px 12px;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  font-size: 14px;
  color: #1F2937;
  background: #FFF;
  outline: none;
  transition: border-color 0.2s;
}
.form-select:focus {
  border-color: #3B82F6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

.form-textarea {
  padding: 8px 12px;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  font-size: 14px;
  color: #1F2937;
  resize: vertical;
  outline: none;
  transition: border-color 0.2s;
}
.form-textarea:focus {
  border-color: #3B82F6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

/* ========== 机构列表 ========== */
.provider-list-title {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin: 0 0 12px 0;
}

.provider-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.provider-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #F9FAFB;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.provider-item:hover {
  border-color: #3B82F6;
  background: #F0F7FF;
}

.provider-item.selected {
  border-color: #3B82F6;
  background: #EFF6FF;
  box-shadow: 0 0 0 1px #3B82F6;
}

.provider-item.already-added {
  opacity: 0.55;
  cursor: default;
}

.provider-checkbox {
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

.provider-checkbox.checked {
  background: #3B82F6;
  border-color: #3B82F6;
}

.provider-checkbox svg {
  width: 14px;
  height: 14px;
  color: #FFF;
}

.provider-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667EEA 0%, #764BA2 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  color: #FFF;
  flex-shrink: 0;
}

.provider-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.provider-name {
  font-size: 15px;
  font-weight: 500;
  color: #1F2937;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.demo-badge {
  font-size: 10px;
  padding: 1px 6px;
  background: #FEF3C7;
  color: #D97706;
  border-radius: 3px;
  font-weight: 500;
  vertical-align: middle;
}

.provider-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.provider-rating {
  font-size: 12px;
  color: #F59E0B;
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.provider-projects {
  font-size: 12px;
  color: #6B7280;
}

.provider-price {
  font-size: 13px;
  color: #3B82F6;
  font-weight: 500;
  white-space: nowrap;
}

.already-added-tag {
  font-size: 11px;
  padding: 2px 8px;
  background: #E5E7EB;
  color: #6B7280;
  border-radius: 4px;
  font-weight: 500;
}

.selected-count {
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}

/* ========== 弹窗动画 ========== */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-pop-enter-active {
  transition: all 0.25s ease-out;
}
.modal-pop-leave-active {
  transition: all 0.2s ease-in;
}
.modal-pop-enter-from {
  opacity: 0;
  transform: scale(0.95);
}
.modal-pop-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
