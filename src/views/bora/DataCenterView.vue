<template>
  <div class="data-center-view">
    <!-- 页面标题 -->
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">BORA资产链管中心</h1>
        <p class="page-subtitle">统一管理数据资产全生命周期</p>
      </div>
      <div class="header-actions">
        <button class="btn-create" @click="openCreateAssetDialog">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          <span>创建资产</span>
        </button>
      </div>
    </header>

    <!-- 数据资产统计 -->
    <section class="section">
      <div class="stats-grid stats-grid-3">
        <!-- 卡片1：资产总数 -->
        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap total">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.total }}</span>
              <span class="stat-label">资产总数</span>
            </div>
            <div class="stat-trend up">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="18 15 12 9 6 15"/>
              </svg>
              +{{ stats.newToday }} 今日新增
            </div>
          </div>
          
          <div class="stat-item-list">
            <div v-for="item in distribution" :key="item.type" class="stat-item">
              <div class="stat-item-dot" :style="{ background: item.color }"></div>
              <span class="stat-item-name">{{ item.type }}</span>
              <span class="stat-item-count">{{ item.count }}</span>
              <span class="stat-item-percent">{{ item.percent }}%</span>
            </div>
          </div>
        </article>
        
        <!-- 卡片2：总数据量 -->
        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap size">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stats.totalSize }}</span>
              <span class="stat-label">总数据量</span>
            </div>
            <div class="stat-trend neutral">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              近30天
            </div>
          </div>
          
          <div class="stat-item-list">
            <div v-for="item in processingStats" :key="item.name" class="stat-item">
              <div class="stat-item-dot" :style="{ background: item.color }"></div>
              <span class="stat-item-name">{{ item.name }}</span>
              <span class="stat-item-size">{{ item.size }}</span>
            </div>
          </div>
        </article>

        <!-- 卡片3：安全云存储 -->
        <article class="stat-card">
          <div class="stat-card-header">
            <div class="stat-icon-wrap storage">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ storageStats.usedSpace }}/{{ storageStats.totalSpace }}</span>
              <span class="stat-label">安全云存储</span>
            </div>
          </div>
          
          <div class="storage-bar-wrap">
            <div class="storage-bar">
              <div class="storage-bar-fill" :style="{ width: storageStats.usagePercent + '%' }"></div>
            </div>
          </div>
          <div class="storage-details storage-details-4">
            <div class="storage-detail-item">
              <span class="storage-detail-label">总空间</span>
              <span class="storage-detail-value">{{ storageStats.totalSpace }}</span>
            </div>
            <div class="storage-detail-item">
              <span class="storage-detail-label">已用空间</span>
              <span class="storage-detail-value used">{{ storageStats.usedSpace }}</span>
            </div>
            <div class="storage-detail-item">
              <span class="storage-detail-label">剩余空间</span>
              <span class="storage-detail-value free">{{ storageStats.freeSpace }}</span>
            </div>
            <div class="storage-detail-item">
              <span class="storage-detail-label">使用率</span>
              <span class="storage-detail-value">{{ storageStats.usagePercent }}%</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 数据资产列表 -->
    <section class="section">
      <div class="section-header">
              <h2 class="section-title">数据资产</h2>
              <span class="result-count">共 {{ filteredData.length }} 条</span>
          </div>

      <!-- 类型筛选和搜索 -->
      <FilterSearchBar
        v-model="activeTab"
        v-model:searchKeyword="searchKeyword"
        :tabs="tabs"
        placeholder="搜索数据名称..."
        @reset="handleReset"
      />

      <div class="task-list">
        <!-- 空状态 -->
        <div v-if="filteredData.length === 0" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/>
            <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
            <line x1="12" y1="12" x2="12" y2="16"/>
            <line x1="10" y1="14" x2="14" y2="14"/>
          </svg>
          <span>暂无{{ activeTab === 'all' ? '' : getTabLabel(activeTab) }}数据资产</span>
          <button class="empty-create-btn" @click="openCreateAssetDialog">立即创建</button>
        </div>
        <!-- 资产列表 -->
        <article v-for="item in filteredData" :key="item.id" class="task-card">
          <div class="task-main" @click="showDetail(item)">
            <div class="task-icon" :style="{ background: item.iconBg }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" v-html="getSafeIcon(item.icon)"></svg>
            </div>
            <div class="task-info">
              <h3 class="task-name">{{ item.name }}</h3>
              <p class="task-meta">
                <span class="task-id">#{{ item.id }}</span>
                <span class="separator">·</span>
                <span>{{ getAssetTypeLabel(item) }}</span>
                <span class="separator">·</span>
                <span>{{ item.provider }}</span>
                <span class="separator">·</span>
                <span>{{ item.createTime }}</span>
              </p>
            </div>
          </div>
          <div class="task-status" @click="showDetail(item)">
            <div class="status-badge" :class="getAssetDisplayStatus(item).statusType">
              <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" v-html="getSafeIcon(getAssetDisplayStatus(item).statusIcon)"></svg>
              {{ getAssetDisplayStatus(item).status }}
            </div>
            <div class="task-meta-info">
              <span class="meta-tag">{{ item.size }}</span>
              <span class="meta-tag">{{ item.sensitivity }}</span>
            </div>
          </div>
          <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" @click="showDetail(item)">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </article>
      </div>
    </section>

    <!-- 创建数据资产弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="createDialogVisible" class="modal-mask" @click.self="createDialogVisible = false">
          <Transition name="modal-pop" appear>
            <div class="modal-box create-asset-modal" v-if="createDialogVisible">
              <!-- 头部 -->
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">创建数据资产</h3>
                </div>
                <button class="modal-close" @click="createDialogVisible = false" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <!-- 接入模式说明 -->
              <!-- <div class="modal-source-intro">
                <h4 class="intro-title">支持多种数据源接入</h4>
                <div class="intro-modes">
                  <span class="intro-mode">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                    文件上传
                  </span>
                  <span class="intro-mode">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
                    </svg>
                    数据库导入
                  </span>
                  <span class="intro-mode">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                    </svg>
                    API接入
                  </span>
                  <span class="intro-mode">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>
                    </svg>
                    IoT连接
                  </span>
                </div>
              </div> -->

              <!-- 表单内容 -->
              <div class="modal-form">
                <!-- 基本信息 -->
                <div class="form-section">
                  <div class="form-item">
                    <label class="form-label">
                      数据资产名称
                      <span class="required">*</span>
                    </label>
                    <input 
                      type="text" 
                      v-model="assetForm.name" 
                      class="form-input" 
                      placeholder="请输入数据资产名称"
                      maxlength="50"
                    ><span class="form-hint">{{ assetForm.name.length }}/50</span>
                  </div>

                  <div class="form-item">
                    <label class="form-label">
                      数据分类
                      <span class="required">*</span>
                    </label>
                    <select v-model="assetForm.category" class="form-select">
                      <option value="none">请选择行业领域</option>
                      <option value="能源电力">能源电力</option>
                      <option value="金融保险">金融保险</option>
                      <option value="医疗健康">医疗健康</option>
                      <option value="交通运输">交通运输</option>
                      <option value="工业制造">工业制造</option>
                      <option value="政务数据">政务数据</option>
                      <option value="气象环境">气象环境</option>
                      <option value="电信通信">电信通信</option>
                    </select>
                  </div>
                  <div class="form-item">
                    <label class="form-label">数据类型</label>
                    <select v-model="assetForm.dataType" class="form-select">
                      <option value="none">请选择数据类型</option>
                      <option value="结构化数据">结构化数据</option>
                      <option value="半结构化数据">半结构化数据</option>
                      <option value="非结构化数据">非结构化数据</option>
                      <option value="流式数据">流式数据</option>
                    </select>
                  </div>

                  <div class="form-item">
                    <label class="form-label">
                      安全等级
                      <span class="required">*</span>
                    </label>
                    <div class="security-level-group">
                      <label v-for="level in securityLevels" :key="level.value"
                              :class="['security-option', { active: assetForm.securityLevel === level.value }]"
                              @click="assetForm.securityLevel = level.value">
                        {{ level.label }}
                      </label>
                    </div>
                  </div>
                  
                  <div class="form-item">
                    <label class="form-label">更新频率</label>
                    <select v-model="assetForm.updateCycle" class="form-select">
                      <option value="">请选择更新频率</option>
                      <option value="实时">实时</option>
                      <option value="每分钟">每分钟</option>
                      <option value="每小时">每小时</option>
                      <option value="每日">每日</option>
                      <option value="每周">每周</option>
                      <option value="每月">每月</option>
                      <option value="不更新">不更新</option>
                    </select>
                  </div>

                  <div class="form-item">
                    <label class="form-label">持有方/归属</label>
                    <input 
                      type="text" 
                      v-model="assetForm.provider" 
                      class="form-input" 
                      placeholder="请输入数据提供方名称"
                    >
                  </div>

                  <div class="form-item">
                    <label class="form-label">资产简介</label>
                    <textarea 
                      v-model="assetForm.description" 
                      class="form-textarea" 
                      placeholder="请输入数据资产简介说明（可选）"
                      rows="3"
                      maxlength="200"
                    ></textarea>
                    <span class="form-hint">{{ assetForm.description.length }}/200</span>
                  </div>
                </div>
              </div>

              <!-- 底部 -->
              <div class="modal-foot">
                <button class="btn-cancel" @click="createDialogVisible = false">取消</button>
                <button 
                  class="btn-submit" 
                  :disabled="!assetForm.name.trim() || !assetForm.category || !assetForm.securityLevel"
                  @click="handleCreateAsset"
                >
                  确认创建
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 数据源预览弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showSourcePreviewModal" class="modal-mask" @click.self="closeSourcePreview">
          <Transition name="modal-pop" appear>
            <div class="modal-box source-preview-modal" v-if="showSourcePreviewModal">
              <!-- 头部 -->
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">数据源详情</h3>
                </div>
                <button class="modal-close" @click="closeSourcePreview" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <!-- 内容区 -->
              <div class="modal-form source-preview-form">
                <!-- 基本信息 -->
                <div class="preview-info-section">
                  <div class="preview-info-row">
                    <span class="preview-info-label">数据源类型</span>
                    <div class="source-type-tag" :style="{ background: getSourceModeColor(previewSourceData?.mode) }">
                      {{ getSourceModeName(previewSourceData?.mode) }}
                    </div>
                  </div>
                  <div class="preview-info-row">
                    <span class="preview-info-label">数据源名称</span>
                    <span class="preview-info-value">{{ getSourceDisplayName(previewSourceData) }}</span>
                  </div>
                  <div class="preview-info-row">
                    <span class="preview-info-label">基本信息</span>
                    <span class="preview-info-value">{{ getSourceMetaInfo(previewSourceData) }}</span>
                  </div>
                </div>

                <!-- 配置详情 -->
                <div class="preview-config-section" v-if="previewSourceData?.config">
                  <h4 class="preview-section-title">配置详情</h4>
                  <div class="config-list">
                    <template v-if="previewSourceData.mode === 'database'">
                      <div class="config-item">
                        <span class="config-label">数据库类型</span>
                        <span class="config-value">{{ previewSourceData.config.type || '-' }}</span>
                      </div>
                      <div class="config-item">
                        <span class="config-label">主机地址</span>
                        <span class="config-value">{{ previewSourceData.config.host || '-' }}</span>
                      </div>
                      <div class="config-item">
                        <span class="config-label">端口</span>
                        <span class="config-value">{{ previewSourceData.config.port || '-' }}</span>
                      </div>
                      <div class="config-item">
                        <span class="config-label">数据库名</span>
                        <span class="config-value">{{ previewSourceData.config.database || '-' }}</span>
                      </div>
                      <div class="config-item">
                        <span class="config-label">用户名</span>
                        <span class="config-value">{{ previewSourceData.config.username || '-' }}</span>
                      </div>
                    </template>
                    <template v-else-if="previewSourceData.mode === 'api'">
                      <div class="config-item">
                        <span class="config-label">API 地址</span>
                        <span class="config-value">{{ previewSourceData.config.url || '-' }}</span>
                      </div>
                      <div class="config-item">
                        <span class="config-label">请求方法</span>
                        <span class="config-value">{{ previewSourceData.config.method || 'GET' }}</span>
                      </div>
                      <div class="config-item">
                        <span class="config-label">认证方式</span>
                        <span class="config-value">{{ previewSourceData.config.authType || '-' }}</span>
                      </div>
                    </template>
                    <template v-else-if="previewSourceData.mode === 'iot'">
                      <div class="config-item">
                        <span class="config-label">协议类型</span>
                        <span class="config-value">{{ previewSourceData.config.protocol || '-' }}</span>
                      </div>
                      <div class="config-item">
                        <span class="config-label">连接地址</span>
                        <span class="config-value">{{ previewSourceData.config.broker || '-' }}</span>
                      </div>
                      <div class="config-item">
                        <span class="config-label">主题</span>
                        <span class="config-value">{{ previewSourceData.config.topic || '-' }}</span>
                      </div>
                    </template>
                    <template v-else-if="previewSourceData.mode === 'file'">
                      <div class="config-item">
                        <span class="config-label">文件数量</span>
                        <span class="config-value">{{ previewSourceData.config.files?.length || 0 }} 个</span>
                      </div>
                      <div v-for="(file, index) in previewSourceData.config.files" :key="index" class="config-item file-name-item">
                        <span class="config-label">{{ file.name }}</span>
                        <span class="config-value">{{ formatFileSize(file.size) }}</span>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 表字段预览弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showTablePreviewModal" class="modal-mask table-preview-overlay" @click.self="closeTablePreview">
          <Transition name="modal-pop" appear>
            <div class="modal-box table-preview-modal" v-if="showTablePreviewModal">
              <!-- 头部 -->
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">{{ previewTableData?.name }} 字段详情</h3>
                </div>
                <button class="modal-close" @click="closeTablePreview" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <!-- 内容区 -->
              <div class="modal-form table-preview-form">
                <div class="table-preview-info">
                  <span class="table-row-count">{{ previewTableData?.rowCount?.toLocaleString() }} 行</span>
                </div>
                <div class="table-preview-table">
                  <div class="field-preview-row header">
                    <span class="field-col">字段名</span>
                    <span class="field-col">类型</span>
                    <span class="field-col">可空</span>
                    <span class="field-col">示例值</span>
                  </div>
                  <div 
                    v-for="field in previewTableData?.fields" 
                    :key="field.name"
                    class="field-preview-row"
                  >
                    <span class="field-col">{{ field.name }}</span>
                    <span class="field-col type-tag">{{ field.type }}</span>
                    <span class="field-col">{{ field.nullable ? '是' : '否' }}</span>
                    <span class="field-col sample-value">{{ field.sample || '-' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 数据源编辑器弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="sourceEditorVisible" class="modal-mask" @click.self="sourceEditorVisible = false">
          <Transition name="modal-pop" appear>
            <div class="modal-box create-asset-modal" v-if="sourceEditorVisible">
              <!-- 头部 -->
              <div class="modal-head">
                <div class="modal-head-left">
                  <span class="modal-dot"></span>
                  <h3 class="modal-head-title">配置 {{ getSourceModeName(editingSource?.mode) }}</h3>
                </div>
                <button class="modal-close" @click="sourceEditorVisible = false" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <!-- 文件上传编辑器 -->
              <div v-if="editingSource?.mode === 'file'" class="modal-form">
                <div class="form-item">
                  <label class="form-label">
                    数据名称
                    <span class="required">*</span>
                  </label>
                  <input type="text" v-model="editingSource.config.name" class="form-input" placeholder="请输入数据名称">
                </div>
                <div class="form-item">
                  <label class="form-label">上传文件</label>
                  <div class="upload-zone">
                    <input type="file" ref="editorFileInput" class="file-input" accept=".xlsx,.xls,.csv,.json,.xml" multiple @change="handleEditorFileSelect">
                    <div v-if="!editingSource.config.files || editingSource.config.files.length === 0" class="upload-trigger" @click="$refs.editorFileInput.click()">
                      <svg class="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                        <polyline points="17 8 12 3 7 8"/>
                        <line x1="12" y1="3" x2="12" y2="15"/>
                      </svg>
                      <span>点击或拖拽上传文件</span>
                      <span class="upload-hint">支持 Excel、CSV、JSON、XML 格式</span>
                    </div>
                    <div v-else class="file-list">
                      <div v-for="(file, index) in editingSource.config.files" :key="index" class="file-item">
                        <svg class="file-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                          <polyline points="14 2 14 8 20 8"/>
                        </svg>
                        <span class="file-name">{{ file.name }}</span>
                        <span class="file-size">{{ formatFileSize(file.size) }}</span>
                        <button class="file-remove" @click="removeEditorFile(index)">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <!-- 文件预览 -->
                <div v-if="editingSource.config.files && editingSource.config.files.length > 0" class="preview-panel">
                  <div class="preview-panel-header">
                    <span class="preview-panel-title">文件预览</span>
                  </div>
                  <div class="preview-panel-body">
                    <div class="preview-info-tags">
                      <span class="info-tag success">{{ editingSource.config.files.length }} 个文件</span>
                      <span class="info-text">总计 {{ formatFileSize(editingSource.config.files.reduce((s, f) => s + f.size, 0)) }}</span>
                    </div>
                    <div class="field-preview-table">
                      <div class="field-preview-row header">
                        <span class="field-col">文件名</span>
                        <span class="field-col">大小</span>
                        <span class="field-col">类型</span>
                      </div>
                      <div v-for="(file, idx) in editingSource.config.files" :key="idx" class="field-preview-row">
                        <span class="field-col">{{ file.name }}</span>
                        <span class="field-col type-tag">{{ formatFileSize(file.size) }}</span>
                        <span class="field-col sample">{{ getFileExt(file.name) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 数据库编辑器 -->
              <div v-else-if="editingSource?.mode === 'database'" class="modal-form">
                <div class="form-item">
                  <label class="form-label">
                    数据名称
                    <span class="required">*</span>
                  </label>
                  <input type="text" v-model="editingSource.config.name" class="form-input" placeholder="请输入数据名称">
                </div>
                <div class="form-item">
                  <label class="form-label">数据库类型</label>
                  <div class="select-box">
                    <select v-model="editingSource.config.type" class="form-select">
                      <option value="mysql">MySQL</option>
                      <option value="oracle">Oracle</option>
                      <option value="postgresql">PostgreSQL</option>
                      <option value="sqlserver">SQL Server</option>
                    </select>
                  </div>
                </div>
                <div class="form-item">
                  <label class="form-label">
                    数据库名
                    <span class="required">*</span>
                  </label>
                  <input type="text" v-model="editingSource.config.database" class="form-input" placeholder="请输入数据库名称">
                </div>

                <!-- 连接数据库 -->
                <div class="form-section-title">连接数据库</div>
                <div class="form-item">
                  <label class="form-label">
                    连接地址
                    <span class="required">*</span>
                  </label>
                  <input type="text" v-model="editingSource.config.host" class="form-input" placeholder="192.168.1.100:3306">
                </div>
                <div class="form-row">
                  <div class="form-item">
                    <label class="form-label">用户名</label>
                    <input type="text" v-model="editingSource.config.username" class="form-input" placeholder="请输入用户名">
                  </div>
                  <div class="form-item">
                    <label class="form-label">密码</label>
                    <input type="password" v-model="editingSource.config.password" class="form-input" placeholder="请输入密码">
                  </div>
                </div>

                <!-- 数据库预览面板 -->
                <div class="probe-panel">
                  <div class="probe-panel-header">
                    <span class="probe-panel-title">预览</span>
                    <button 
                      class="btn-probe"
                      :class="{ loading: dbProbeLoading }"
                      :disabled="!editingSource.config.host || !editingSource.config.database || dbProbeLoading"
                      @click="handleDbProbe"
                    >
                      <span v-if="dbProbeLoading" class="probe-loading">
                        <svg class="spin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M21 12a9 9 0 11-6.219-8.56"/>
                        </svg>
                        请求中...
                      </span>
                      <span v-else-if="dbProbeStatus === 'success'" class="probe-success">
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                        已获取
                      </span>
                      <span v-else-if="dbProbeStatus === 'error'" class="probe-error">
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="15" y1="9" x2="9" y2="15"/>
                          <line x1="9" y1="9" x2="15" y2="15"/>
                        </svg>
                        重试
                      </span>
                      <span v-else>
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                          <polyline points="22 4 12 14.01 9 11.01"/>
                        </svg>
                        发起预览
                      </span>
                    </button>
                  </div>

                  <!-- 连接成功后的探测结果 -->
                  <div v-if="dbProbeStatus === 'success' && dbProbeResult" class="probe-result">
                    <div class="probe-result-info">
                      <span class="info-tag success">{{ dbProbeResult.dbType }}</span>
                      <span class="info-text">已连接 · {{ dbProbeResult.tableCount }} 个表</span>
                    </div>

                    <!-- 表选择列表 -->
                    <div class="table-select-section">
                      <div class="table-select-header">
                        <span class="table-select-title">选择接入的表</span>
                        <span class="table-select-tip">已选 {{ dbSelectedTables.length }} 个</span>
                      </div>
                      <div class="table-list">
                        <div 
                          v-for="table in dbProbeResult.tables" 
                          :key="table.name"
                          class="table-item"
                          :class="{ selected: dbSelectedTables.includes(table.name) }"
                        >
                          <div class="table-item-main" @click="toggleDbTable(table.name)">
                            <div class="table-checkbox">
                              <svg v-if="dbSelectedTables.includes(table.name)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="20 6 9 17 4 12"/>
                              </svg>
                            </div>
                            <div class="table-info">
                              <span class="table-name">{{ table.name }}</span>
                              <span class="table-meta">{{ table.rowCount }} 行</span>
                            </div>
                          </div>
                          <button class="table-preview-btn" @click.stop="openTablePreview(table)" title="预览字段">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                              <circle cx="12" cy="12" r="3"/>
                            </svg>
                            <span class="info-text">预览</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 连接错误信息 -->
                  <div v-if="dbProbeStatus === 'error' && dbProbeError" class="probe-error-info">
                    <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <span>{{ dbProbeError }}</span>
                  </div>
                </div>
              </div>

              <!-- API编辑器 -->
              <div v-else-if="editingSource?.mode === 'api'" class="modal-form">
                <div class="form-item">
                  <label class="form-label">
                    数据名称
                    <span class="required">*</span>
                  </label>
                  <input type="text" v-model="editingSource.config.name" class="form-input" placeholder="请输入数据名称">
                </div>
                <div class="form-item">
                  <label class="form-label">
                    API地址
                    <span class="required">*</span>
                  </label>
                  <input type="text" v-model="editingSource.config.url" class="form-input" placeholder="https://api.example.com/data">
                </div>
                <div class="form-row">
                  <div class="form-item">
                    <label class="form-label">请求方式</label>
                    <div class="select-box">
                      <select v-model="editingSource.config.method" class="form-select">
                        <option value="GET">GET</option>
                        <option value="POST">POST</option>
                        <option value="PUT">PUT</option>
                        <option value="DELETE">DELETE</option>
                      </select>
                    </div>
                  </div>
                  <div class="form-item">
                    <label class="form-label">认证方式</label>
                    <div class="select-box">
                      <select v-model="editingSource.config.authType" class="form-select">
                        <option value="none">无认证</option>
                        <option value="apikey">API Key</option>
                        <option value="bearer">Bearer Token</option>
                        <option value="basic">Basic Auth</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div v-if="editingSource.config.authType === 'apikey'" class="form-item">
                  <label class="form-label">API Key</label>
                  <input type="text" v-model="editingSource.config.apiKey" class="form-input" placeholder="请输入API Key">
                </div>
                <div v-if="editingSource.config.authType === 'bearer'" class="form-item">
                  <label class="form-label">Token</label>
                  <input type="password" v-model="editingSource.config.token" class="form-input" placeholder="请输入Bearer Token">
                </div>
                <div v-if="editingSource.config.authType === 'basic'" class="form-row">
                  <div class="form-item">
                    <label class="form-label">用户名</label>
                    <input type="text" v-model="editingSource.config.basicUser" class="form-input" placeholder="请输入用户名">
                  </div>
                  <div class="form-item">
                    <label class="form-label">密码</label>
                    <input type="password" v-model="editingSource.config.basicPass" class="form-input" placeholder="请输入密码">
                  </div>
                </div>

                <!-- API预览面板 -->
                <div class="probe-panel">
                  <div class="probe-panel-header">
                    <span class="probe-panel-title">预览</span>
                    <button 
                      class="btn-probe"
                      :class="{ loading: apiProbeLoading }"
                      :disabled="!editingSource.config.url || apiProbeLoading"
                      @click="handleApiProbe"
                    >
                      <span v-if="apiProbeLoading" class="probe-loading">
                        <svg class="spin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>
                        请求中...
                      </span>
                      <span v-else-if="apiProbeStatus === 'success'" class="probe-success">
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                        已获取
                      </span>
                      <span v-else-if="apiProbeStatus === 'error'" class="probe-error">
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                        重试
                      </span>
                      <span v-else>
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                        发起预览
                      </span>
                    </button>
                  </div>

                  <!-- 请求成功后的探测结果 -->
                  <div v-if="apiProbeStatus === 'success' && apiProbeResult" class="probe-result">
                    <div class="probe-result-info">
                      <span class="info-tag method" :class="apiProbeResult.method.toLowerCase()">{{ apiProbeResult.method }}</span>
                      <span class="info-tag status" :class="apiProbeResult.status >= 200 && apiProbeResult.status < 300 ? 'success' : 'error'">{{ apiProbeResult.status }}</span>
                      <span class="info-text">耗时 {{ apiProbeResult.duration }}ms · {{ apiProbeResult.recordCount }} 条记录</span>
                    </div>

                    <!-- 数据路径配置 -->
                    <div class="field-preview-section">
                      <div class="field-preview-block">
                        <div class="field-preview-header">
                          <span class="field-preview-title">响应结构预览</span>
                        </div>
                        <div class="field-preview-table">
                          <div class="field-preview-row header">
                            <span class="field-col">字段名</span>
                            <span class="field-col">类型</span>
                            <span class="field-col">示例值</span>
                          </div>
                          <div 
                            v-for="field in apiProbeResult.fields" 
                            :key="field.name"
                            class="field-preview-row"
                          >
                            <span class="field-col">{{ field.name }}</span>
                            <span class="field-col type-tag">{{ field.type }}</span>
                            <span class="field-col sample">{{ field.sample }}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- 数据预览 -->
                    <div class="data-preview-box">
                      <div class="data-preview-header">
                        <span class="data-preview-title">数据采样预览</span>
                      </div>
                      <div class="data-preview-content">
                        <pre class="json-preview">{{ formatJsonPreview(apiProbeResult.sampleData) }}</pre>
                      </div>
                    </div>
                  </div>

                  <!-- 请求错误信息 -->
                  <div v-if="apiProbeStatus === 'error' && apiProbeError" class="probe-error-info">
                    <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <span>{{ apiProbeError }}</span>
                  </div>
                </div>
              </div>

              <!-- IoT编辑器 -->
              <div v-else-if="editingSource?.mode === 'iot'" class="modal-form">
                <div class="form-item">
                  <label class="form-label">
                    数据名称
                    <span class="required">*</span>
                  </label>
                  <input type="text" v-model="editingSource.config.deviceName" class="form-input" placeholder="请输入数据名称">
                </div>
                <div class="form-item">
                  <label class="form-label">设备位置</label>
                  <input type="text" v-model="editingSource.config.deviceLocation" class="form-input" placeholder="如：车间A区_3号位">
                </div>
                <div class="form-row">
                  <div class="form-item">
                    <label class="form-label">设备类型</label>
                    <div class="select-box">
                      <select v-model="editingSource.config.deviceType" class="form-select">
                        <option value="">请选择设备类型</option>
                        <option value="temperature">温度传感器</option>
                        <option value="humidity">湿度传感器</option>
                        <option value="pressure">压力传感器</option>
                        <option value="flow">流量计</option>
                        <option value="camera">摄像头</option>
                        <option value="rfid_reader">RFID读写器</option>
                        <option value="plc">PLC控制器</option>
                        <option value="other">其他</option>
                      </select>
                    </div>
                  </div>
                  <div class="form-item">
                    <label class="form-label">设备型号</label>
                    <input type="text" v-model="editingSource.config.deviceModel" class="form-input" placeholder="如：DS18B20">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-item">
                    <label class="form-label">通信协议</label>
                    <div class="select-box">
                      <select v-model="editingSource.config.protocol" class="form-select">
                        <option value="mqtt">MQTT</option>
                        <option value="modbus">Modbus</option>
                        <option value="opcua">OPC-UA</option>
                        <option value="http">HTTP</option>
                      </select>
                    </div>
                  </div>
                  <div class="form-item">
                    <label class="form-label">
                      Broker地址
                      <span class="required">*</span>
                    </label>
                    <input type="text" v-model="editingSource.config.brokerUrl" class="form-input" placeholder="tcp://192.168.1.101:1883">
                  </div>
                </div>

                <!-- IoT探测面板 -->
                <div class="probe-panel">
                  <div class="probe-panel-header">
                    <span class="probe-panel-title">预览</span>
                    <button
                      class="btn-probe"
                      :class="{ loading: iotProbeLoading }"
                      :disabled="!editingSource.config.brokerUrl || iotProbeLoading"
                      @click="handleIotProbe"
                    >
                      <span v-if="iotProbeLoading" class="probe-loading">
                        <svg class="spin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M21 12a9 9 0 11-6.219-8.56"/>
                        </svg>
                        采样中...
                      </span>
                      <span v-else-if="iotProbeStatus === 'success'" class="probe-success">
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                        已采样
                      </span>
                      <span v-else-if="iotProbeStatus === 'error'" class="probe-error">
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="15" y1="9" x2="9" y2="15"/>
                          <line x1="9" y1="9" x2="15" y2="15"/>
                        </svg>
                        重试
                      </span>
                      <span v-else>
                        <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                          <polyline points="22 4 12 14.01 9 11.01"/>
                        </svg>
                        连接采样
                      </span>
                    </button>
                  </div>

                  <!-- 采样成功后的探测结果 -->
                  <div v-if="iotProbeStatus === 'success' && iotProbeResult" class="probe-result">
                    <div class="probe-result-info">
                      <span class="info-tag success">{{ iotProbeResult.protocol.toUpperCase() }}</span>
                      <span class="info-tag success">{{ iotProbeResult.connected ? '已连接' : '未连接' }}</span>
                      <span class="info-text">收到 {{ iotProbeResult.messageCount }} 条消息 · 采样时长 {{ iotProbeResult.duration }}s</span>
                    </div>

                    <!-- 消息结构预览 -->
                    <div class="field-preview-section">
                      <div class="field-preview-block">
                        <div class="field-preview-header">
                          <span class="field-preview-title">Payload 结构 (JSON)</span>
                        </div>
                        <div class="field-preview-table">
                          <div class="field-preview-row header">
                            <span class="field-col">字段名</span>
                            <span class="field-col">类型</span>
                            <span class="field-col">示例值</span>
                          </div>
                          <div 
                            v-for="field in iotProbeResult.fields" 
                            :key="field.name"
                            class="field-preview-row"
                          >
                            <span class="field-col">{{ field.name }}</span>
                            <span class="field-col type-tag">{{ field.type }}</span>
                            <span class="field-col sample">{{ field.sample }}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- 消息采样预览 -->
                    <div class="data-preview-box">
                      <div class="data-preview-header">
                        <span class="data-preview-title">消息采样预览</span>
                      </div>
                      <div class="data-preview-content">
                        <pre class="json-preview">{{ formatJsonPreview(iotProbeResult.sampleMessage) }}</pre>
                      </div>
                    </div>

                    <!-- 采集策略配置 -->
                    <div class="collection-strategy">
                      <div class="strategy-item">
                        <label class="strategy-label">采集方式</label>
                        <div class="select-box">
                          <select v-model="editingSource.config.collectionType" class="form-select">
                            <option value="realtime">实时订阅</option>
                            <option value="polling">定时拉取</option>
                          </select>
                        </div>
                      </div>
                      <div class="strategy-item">
                        <label class="strategy-label">采样频率</label>
                        <div class="select-box">
                          <select v-model="editingSource.config.sampleRate" class="form-select">
                            <option value="1s">每秒1次</option>
                            <option value="5s">每5秒1次</option>
                            <option value="30s">每30秒1次</option>
                            <option value="1m">每分钟1次</option>
                          </select>
                        </div>
                      </div>
                      <div class="strategy-item">
                        <label class="strategy-label">数据窗口</label>
                        <div class="select-box">
                          <select v-model="editingSource.config.dataWindow" class="form-select">
                            <option value="1d">保留1天</option>
                            <option value="7d">保留7天</option>
                            <option value="30d">保留30天</option>
                            <option value="all">全部保留</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 连接错误信息 -->
                  <div v-if="iotProbeStatus === 'error' && iotProbeError" class="probe-error-info">
                    <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <span>{{ iotProbeError }}</span>
                  </div>
                </div>
              </div>

              <!-- Agent连接编辑器 -->
              <div v-else-if="editingSource?.mode === 'agent'" class="modal-form">
                <div class="form-item">
                  <label class="form-label">数据名称 <span class="required">*</span></label>
                  <input type="text" v-model="editingSource.config.name" class="form-input" placeholder="请输入数据名称">
                </div>
                <div class="form-item">
                  <label class="form-label">Agent类型</label>
                  <div class="select-box">
                    <select v-model="editingSource.config.agentType" class="form-select">
                      <option value="rpa">RPA机器人</option>
                      <option value="crawler">网络爬虫</option>
                      <option value="sync">数据同步</option>
                      <option value="custom">自定义Agent</option>
                    </select>
                  </div>
                </div>
                <div class="form-item">
                  <label class="form-label">服务地址 <span class="required">*</span></label>
                  <input type="text" v-model="editingSource.config.endpoint" class="form-input" placeholder="https://agent.example.com/api">
                </div>
                <div class="form-row">
                  <div class="form-item">
                    <label class="form-label">认证方式</label>
                    <div class="select-box">
                      <select v-model="editingSource.config.authType" class="form-select">
                        <option value="none">无认证</option>
                        <option value="apikey">API Key</option>
                        <option value="token">Access Token</option>
                      </select>
                    </div>
                  </div>
                  <div class="form-item">
                    <label class="form-label">执行频率</label>
                    <div class="select-box">
                      <select v-model="editingSource.config.schedule" class="form-select">
                        <option value="realtime">实时</option>
                        <option value="hourly">每小时</option>
                        <option value="daily">每日</option>
                        <option value="weekly">每周</option>
                        <option value="manual">手动触发</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div v-if="editingSource.config.authType === 'apikey'" class="form-item">
                  <label class="form-label">API Key</label>
                  <input type="text" v-model="editingSource.config.apiKey" class="form-input" placeholder="请输入API Key">
                </div>
                <div v-if="editingSource.config.authType === 'token'" class="form-item">
                  <label class="form-label">Access Token</label>
                  <input type="password" v-model="editingSource.config.accessToken" class="form-input" placeholder="请输入Access Token">
                </div>
                <!-- Agent预览面板 -->
                <div class="probe-panel">
                  <div class="probe-panel-header">
                    <span class="probe-panel-title">预览</span>
                    <button class="btn-probe" :class="{ loading: agentProbeLoading }" :disabled="!editingSource.config.endpoint || agentProbeLoading" @click="handleAgentProbe">
                      <span v-if="agentProbeLoading" class="probe-loading"><svg class="spin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>连接中...</span>
                      <span v-else-if="agentProbeStatus === 'success'" class="probe-success"><svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>已连接</span>
                      <span v-else-if="agentProbeStatus === 'error'" class="probe-error"><svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>重试</span>
                      <span v-else><svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>发起预览</span>
                    </button>
                  </div>
                  <div v-if="agentProbeStatus === 'success' && agentProbeResult" class="probe-result">
                    <div class="probe-result-info">
                      <span class="info-tag success">{{ agentProbeResult.agentType }}</span>
                      <span class="info-tag success">已连接</span>
                      <span class="info-text">版本 {{ agentProbeResult.version }} · 上次执行 {{ agentProbeResult.lastRun }}</span>
                    </div>
                    <div class="field-preview-section">
                      <div class="field-preview-block">
                        <div class="field-preview-header"><span class="field-preview-title">输出结构</span></div>
                        <div class="field-preview-table">
                          <div class="field-preview-row header"><span class="field-col">字段名</span><span class="field-col">类型</span><span class="field-col">示例值</span></div>
                          <div v-for="field in agentProbeResult.fields" :key="field.name" class="field-preview-row">
                            <span class="field-col">{{ field.name }}</span>
                            <span class="field-col type-tag">{{ field.type }}</span>
                            <span class="field-col sample">{{ field.sample }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="data-preview-box">
                      <div class="data-preview-header"><span class="data-preview-title">执行结果预览</span></div>
                      <div class="data-preview-content"><pre class="json-preview">{{ formatJsonPreview(agentProbeResult.sampleOutput) }}</pre></div>
                    </div>
                  </div>
                  <div v-if="agentProbeStatus === 'error' && agentProbeError" class="probe-error-info">
                    <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    <span>{{ agentProbeError }}</span>
                  </div>
                </div>
              </div>

              <!-- 底部 -->
              <div class="modal-foot">
                <button class="btn-cancel" @click="sourceEditorVisible = false">取消</button>
                <button class="btn-submit" @click="saveDataSource">确认添加</button>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- 删除确认弹窗 -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showDeleteConfirm" class="modal-mask" @click.self="cancelDelete">
          <Transition name="modal-pop" appear>
            <div v-if="showDeleteConfirm" class="modal-box confirm-modal-box">
              <div class="modal-head">
                <div class="modal-head-left">
                  <div class="modal-dot"></div>
                  <h3 class="modal-head-title">确认删除</h3>
                </div>
                <button class="modal-close" @click="cancelDelete" aria-label="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <div class="modal-form confirm-content">
                <div class="confirm-icon warning">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
                <p class="confirm-message">确定要删除「{{ deleteTarget?.name }}」吗？此操作不可恢复。</p>
              </div>
              <div class="modal-foot">
                <button class="btn-cancel" @click="cancelDelete">取消</button>
                <button class="btn-submit btn-danger" @click="confirmDelete">确认删除</button>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { secureGetItem, secureSetItem, sanitizeSvg, cleanSensitiveData } from '@/utils/security'
import { assetStore } from '@/store'
import { FilterSearchBar } from '@/components/common'

const router = useRouter()

// 挂载时初始化 tabs 统计
onMounted(() => {
  // 同步资产总数
  stats.value.total = dataList.value.length
  updateTabsCount()

  // 监听页面可见性变化，从详情页返回时重新加载数据
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      userAssets.value = loadUserAssets()
      updateTabsCount()
    }
  }
  document.addEventListener('visibilitychange', handleVisibilityChange)
  onUnmounted(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  })
})

// 统计数据
const stats = ref({
  total: 12,
  newToday: 2,
  desensitized: 4,
  desensitizedRate: 33,
  pending: 4,
  totalSize: '276.5 GB'
})

// 资产分布数据（按资产状态分类：未采集/已采集/已质检/已治理/已标注/已通证）
const distribution = ref([
  { type: '未采集', count: 0, percent: 0, color: '#D0D5DD' },
  { type: '已采集', count: 0, percent: 0, color: '#8B9DC3' },
  { type: '已质检', count: 0, percent: 0, color: '#9B8FC4' },
  { type: '已治理', count: 0, percent: 0, color: '#8FAE8B' },
  { type: '已标注', count: 0, percent: 0, color: '#C4A98C' },
  { type: '已通证', count: 0, percent: 0, color: '#C49AC4' }
])

// 接入方式统计数据（按接入方式分类：文件上传/数据库导入/API接入/IoT连接）
const processingStats = ref([
  { name: '文件上传', count: 0, size: '0 GB', color: '#8B9DC3' },
  { name: '数据库导入', count: 0, size: '0 GB', color: '#8FAEC4' },
  { name: 'API接入', count: 0, size: '0 GB', color: '#C4A98C' },
  { name: 'IoT连接', count: 0, size: '0 GB', color: '#C49A9A' },
  { name: 'Agent连接', count: 0, size: '0 GB', color: '#8B9DC4' }
])

// 存储空间统计数据
const storageStats = ref({
  totalSpace: '5.0 TB',
  usedSpace: '275.5 GB',
  freeSpace: '4.7 TB',
  usagePercent: 5.4
})

const activeTab = ref('all')
const searchKeyword = ref('')
const selectedType = ref('')

// 弹窗状态
const dialogVisible = ref(false)
const importType = ref('file')
const selectedImportModes = ref([]) // 多选接入模式
const assetName = ref('')
const selectedFiles = ref([])
const parsedFileData = ref(null) // 存储文件解析结果

// ========== 创建资产弹窗状态 ==========
const createDialogVisible = ref(false)

// ========== 数据源预览弹窗状态 ==========
const showSourcePreviewModal = ref(false)
const previewSourceData = ref(null)

// 打开数据源预览弹窗
const openSourcePreview = (source) => {
  previewSourceData.value = source
  showSourcePreviewModal.value = true
}

// 关闭数据源预览弹窗
const closeSourcePreview = () => {
  showSourcePreviewModal.value = false
  previewSourceData.value = null
}

// ========== 表字段预览弹窗状态 ==========
const showTablePreviewModal = ref(false)
const previewTableData = ref(null)

// 打开表字段预览弹窗
const openTablePreview = (table) => {
  previewTableData.value = table
  showTablePreviewModal.value = true
}

// 关闭表字段预览弹窗
const closeTablePreview = () => {
  showTablePreviewModal.value = false
  previewTableData.value = null
}

// 基本信息表单（产品登记字段）
const assetForm = ref({
  name: '',
  description: '',
  category: '',
  dataType: '',
  securityLevel: '',
  updateCycle: '',
  provider: '',
  openScope: '完全开放'
})

// 安全等级选项
const securityLevels = [
  { value: '公开', label: '公开' },
  { value: '内部', label: '内部' },
  { value: '敏感', label: '敏感' },
  { value: '机密', label: '机密' }
]

// 开放范围选项
const openScopes = [
  { value: '完全开放', label: '完全开放' },
  { value: '申请授权', label: '申请授权' },
  { value: '受限使用', label: '受限使用' }
]

// Step 2: 多数据源列表（核心！每条记录是一个完整的数据源实例）
const dataSourceList = ref([])

// 是否显示数据源类型选择器
const showSourceTypeSelector = ref(false)

// 数据源类型选择器的选项
const allSourceModes = [
  { 
    type: 'file', 
    name: '文件上传', 
    icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    color: '#8B9DC3'
  },
  { 
    type: 'database', 
    name: '数据库导入', 
    icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    color: '#8FAE8B'
  },
  { 
    type: 'api', 
    name: 'API接入', 
    icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    color: '#C4A98C'
  },
  { 
    type: 'iot', 
    name: 'IoT连接', 
    icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>', 
    color: '#C49A9A'
  },
  { 
    type: 'agent', 
    name: 'Agent连接', 
    icon: '<path d="M12 2a3 3 0 00-3 3v4a3 3 0 006 0V5a3 3 0 00-3-3z"/><path d="M19 10v1a7 7 0 01-14 0v-1"/><line x1="12" y1="18" x2="12" y2="22"/>', 
    color: '#8B9DC4'
  }
]

// 接入模式到显示名称的映射
const modeTypeNames = {
  'file': '文件接入',
  'database': '数据库接入',
  'api': 'API接入',
  'iot': 'IoT接入',
  'agent': 'Agent接入'
}

// 根据资产的数据源列表获取类型标签（智能标签方案A）
const getAssetTypeLabel = (item) => {
  const dataSources = item.dataSources || []
  if (dataSources.length === 0) {
    // 兜底：使用旧的 type 字段（兼容旧数据）
    return item.type || '未知'
  }
  if (dataSources.length === 1) {
    // 单数据源：显示对应的接入模式名称
    return modeTypeNames[dataSources[0].mode] || dataSources[0].mode
  }
  // 多数据源：显示混合接入及数量
  return `多模态数据(${dataSources.length})`
}

// 获取标签名称（用于空状态显示）
const getTabLabel = (tabValue) => {
  const tabMap = {
    'all': '',
    'catalog': '数据采集',
    'governance': '质量检测',
    'desensitize': '数据治理',
    'blockchain': '数据标注',
    'token': '数字通证'
  }
  return tabMap[tabValue] || ''
}

// 正在编辑中的数据源（用于"添加数据源"弹窗）
const editingSource = ref(null)
const sourceEditorVisible = ref(false)

// ========== 计算属性 ==========
// 今日新增统计
const todayNewCount = computed(() => {
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  return dataList.value.filter(d => d.createTime && d.createTime.startsWith(todayStr)).length
})

// 数据源摘要
const dataSourceSummary = computed(() => {
  const summary = []
  const modeCount = {}
  dataSourceList.value.forEach(s => {
    modeCount[s.mode] = (modeCount[s.mode] || 0) + 1
  })
  Object.entries(modeCount).forEach(([mode, count]) => {
    const modeName = getSourceModeName(mode)
    summary.push(`${modeName}(${count})`)
  })
  return summary
})

// 数据库表单
const dbForm = ref({
  type: 'mysql',
  host: '',
  port: '3306',
  database: '',
  username: '',
  password: ''
})

// API表单
const apiForm = ref({
  name: '',
  url: '',
  method: 'GET',
  authType: 'none'
})

// IoT表单
const iotForm = ref({
  name: '',
  protocol: 'mqtt',
  host: '',
  topic: ''
})

// ========== 数据源相关方法 ==========
// 获取数据源类型的颜色
const getSourceModeColor = (mode) => {
  const modeInfo = allSourceModes.find(m => m.type === mode)
  return modeInfo?.color || '#8B9DC3'
}

// 获取数据源类型的图标
const getSourceModeIcon = (mode) => {
  const modeInfo = allSourceModes.find(m => m.type === mode)
  return modeInfo?.icon || ''
}

// 获取数据源类型的名称
const getSourceModeName = (mode) => {
  const modeInfo = allSourceModes.find(m => m.type === mode)
  return modeInfo?.name || mode
}

// 获取数据源的显示名称（用于卡片主标题）
const getSourceDisplayName = (source) => {
  if (source.mode === 'file') {
    return source.config.name || `${source.config.files?.length || 0} 个文件`
  } else if (source.mode === 'database') {
    return source.config.name || source.config.database || '未命名数据库'
  } else if (source.mode === 'api') {
    return source.config.name || source.config.url || '未命名API'
  } else if (source.mode === 'iot') {
    return source.config.deviceName || '未命名设备'
  }
  return '未知数据源'
}

// 获取数据源的次要信息（用于卡片副标题）
const getSourceMetaInfo = (source) => {
  if (source.mode === 'file') {
    return `${source.config.files?.length || 0} 个文件`
  } else if (source.mode === 'database') {
    return `${source.config.type?.toUpperCase() || 'MySQL'} · ${source.config.host || '未配置'}`
  } else if (source.mode === 'api') {
    return `${source.config.method || 'GET'} · ${source.config.url || '未配置'}`
  } else if (source.mode === 'iot') {
    const protocol = source.config.protocol?.toUpperCase() || 'MQTT'
    const location = source.config.deviceLocation || ''
    return location ? `${protocol} · ${location}` : protocol
  } else if (source.mode === 'agent') {
    const agentTypeMap = { rpa: 'RPA机器人', crawler: '网络爬虫', sync: '数据同步', custom: '自定义Agent' }
    const agentType = agentTypeMap[source.config.agentType] || source.config.agentType || 'Agent'
    return `${agentType} · ${source.config.endpoint || '未配置'}`
  }
  return ''
}

// 打开创建资产弹窗
const openCreateAssetDialog = () => {
  // 重置状态
  assetForm.value = { name: '', description: '' }
  dataSourceList.value = []
  showSourceTypeSelector.value = false
  editingSource.value = null
  createDialogVisible.value = true
}

// 根据模态类型返回默认配置模板
const getDefaultConfig = (mode) => {
  switch (mode) {
    case 'file':
      return { files: [] }
    case 'database':
      return { 
        name: '',
        type: 'mysql', 
        host: '', 
        port: '3306', 
        database: '', 
        username: '', 
        password: '' 
      }
    case 'api':
      return { 
        name: '',
        url: '', 
        method: 'GET', 
        authType: 'none',
        apiKey: '',
        token: ''
      }
    case 'iot':
      return {
        deviceName: '',
        deviceLocation: '',
        deviceType: '',
        deviceModel: '',
        protocol: 'mqtt',
        brokerUrl: '',
        topic: ''
      }
    case 'agent':
      return {
        name: '',
        agentType: 'rpa',
        endpoint: '',
        authType: 'none',
        apiKey: '',
        accessToken: '',
        schedule: 'daily'
      }
    default:
      return {}
  }
}

// 打开数据源编辑器
const openSourceEditor = (mode) => {
  // 重置探测状态
  resetProbeStates()
  editingSource.value = {
    id: 'ds_' + Date.now(),
    mode,
    config: getDefaultConfig(mode)
  }
  showSourceTypeSelector.value = false
  sourceEditorVisible.value = true
}

// ========== 探测面板状态和方法 ==========

// 数据库探测状态
const dbProbeLoading = ref(false)
const dbProbeStatus = ref('idle') // idle | loading | success | error
const dbProbeResult = ref(null)
const dbProbeError = ref('')
const dbSelectedTables = ref([])

// API探测状态
const apiProbeLoading = ref(false)
const apiProbeStatus = ref('idle') // idle | loading | success | error
const apiProbeResult = ref(null)
const apiProbeError = ref('')

// IoT探测状态
const iotProbeLoading = ref(false)
const iotProbeStatus = ref('idle') // idle | loading | success | error
const iotProbeResult = ref(null)
const iotProbeError = ref('')

// Agent探测状态
const agentProbeLoading = ref(false)
const agentProbeStatus = ref('idle')
const agentProbeResult = ref(null)
const agentProbeError = ref('')

// 重置所有探测状态
const resetProbeStates = () => {
  // 数据库
  dbProbeLoading.value = false
  dbProbeStatus.value = 'idle'
  dbProbeResult.value = null
  dbProbeError.value = ''
  dbSelectedTables.value = []

  // API
  apiProbeLoading.value = false
  apiProbeStatus.value = 'idle'
  apiProbeResult.value = null
  apiProbeError.value = ''

  // IoT
  iotProbeLoading.value = false
  iotProbeStatus.value = 'idle'
  iotProbeResult.value = null
  iotProbeError.value = ''

  // Agent
  agentProbeLoading.value = false
  agentProbeStatus.value = 'idle'
  agentProbeResult.value = null
  agentProbeError.value = ''
}

// 数据库探测处理
const handleDbProbe = async () => {
  if (!editingSource.value?.config) return

  const config = editingSource.value.config
  if (!config.host || !config.database) {
    ElMessage.warning('请先填写主机地址和数据库名')
    return
  }

  dbProbeLoading.value = true
  dbProbeStatus.value = 'loading'
  dbProbeError.value = ''
  dbSelectedTables.value = []

  // 模拟连接测试（实际项目中应调用后端API）
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 模拟返回的表列表和字段信息
    const mockTables = [
      { name: 'orders', rowCount: 125000 },
      { name: 'users', rowCount: 8500 },
      { name: 'products', rowCount: 3200 },
      { name: 'logs', rowCount: 1500000 },
      { name: 'categories', rowCount: 48 }
    ]

    // 模拟根据表名生成字段
    const generateFields = (tableName) => {
      const fieldTemplates = {
        orders: [
          { name: 'order_id', type: 'BIGINT', nullable: false, sample: '10001' },
          { name: 'user_id', type: 'INT', nullable: false, sample: '3052' },
          { name: 'amount', type: 'DECIMAL(10,2)', nullable: true, sample: '299.00' },
          { name: 'status', type: 'VARCHAR(20)', nullable: false, sample: 'completed' },
          { name: 'created_at', type: 'DATETIME', nullable: false, sample: '2026-04-14 10:30' }
        ],
        users: [
          { name: 'user_id', type: 'INT', nullable: false, sample: '3052' },
          { name: 'username', type: 'VARCHAR(50)', nullable: false, sample: 'zhang_san' },
          { name: 'email', type: 'VARCHAR(100)', nullable: false, sample: 'zhang@example.com' },
          { name: 'phone', type: 'VARCHAR(20)', nullable: true, sample: '138****1234' },
          { name: 'created_at', type: 'DATETIME', nullable: false, sample: '2026-03-01 09:00' }
        ],
        products: [
          { name: 'product_id', type: 'INT', nullable: false, sample: '1001' },
          { name: 'name', type: 'VARCHAR(100)', nullable: false, sample: '无线蓝牙耳机' },
          { name: 'price', type: 'DECIMAL(10,2)', nullable: false, sample: '299.00' },
          { name: 'stock', type: 'INT', nullable: false, sample: '500' },
          { name: 'category_id', type: 'INT', nullable: false, sample: '3' }
        ],
        logs: [
          { name: 'log_id', type: 'BIGINT', nullable: false, sample: '10000001' },
          { name: 'level', type: 'VARCHAR(10)', nullable: false, sample: 'ERROR' },
          { name: 'message', type: 'TEXT', nullable: false, sample: 'Connection timeout...' },
          { name: 'ip_address', type: 'VARCHAR(50)', nullable: true, sample: '192.168.1.100' },
          { name: 'created_at', type: 'DATETIME', nullable: false, sample: '2026-04-14 11:25' }
        ],
        categories: [
          { name: 'category_id', type: 'INT', nullable: false, sample: '3' },
          { name: 'name', type: 'VARCHAR(50)', nullable: false, sample: '电子产品' },
          { name: 'parent_id', type: 'INT', nullable: true, sample: '1' },
          { name: 'sort_order', type: 'INT', nullable: false, sample: '5' }
        ]
      }
      return fieldTemplates[tableName] || [
        { name: 'id', type: 'INT', nullable: false, sample: '1' },
        { name: 'name', type: 'VARCHAR(100)', nullable: false, sample: 'sample' },
        { name: 'created_at', type: 'DATETIME', nullable: false, sample: '2026-04-14' }
      ]
    }

    const tablesWithFields = mockTables.map(t => ({
      ...t,
      fields: generateFields(t.name)
    }))

    dbProbeResult.value = {
      dbType: config.type?.toUpperCase() || 'MySQL',
      tableCount: mockTables.length,
      tables: tablesWithFields
    }

    dbProbeStatus.value = 'success'
    ElMessage.success('连接成功，已获取表结构')
  } catch (error) {
    dbProbeStatus.value = 'error'
    dbProbeError.value = error.message || '连接失败，请检查配置'
    ElMessage.error('数据库连接失败')
  } finally {
    dbProbeLoading.value = false
  }
}

// 切换数据库表选择
const toggleDbTable = (tableName) => {
  const index = dbSelectedTables.value.indexOf(tableName)
  if (index > -1) {
    dbSelectedTables.value.splice(index, 1)
  } else {
    dbSelectedTables.value.push(tableName)
  }
}

// 获取数据库表的字段信息
const getDbFieldsForTable = (tableName) => {
  if (!dbProbeResult.value?.tables) return []
  const table = dbProbeResult.value.tables.find(t => t.name === tableName)
  return table?.fields || []
}

// API探测处理
const handleApiProbe = async () => {
  if (!editingSource.value?.config) return

  const config = editingSource.value.config
  if (!config.url) {
    ElMessage.warning('请先填写API地址')
    return
  }

  apiProbeLoading.value = true
  apiProbeStatus.value = 'loading'
  apiProbeError.value = ''

  try {
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 模拟API响应结构分析
    const mockFields = [
      { name: 'id', type: 'number', sample: '1001' },
      { name: 'name', type: 'string', sample: '温度传感器A01' },
      { name: 'value', type: 'number', sample: '36.5' },
      { name: 'timestamp', type: 'string', sample: '2026-04-14T10:30:00Z' },
      { name: 'status', type: 'string', sample: 'online' }
    ]

    const mockSampleData = [
      { id: 1001, name: '温度传感器A01', value: 36.5, timestamp: '2026-04-14T10:30:00Z', status: 'online' },
      { id: 1002, name: '温度传感器A02', value: 37.2, timestamp: '2026-04-14T10:30:00Z', status: 'online' },
      { id: 1003, name: '温度传感器B01', value: 35.8, timestamp: '2026-04-14T10:30:00Z', status: 'offline' }
    ]

    apiProbeResult.value = {
      method: config.method || 'GET',
      status: 200,
      duration: 128,
      recordCount: mockSampleData.length,
      fields: mockFields,
      sampleData: mockSampleData
    }

    apiProbeStatus.value = 'success'
    ElMessage.success('API请求成功，已获取响应结构')
  } catch (error) {
    apiProbeStatus.value = 'error'
    apiProbeError.value = error.message || '请求失败，请检查API配置'
    ElMessage.error('API请求失败')
  } finally {
    apiProbeLoading.value = false
  }
}

// 格式化JSON预览
const formatJsonPreview = (data) => {
  if (!data) return ''
  try {
    return JSON.stringify(data, null, 2)
  } catch {
    return String(data)
  }
}

// IoT探测处理
const handleIotProbe = async () => {
  if (!editingSource.value?.config) return

  const config = editingSource.value.config
  if (!config.brokerUrl) {
    ElMessage.warning('请先填写Broker地址')
    return
  }

  iotProbeLoading.value = true
  iotProbeStatus.value = 'loading'
  iotProbeError.value = ''

  try {
    await new Promise(resolve => setTimeout(resolve, 2500))

    // 模拟IoT消息采样
    const mockFields = [
      { name: 'device_id', type: 'string', sample: 'TEMP_A01' },
      { name: 'temperature', type: 'number', sample: '36.5' },
      { name: 'humidity', type: 'number', sample: '68.2' },
      { name: 'battery', type: 'number', sample: '85' },
      { name: 'timestamp', type: 'number', sample: '1713062400000' }
    ]

    const mockSampleMessage = {
      device_id: 'TEMP_A01',
      temperature: 36.5,
      humidity: 68.2,
      battery: 85,
      timestamp: 1713062400000
    }

    iotProbeResult.value = {
      protocol: config.protocol || 'mqtt',
      connected: true,
      messageCount: 23,
      duration: 5,
      fields: mockFields,
      sampleMessage: mockSampleMessage
    }

    iotProbeStatus.value = 'success'
    ElMessage.success('IoT连接成功，已采样消息结构')
  } catch (error) {
    iotProbeStatus.value = 'error'
    iotProbeError.value = error.message || '连接失败，请检查配置'
    ElMessage.error('IoT连接失败')
  } finally {
    iotProbeLoading.value = false
  }
}

// Agent探测处理
const handleAgentProbe = async () => {
  if (!editingSource.value?.config) return

  const config = editingSource.value.config
  if (!config.endpoint) {
    ElMessage.warning('请先填写服务地址')
    return
  }

  agentProbeLoading.value = true
  agentProbeStatus.value = 'loading'
  agentProbeError.value = ''

  try {
    await new Promise(resolve => setTimeout(resolve, 2000))

    const agentTypeMap = { rpa: 'RPA机器人', crawler: '网络爬虫', sync: '数据同步', custom: '自定义Agent' }
    const mockFields = [
      { name: 'task_id', type: 'string', sample: 'TASK_20260415_001' },
      { name: 'status', type: 'string', sample: 'completed' },
      { name: 'data_count', type: 'number', sample: '1250' },
      { name: 'execute_time', type: 'string', sample: '2026-04-15 10:30:00' },
      { name: 'duration', type: 'number', sample: '3.2' }
    ]

    const mockSampleOutput = {
      task_id: 'TASK_20260415_001',
      status: 'completed',
      data_count: 1250,
      execute_time: '2026-04-15 10:30:00',
      duration: 3.2,
      result: { success: true, records: 1250 }
    }

    agentProbeResult.value = {
      agentType: agentTypeMap[config.agentType] || 'RPA机器人',
      version: '2.1.0',
      lastRun: '10分钟前',
      fields: mockFields,
      sampleOutput: mockSampleOutput
    }

    agentProbeStatus.value = 'success'
    ElMessage.success('Agent连接成功，已获取输出结构')
  } catch (error) {
    agentProbeStatus.value = 'error'
    agentProbeError.value = error.message || '连接失败，请检查配置'
    ElMessage.error('Agent连接失败')
  } finally {
    agentProbeLoading.value = false
  }
}

// 编辑器中处理文件选择
const handleEditorFileSelect = async (e) => {
  const files = [...e.target.files]
  if (editingSource.value) {
    editingSource.value.config.files = files
  }
}

// 编辑器中移除文件
const removeEditorFile = (index) => {
  if (editingSource.value && editingSource.value.config.files) {
    editingSource.value.config.files.splice(index, 1)
  }
}

// 保存数据源到列表（支持追加多个同类型）
const saveDataSource = () => {
  if (!editingSource.value) return
  
  // 校验必填字段
  const mode = editingSource.value.mode
  let isValid = true
  
  if (mode === 'database') {
    if (!editingSource.value.config.name.trim() || 
        !editingSource.value.config.host.trim() || 
        !editingSource.value.config.database.trim()) {
      ElMessage.warning('请填写必填字段')
      isValid = false
    }
  } else if (mode === 'api') {
    if (!editingSource.value.config.name.trim() || 
        !editingSource.value.config.url.trim()) {
      ElMessage.warning('请填写必填字段')
      isValid = false
    }
  } else if (mode === 'iot') {
    if (!editingSource.value.config.deviceName.trim() || 
        !editingSource.value.config.brokerUrl.trim()) {
      ElMessage.warning('请填写必填字段')
      isValid = false
    }
  }
  
  if (!isValid) return
  
  dataSourceList.value.push({ ...editingSource.value })
  sourceEditorVisible.value = false
  editingSource.value = null
  ElMessage.success('数据源已添加')
}

// 删除某个数据源
const removeDataSource = (id) => {
  dataSourceList.value = dataSourceList.value.filter(s => s.id !== id)
}

// 提交创建资产（产品登记模式，不强制要求数据源）
const handleCreateAsset = () => {
  if (!assetForm.value.category || !assetForm.value.securityLevel) {
    ElMessage.warning('请填写必填字段')
    return
  }

  const now = new Date()
  const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  // 查找最大ID
  const allAssets = [...userAssets.value, ...initialAssets.value]
  const maxNum = allAssets.length > 0 ? Math.max(...allAssets.map(d => parseInt(d.id) || 0)) : 10000000
  const newId = String(maxNum + 1)

  // 默认图标配置（根据分类选择不同风格）
  const defaultIcon = '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>'
  const defaultIconBg = 'linear-gradient(135deg, #E8EDF3 0%, #D4DCE8 100%)'

  const newAsset = {
    id: newId,
    name: assetForm.value.name,
    type: assetForm.value.dataType || '结构化数据',
    importType: 'pending',
    provider: assetForm.value.provider || '未登记',
    size: '-',
    sensitivity: assetForm.value.securityLevel,
    status: '待采集',
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    icon: defaultIcon,
    iconBg: defaultIconBg,
    createTime: timeStr,
    description: assetForm.value.description || '新注册的数据资产，等待数据采集',
    fields: 0,
    rows: 0,
    updateCycle: assetForm.value.updateCycle || '-',
    source: '产品登记',
    updateTime: timeStr,
    // 产品登记元信息
    category: assetForm.value.category,
    dataType: assetForm.value.dataType,
    securityLevel: assetForm.value.securityLevel,
    openScope: assetForm.value.openScope,
    dataSources: [],
    detail: {
      qualityScore: 0,
      governanceRecords: [{ time: timeStr, action: '数据资产登记完成，等待数据采集', operator: '系统管理员' }],
      authRecords: []
    },
    // 阶段步骤（使用默认模板）
    steps: [...DEFAULT_STEPS]
  }

  // 添加到用户自增资产列表
  userAssets.value.unshift(newAsset)
  saveUserAssets(userAssets.value)

  // 更新统计数据
  stats.value.total++
  stats.value.newToday++

  // 更新所有统计（tabs、distribution、processingStats）
  updateTabsCount()

  // 关闭弹窗
  createDialogVisible.value = false
  ElMessage.success('数据资产创建成功')

  // 跳转到详情页（带短暂延迟确保 localStorage 已写入）
  setTimeout(() => {
    router.push(`/data-asset/detail/${newId}`)
  }, 100)
}

// Tab标签数据（与数据详情五个阶段对应，每个阶段包含待处理、进行中、已完成）
const tabs = ref([
  { label: '全部', value: 'all', count: 0 },
  { label: '数据采集', value: 'catalog', count: 0, pending: 0, processing: 0, completed: 0 },
  { label: '质量检测', value: 'governance', count: 0, pending: 0, processing: 0, completed: 0 },
  { label: '数据治理', value: 'desensitize', count: 0, pending: 0, processing: 0, completed: 0 },
  { label: '数据标注', value: 'blockchain', count: 0, pending: 0, processing: 0, completed: 0 },
  { label: '数字通证', value: 'token', count: 0, pending: 0, processing: 0, completed: 0 }
])

const importModes = [
  {
    type: 'file',
    title: '文件上传',
    desc: '拖拽上传 Excel、CSV、JSON、XML 等格式文件',
    icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    tags: ['Excel', 'CSV', 'JSON'],
    accent: '#8B9DC3'
  },
  {
    type: 'database',
    title: '数据库导入',
    desc: '连接 MySQL、Oracle 等关系型数据库',
    icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    tags: ['MySQL', 'Oracle', 'PG'],
    accent: '#8FAE8B'
  },
  {
    type: 'api',
    title: 'API接入',
    desc: '配置 REST、GraphQL 接口数据源',
    icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    tags: ['REST', 'GraphQL'],
    accent: '#C3A6A6'
  },
  {
    type: 'iot',
    title: 'IoT连接',
    desc: '接入 MQTT、Modbus 等物联网数据流',
    icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    tags: ['MQTT', 'Modbus'],
    accent: '#C4A98C'
  },
  {
    type: 'stream',
    title: '流数据',
    desc: '接入 Kafka、RabbitMQ 等消息队列数据流',
    icon: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    tags: ['Kafka', 'Redis'],
    accent: '#EB5757'
  }
]

// ====== localStorage 持久化存储 ======
const STORAGE_KEY = 'tds_user_assets'

// 默认的 steps 模板（用于新建资产和数据迁移）
// 新流程：数据采集 → 质量检测 → 数据治理 → 数据标注 → 数字通证
const DEFAULT_STEPS = [
  { id: 1, title: '数据采集', stepType: 'collection', state: 'pending', progress: 0 },
  { id: 2, title: '质量检测', stepType: 'quality_check', state: 'pending', progress: 0 },
  { id: 3, title: '数据治理', stepType: 'governance', state: 'pending', progress: 0 },
  { id: 4, title: '数据标注', stepType: 'annotation', state: 'pending', progress: 0 },
  { id: 5, title: '数字通证', stepType: 'tokenization', state: 'pending', progress: 0 }
]

// 从 localStorage 加载用户自增资产（包含数据迁移逻辑）- 安全版本
const loadUserAssets = () => {
  try {
    const saved = secureGetItem(STORAGE_KEY)
    if (!saved) return []
    
    // 不需要再次JSON.parse，secureGetItem已经处理了
    const assets = saved
    // 旧stepType → 新stepType 映射（用于兼容旧版本localStorage数据）
    const stepTypeMigration = {
      'registration': 'collection',
      'governance': 'quality_check',
      'desensitization': 'governance',
      'blockchain': 'annotation',
      'tokenization': 'tokenization'
    }
    // 数据迁移：
    // 1. 为没有 steps 的旧资产补充默认 steps
    // 2. 将旧 stepType 值迁移为新的值
    return assets.map(asset => {
      let steps = asset.steps
      if (!steps || steps.length !== 5) {
        steps = [...DEFAULT_STEPS]
      } else {
        // 迁移每个步骤的 stepType
        steps = steps.map(step => {
          const newType = stepTypeMigration[step.stepType]
          if (newType && newType !== step.stepType) {
            return { ...step, stepType: newType }
          }
          return step
        })
      }
      return { ...asset, steps }
    })
  } catch (e) {
    console.warn('加载本地存储失败:', e)
    return []
  }
}

// 保存用户资产到 localStorage - 安全版本
const saveUserAssets = (assets) => {
  try {
    // 脱敏敏感数据后再存储
    const sanitized = cleanSensitiveData(assets)
    secureSetItem(STORAGE_KEY, sanitized)
  } catch (e) {
    console.warn('保存本地存储失败:', e)
    ElMessage.error('存储空间不足，请清理部分数据后重试')
  }
}

// 安全渲染SVG（XSS防护）
const getSafeIcon = (icon) => {
  return sanitizeSvg(icon) || ''
}

// 用户自增资产（来自 localStorage，长期保留）
const userAssets = ref(loadUserAssets())

// 初始预设资产（12条硬编码数据，按已完成阶段分类，无进行中状态）
const initialAssets = ref([
  // ===== 1. 全部完成(5/5) - 数据通证 =====
  { 
    id: '10000001', 
    name: '矿区地层结构数据', 
    type: '结构化数据', 
    importType: 'file',
    provider: '华东能源集团', 
    size: '2.5GB',
    sensitivity: '高',
    status: '已脱敏', 
    statusType: 'done',
    statusIcon: '<polyline points="20 6 9 17 4 12"/>',
    icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    iconBg: 'linear-gradient(135deg, #E8EDF3 0%, #D4DCE8 100%)',
    createTime: '2026-04-07 10:30',
    description: '包含矿区地质构造、断层分布、岩层厚度等结构化测量数据',
    fields: 128,
    rows: 258000,
    updateCycle: '每日',
    // 5阶段数据
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'completed', progress: 100 },
      { stepType: 'governance', state: 'completed', progress: 100 },
      { stepType: 'annotation', state: 'completed', progress: 100 },
      { stepType: 'tokenization', state: 'completed', progress: 100 }
    ],
    detail: {
      tableInfo: { columns: 128, rows: 258000, size: '2.5GB' },
      qualityScore: 92,
      governanceRecords: [
        { time: '2026-04-07 15:30', action: '完成数据质量检测', operator: '系统管理员' },
        { time: '2026-04-07 16:20', action: '执行敏感字段脱敏', operator: '数据安全员' },
        { time: '2026-04-07 17:00', action: '脱敏质量审查通过', operator: '合规审核员' }
      ],
      authRecords: [
        { time: '2026-04-08 09:00', applicant: '地质分析团队', purpose: '地质结构分析', status: '已授权', expires: '2026-05-08' }
      ]
    }
  },

  // ===== 2. 待通证化(4/5) =====
  { 
    id: '10000002', 
    name: '金融风控数据集', 
    type: '结构化数据', 
    importType: 'database',
    provider: '某商业银行', 
    size: '5.8GB',
    sensitivity: '极高',
    status: '已脱敏', 
    statusType: 'done',
    statusIcon: '<polyline points="20 6 9 17 4 12"/>',
    icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    iconBg: 'linear-gradient(135deg, #EDE8F3 0%, #D8D0E8 100%)',
    createTime: '2026-04-06 09:15',
    description: '银行信贷记录、交易流水、信用评分等金融风控核心数据',
    fields: 512,
    rows: 2568000,
    updateCycle: '每日',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'completed', progress: 100 },
      { stepType: 'governance', state: 'completed', progress: 100 },
      { stepType: 'annotation', state: 'completed', progress: 100 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      tableInfo: { columns: 512, rows: 2568000, size: '5.8GB', dbType: 'MySQL' },
      qualityScore: 95,
      governanceRecords: [
        { time: '2026-04-06 10:00', action: '数据库连接成功', operator: '系统管理员' },
        { time: '2026-04-06 11:30', action: '完成全量数据同步', operator: '数据同步服务' },
        { time: '2026-04-06 14:00', action: '执行差分隐私脱敏', operator: '隐私计算引擎' },
        { time: '2026-04-06 16:00', action: '脱敏效果验证通过', operator: '安全审核员' }
      ],
      authRecords: []
    }
  },

  // ===== 3. 待上链(3/5) =====
  { 
    id: '10000003', 
    name: '医疗病历数据库', 
    type: '结构化数据', 
    importType: 'database',
    provider: '某三甲医院', 
    size: '12.3GB',
    sensitivity: '极高',
    status: '已脱敏', 
    statusType: 'done',
    statusIcon: '<polyline points="20 6 9 17 4 12"/>',
    icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    iconBg: 'linear-gradient(135deg, #E8F3ED 0%, #D0E8D8 100%)',
    createTime: '2026-04-05 08:00',
    description: '患者就诊记录、检验报告、处方信息等医疗健康数据',
    fields: 384,
    rows: 1850000,
    updateCycle: '实时',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'completed', progress: 100 },
      { stepType: 'governance', state: 'completed', progress: 100 },
      { stepType: 'annotation', state: 'pending', progress: 0 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      tableInfo: { columns: 384, rows: 1850000, size: '12.3GB', dbType: 'Oracle' },
      qualityScore: 98,
      governanceRecords: [
        { time: '2026-04-05 09:00', action: '数据库连接成功', operator: '系统管理员' },
        { time: '2026-04-05 12:00', action: '完成数据增量同步', operator: '数据同步服务' },
        { time: '2026-04-05 15:00', action: '执行K-匿名化处理', operator: '隐私计算引擎' },
        { time: '2026-04-05 18:00', action: '医学专家审核通过', operator: '主任医师' }
      ],
      authRecords: []
    }
  },

  // ===== 4. 待脱敏(2/5) =====
  { 
    id: '10000004', 
    name: '气象数据服务', 
    type: 'API数据', 
    importType: 'api',
    provider: '国家气象局', 
    size: '1.8GB',
    sensitivity: '低',
    status: '待脱敏', 
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    iconBg: 'linear-gradient(135deg, #E8F3ED 0%, #D0E8D8 100%)',
    createTime: '2026-04-04 10:00',
    description: '全国气象站实时监测数据、天气预报、空气质量指数等',
    fields: 48,
    rows: 856000,
    updateCycle: '每小时',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'completed', progress: 100 },
      { stepType: 'governance', state: 'pending', progress: 0 },
      { stepType: 'annotation', state: 'pending', progress: 0 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      apiInfo: { endpoint: 'https://api.weather.gov.cn/v1', method: 'GET', authType: 'API Key' },
      qualityScore: 96,
      governanceRecords: [
        { time: '2026-04-04 10:30', action: 'API连接测试成功', operator: '系统管理员' },
        { time: '2026-04-04 11:00', action: '数据同步策略配置完成', operator: '数据工程师' },
        { time: '2026-04-04 11:30', action: '数据治理完成', operator: '系统管理员' }
      ],
      authRecords: []
    }
  },

  // ===== 5. 待上链(3/5) =====
  { 
    id: '10000005', 
    name: '物流追踪数据', 
    type: '结构化数据', 
    importType: 'database',
    provider: '某快递公司', 
    size: '3.2GB',
    sensitivity: '低',
    status: '已脱敏', 
    statusType: 'done',
    statusIcon: '<polyline points="20 6 9 17 4 12"/>',
    icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    iconBg: 'linear-gradient(135deg, #E8EDF3 0%, #D4DCE8 100%)',
    createTime: '2026-04-09 07:00',
    description: '快递揽收、运输、派送全链路追踪数据',
    fields: 64,
    rows: 15800000,
    updateCycle: '实时',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'completed', progress: 100 },
      { stepType: 'governance', state: 'completed', progress: 100 },
      { stepType: 'annotation', state: 'pending', progress: 0 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      tableInfo: { columns: 64, rows: 15800000, size: '3.2GB', dbType: 'PostgreSQL' },
      qualityScore: 99,
      governanceRecords: [
        { time: '2026-04-09 07:30', action: '数据库连接成功', operator: '系统管理员' },
        { time: '2026-04-09 08:00', action: '完成全量数据同步', operator: '数据同步服务' },
        { time: '2026-04-09 09:00', action: '链上存证写入中...', operator: '区块链服务' }
      ],
      authRecords: []
    }
  },

  // ===== 6. 待脱敏(1/5) =====
  { 
    id: '10000006', 
    name: '智能制造设备数据', 
    type: 'IoT数据', 
    importType: 'iot',
    provider: '某制造企业', 
    size: '45.2GB',
    sensitivity: '高',
    status: '待脱敏', 
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    iconBg: 'linear-gradient(135deg, #EDE8F3 0%, #D8D0E8 100%)',
    createTime: '2026-04-09 14:00',
    description: '生产线设备运行状态、工艺参数、质量检测数据等',
    fields: 256,
    rows: 358000000,
    updateCycle: '秒级',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'pending', progress: 0 },
      { stepType: 'governance', state: 'pending', progress: 0 },
      { stepType: 'annotation', state: 'pending', progress: 0 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      iotInfo: { protocol: 'OPC-UA', endpoint: 'opc.tcp://factory.local:4840', topic: '/devices/+/telemetry' },
      qualityScore: 93,
      governanceRecords: [
        { time: '2026-04-09 15:00', action: 'OPC-UA服务器连接成功', operator: '系统管理员' },
        { time: '2026-04-09 16:00', action: '数据采集完成', operator: '系统管理员' }
      ],
      authRecords: []
    }
  },

  // ===== 7. 待上链(3/5) =====
  { 
    id: '10000007', 
    name: '财务报表数据集', 
    type: '结构化数据', 
    importType: 'file',
    provider: '某会计师事务所', 
    size: '856MB',
    sensitivity: '极高',
    status: '已脱敏', 
    statusType: 'done',
    statusIcon: '<polyline points="20 6 9 17 4 12"/>',
    icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    iconBg: 'linear-gradient(135deg, #EDE8F3 0%, #D8D0E8 100%)',
    createTime: '2026-04-05 08:00',
    description: '包含企业年度财务报表、资产负债表、利润表等敏感财务数据',
    fields: 256,
    rows: 12500,
    updateCycle: '季度',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'completed', progress: 100 },
      { stepType: 'governance', state: 'completed', progress: 100 },
      { stepType: 'annotation', state: 'pending', progress: 0 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      tableInfo: { columns: 256, rows: 12500, size: '856MB' },
      qualityScore: 88,
      governanceRecords: [
        { time: '2026-04-05 09:00', action: 'API连接测试成功', operator: '系统管理员' },
        { time: '2026-04-05 12:00', action: '数据同步策略配置完成', operator: '数据工程师' },
        { time: '2026-04-05 18:00', action: '财务报表脱敏完成', operator: '隐私计算引擎' }
      ],
      authRecords: []
    }
  },

  // ===== 8. 待脱敏(2/5) =====
  { 
    id: '10000008', 
    name: '能源消耗监测', 
    type: 'IoT数据', 
    importType: 'iot',
    provider: '某电力公司', 
    size: '28.5GB',
    sensitivity: '中',
    status: '待脱敏', 
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    iconBg: 'linear-gradient(135deg, #E8F3ED 0%, #D0E8D8 100%)',
    createTime: '2026-04-06 16:00',
    description: '工业用户用电实时监测数据、负荷曲线、能耗分析等',
    fields: 32,
    rows: 156800000,
    updateCycle: '5分钟',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'completed', progress: 100 },
      { stepType: 'governance', state: 'pending', progress: 0 },
      { stepType: 'annotation', state: 'pending', progress: 0 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      iotInfo: { protocol: 'MQTT', endpoint: 'tcp://iot.energy.com:1883', topic: '/energy/consumption/#' },
      qualityScore: 89,
      governanceRecords: [
        { time: '2026-04-06 17:00', action: 'IoT设备连接成功', operator: '系统管理员' },
        { time: '2026-04-07 09:00', action: '开始数据流处理', operator: '流计算引擎' }
      ],
      authRecords: []
    }
  },

  // ===== 9. 待治理(0/5) - 登记刚完成 =====
  { 
    id: '10000009', 
    name: '企业工商信息', 
    type: 'API数据', 
    importType: 'api',
    provider: '工商数据中心', 
    size: '2.1GB',
    sensitivity: '中',
    status: '待脱敏', 
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    iconBg: 'linear-gradient(135deg, #E8EDF3 0%, #D4DCE8 100%)',
    createTime: '2026-04-10 08:30',
    description: '全国企业工商注册信息、股东穿透、股权结构等',
    fields: 128,
    rows: 45000000,
    updateCycle: '每日',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'pending', progress: 0 },
      { stepType: 'governance', state: 'pending', progress: 0 },
      { stepType: 'annotation', state: 'pending', progress: 0 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      apiInfo: { endpoint: 'https://api.gsxt.gov.cn/query', method: 'GET', authType: 'API Key' },
      qualityScore: 91,
      governanceRecords: [
        { time: '2026-04-10 09:00', action: 'API连接测试成功', operator: '系统管理员' }
      ],
      authRecords: []
    }
  },

  // ===== 10. 待治理(0/5) =====
  { 
    id: '10000010', 
    name: '车联网数据流', 
    type: 'IoT数据', 
    importType: 'iot',
    provider: '某车企', 
    size: '156GB',
    sensitivity: '极高',
    status: '待脱敏', 
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    iconBg: 'linear-gradient(135deg, #F3EDE8 0%, #E8D8D0 100%)',
    createTime: '2026-04-10 10:00',
    description: '车辆实时定位、行驶轨迹、驾驶行为分析等车联网数据',
    fields: 512,
    rows: 2580000000,
    updateCycle: '实时',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'pending', progress: 0 },
      { stepType: 'governance', state: 'pending', progress: 0 },
      { stepType: 'annotation', state: 'pending', progress: 0 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      iotInfo: { protocol: 'MQTT', endpoint: 'tcp://connected.car.com:8883', topic: '/vehicle/+/telemetry' },
      qualityScore: 82,
      governanceRecords: [
        { time: '2026-04-10 11:00', action: '车联网平台连接成功', operator: '流计算引擎' }
      ],
      authRecords: []
    }
  },

  // ===== 11. 待通证化(4/5) =====
  { 
    id: '10000011', 
    name: '电力市场交易API', 
    type: 'API数据', 
    importType: 'api',
    provider: '电力交易中心', 
    size: '520MB',
    sensitivity: '中',
    status: '已脱敏', 
    statusType: 'done',
    statusIcon: '<polyline points="20 6 9 17 4 12"/>',
    icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    iconBg: 'linear-gradient(135deg, #EDE8F3 0%, #D8D0E8 100%)',
    createTime: '2026-04-06 09:00',
    description: '电力现货市场出清价格、交易申报、结算数据等',
    fields: 96,
    rows: 258000,
    updateCycle: '15分钟',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'completed', progress: 100 },
      { stepType: 'governance', state: 'completed', progress: 100 },
      { stepType: 'annotation', state: 'completed', progress: 100 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      apiInfo: { endpoint: 'https://api.electricity-market.com/v2', method: 'POST', authType: 'Bearer Token' },
      qualityScore: 94,
      governanceRecords: [
        { time: '2026-04-06 10:00', action: 'API连接测试成功', operator: '系统管理员' },
        { time: '2026-04-06 12:00', action: '数据同步策略配置完成', operator: '数据工程师' },
        { time: '2026-04-06 18:00', action: '脱敏处理完成', operator: '隐私计算引擎' },
        { time: '2026-04-07 14:00', action: '链上存证写入成功', operator: '区块链服务' }
      ],
      authRecords: []
    }
  },

  // ===== 12. 待治理(1/5) - 登记完成 =====
  { 
    id: '10000012', 
    name: '客户影像档案', 
    type: '非结构化数据', 
    importType: 'file',
    provider: '某电信运营商', 
    size: '15.8GB',
    sensitivity: '极高',
    status: '待脱敏', 
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    iconBg: 'linear-gradient(135deg, #F3EDE8 0%, #E8D8D0 100%)',
    createTime: '2026-04-09 11:00',
    description: '包含客户身份证照片、签名影像、业务办理录像等非结构化数据',
    fields: 3,
    rows: 125000,
    updateCycle: '实时',
    steps: [
      { stepType: 'collection', state: 'completed', progress: 100 },
      { stepType: 'quality_check', state: 'pending', progress: 0 },
      { stepType: 'governance', state: 'pending', progress: 0 },
      { stepType: 'annotation', state: 'pending', progress: 0 },
      { stepType: 'tokenization', state: 'pending', progress: 0 }
    ],
    detail: {
      tableInfo: { columns: 3, rows: 125000, size: '15.8GB' },
      qualityScore: 75,
      governanceRecords: [
        { time: '2026-04-09 14:00', action: '文件上传成功', operator: '系统管理员' }
      ],
      authRecords: []
    }
  }
])

// 生成新资产数据
const generateNewAsset = () => {
  const now = new Date()
  const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  
  // 在全部数据（初始+用户）中查找最大编号，生成8位数字 ID
  const allAssets = [...userAssets.value, ...initialAssets.value]
  const maxNum = allAssets.length > 0 ? Math.max(...allAssets.map(d => parseInt(d.id) || 0)) : 10000000
  const newId = String(maxNum + 1)
  
  // 类型映射
  const typeConfig = {
    'file': { type: '文件接入', icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', iconBg: 'linear-gradient(135deg, #E8EDF3 0%, #D4DCE8 100%)' },
    'database': { type: '数据库接入', icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', iconBg: 'linear-gradient(135deg, #EDE8F3 0%, #D8D0E8 100%)' },
    'api': { type: 'API接入', icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>', iconBg: 'linear-gradient(135deg, #F3EDE8 0%, #E8D8D0 100%)' },
    'iot': { type: 'IoT接入', icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>', iconBg: 'linear-gradient(135deg, #E8F3ED 0%, #D0E8D8 100%)' }
  }
  
  const config = typeConfig[importType.value] || typeConfig['file']
  let size = '1.0GB'
  let fields = 0
  let rows = 0
  let tableInfo = null
  let previewData = null
  let fieldTypes = {}
  let sensitiveFields = []
  
  // 如果是文件上传且已解析文件内容，使用解析结果
  if (importType.value === 'file' && selectedFiles.value.length > 0) {
    const totalBytes = selectedFiles.value.reduce((sum, file) => sum + file.size, 0)
    size = formatFileSize(totalBytes)
    
    // 使用文件解析结果
    if (parsedFileData.value) {
      fields = parsedFileData.value.fields.length || 0
      rows = parsedFileData.value.rows || 0
      tableInfo = {
        columns: parsedFileData.value.columns || 0,
        rows: parsedFileData.value.rows || 0,
        size: size,
        format: parsedFileData.value.fileFormat || 'file'
      }
      previewData = parsedFileData.value.sampleData || []
      fieldTypes = parsedFileData.value.fieldTypes || {}
      
      // 简单检测敏感字段（包含关键词的字段）
      const sensitiveKeywords = ['身份证', '手机', '电话', '邮箱', '地址', '姓名', '密码', '账号', '金额', '工资', '收入']
      sensitiveFields = parsedFileData.value.fields.filter(f => 
        sensitiveKeywords.some(k => f.includes(k))
      )
    }
  }
  
  return {
    id: newId,
    name: assetName.value || `${config.type}资产`,
    type: config.type,
    importType: importType.value,
    provider: '本地上传',
    size: size,
    sensitivity: sensitiveFields.length > 0 ? '中' : '低',
    status: '待登记',
    statusType: 'pending',
    statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    icon: config.icon,
    iconBg: config.iconBg,
    createTime: timeStr,
    description: '用户接入的新数据资产，等待数据治理处理',
    fields: fields,
    rows: rows,
    updateCycle: '-',
    source: '文件上传',
    updateTime: timeStr,
    detail: {
      qualityScore: 0,
      sensitiveFields: sensitiveFields,
      fieldTypes: fieldTypes,
      tableInfo: tableInfo,
      previewData: previewData,
      governanceRecords: [{ time: timeStr, action: '数据接入完成，等待治理', operator: '系统管理员' }],
      authRecords: []
    },
    // 阶段步骤（使用默认模板）
    steps: [...DEFAULT_STEPS]
  }
}

// 合并展示数据：用户自增资产（前） + 初始预设资产（后）
const dataList = computed(() => {
  return [...userAssets.value, ...initialAssets.value]
})

const currentImportMode = computed(() => {
  return importModes.find(m => m.type === importType.value)
})

// 解析资产大小为数值（MB）
const parseSizeToMB = (sizeStr) => {
  if (!sizeStr) return 0
  const match = sizeStr.match(/([\d.]+)\s*(GB|MB|KB|TB)?/i)
  if (!match) return 0
  const value = parseFloat(match[1])
  const unit = (match[2] || 'MB').toUpperCase()
  const multipliers = { 'KB': 1/1024, 'MB': 1, 'GB': 1024, 'TB': 1024 * 1024 }
  return value * (multipliers[unit] || 1)
}

// 格式化MB为显示字符串
const formatSize = (mb) => {
  if (mb >= 1024 * 1024) return (mb / (1024 * 1024)).toFixed(1) + ' TB'
  if (mb >= 1024) return (mb / 1024).toFixed(1) + ' GB'
  return mb.toFixed(0) + ' MB'
}

// 获取资产当前处理阶段名称（用于统计卡片，与distribution定义匹配）
const getAssetProcessingStage = (asset) => {
  if (asset.steps && asset.steps.length === 5) {
    const completedCount = asset.steps.filter(s => s.state === 'completed').length
    if (completedCount === 0) return '未采集'
    if (completedCount === 1) return '已采集'
    if (completedCount === 2) return '已质检'
    if (completedCount === 3) return '已治理'
    if (completedCount === 4) return '已标注'
    if (completedCount === 5) return '已通证'
  }
  return '未采集'
}

// 获取资产在特定阶段的状态（pending/processing/completed）
const getAssetStageStatus = (asset, stageValue) => {
  // tab value → steps索引映射（与tab定义一致）
  const stepMap = {
    'catalog': 0,       // 数据采集 → step[0]
    'governance': 1,    // 质量检测 → step[1]
    'desensitize': 2,   // 数据治理 → step[2]
    'blockchain': 3,    // 数据标注 → step[3]
    'token': 4          // 数字通证 → step[4]
  }
  const stepIndex = stepMap[stageValue]
  if (stepIndex === undefined) return 'pending'

  const steps = asset.steps
  if (!steps || steps.length < 5) return 'pending'

  // 检查该阶段之前的所有阶段是否都已完成
  for (let i = 0; i < stepIndex; i++) {
    if (steps[i].state !== 'completed') return 'pending'
  }

  // 检查该阶段的状态
  const currentStep = steps[stepIndex]
  if (!currentStep) return 'pending'

  if (currentStep.state === 'completed') return 'completed'
  // 兼容 'active' 和 'processing' 两种状态
  if (currentStep.state === 'processing' || currentStep.state === 'active') return 'processing'

  // 未开始或等待状态
  return 'pending'
}

// 根据stepType获取步骤显示名称
const getStepTitle = (stepType) => {
  const titleMap = {
    'collection': '数据采集',
    'quality_check': '质量检测',
    'governance': '数据治理',
    'annotation': '数据标注',
    'tokenization': '数字通证',
    // 兼容旧 stepType
    'quality_check': '质量检测',
    'tokenization': '数字通证',
    'registration': '资产采集',
    'desensitization': '数据脱敏',
    'blockchain': '区块链存证'
  }
  return titleMap[stepType] || stepType
}

// 每个阶段对应的三态名称：[待处理, 进行中, 已完成]
// 五阶段：1.数据采集 2.质量检测 3.数据治理 4.数据标注 5.数字通证
const STAGE_STATUS_NAMES = [
  ['待采集', '采集中', '已采集'],   // 阶段1：数据采集
  ['待检测', '检测中', '已检测'],   // 阶段2：质量检测
  ['待治理', '治理中', '已治理'],   // 阶段3：数据治理
  ['待标注', '标注中', '已标注'],   // 阶段4：数据标注
  ['待铸造', '铸造中', '已铸造']    // 阶段5：数字通证
]

// 获取资产在列表中显示的状态信息（根据steps动态计算）
const getAssetDisplayStatus = (asset) => {
  if (asset.steps && asset.steps.length >= 5) {
    // 找到当前阶段（第一个未完成的步骤）
    const currentStepIndex = asset.steps.findIndex(s => s.state !== 'completed')

    // 全部完成
    if (currentStepIndex === -1) {
      return {
        status: '已铸造',
        statusType: 'done',
        statusIcon: '<polyline points="20 6 9 17 4 12"/>'
      }
    }

    const currentStep = asset.steps[currentStepIndex]
    const stageNames = STAGE_STATUS_NAMES[currentStepIndex]

    if (currentStep.state === 'processing' || currentStep.state === 'active') {
      return {
        status: stageNames[1], // 进行中
        statusType: 'running',
        statusIcon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'
      }
    }

    // pending 或其他状态 → 待处理
    return {
      status: stageNames[0],
      statusType: 'pending',
      statusIcon: '<circle cx="12" cy="12" r="10"/>'
    }
  }

  // 兼容旧数据：使用status字段
  return {
    status: asset.status || '待处理',
    statusType: asset.statusType || 'pending',
    statusIcon: asset.statusIcon || '<circle cx="12" cy="12" r="10"/>'
  }
}

// 判断资产属于哪个阶段
const getAssetStage = (asset) => {
  // 如果有steps结构，根据steps判断
  if (asset.steps && asset.steps.length === 5) {
    const completedCount = asset.steps.filter(s => s.state === 'completed').length
    // 修复：步骤state用'active'而非'processing'
    const activeIndex = asset.steps.findIndex(s => s.state === 'active' || s.state === 'processing')
    
    // 全部完成 -> 数字通证(token)
    if (completedCount === 5) return 'token'
    
    // 有正在进行的阶段 — 根据stepType映射到tab value
    if (activeIndex !== -1) {
      const stepType = asset.steps[activeIndex].stepType
      // 新stepType → tab value映射
      // 五阶段：1.数据采集 2.质量检测 3.数据治理 4.数据标注 5.数字通证
      const stepToTab = {
        'collection': 'catalog',
        'quality_check': 'governance',
        'governance': 'desensitize',
        'annotation': 'blockchain',
        'tokenization': 'token',
        // 兼容旧 stepType
        'quality_check': 'governance',
        'tokenization': 'token',
        'registration': 'catalog',
        'desensitization': 'desensitize',
        'blockchain': 'blockchain'
      }
      if (stepToTab[stepType]) return stepToTab[stepType]
    }
    
    // 根据完成的阶段数判断当前阶段（下一步要做的阶段）
    // 五阶段：1.数据采集 2.质量检测 3.数据治理 4.数据标注 5.数字通证
    // 0个完成 → 数据采集(catalog)
    if (completedCount === 0) return 'catalog'
    // 1个完成 → 质量检测(governance)
    if (completedCount === 1) return 'governance'
    // 2个完成 → 数据治理(desensitize)
    if (completedCount === 2) return 'desensitize'
    // 3个完成 → 数据标注(blockchain)
    if (completedCount === 3) return 'blockchain'
    // 4个完成 → 数字通证(token)
    if (completedCount === 4) return 'token'
  }
  
  // 根据status字段判断（兼容旧数据）
  if (asset.status === '已脱敏') return 'desensitize'   // 已脱敏 -> 数据脱敏
  if (asset.status === '待脱敏') return 'desensitize'    // 待脱敏 -> 数据脱敏
  if (asset.status === '治理中') return 'governance'     // 治理中 -> 数据治理
  
  // 默认 -> 数据采集
  return 'catalog'
}

const filteredData = computed(() => {
  let result = dataList.value
  
  // 根据阶段过滤
  if (activeTab.value !== 'all') {
    result = result.filter(t => getAssetStage(t) === activeTab.value)
  }
  
  if (searchKeyword.value) {
    result = result.filter(t => t.name.includes(searchKeyword.value))
  }
  
  if (selectedType.value) {
    result = result.filter(t => t.type.includes(selectedType.value === 'structured' ? '结构化' : selectedType.value === 'unstructured' ? '非结构化' : selectedType.value))
  }
  
  return result
})

// 切换接入模式选择
const toggleImportMode = (type) => {
  const index = selectedImportModes.value.indexOf(type)
  if (index === -1) {
    selectedImportModes.value.push(type)
  } else {
    selectedImportModes.value.splice(index, 1)
  }
}

// 打开接入配置弹窗
const openImportDialog = () => {
  if (selectedImportModes.value.length === 0) return
  // 重置弹窗表单数据
  assetName.value = ''
  selectedFiles.value = []
  parsedFileData.value = null
  // 重置数据库表单
  dbForm.value = { type: 'mysql', host: '', port: '3306', database: '', username: '', password: '' }
  // 重置API表单
  apiForm.value = { name: '', url: '', method: 'GET', authType: 'none' }
  // 重置IoT表单
  iotForm.value = { name: '', protocol: 'mqtt', host: '', topic: '' }
  dialogVisible.value = true
}

// 保留原方法用于兼容（如果其他位置有调用）
const showImportDialog = (type) => {
  selectedImportModes.value = [type]
  openImportDialog()
}

const handleFileSelect = async (e) => {
  const files = [...e.target.files]
  selectedFiles.value = files
  
  // 解析第一个文件的内容
  if (files.length > 0) {
    const mainFile = files[0]
    const result = await parseFileContent(mainFile)
    parsedFileData.value = result
    console.log('文件解析结果:', result)
  }
}

const removeFile = (index) => {
  selectedFiles.value.splice(index, 1)
}

// ====== 文件内容解析 ======
// 解析文件内容，返回字段信息和样本数据
const parseFileContent = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    const fileName = file.name.toLowerCase()
    const ext = fileName.substring(fileName.lastIndexOf('.') + 1)
    
    reader.onload = (e) => {
      try {
        const content = e.target.result
        let result = {
          fields: [],       // 字段列表
          rows: 0,          // 总行数
          sampleData: [],   // 样本数据（前5行）
          columns: 0,       // 列数
          fieldTypes: {},   // 字段类型
          fileFormat: ext   // 文件格式
        }
        
        if (ext === 'csv' || ext === 'txt') {
          // CSV 解析
          const lines = content.split('\n').filter(line => line.trim())
          if (lines.length > 0) {
            const headers = parseCSVLine(lines[0])
            result.fields = headers
            result.columns = headers.length
            result.rows = lines.length - 1
            result.sampleData = lines.slice(1, 6).map(line => {
              const values = parseCSVLine(line)
              const row = {}
              headers.forEach((h, i) => {
                row[h] = values[i] || ''
              })
              return row
            })
            // 推断字段类型
            headers.forEach(h => {
              result.fieldTypes[h] = inferType(result.sampleData, h)
            })
          }
        } else if (ext === 'json') {
          // JSON 解析
          const data = JSON.parse(content)
          const items = Array.isArray(data) ? data : (data.data || [data])
          if (items.length > 0) {
            result.fields = Object.keys(items[0])
            result.columns = result.fields.length
            result.rows = items.length
            result.sampleData = items.slice(0, 5)
            result.fields.forEach(h => {
              result.fieldTypes[h] = inferType(result.sampleData, h)
            })
          }
        } else if (ext === 'xlsx' || ext === 'xls') {
          // Excel 解析 - 返回占位信息，实际需要 xlsx 库
          result.fields = ['字段1', '字段2', '字段3']
          result.columns = 3
          result.rows = Math.floor(Math.random() * 1000) + 100
          result.sampleData = [
            { '字段1': '示例数据A', '字段2': '123', '字段3': '2026-01-01' },
            { '字段1': '示例数据B', '字段2': '456', '字段3': '2026-01-02' }
          ]
          result.fileFormat = 'excel'
        } else if (ext === 'xml') {
          // XML 解析 - 简化处理
          const parser = new DOMParser()
          const xmlDoc = parser.parseFromString(content, 'text/xml')
          const records = xmlDoc.getElementsByTagName('record')
          if (records.length > 0) {
            const firstRecord = records[0]
            result.fields = Array.from(firstRecord.children).map(c => c.tagName)
            result.columns = result.fields.length
            result.rows = records.length
            result.sampleData = Array.from(records).slice(0, 5).map(record => {
              const row = {}
              Array.from(record.children).forEach(child => {
                row[child.tagName] = child.textContent
              })
              return row
            })
            result.fields.forEach(h => {
              result.fieldTypes[h] = inferType(result.sampleData, h)
            })
          }
        }
        
        resolve(result)
      } catch (err) {
        console.warn('文件解析失败:', err)
        resolve(null)
      }
    }
    
    reader.onerror = () => reject(new Error('读取文件失败'))
    
    // 根据文件类型设置读取方式
    if (ext === 'xlsx' || ext === 'xls') {
      // Excel 文件需要用二进制方式读取，然后在回调中处理
      reader.readAsBinaryString(file)
    } else {
      reader.readAsText(file, 'UTF-8')
    }
  })
}

// CSV 行解析（处理引号）
const parseCSVLine = (line) => {
  const result = []
  let current = ''
  let inQuotes = false
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  result.push(current.trim())
  return result
}

// 推断字段类型
const inferType = (sampleData, field) => {
  if (!sampleData || sampleData.length === 0) return 'string'
  const value = sampleData[0]?.[field]
  if (value === null || value === undefined || value === '') return 'string'
  
  const num = Number(value)
  if (!isNaN(num) && value.trim() !== '') return 'number'
  
  // 日期检测
  if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(value) || /^\d{4}年\d{1,2}月/.test(value)) {
    return 'date'
  }
  
  return 'string'
}

const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const getFileExt = (name) => {
  if (!name) return ''
  const ext = name.split('.').pop()
  return ext ? ext.toUpperCase() : ''
}

const handleReset = () => {
  searchKeyword.value = ''
  activeTab.value = 'all'
  selectedType.value = ''
}

const handleImport = () => {
  // 生成新数据资产
  const newAsset = generateNewAsset()

  // ★ 添加到用户自增资产列表 + 持久化到 localStorage
  userAssets.value.unshift(newAsset)
  saveUserAssets(userAssets.value)

  // 更新统计数据
  stats.value.total++
  stats.value.newToday++

  // 更新所有统计（tabs、distribution、processingStats）
  updateTabsCount()

  ElMessage.success(`${currentImportMode.value?.title || '数据接入'}配置成功`)
  dialogVisible.value = false
  selectedFiles.value = []
  assetName.value = ''
}

const showDetail = (item) => {
  router.push(`/data-asset/detail/${item.id}`)
}

// 删除资产确认弹窗
const showDeleteConfirm = ref(false)
const deleteTarget = ref(null)

const handleDelete = (item) => {
  deleteTarget.value = item
  showDeleteConfirm.value = true
}

const confirmDelete = () => {
  const item = deleteTarget.value
  if (!item) return

  // 从 userAssets 中移除（只有用户创建的资产才能删除）
  const index = userAssets.value.findIndex(a => a.id === item.id)
  if (index !== -1) {
    userAssets.value.splice(index, 1)
    // 更新 localStorage
    saveUserAssets(userAssets.value)
    // 更新统计数据
    stats.value.total = dataList.value.length
    // 更新 tabs 统计
    updateTabsCount()
    ElMessage.success('资产已删除')
  } else {
    ElMessage.warning('预设资产无法删除')
  }
  
  showDeleteConfirm.value = false
  deleteTarget.value = null
}

const cancelDelete = () => {
  showDeleteConfirm.value = false
  deleteTarget.value = null
}

// 更新 tabs 统计
const updateTabsCount = () => {
  tabs.value[0].count = dataList.value.length // 全部

  // 阶段配置：索引、value、名称对应
  // 五阶段：1.数据采集 2.质量检测 3.数据治理 4.数据标注 5.数字通证
  const stageConfig = [
    { index: 1, value: 'catalog', name: '数据采集' },
    { index: 2, value: 'governance', name: '质量检测' },
    { index: 3, value: 'desensitize', name: '数据治理' },
    { index: 4, value: 'blockchain', name: '数据标注' },
    { index: 5, value: 'token', name: '数字通证' }
  ]

  stageConfig.forEach(({ index, value }) => {
    // 统计"当前属于该阶段"的资产数量（使用getAssetStage判断）
    const stageAssets = dataList.value.filter(d => getAssetStage(d) === value)
    tabs.value[index].count = stageAssets.length

    // 统计该阶段内的 pending/processing/completed 状态数量
    const pendingList = dataList.value.filter(d => getAssetStageStatus(d, value) === 'pending')
    const processingList = dataList.value.filter(d => getAssetStageStatus(d, value) === 'processing')
    const completedList = dataList.value.filter(d => getAssetStageStatus(d, value) === 'completed')

    tabs.value[index].pending = pendingList.length
    tabs.value[index].processing = processingList.length
    tabs.value[index].completed = completedList.length
  })

  // 更新资产状态分布统计（卡片1）
  const statusNames = ['未采集', '已采集', '已质检', '已治理', '已标注', '已通证']
  const statusCountMap = { '未采集': 0, '已采集': 0, '已质检': 0, '已治理': 0, '已标注': 0, '已通证': 0 }

  dataList.value.forEach(asset => {
    const stage = getAssetProcessingStage(asset)
    if (statusCountMap.hasOwnProperty(stage)) {
      statusCountMap[stage]++
    }
  })

  distribution.value.forEach((d, index) => {
    const statusName = statusNames[index]
    d.count = statusCountMap[statusName] || 0
    d.percent = stats.value.total > 0 ? Math.round((d.count / stats.value.total) * 100) : 0
  })

  // 更新接入方式统计（卡片2）
  const modeNames = ['file', 'database', 'api', 'iot']
  const modeCountMap = { 'file': 0, 'database': 0, 'api': 0, 'iot': 0 }
  const modeSizeMap = { 'file': 0, 'database': 0, 'api': 0, 'iot': 0 }

  dataList.value.forEach(asset => {
    const dataSources = asset.dataSources || []
    if (dataSources.length === 0) {
      // 兼容旧数据，使用 type 字段判断
      const type = asset.type?.toLowerCase() || ''
      if (type.includes('文件') || type.includes('file')) {
        modeCountMap['file']++
        modeSizeMap['file'] += parseSizeToMB(asset.size)
      } else if (type.includes('数据库') || type.includes('database')) {
        modeCountMap['database']++
        modeSizeMap['database'] += parseSizeToMB(asset.size)
      } else if (type.includes('api') || type.includes('接口')) {
        modeCountMap['api']++
        modeSizeMap['api'] += parseSizeToMB(asset.size)
      } else if (type.includes('iot') || type.includes('物联网')) {
        modeCountMap['iot']++
        modeSizeMap['iot'] += parseSizeToMB(asset.size)
      }
    } else {
      // 使用 dataSources 中的 mode 字段
      dataSources.forEach(ds => {
        const mode = ds.mode || 'file'
        if (modeCountMap.hasOwnProperty(mode)) {
          modeCountMap[mode]++
          modeSizeMap[mode] += parseSizeToMB(ds.size || asset.size)
        }
      })
    }
  })

  processingStats.value.forEach((stat, index) => {
    const modeName = modeNames[index]
    stat.count = modeCountMap[modeName] || 0
    stat.size = formatSize(modeSizeMap[modeName] || 0)
  })
}
</script>

<style>
/* 引入公共样式 */
@import '../styles/variables.css';
@import '../styles/common.css';
@import '../styles/components.css';
</style>

<style scoped>
/* 莫兰迪色系变量 - 与 ComputeView 保持一致 */
.data-center-view {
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
  --color-info: #8B9DC3;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.08);
  --shadow-modal: 0 20px 60px rgba(0, 0, 0, 0.15);
  --radius: 8px;
  --radius-lg: 12px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  color: var(--color-text);
  line-height: 1.5;
  background: var(--color-bg);
  min-height: 100vh;
  /* padding: 24px 32px; */
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* ========== 统计模块样式 ========== */
.stats-grid {
  display: grid;
  gap: 16px;
}

.stats-grid-2 {
  grid-template-columns: repeat(2, 1fr);
}

.stats-grid-3 {
  grid-template-columns: repeat(3, 1fr);
}

.stat-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: all 0.25s ease;
}

.stat-card:hover {
  border-color: var(--color-accent);
  box-shadow: var(--shadow-md);
}

.stat-card-header {
  display: flex;
  align-items: center;
  gap: 14px;
}

.stat-icon-wrap {
  width: 42px;
  height: 42px;
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon-wrap svg {
  width: 22px;
  height: 22px;
  color: white;
}

.stat-icon-wrap.total {
  background: linear-gradient(135deg, #8B9DC3 0%, #6B7B8C 100%);
}

.stat-icon-wrap.size {
  background: linear-gradient(135deg, #9DB3D4 0%, #7A93B8 100%);
}

.stat-icon-wrap.storage {
  background: linear-gradient(135deg, #8FAE8B 0%, #6B8E6C 100%);
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1;
  letter-spacing: -0.5px;
}

.stat-label {
  font-size: 13px;
  color: var(--color-text-light);
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  margin-left: auto;
}

.stat-trend svg {
  width: 14px;
  height: 14px;
}

.stat-trend.up {
  color: #6E8E6C;
}

.stat-trend.neutral {
  color: var(--color-text-light);
}

/* 资产类型列表 */
.stat-item-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: var(--color-bg);
  border-radius: var(--radius);
  transition: all 0.2s ease;
}

.stat-item:hover {
  background: rgba(139, 157, 195, 0.1);
}

.stat-item-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.stat-item-name {
  font-size: 13px;
  color: var(--color-text);
  flex: 1;
}

.stat-item-count {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.stat-item-size {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
  margin-left: auto;
}

.stat-item-percent {
  font-size: 12px;
  color: var(--color-text-light);
  min-width: 36px;
  text-align: right;
}

/* 存储空间左侧信息 */
.storage-left-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.storage-main-value {
  font-size: 22px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.5px;
}

/* 存储空间信息 */
.storage-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
}

.storage-bar-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}

.storage-bar {
  flex: 1;
  height: 10px;
  background: var(--color-border);
  border-radius: 5px;
  overflow: hidden;
}

.storage-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #8FAE8B 0%, #6B8E6C 100%);
  border-radius: 5px;
  transition: width 0.3s ease;
}

.storage-percent {
  font-size: 14px;
  font-weight: 600;
  color: #6B8E6C;
  min-width: 45px;
  text-align: right;
}

.storage-details {
  display: grid;
  gap: 8px;
}

.storage-details-4 {
  grid-template-columns: repeat(4, 1fr);
}

.storage-detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: var(--color-bg);
  border-radius: var(--radius);
  text-align: center;
}

.storage-detail-label {
  font-size: 12px;
  color: var(--color-text-light);
}

.storage-detail-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.storage-detail-value.used {
  color: #C4A98C;
}

.storage-detail-value.free {
  color: #8FAE8B;
}

/* 搜索区域 */
.search-section {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  transition: all 0.2s ease;
  flex: 1;
  max-width: 480px;
}

.search-box:focus-within {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px rgba(139, 157, 195, 0.1);
}

.search-icon {
  width: 18px;
  height: 18px;
  color: var(--color-text-light);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: var(--color-text);
  outline: none;
}

.search-input::placeholder {
  color: var(--color-text-light);
}

.search-btn {
  padding: 6px 16px;
  font-size: 13px;
  font-weight: 500;
  color: white;
  background: var(--color-accent);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.search-btn:hover {
  background: #7A8CB3;
}

/* 快速筛选 */
.quick-filters {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.quick-filter-btn {
  padding: 6px 14px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-light);
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.quick-filter-btn:hover {
  color: var(--color-text);
  border-color: var(--color-text-light);
}

.quick-filter-btn.active {
  color: white;
  background: var(--color-accent);
  border-color: var(--color-accent);
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.5px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--color-text-light);
}

/* 区块 */
.section {
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
}

.section-header .section-title {
  margin-bottom: 0;
}

.result-count {
  font-size: 13px;
  color: var(--color-text-light);
}

/* 卡片网格 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

/* 数据接入多选网格 */
.import-mode-grid {
  grid-template-columns: repeat(4, 1fr);
  position: relative;
}

/* 选中态动作区域 */
.import-action-wrap {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.import-next-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: var(--color-bg);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text-light);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.25s ease;
}

.import-next-btn svg {
  width: 16px;
  height: 16px;
}

.import-next-btn.is-active {
  background: var(--accent);
  border-color: var(--accent);
  color: white;
  border-style: solid;
}

.import-next-btn.is-active:hover {
  filter: brightness(1.1);
}

.import-tip {
  font-size: 12px;
  color: var(--color-text-light);
  white-space: nowrap;
}

.compute-card {
  background: var(--color-card);
  border-radius: var(--radius-lg);
  padding: 20px;
  border: 1px solid var(--color-border);
  transition: all 0.25s ease;
  cursor: pointer;
  position: relative;
}

.compute-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
  border-color: var(--accent);
}

/* 卡片复选框 */
.card-checkbox {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 2px solid var(--color-border);
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.card-checkbox svg {
  width: 14px;
  height: 14px;
  color: white;
}

/* 卡片选中态 */
.compute-card.is-selected {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 20%, transparent);
}

.compute-card.is-selected .card-checkbox {
  background: var(--accent);
  border-color: var(--accent);
}

/* 配置区块标题 */
.config-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  padding: 12px 0 8px;
  margin-top: 8px;
  border-bottom: 1px solid var(--color-border);
}

.config-section-title:first-of-type {
  margin-top: 0;
}

.config-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
}

.config-icon svg {
  width: 16px;
  height: 16px;
}

.card-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: var(--radius);
  background: linear-gradient(135deg, var(--accent) 0%, color-mix(in srgb, var(--accent) 70%, white) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  opacity: 0.9;
}

.compute-card:hover .card-icon-wrap {
  opacity: 1;
}

.card-icon {
  width: 20px;
  height: 20px;
  color: white;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 6px;
}

.card-desc {
  font-size: 13px;
  color: var(--color-text-light);
  line-height: 1.5;
  margin-bottom: 12px;
}

.card-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag {
  font-size: 11px;
  padding: 3px 8px;
  background: var(--color-bg);
  color: var(--color-text-light);
  border-radius: 4px;
}

/* 筛选标签 */
.filter-tabs {
  display: flex;
  gap: 4px;
  background: var(--color-bg);
  padding: 4px;
  border-radius: var(--radius);
}

.tab {
  padding: 6px 14px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-light);
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab:hover {
  color: var(--color-text);
}

.tab.active {
  color: var(--color-text);
  background: var(--color-card);
  box-shadow: var(--shadow-sm);
}

/* 搜索栏 */
.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.search-input,
.search-select {
  padding: 8px 14px;
  font-size: 14px;
  font-family: inherit;
  color: var(--color-text);
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  transition: all 0.2s ease;
}

.search-input {
  flex: 1;
}

.search-input:hover,
.search-select:hover {
  border-color: var(--color-text-light);
}

.search-input:focus,
.search-select:focus {
  outline: none;
  border-color: var(--color-accent);
}

.search-select {
  appearance: none;
  padding-right: 32px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238A9199' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  cursor: pointer;
}

/* 任务列表 */
.task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-card {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px 20px;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.2s ease;
}

.task-card:hover {
  border-color: var(--color-accent);
  box-shadow: var(--shadow-md);
  transform: translateX(4px);
}

.task-main {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.task-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.delete-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  color: var(--color-text-light);
  transition: all 0.2s ease;
}

.delete-btn:hover {
  background: #FEE2E2;
  color: #EF4444;
}

.delete-btn svg {
  width: 16px;
  height: 16px;
}

.task-icon {
  width: 42px;
  height: 42px;
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.task-icon svg {
  width: 20px;
  height: 20px;
  color: var(--color-text);
}

.task-info {
  min-width: 0;
}

.task-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.task-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--color-text-light);
}

.task-id {
  font-family: 'SF Mono', Monaco, monospace;
}

.separator {
  opacity: 0.5;
}

.task-status {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  min-width: 120px;
  cursor: pointer;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 20px;
}

.status-badge.done {
  background: rgba(143, 174, 139, 0.15);
  color: #6E8E6C;
}

.status-badge.pending {
  background: rgba(107, 123, 140, 0.1);
  color: var(--color-text-light);
}

.status-badge.running {
  background: rgba(196, 169, 140, 0.15);
  color: #A68B6A;
}

.status-badge.failed {
  background: rgba(196, 154, 154, 0.15);
  color: #A67A7A;
}

.status-icon {
  width: 12px;
  height: 12px;
}

.task-meta-info {
  display: flex;
  gap: 8px;
}

.meta-tag {
  font-size: 11px;
  padding: 2px 8px;
  background: var(--color-bg);
  color: var(--color-text-light);
  border-radius: 4px;
}

.arrow-icon {
  width: 18px;
  height: 18px;
  color: var(--color-border);
  transition: all 0.2s ease;
}

.task-card:hover .arrow-icon {
  color: var(--color-accent);
  transform: translateX(2px);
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
  padding: 20px;
}

.modal-box {
  background: #FFFFFF;
  border-radius: 10px;
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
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
  gap: 10px;
}

.modal-dot {
  width: 8px;
  height: 8px;
  background: #6B7B8C;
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
  border: none;
  background: transparent;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #9CA3AF;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: #F3F4F6;
  color: #6B7280;
}

.modal-close svg {
  width: 18px;
  height: 18px;
}

.modal-form {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  flex: 1;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-header-row {
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  margin-bottom: 4px;
  gap:8px;
}

.section-header-row .form-label {
  margin-bottom: 0;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-row .form-item {
  flex: 1;
}

.form-row .form-item-sm {
  flex: 0 0 120px;
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.form-input,
.form-select {
  width: 100%;
  padding: 10px 14px;
  font-size: 14px;
  font-family: inherit;
  color: #1F2937;
  background: #FFFFFF;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-input:hover,
.form-select:hover {
  border-color: #9CA3AF;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #6B7B8C;
  box-shadow: 0 0 0 3px rgba(107, 123, 140, 0.1);
}

.form-input::placeholder {
  color: #9CA3AF;
}

/* 产品登记 - 双列布局 */
.form-item-row-2col {
  display: flex;
  gap: 16px;
}
.form-item-row-2col .form-item {
  flex: 1;
}

/* 安全等级选择组 */
.security-level-group {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

/* 默认效果 */
.security-option {
  padding: 8px 24px;
  font-size: 13px;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  cursor: pointer;
  color: #6B7280;
  background: white;
  transition: all 0.2s ease;
  user-select: none;
}

/* 鼠标移入效果 */
.security-option:hover {
  border-color: #6B7B8C;
  background: #FAFBFC;
}

/* 选中效果 */
.security-option.active {
  color: #2563EB;
  border-color: #2563EB;
  background: #EFF6FF;
  font-weight: 500;
}

/* 开放范围选择组 */
.open-scope-group {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.scope-option {
  padding: 8px 16px;
  font-size: 13px;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  cursor: pointer;
  color: #6B7280;
  background: white;
  transition: all 0.2s ease;
  user-select: none;
}
.scope-option:hover {
  border-color: #6B7B8C;
  background: #FAFBFC;
}
.scope-option.active {
  color: #2563EB;
  border-color: #2563EB;
  background: #EFF6FF;
  font-weight: 500;
}

.select-box {
  position: relative;
}

.form-select {
  appearance: none;
  padding-right: 36px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  cursor: pointer;
}

/* 上传区域 */
.upload-zone {
  border: 2px dashed #E5E7EB;
  border-radius: var(--radius-lg);
  padding: 32px;
  text-align: center;
  transition: all 0.2s ease;
}

.upload-zone:hover {
  border-color: var(--color-accent);
  background: rgba(139, 157, 195, 0.05);
}

.file-input {
  display: none;
}

.upload-trigger {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: var(--color-text);
}

.upload-icon {
  width: 40px;
  height: 40px;
  color: var(--color-text-light);
}

.upload-hint {
  font-size: 12px;
  color: var(--color-text-light);
}

.file-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: var(--color-bg);
  border-radius: var(--radius);
}

.file-icon {
  width: 18px;
  height: 18px;
  color: var(--color-accent);
}

.file-name {
  flex: 1;
  font-size: 13px;
  color: var(--color-text);
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-size {
  font-size: 12px;
  color: var(--color-text-light);
}

.file-remove {
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--color-text-light);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.file-remove:hover {
  background: var(--color-danger);
  color: white;
}

.file-remove svg {
  width: 14px;
  height: 14px;
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #E5E7EB;
  background: #FAFAFA;
}

.btn-cancel,
.btn-submit {
  padding: 9px 20px;
  font-size: 14px;
  font-family: inherit;
  font-weight: 500;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel {
  color: #6B7280;
  background: #FFFFFF;
  border: 1px solid #D1D5DB;
}

.btn-cancel:hover {
  background: #F9FAFB;
  color: #374151;
}

.btn-submit {
  color: #FFFFFF;
  background: #2563EB;
  border: none;
}

.btn-submit:hover {
  background: #1D4ED8;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-submit.btn-danger {
  background: #EF4444;
}

.btn-submit.btn-danger:hover {
  background: #DC2626;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

/* 确认删除弹窗 */
.confirm-modal-box { max-width: 420px; }
.confirm-content { padding: 32px 24px; display: flex; flex-direction: column; align-items: center; }
.confirm-icon { width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; }
.confirm-icon.warning { background: #FFF2F0; color: #FF4D4F; }
.confirm-icon svg { width: 28px; height: 28px; }
.confirm-message { font-size: 15px; color: #374151; line-height: 1.6; text-align: center; margin: 0; }

/* ========== 探测面板样式 ========== */
.probe-panel {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  overflow: hidden;
}

.probe-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #FFFFFF;
}

.probe-panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.probe-icon {
  width: 16px;
  height: 16px;
  color: #6B7280;
}

.btn-probe {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  font-size: 13px;
  font-family: inherit;
  font-weight: 500;
  color: #FFFFFF;
  background: #6B7280;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-probe:hover:not(:disabled) {
  background: #4B5563;
}

.btn-probe:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-probe.loading {
  background: #9CA3AF;
}

.btn-probe .status-icon,
.btn-probe .spin-icon {
  width: 14px;
  height: 14px;
}

.btn-probe > span:not(.probe-loading):not(.probe-success):not(.probe-error) {
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-probe.probe-success {
  background: #10B981;
}

.btn-probe.probe-error {
  background: #EF4444;
}

.probe-loading {
  display: flex;
  align-items: center;
  gap: 6px;
}

.probe-success {
  display: flex;
  align-items: center;
  gap: 6px;
}

.probe-error {
  display: flex;
  align-items: center;
  gap: 6px;
}

.spin-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.probe-result {
  padding: 16px;
}

.probe-result-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.info-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 4px;
  text-transform: uppercase;
}

.info-tag.success {
  background: #D1FAE5;
  color: #059669;
}

.info-tag.error {
  background: #FEE2E2;
  color: #DC2626;
}

.info-tag.method.get {
  background: #DBEAFE;
  color: #2563EB;
}

.info-tag.method.post {
  background: #D1FAE5;
  color: #059669;
}

.info-tag.status.success {
  background: #D1FAE5;
  color: #059669;
}

.info-tag.status.error {
  background: #FEE2E2;
  color: #DC2626;
}

.info-text {
  font-size: 12px;
  color: #6B7280;
}

/* 表选择列表 */
.table-select-section {
  margin-bottom: 0px;
}

.table-select-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.table-select-title {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.table-select-tip {
  font-size: 12px;
  color: #6B7280;
}

.table-list {
  max-height: 160px;
  overflow-y: auto;
  border: 1px solid #E2E8F0;
  border-radius: 6px;
  background: #FFFFFF;
}

.table-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  cursor: pointer;
  transition: background 0.15s ease;
  border-bottom: 1px solid #F1F5F9;
}

.table-item:last-child {
  border-bottom: none;
}

.table-item:hover {
  background: #F8FAFC;
}

.table-item.selected {
  background: #EFF6FF;
}

.table-checkbox {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #D1D5DB;
  border-radius: 4px;
  transition: all 0.15s ease;
}

.table-item.selected .table-checkbox {
  background: #2563EB;
  border-color: #2563EB;
  color: #FFFFFF;
}

.table-checkbox svg {
  width: 12px;
  height: 12px;
}

.table-info {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.table-name {
  font-size: 13px;
  font-weight: 500;
  color: #1F2937;
}

.table-meta {
  font-size: 12px;
  color: #6B7280;
}

/* 文件上传预览面板 */
.preview-panel {
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  overflow: hidden;
  margin-top: 8px;
}
.preview-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: #F8FAFC;
  border-bottom: 1px solid #E2E8F0;
}
.preview-panel-title {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}
.preview-panel-body {
  padding: 14px;
}
.preview-info-tags {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.preview-info-tags .info-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}
.preview-info-tags .info-tag.success {
  background: #ECFDF5;
  color: #059669;
}
.preview-info-tags .info-text {
  font-size: 12px;
  color: #9CA3AF;
}

/* 表单分区标题 */
.form-section-title {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin: 16px 0 12px;
  padding-left: 8px;
  border-left: 3px solid #2563EB;
}

/* 字段预览区域 - API/IoT探测结果 */
.field-preview-section {
  border: 1px solid #E2E8F0;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 16px;
}

.field-preview-block {
  background: #FFFFFF;
  overflow: hidden;
}

.field-preview-header {
  padding: 10px 14px;
  background: #F8FAFC;
  border-bottom: 1px solid #E2E8F0;
}

.field-preview-title {
  font-size: 12px;
  font-weight: 600;
  color: #374151;
}

.field-preview-table {
  width: 100%;
}

/* 字段预览表格 - 用于表字段预览弹窗 */
.field-preview-row {
  display: flex;
  gap: 8px;
  padding: 8px 14px;
  border-bottom: 1px solid #F1F5F9;
  font-size: 12px;
}

.field-preview-row .field-col {
  flex: 1;
  min-width: 0;
}

.field-preview-row:last-child {
  border-bottom: none;
}

.field-preview-row.header {
  background: #F8FAFC;
  font-weight: 600;
  color: #6B7280;
  position: sticky;
  top: 0;
}

.field-preview-row .field-col {
  color: #374151;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.field-preview-row .field-col.sample {
  color: #9CA3AF;
  font-size: 11px;
}

.type-tag {
  display: inline-block;
  color: #4338CA;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 500;
}

/* 数据预览框 */
.data-preview-box {
  background: #1F2937;
  border-radius: 6px;
  overflow: hidden;
}

.data-preview-header {
  padding: 8px 14px;
  background: #111827;
  border-bottom: 1px solid #374151;
}

.data-preview-title {
  font-size: 11px;
  font-weight: 500;
  color: #9CA3AF;
}

.data-preview-content {
  padding: 14px;
  max-height: 150px;
  overflow-y: auto;
}

.json-preview {
  margin: 0;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 11px;
  line-height: 1.6;
  color: #E5E7EB;
  white-space: pre-wrap;
  word-break: break-all;
}

/* 探测错误信息 */
.probe-error-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: #FEF2F2;
  color: #DC2626;
  font-size: 13px;
}

.error-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

/* 采集策略配置 */
.collection-strategy {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #E2E8F0;
}

.strategy-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.strategy-label {
  font-size: 11px;
  font-weight: 500;
  color: #6B7280;
}

/* ========== 抽屉样式 ========== */
.drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1000;
}

.drawer-panel {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 70%;
  max-width: 900px;
  background: var(--color-card);
  box-shadow: -8px 0 32px rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
}

.drawer-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 24px;
  border-bottom: 1px solid var(--color-border);
}

.drawer-title-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.drawer-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}

.drawer-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--color-text-light);
}

.meta-sep {
  opacity: 0.5;
}

.drawer-close {
  width: 32px;
  height: 32px;
  border: none;
  background: var(--color-bg);
  border-radius: var(--radius);
  cursor: pointer;
  color: var(--color-text-light);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.drawer-close:hover {
  background: var(--color-border);
  color: var(--color-text);
}

.drawer-close svg {
  width: 18px;
  height: 18px;
}

.drawer-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

/* 基础信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 24px;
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

.info-value.sensitivity-high {
  color: var(--color-danger);
}

/* 操作标签页 */
.action-tabs {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 24px;
}

.action-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-light);
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: -1px;
}

.action-tab:hover {
  color: var(--color-text);
}

.action-tab.active {
  color: var(--color-accent);
  border-bottom-color: var(--color-accent);
}

.tab-icon {
  width: 18px;
  height: 18px;
}

.action-content {
  flex: 1;
}

.tab-panel {
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 动画 */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-pop-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-pop-leave-active {
  transition: all 0.2s ease;
}

.modal-pop-enter-from {
  opacity: 0;
  transform: scale(0.95) translateY(-10px);
}

.modal-pop-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* 响应式 */
@media (max-width: 1200px) {
  .card-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .import-mode-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .import-action-wrap {
    position: static;
    transform: none;
    margin-top: 16px;
    width: 100%;
    flex-direction: row;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .data-center-view {
    padding: 16px;
  }

  .card-grid {
    grid-template-columns: 1fr;
  }
  .import-mode-grid {
    grid-template-columns: 1fr;
  }

  .info-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* ========== 弹窗接入模式说明样式 ========== */
.modal-source-intro {
  margin:20px;
  padding:16px 24px;
  border-radius:6px;
  background: #f5f7fa;
  border: 1px solid #e8ecf0;
}

.intro-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 12px;
}

.intro-modes {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.intro-mode {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--color-text-secondary);
}

.intro-mode svg {
  width: 14px;
  height: 14px;
  color: var(--color-text-secondary);
}

/* ========== 创建资产入口卡片样式 ========== */
.create-asset-entry {
  display: flex;
  gap: 24px;
  align-items: stretch;
}

.entry-side-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  background: var(--color-bg);
  border-radius: var(--radius-lg);
  justify-content: center;
}

.info-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 16px 24px;
  background: var(--color-card);
  border-radius: var(--radius);
  text-align: center;
  min-width: 100px;
}

.info-stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--color-accent);
  line-height: 1;
}

.info-stat-label {
  font-size: 12px;
  color: var(--color-text-light);
}

.entry-card {
  flex: 1;
  background: linear-gradient(135deg, var(--color-card) 0%, rgba(139, 157, 195, 0.05) 100%);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 28px;
  cursor: pointer;
  transition: all 0.25s ease;
  position: relative;
  overflow: hidden;
}

.entry-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #8B9DC3 0%, #8FAE8B 50%, #C4A98C 100%);
  opacity: 0.8;
}

.entry-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-accent);
}

.entry-icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: var(--radius);
  background: linear-gradient(135deg, #8B9DC3 0%, #6B7B8C 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  transition: transform 0.25s ease;
  box-shadow: 0 4px 12px rgba(139, 157, 195, 0.3);
}

.entry-card:hover .entry-icon-wrap {
  transform: scale(1.08);
}

.entry-icon-wrap svg {
  width: 26px;
  height: 26px;
  color: white;
}

.entry-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text);
  margin: 0 0 8px;
}

.entry-desc {
  font-size: 14px;
  color: var(--color-text-light);
  line-height: 1.6;
  margin: 0 0 16px;
}

.entry-modes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mode-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  font-size: 12px;
  border-radius: 12px;
  background: var(--color-bg);
  color: var(--color-text-light);
}

.mode-badge svg {
  width: 12px;
  height: 12px;
}

.mode-badge.mode-file {
  background: rgba(139, 157, 195, 0.1);
  color: #8B9DC3;
}

.mode-badge.mode-database {
  background: rgba(143, 174, 139, 0.1);
  color: #6E8E6C;
}

.mode-badge.mode-api {
  background: rgba(196, 169, 140, 0.1);
  color: #A68B6A;
}

.mode-badge.mode-iot {
  background: rgba(196, 154, 154, 0.1);
  color: #A67A7A;
}

/* ========== 创建资产弹窗样式 ========== */
.create-asset-modal {
  max-width: 640px;
}

/* 表单提示文字 */
.form-hint {
  font-size: 11px;
  color: var(--color-text-light);
  text-align: right;
  margin-top: 4px;
}

.form-textarea {
  width: 100%;
  padding: 10px 14px;
  font-size: 14px;
  font-family: inherit;
  color: #1F2937;
  background: #FFFFFF;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  transition: all 0.2s ease;
  resize: vertical;
  min-height: 100px;
  box-sizing: border-box;
}

.form-textarea:hover {
  border-color: #9CA3AF;
}

.form-textarea:focus {
  outline: none;
  border-color: #6B7B8C;
  box-shadow: 0 0 0 3px rgba(107, 123, 140, 0.1);
}

.form-textarea::placeholder {
  color: #9CA3AF;
}

.required {
  color: #EF4444;
  margin-left: 2px;
}

/* 数据源摘要 */
.source-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: var(--color-bg);
  border-radius: var(--radius);
  margin-bottom: 16px;
}

.source-summary-label {
  font-size: 13px;
  color: var(--color-text-light);
}

.source-summary-tag {
  font-size: 12px;
  padding: 4px 10px;
  background: rgba(139, 157, 195, 0.15);
  color: var(--color-accent);
  border-radius: 12px;
}

/* 添加数据源按钮 */
.add-source-btn-wrap {
  margin-bottom: 16px;
}

.add-source-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 14px;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-accent);
  background: rgba(139, 157, 195, 0.08);
  border: 1px dashed var(--color-accent);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-source-btn:hover {
  background: rgba(139, 157, 195, 0.15);
}

.add-source-btn svg {
  width: 16px;
  height: 16px;
}

/* 数据源类型选择器 */
.source-type-selector {
  position: relative;
  margin-bottom: 16px;
  padding: 16px;
  background: var(--color-bg);
  border: 1px solid #E8EAEE;
  border-radius: 6px;
  animation: fadeIn 0.2s ease;
}

.source-type-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.source-type-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  cursor: pointer;
  transition: all 0.2s ease;
}

.source-type-card:hover {
  border-color: var(--color-accent);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.source-type-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
}

.source-type-icon svg {
  width: 20px;
  height: 20px;
  color: white;
}

.source-type-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text);
}

.selector-close {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--color-text-light);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.selector-close:hover {
  background: var(--color-border);
  color: var(--color-text);
}

.selector-close svg {
  width: 14px;
  height: 14px;
}

/* 数据源列表 */
.source-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.source-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: var(--color-card);
  border: 1px solid #E8EAEE;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.source-item:hover {
  border-color: var(--color-accent);
  box-shadow: var(--shadow-sm);
}

.source-item-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.source-type-tag {
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  color: white;
  border-radius: 12px;
  flex-shrink: 0;
}

.source-item-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.source-item-meta {
  font-size: 12px;
  color: var(--color-text-light);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
  flex-shrink: 0;
}

.source-remove-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--color-text-light);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.source-remove-btn:hover {
  background: rgba(196, 154, 154, 0.15);
  color: #A67A7A;
}

.source-remove-btn svg {
  width: 14px;
  height: 14px;
}

/* 数据源操作按钮组 */
.source-item-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.source-preview-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  background: #EEF2FF;
  cursor: pointer;
  color: #6366F1;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.source-preview-btn:hover {
  background: #6366F1;
  color: #FFFFFF;
}

.source-preview-btn svg {
  width: 14px;
  height: 14px;
}

/* ========== 数据源预览弹窗 ========== */
.source-preview-modal {
  max-width: 500px;
}

.source-preview-form {
  max-height: 60vh;
  overflow-y: auto;
}

.preview-info-section {
  margin-bottom: 20px;
}

.preview-info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border);
}

.preview-info-row:last-child {
  border-bottom: none;
}

.preview-info-label {
  font-size: 13px;
  color: var(--color-text-light);
}

.preview-info-value {
  font-size: 13px;
  color: var(--color-text);
  font-weight: 500;
}

.preview-config-section {
  background: var(--color-card);
  border-radius: 8px;
  padding: 16px;
}

.preview-section-title {
  margin: 0 0 12px 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

.config-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px dashed var(--color-border);
  font-size: 12px;
}

.config-item:last-child {
  border-bottom: none;
}

.config-label {
  color: var(--color-text-light);
}

.config-value {
  color: var(--color-text);
  font-weight: 500;
  word-break: break-all;
  max-width: 200px;
  text-align: right;
}

.file-name-item {
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 80px 24px;
  color: #9CA3AF;
  text-align: center;
}

.empty-state svg {
  width: 64px;
  height: 64px;
  opacity: 0.4;
  color: #D1D5DB;
}

.empty-state span {
  font-size: 14px;
  color: #6B7280;
}

.empty-create-btn {
  padding: 8px 20px;
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  background: #3B82F6;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.empty-create-btn:hover {
  background: #2563EB;
}

/* ========== 表预览按钮 ========== */
.table-item-main {
  display: flex;
  align-items: center;
  flex: 1;
  cursor: pointer;
}

.table-preview-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  /* background: #EEF2FF; */
  cursor: pointer;
  color: #6366F1;
  border-radius: 4px;
  transition: all 0.2s ease;
  flex-shrink: 0;
  gap:4px;
}

/* .table-preview-btn:hover {
  background: #6366F1;
  color: #FFFFFF;
} */

.table-preview-btn svg {
  width: 13px;
  height: 13px;
}

/* ========== 表字段预览弹窗 ========== */
.table-preview-modal {
  max-width: 600px;
  width: 90%;
}

/* 表预览弹窗遮罩层 - 确保在最上层 */
.table-preview-overlay {
  z-index: 2000 !important;
}

.table-preview-form {
  max-height: 60vh;
  overflow-y: auto;
  padding: 16px;
}

.table-preview-info {
  padding: 12px 16px;
  background: #F8FAFC;
  border-bottom: 1px solid #E2E8F0;
}

.table-row-count {
  font-size: 12px;
  color: #6B7280;
}

.table-preview-table {
  padding: 0;
}

@media (max-width: 768px) {
  .create-asset-entry {
    flex-direction: column-reverse;
  }
  
  .entry-side-info {
    flex-direction: row;
  }
  
  .info-stat-item {
    flex: 1;
    padding: 12px 16px;
  }
  
  .source-type-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .source-item-meta {
    display: none;
  }
}
</style>
