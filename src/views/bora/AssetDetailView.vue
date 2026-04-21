<template>
  <div class="asset-detail-view">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-state">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>

    <!-- 上部分：资产总览 -->
    <div class="project-overview" v-if="!isLoading">
      <div class="overview-header">
        <DetailPageHeader
          :title="currentAsset.name"
          :status="currentAsset.status"
          :status-type="currentAsset.statusType"
          :meta-items="headerMetaItems"
        />
        <button class="delete-task-btn" @click="deleteAsset">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
          删除资产
        </button>
      </div>

      <!-- 基础信息网格 -->
      <div class="info-grid">
        <div class="info-item" v-for="info in infoList" :key="info.label">
          <span class="info-label">{{ info.label }}</span>
          <span class="info-value">{{ info.value }}</span>
        </div>
      </div>
    </div>

    <!-- 下部分：详情内容 -->
    <div class="detail-content" v-if="!isLoading && currentAsset && currentAsset.name !== '未找到该资产'">
      <!-- 左侧：阶段卡片列表 + 阶段详情 (65%) -->
      <div class="detail-main">
        <!-- 阶段卡片列表 - 左右排列 -->
        <StageCards
          v-model="selectedStepIndex"
          :steps="currentAsset.steps"
          :show-progress="true"
        />

        <!-- 阶段详情内容 -->
        <div class="module-content">
          <!-- Step 1: 数据采集 -->
          <div v-show="selectedStepIndex === 0" class="module-panel">
            <CollectionStepPanel
              :state="currentStep.state"
              :progress="currentStep.progress"
              :size="currentAsset.size"
              :rows="currentAsset.rows"
              :sources="collectionSources"
              :blockchain="blockchainMap"
              :has-next="hasNextStep"
              @add-source="openCollectionSourceEditor"
              @next="goToNextStep"
              @view-source="viewSourceData"
              @certify="handleCertifyComplete"
              @remove-source="removeCollectionSource"
            />
          </div>

          <!-- Step 2: 数据治理 -->
          <div v-show="selectedStepIndex === 1" class="module-panel">
            <GovernanceStepPanel
              :state="currentStep.state"
              :progress="currentStep.progress"
              :governance-map="governanceMap"
              :has-next="hasNextStep"
              :prev-step-completed="isPrevStepCompleted(1)"
              @next="goToNextStep"
              @start="startStepDetection(1)"
            />
          </div>

          <!-- Step 3:  -->
          <div v-show="selectedStepIndex === 2" class="module-panel">
            <QaStepPanel
              :state="currentStep.state"
              :progress="currentStep.progress"
              :sensitive-fields="sensitiveFieldsMap"
              :has-next="hasNextStep"
              :prev-step-completed="isPrevStepCompleted(2)"
              @next="goToNextStep"
              @preview="previewData"
              @start="startStepDetection(2)"
            />
          </div>

          <!-- Step 4: 数据标注 -->
          <div v-show="selectedStepIndex === 3" class="module-panel">
            <AnnotationStepPanel
              :state="currentStep.state"
              :progress="currentStep.progress"
              :blockchain="blockchainMap"
              :has-next="hasNextStep"
              :prev-step-completed="isPrevStepCompleted(3)"
              @next="goToNextStep"
              @start="startStepDetection(3)"
            />
          </div>

          <!-- Step 5: 数字通证 -->
          <div v-show="selectedStepIndex === 4" class="module-panel">
            <TokenStepPanel
              :state="currentStep.state"
              :progress="currentStep.progress"
              :token-info="tokenInfo"
              :blockchain="blockchainMap"
              :holder-info="holderInfo"
              :prev-step-completed="isPrevStepCompleted(4)"
              :collection-sources="collectionSources"
              :asset-name="currentAsset.name"
              @apply="handleApplyToken"
            />
          </div>
        </div>
      </div>

      <!-- 右侧：数据预览 (35%) -->
      <div class="detail-sidebar">
        <DataPreviewPanel
          :columns="previewColumnsMap"
          :data="previewDataMap"
          :is-streaming="isDataStreamming"
          :last-update-time="previewLastUpdate"
          :steps="currentAsset.steps || []"
          @preview="previewData"
          @submit-market="handleSubmitMarket"
          @withdraw-market="handleWithdrawMarket"
        />
      </div>
    </div>

    <!-- ========== 弹窗区域 ========== -->

    <!-- 通用确认删除弹窗 -->
    <ConfirmModal
      v-model:visible="showConfirmModal"
      :message="confirmMessage"
      :title="confirmTitle"
      type="warning"
      confirm-text="确认删除"
      @confirm="handleConfirm"
    />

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
                          <div v-for="field in apiProbeResult.fields" :key="field.name" class="field-preview-row">
                            <span class="field-col">{{ field.name }}</span>
                            <span class="field-col type-tag">{{ field.type }}</span>
                            <span class="field-col sample">{{ field.sample }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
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
                          <div v-for="field in iotProbeResult.fields" :key="field.name" class="field-preview-row">
                            <span class="field-col">{{ field.name }}</span>
                            <span class="field-col type-tag">{{ field.type }}</span>
                            <span class="field-col sample">{{ field.sample }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="data-preview-box">
                      <div class="data-preview-header">
                        <span class="data-preview-title">消息采样预览</span>
                      </div>
                      <div class="data-preview-content">
                        <pre class="json-preview">{{ formatJsonPreview(iotProbeResult.sampleMessage) }}</pre>
                      </div>
                    </div>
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

    <!-- 数据预览弹窗 -->
    <PreviewModal
      v-model:visible="showPreviewModal"
      title="数据预览"
    >
      <DataPreviewTable :columns="previewColumnsMap" :data="previewDataMap" />
    </PreviewModal>

    <!-- 资产不存在提示 -->
    <div v-if="currentAsset && currentAsset.name === '未找到该资产'" class="not-found-message">
      <div class="not-found-icon">⚠️</div>
      <h2>未找到该资产</h2>
      <p>资产 ID: {{ currentAsset.id }}</p>
      <button class="back-btn" @click="router.push('/data')">返回BORA资产链管中心</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { secureGetItem, secureSetItem } from '@/utils/security'

// 组件
import { ConfirmModal, PreviewModal, StageCards, DetailPageHeader } from '@/components/common'
import { CollectionStepPanel, GovernanceStepPanel, QaStepPanel, AnnotationStepPanel, TokenStepPanel, DataPreviewPanel, DataPreviewTable } from '@/components/asset'

// Composables
import { useConfirm } from '@/composables/useConfirm'
import { useAssetProgress } from '@/composables/useAssetProgress'
import { DataFlowService } from '@/services/dataFlowService'

const route = useRoute()
const router = useRouter()

// 获取父组件提供的标题设置方法
const setPageTitle = inject('setPageTitle', null)

// ====== 确认弹窗 ======
const { visible: showConfirmModal, message: confirmMessage, title: confirmTitle, open: openConfirm, confirm: handleConfirm } = useConfirm()

// ====== 资产数据计算 ======
const selectedStepIndex = ref(0)
const assetsData = ref([])
const isLoading = ref(true)
const currentAssetId = ref(null) // 用于强制触发 computed

// ====== localStorage 加载用户资产 ======
const STORAGE_KEY = 'tds_user_assets'

const loadUserAssets = () => {
  try {
    const saved = secureGetItem(STORAGE_KEY)
    if (!saved) return []
    return saved
  } catch (e) {
    console.warn('加载用户资产失败:', e)
    return []
  }
}

// 监听 localStorage 变化
const handleStorageChange = () => {
  const userAssets = loadUserAssets()
  // 将用户资产合并到 assetsData
  userAssets.forEach(userAsset => {
    const index = assetsData.value.findIndex(a => a.id === userAsset.id)
    if (index >= 0) {
      assetsData.value[index] = userAsset
    } else {
      assetsData.value.push(userAsset)
    }
  })
}

// 初始化资产数据
const _initAssetsData = () => {
  assetsData.value = [
    {
      id: '10000001', name: '矿区地层结构数据', type: '结构化数据', provider: '华东能源集团',
      size: '2.5GB', status: '已脱敏', statusType: 'done', createTime: '2026-04-07 10:30',
      sensitivity: '高', source: '文件上传', updateTime: '2026-04-08 09:00', rows: 258000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '1天前' },
        { title: '质量检测', state: 'completed', progress: 100, time: '1天前' },
        { title: '数据治理', state: 'completed', progress: 100, time: '1天前' },
        { title: '数据标注', state: 'completed', progress: 100, time: '1天前' },
        { title: '数字通证', state: 'completed', progress: 100, time: '1天前' }
      ]
    },
    {
      id: '10000002', name: '金融风控数据集', type: '结构化数据', provider: '某商业银行',
      size: '5.8GB', status: '已脱敏', statusType: 'done', createTime: '2026-04-06 09:15',
      sensitivity: '极高', source: '数据库导入', updateTime: '2026-04-07 10:00', rows: 2568000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '2天前' },
        { title: '质量检测', state: 'completed', progress: 100, time: '2天前' },
        { title: '数据治理', state: 'completed', progress: 100, time: '1天前' },
        { title: '数据标注', state: 'completed', progress: 100, time: '1天前' },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000003', name: '医疗病历数据库', type: '结构化数据', provider: '某三甲医院',
      size: '12.3GB', status: '已脱敏', statusType: 'done', createTime: '2026-04-05 08:00',
      sensitivity: '极高', source: '数据库导入', updateTime: '2026-04-06 09:00', rows: 1850000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '3天前' },
        { title: '质量检测', state: 'completed', progress: 100, time: '2天前' },
        { title: '数据治理', state: 'completed', progress: 100, time: '2天前' },
        { title: '数据标注', state: 'pending', progress: 0 },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000004', name: '气象数据服务', type: 'API数据', provider: '国家气象局',
      size: '1.8GB', status: '待脱敏', statusType: 'pending', createTime: '2026-04-04 10:00',
      sensitivity: '低', source: 'API接入', updateTime: '2026-04-05 09:00', rows: 856000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '4天前' },
        { title: '质量检测', state: 'completed', progress: 100, time: '3天前' },
        { title: '数据治理', state: 'pending', progress: 0 },
        { title: '数据标注', state: 'pending', progress: 0 },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000005', name: '物流追踪数据', type: '结构化数据', provider: '某快递公司',
      size: '3.2GB', status: '已脱敏', statusType: 'done', createTime: '2026-04-09 07:00',
      sensitivity: '低', source: '数据库导入', updateTime: '2026-04-09 09:00', rows: 15800000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '2小时前' },
        { title: '质量检测', state: 'completed', progress: 100, time: '2小时前' },
        { title: '数据治理', state: 'completed', progress: 100, time: '1小时前' },
        { title: '数据标注', state: 'pending', progress: 0 },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000006', name: '智能制造设备数据', type: 'IoT数据', provider: '某制造企业',
      size: '45.2GB', status: '待脱敏', statusType: 'pending', createTime: '2026-04-09 14:00',
      sensitivity: '高', source: 'IoT连接', updateTime: '2026-04-09 16:00', rows: 358000000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '5小时前' },
        { title: '质量检测', state: 'pending', progress: 0 },
        { title: '数据治理', state: 'pending', progress: 0 },
        { title: '数据标注', state: 'pending', progress: 0 },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000007', name: '财务报表数据集', type: '结构化数据', provider: '某会计师事务所',
      size: '856MB', status: '已脱敏', statusType: 'done', createTime: '2026-04-05 08:00',
      sensitivity: '极高', source: '文件上传', updateTime: '2026-04-05 18:00', rows: 12500,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '3天前' },
        { title: '质量检测', state: 'completed', progress: 100, time: '2天前' },
        { title: '数据治理', state: 'completed', progress: 100, time: '2天前' },
        { title: '数据标注', state: 'pending', progress: 0 },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000008', name: '能源消耗监测', type: 'IoT数据', provider: '某电力公司',
      size: '28.5GB', status: '待脱敏', statusType: 'pending', createTime: '2026-04-06 16:00',
      sensitivity: '中', source: 'IoT连接', updateTime: '2026-04-07 09:00', rows: 156800000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '1天前' },
        { title: '质量检测', state: 'completed', progress: 100, time: '1天前' },
        { title: '数据治理', state: 'pending', progress: 0 },
        { title: '数据标注', state: 'pending', progress: 0 },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000009', name: '企业工商信息', type: 'API数据', provider: '工商数据中心',
      size: '2.1GB', status: '待脱敏', statusType: 'pending', createTime: '2026-04-10 08:30',
      sensitivity: '中', source: 'API接入', updateTime: '2026-04-10 09:00', rows: 45000000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '30分钟前' },
        { title: '质量检测', state: 'pending', progress: 0 },
        { title: '数据治理', state: 'pending', progress: 0 },
        { title: '数据标注', state: 'pending', progress: 0 },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000010', name: '车联网数据流', type: 'IoT数据', provider: '某车企',
      size: '156GB', status: '待脱敏', statusType: 'pending', createTime: '2026-04-10 10:00',
      sensitivity: '极高', source: 'IoT连接', updateTime: '2026-04-10 11:00', rows: 2580000000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '20分钟前' },
        { title: '质量检测', state: 'pending', progress: 0 },
        { title: '数据治理', state: 'pending', progress: 0 },
        { title: '数据标注', state: 'pending', progress: 0 },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000011', name: '电力市场交易API', type: 'API数据', provider: '电力交易中心',
      size: '520MB', status: '已脱敏', statusType: 'done', createTime: '2026-04-06 09:00',
      sensitivity: '中', source: 'API接入', updateTime: '2026-04-07 14:00', rows: 258000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '2天前' },
        { title: '质量检测', state: 'completed', progress: 100, time: '1天前' },
        { title: '数据治理', state: 'completed', progress: 100, time: '1天前' },
        { title: '数据标注', state: 'completed', progress: 100, time: '1天前' },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    },
    {
      id: '10000012', name: '客户影像档案', type: '非结构化数据', provider: '某电信运营商',
      size: '15.8GB', status: '待脱敏', statusType: 'pending', createTime: '2026-04-09 11:00',
      sensitivity: '极高', source: '文件上传', updateTime: '2026-04-09 14:00', rows: 125000,
      steps: [
        { title: '数据采集', state: 'completed', progress: 100, time: '1天前' },
        { title: '质量检测', state: 'pending', progress: 0 },
        { title: '数据治理', state: 'pending', progress: 0 },
        { title: '数据标注', state: 'pending', progress: 0 },
        { title: '数字通证', state: 'pending', progress: 0 }
      ]
    }
  ]

  // 加载用户资产（从 localStorage）
  const userAssets = loadUserAssets()
  userAssets.forEach(userAsset => {
    const index = assetsData.value.findIndex(a => a.id === userAsset.id)
    if (index >= 0) {
      assetsData.value[index] = userAsset
    } else {
      assetsData.value.push(userAsset)
    }
  })
}

// ====== 组件挂载时初始化 ======
onMounted(() => {
  // 设置当前资产 ID
  currentAssetId.value = String(route.params.id)
  
  // 先初始化基础数据
  _initAssetsData()
  
  // 再加载用户资产（从 localStorage）
  handleStorageChange()
  
  // 标记加载完成
  isLoading.value = false
  
  // 监听 localStorage 变化（跨页面同步）
  window.addEventListener('storage', handleStorageChange)
  
  // 页面可见性变化时重新加载
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      handleStorageChange()
    }
  })

  // 动态设置顶部标题为资产名称
  const asset = assetsData.value.find(a => String(a.id) === currentAssetId.value)
  if (setPageTitle && asset?.name) {
    setPageTitle(asset.name)
  }
})

onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange)
  document.removeEventListener('visibilitychange', () => {})
})

// 监听路由参数变化，重新加载数据
watch(() => route.params.id, (newId) => {
  if (newId) {
    // 显示加载状态
    isLoading.value = true
    currentAssetId.value = String(newId)
    
    // 重新加载 localStorage 数据
    handleStorageChange()
    
    // 短暂延迟后标记加载完成（确保数据已更新）
    setTimeout(() => {
      isLoading.value = false
    }, 100)
    
    // 重置到第一个步骤
    selectedStepIndex.value = 0

    // 动态设置顶部标题为资产名称
    const asset = assetsData.value.find(a => String(a.id) === String(newId))
    if (setPageTitle) {
      setPageTitle(asset?.name || '资产详情')
    }
  }
})

const currentAsset = computed(() => {
  const id = String(route.params.id)
  const data = assetsData.value
  if (!data || !Array.isArray(data)) {
    return { id, name: '加载中...', type: '-', size: '-', provider: '-', status: '未知', statusType: 'warning', createTime: '-', updateTime: '-', sensitivity: '-', source: '-', rows: 0, steps: [] }
  }
  // 严格匹配 ID，不使用 fallback
  const found = data.find(a => String(a.id) === id)
  if (found) {
    return found
  }
  // 如果是加载中状态，返回加载中对象
  if (isLoading.value) {
    return { id, name: '加载中...', type: '-', size: '-', provider: '-', status: '加载中', statusType: 'warning', createTime: '-', updateTime: '-', sensitivity: '-', source: '-', rows: 0, steps: [] }
  }
  // 未找到
  return {
    id: id,
    name: '未找到该资产',
    type: '-',
    size: '-',
    provider: '-',
    status: '未知',
    statusType: 'warning',
    createTime: '-',
    updateTime: '-',
    sensitivity: '-',
    source: '-',
    rows: 0,
    steps: []
  }
})

const currentStep = computed(() => currentAsset.value?.steps?.[selectedStepIndex.value] || {})
const hasNextStep = computed(() => selectedStepIndex.value < (currentAsset.value?.steps?.length || 0) - 1)

const infoList = computed(() => [
  { label: '数据类型', value: currentAsset.value?.type },
  { label: '数据量级', value: currentAsset.value?.size },
  { label: '敏感等级', value: currentAsset.value?.sensitivity },
  { label: '数据来源', value: currentAsset.value?.source },
  { label: '更新时间', value: currentAsset.value?.updateTime }
])

// 详情页头部元信息
const headerMetaItems = computed(() => [
  { value: '#' + currentAsset.value?.id, icon: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>' },
  { value: currentAsset.value?.type },
  { value: currentAsset.value?.size },
  { value: currentAsset.value?.createTime }
])

// ====== 步骤选择 ======
const goToNextStep = () => {
  if (hasNextStep.value) selectedStepIndex.value++
}

// ====== 数据采集相关 ======

// ====== 质检相关 ======
const { startTimer: startProgressTimer, stopTimer: stopProgressTimer } = useAssetProgress(currentAsset, async (stepIdx) => {
  // 质检步骤完成回调
  if (stepIdx === 2) {
    // 可以在质检完成时做额外处理
  }
  // ====== 新增：第5步通证铸造完成(索引4) → 自动流转到PODA权证中心 + 我持有的资产 ======
  if (stepIdx === 4) {
    try {
      await DataFlowService.boraToPoda(currentAsset.value)
      console.log('[数据流转] 通证已完成，资产已流转到PODA权证中心')
    } catch (error) {
      console.error('[数据流转] 流转到PODA失败:', error)
    }
    try {
      await DataFlowService.boraToHeldAssets(currentAsset.value)
      console.log('[数据流转] 通证已完成，资产已流转到我持有的资产')
    } catch (error) {
      console.error('[数据流转] 流转到持有资产失败:', error)
    }
  }
})

const startQaDetection = () => {
  const step = currentAsset.value?.steps?.[selectedStepIndex.value]
  if (step) {
    step.state = 'active'
    step.progress = 0
  }
  startProgressTimer()
}

// 判断前置步骤是否完成
const isPrevStepCompleted = (stepIndex) => {
  if (stepIndex <= 0) return true // 第一步无需前置
  const prevStep = currentAsset.value?.steps?.[stepIndex - 1]
  return prevStep?.state === 'completed'
}

// 通用步骤启动检测
const startStepDetection = (stepIndex) => {
  const step = currentAsset.value?.steps?.[stepIndex]
  if (step) {
    step.state = 'active'
    step.progress = 0
  }
  selectedStepIndex.value = stepIndex
  // 步骤启动后立即保存状态到 localStorage
  saveAssetState()
  startProgressTimer()
}

// 保存资产当前状态到 localStorage
const saveAssetState = () => {
  try {
    const saved = secureGetItem(STORAGE_KEY)
    const assets = saved && Array.isArray(saved) ? saved : []
    const idx = assets.findIndex(a => String(a.id) === String(currentAsset.value?.id))
    if (idx >= 0) {
      assets[idx] = currentAsset.value
    } else {
      assets.push(currentAsset.value)
    }
    secureSetItem(STORAGE_KEY, assets)
  } catch (e) {
    console.warn('保存资产状态失败:', e)
  }
}

const handleApplyToken = () => {
  const step = currentAsset.value?.steps?.[4]
  if (step) {
    step.state = 'active'
    step.progress = 0
  }
  saveAssetState()
  startProgressTimer()
}

// ====== 发布到数据产品市场 ======
const handleSubmitMarket = async (marketData) => {
  try {
    await DataFlowService.boraToTdsMarket(currentAsset.value, marketData)
    console.log('[数据流转] 已发布到数据产品市场')
  } catch (error) {
    console.error('[数据流转] 发布到数据产品市场失败:', error)
  }
}

const handleWithdrawMarket = async () => {
  try {
    await DataFlowService.withdrawTdsMarket(currentAsset.value?.id)
    console.log('[数据流转] 已从数据产品市场撤回')
  } catch (error) {
    console.error('[数据流转] 从数据产品市场撤回失败:', error)
  }
}

const collectionSources = ref([])
const blockchainMap = ref({
  chainName: '星继链网 Bisyn',
  confirmStatus: 'confirmed',
  statusLabel: '已确认',
  dataHash: '0x7f4e2d8a...3b9c1e',
  txHash: '0x3a8d5c9e...2f7b4d',
  blockHeight: 18234,
  confirmations: 6,
  requiredConfirms: 6,
  timestamp: '2026-04-15 14:30:25'
})

// ====== 数据治理相关 ======
const governanceMap = computed(() => ({
  totalScore: 93,
  grade: 'A级',
  gradeClass: 'excellent',
  gaugeDash: '263 283',
  summaryInfo: {
    totalRecords: '12,846',
    dimensionCount: 5,
    passCount: 4,
    warningCount: 1
  },
  dimensions: [
    {
      name: '完整性',
      score: 98.5,
      status: 'pass',
      color: '#52C41A',
      analysis: {
        summary: '共检测 12,846 条记录，完整率 98.5%，193 条存在空值字段',
        findings: [
          '总记录 12,846 条，其中非空记录 12,653 条，空值记录 193 条',
          '必填字段空值率：手机号 0.8%、地址 1.2%、邮箱 0.5%',
          '主键字段无缺失，核心业务字段（姓名、身份证号）完整率 > 99.9%',
          '可选字段空值率均在合理范围内（< 3%）'
        ],
        issues: ['地址字段缺失率 1.2% 略高于阈值（1%），需重点关注'],
        suggestion: '建议对地址、手机号字段进行补全处理，可参考关联数据源或历史数据进行智能填充'
      }
    },
    {
      name: '准确性',
      score: 96.2,
      status: 'pass',
      color: '#1890FF',
      analysis: {
        summary: '数据格式与业务规则验证通过率 96.2%，495 条记录存在格式偏差',
        findings: [
          '12,351 条记录通过格式校验，495 条存在格式偏差（占比 3.8%）',
          '日期字段存在 3 种格式混用：ISO 8601（82%）、YYYY/MM/dd（11%）、时间戳（7%）',
          '数值字段范围校验异常 23 条，超出业务定义阈值区间',
          '枚举字段非法值 12 条，不在预定义的数据字典范围内'
        ],
        issues: ['日期格式不统一影响跨系统数据交换与时序分析准确性', '23 条数值越界记录需人工复核确认是否为业务异常'],
        suggestion: '统一日期格式为 ISO 8601 标准，建立数值字段阈值校验规则，对越界数据标记并推送人工复核'
      }
    },
    {
      name: '一致性',
      score: 94.8,
      status: 'pass',
      color: '#722ED1',
      analysis: {
        summary: '跨字段逻辑一致性校验通过率 94.8%，673 条记录存在关联矛盾',
        findings: [
          '城市-省份映射校验：412 条记录存在城市与所属省份不匹配',
          '分类编码映射校验：261 条记录的行业分类与编码规则不一致',
          '时间逻辑校验：所有记录的创建时间 ≤ 更新时间，时间逻辑一致',
          '跨表关联校验：外键引用完整性 100%，无孤立记录'
        ],
        issues: ['412 条城市-省份不匹配记录占比 3.2%，可能影响区域统计分析', '261 条分类编码不一致可能导致下游数据聚合错误'],
        suggestion: '建立城市-省份标准映射表和行业分类编码字典，对不匹配记录进行批量修正或标记为待审核'
      }
    },
    {
      name: '时效性',
      score: 85.3,
      status: 'warning',
      color: '#FAAD14',
      analysis: {
        summary: '数据更新时效达标率 85.3%，847 条记录超过 24 小时更新周期',
        findings: [
          '平均数据更新延迟 2.3 小时，中位延迟 1.1 小时',
          '847 条记录超过 24 小时更新 SLA（占比 6.6%）',
          '最大延迟 72 小时，集中在 IoT 设备采集数据分区',
          '近 7 天数据新鲜度趋势：工作日达标率 92%，周末下降至 78%'
        ],
        issues: ['IoT 设备数据采集存在断连重试机制缺失，导致延迟峰值', '周末数据更新机制不完善，影响实时性要求较高的业务场景'],
        suggestion: '优化 IoT 设备断连重试策略，增加数据过期告警机制，建立 7×24 小时数据更新保障流程'
      }
    },
    {
      name: '唯一性',
      score: 97.6,
      status: 'pass',
      color: '#13C2C2',
      analysis: {
        summary: '主键及唯一约束校验通过率 97.6%，检测到 314 条重复记录',
        findings: [
          '主键字段检测到 127 条重复记录（ID 重复，业务数据相同）',
          '复合唯一键冲突 187 条（姓名+手机号组合重复）',
          '去重后有效记录 12,532 条，重复率 2.4%',
          '重复记录时间分布：80% 集中在近 30 天内的批量导入操作中'
        ],
        issues: ['批量导入缺少去重校验逻辑，导致重复数据持续累积', '复合键冲突记录可能为同一实体的多次录入'],
        suggestion: '在数据入库环节增加去重校验规则，对已存在的重复数据执行合并策略，建立唯一性约束索引'
      }
    }
  ]
}))

// ====== 数据脱敏相关 ======
const sensitiveFieldsMap = computed(() => {
  const name = currentAsset.value?.name || ''
  if (name.includes('矿区')) return [
    { name: '经纬度坐标', sensitive: true, type: '定位数据', level: 'L3' },
    { name: '地质构造类型', sensitive: true, type: '地质数据', level: 'L2' },
    { name: '岩层编号', sensitive: true, type: '地质数据', level: 'L1' },
    { name: '矿区名称', sensitive: false, type: '基础信息' },
    { name: '勘探日期', sensitive: false, type: '时间信息' },
    { name: '数据来源', sensitive: false, type: '元数据' },
    { name: '采样深度', sensitive: false, type: '测量数据' },
    { name: '矿石品位', sensitive: false, type: '测量数据' }
  ]
  if (name.includes('金融') || name.includes('风控')) return [
    { name: '身份证号', sensitive: true, type: '身份信息', level: 'L3' },
    { name: '银行卡号', sensitive: true, type: '金融信息', level: 'L3' },
    { name: '手机号码', sensitive: true, type: '联系方式', level: 'L2' },
    { name: '姓名', sensitive: true, type: '身份信息', level: 'L2' },
    { name: '账户余额', sensitive: false, type: '金融数据' },
    { name: '交易类型', sensitive: false, type: '业务数据' },
    { name: '交易时间', sensitive: false, type: '时间信息' },
    { name: '开户机构', sensitive: false, type: '机构信息' },
    { name: '币种', sensitive: false, type: '业务数据' }
  ]
  return [
    { name: '用户ID', sensitive: true, type: '身份信息', level: 'L3' },
    { name: '手机号码', sensitive: true, type: '联系方式', level: 'L2' },
    { name: '数据名称', sensitive: false, type: '基础信息' },
    { name: '创建时间', sensitive: false, type: '时间信息' },
    { name: '数据分类', sensitive: false, type: '业务数据' },
    { name: '记录状态', sensitive: false, type: '状态信息' }
  ]
})

// ====== 数据通证相关 ======
const tokenInfo = ref({
  name: '',
  valuation: '',
  supply: '',
  status: 'pending'
})

const holderInfo = ref({
  companyName: '数联智信科技有限公司',
  creditCode: '91110108MA7L2X9B3K',
  legalPerson: '张明远',
  did: 'did:tds:0x7f4e...3b9c'
})

// ====== 预览相关 ======
const showPreviewModal = ref(false)
const previewData = () => { showPreviewModal.value = true }

// 判断采集步骤是否已完成
const isCollectionCompleted = computed(() => {
  const step = currentAsset.value?.steps?.[0]
  return step?.state === 'completed'
})

// 根据资产ID生成确定性的随机数
const seededRandom = (seed) => {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

// 生成真实感预览数据 — 根据资产名称和类型匹配
const previewColumnsMap = computed(() => {
  if (!isCollectionCompleted.value) return []
  const name = currentAsset.value?.name || ''
  const type = currentAsset.value?.type || ''

  if (name.includes('地层') || name.includes('矿区')) {
    return ['钻孔编号', '深度(m)', '岩层类型', '密度(g/cm³)', '含水率(%)', '采样时间']
  }
  if (name.includes('金融') || name.includes('风控')) {
    return ['客户编号', '信用评分', '贷款金额(万)', '逾期天数', '风险等级', '评估日期']
  }
  if (name.includes('医疗') || name.includes('病历')) {
    return ['病历号', '科室', '诊断编码', '住院天数', '费用(元)', '入院日期']
  }
  if (name.includes('气象')) {
    return ['站点编号', '温度(℃)', '湿度(%)', '风速(m/s)', '气压(hPa)', '观测时间']
  }
  if (name.includes('物流') || name.includes('快递')) {
    return ['运单号', '始发地', '目的地', '重量(kg)', '状态', '寄出时间']
  }
  if (name.includes('制造') || name.includes('设备')) {
    return ['设备编号', '温度(℃)', '转速(rpm)', '振动(mm/s)', '电流(A)', '采集时间']
  }
  if (name.includes('财务') || name.includes('报表')) {
    return ['报表编号', '科目', '借方金额(万)', '贷方金额(万)', '期间', '编制日期']
  }
  if (name.includes('能源') || name.includes('电力')) {
    return ['电表编号', '用电量(kWh)', '电压(V)', '电流(A)', '功率因数', '采集时间']
  }
  if (name.includes('工商')) {
    return ['统一社会信用代码', '企业名称', '注册资本(万)', '成立日期', '经营状态', '行业分类']
  }
  if (name.includes('车联') || name.includes('车辆')) {
    return ['车辆编号', '车速(km/h)', '经度', '纬度', '发动机转速(rpm)', '采集时间']
  }
  // 通用 fallback
  if (type === 'IoT数据') {
    return ['设备编号', '指标A', '指标B', '指标C', '状态', '采集时间']
  }
  if (type === 'API数据') {
    return ['记录ID', '字段A', '字段B', '字段C', '状态', '更新时间']
  }
  return ['记录ID', '字段1', '字段2', '字段3', '字段4', '更新时间']
})

const previewDataMap = computed(() => {
  if (!isCollectionCompleted.value) return []
  const name = currentAsset.value?.name || ''
  const id = parseInt(currentAsset.value?.id) || 1

  // 生成数据行
  const rows = []

  if (name.includes('地层') || name.includes('矿区')) {
    const rockTypes = ['花岗岩', '石灰岩', '砂岩', '页岩', '玄武岩', '板岩', '大理岩', '石英岩']
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const depth = (50 + seededRandom(seed) * 950).toFixed(1)
      const density = (2.2 + seededRandom(seed + 1) * 1.5).toFixed(2)
      const water = (0.5 + seededRandom(seed + 2) * 12).toFixed(1)
      const day = String(Math.floor(1 + seededRandom(seed + 3) * 28)).padStart(2, '0')
      rows.push({
        '钻孔编号': `ZK-${String(1001 + i).padStart(4, '0')}`,
        '深度(m)': depth,
        '岩层类型': rockTypes[Math.floor(seededRandom(seed + 4) * rockTypes.length)],
        '密度(g/cm³)': density,
        '含水率(%)': water,
        '采样时间': `2026-04-${day} ${String(Math.floor(8 + seededRandom(seed + 5) * 10)).padStart(2, '0')}:${String(Math.floor(seededRandom(seed + 6) * 60)).padStart(2, '0')}`
      })
    }
  } else if (name.includes('金融') || name.includes('风控')) {
    const riskLevels = ['低风险', '中风险', '高风险', '次级', '可疑', '正常']
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const score = Math.floor(550 + seededRandom(seed) * 350)
      const amount = (5 + seededRandom(seed + 1) * 495).toFixed(1)
      const overdue = Math.floor(seededRandom(seed + 2) * 90)
      const day = String(Math.floor(1 + seededRandom(seed + 3) * 28)).padStart(2, '0')
      rows.push({
        '客户编号': `CUST-${String(20001 + i).padStart(6, '0')}`,
        '信用评分': score,
        '贷款金额(万)': amount,
        '逾期天数': overdue,
        '风险等级': riskLevels[Math.floor(seededRandom(seed + 4) * riskLevels.length)],
        '评估日期': `2026-04-${day}`
      })
    }
  } else if (name.includes('医疗') || name.includes('病历')) {
    const depts = ['心内科', '呼吸科', '消化科', '神经内科', '骨科', '普外科', '内分泌科']
    const diagCodes = ['I10', 'J18.9', 'K29.5', 'G43.9', 'M54.5', 'E11.9', 'N18.9']
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const days = Math.floor(3 + seededRandom(seed) * 25)
      const cost = Math.floor(3000 + seededRandom(seed + 1) * 97000)
      const deptIdx = Math.floor(seededRandom(seed + 2) * depts.length)
      const day = String(Math.floor(1 + seededRandom(seed + 3) * 28)).padStart(2, '0')
      rows.push({
        '病历号': `MR-${String(30001 + i).padStart(6, '0')}`,
        '科室': depts[deptIdx],
        '诊断编码': diagCodes[deptIdx],
        '住院天数': days,
        '费用(元)': cost.toLocaleString(),
        '入院日期': `2026-03-${day}`
      })
    }
  } else if (name.includes('气象')) {
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const temp = (-5 + seededRandom(seed) * 40).toFixed(1)
      const humidity = Math.floor(30 + seededRandom(seed + 1) * 65)
      const wind = (0.5 + seededRandom(seed + 2) * 15).toFixed(1)
      const pressure = Math.floor(990 + seededRandom(seed + 3) * 40)
      const day = String(Math.floor(1 + seededRandom(seed + 4) * 28)).padStart(2, '0')
      const hour = String(Math.floor(seededRandom(seed + 5) * 24)).padStart(2, '0')
      rows.push({
        '站点编号': `WS-${String(4001 + i).padStart(4, '0')}`,
        '温度(℃)': temp,
        '湿度(%)': humidity,
        '风速(m/s)': wind,
        '气压(hPa)': pressure,
        '观测时间': `2026-04-${day} ${hour}:00`
      })
    }
  } else if (name.includes('物流') || name.includes('快递')) {
    const cities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京']
    const statuses = ['已签收', '运输中', '派送中', '已发出', '中转中']
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const from = cities[Math.floor(seededRandom(seed) * cities.length)]
      const to = cities[Math.floor(seededRandom(seed + 1) * cities.length)]
      const weight = (0.1 + seededRandom(seed + 2) * 50).toFixed(1)
      const day = String(Math.floor(1 + seededRandom(seed + 3) * 28)).padStart(2, '0')
      rows.push({
        '运单号': `SF${String(1000000001 + i * 7)}`,
        '始发地': from,
        '目的地': to,
        '重量(kg)': weight,
        '状态': statuses[Math.floor(seededRandom(seed + 4) * statuses.length)],
        '寄出时间': `2026-04-${day} ${String(Math.floor(8 + seededRandom(seed + 5) * 12)).padStart(2, '0')}:${String(Math.floor(seededRandom(seed + 6) * 60)).padStart(2, '0')}`
      })
    }
  } else if (name.includes('制造') || name.includes('设备')) {
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const temp = (35 + seededRandom(seed) * 45).toFixed(1)
      const rpm = Math.floor(800 + seededRandom(seed + 1) * 3200)
      const vibration = (0.2 + seededRandom(seed + 2) * 8).toFixed(2)
      const current = (5 + seededRandom(seed + 3) * 25).toFixed(1)
      const day = String(Math.floor(1 + seededRandom(seed + 4) * 28)).padStart(2, '0')
      rows.push({
        '设备编号': `EQ-${String(5001 + i).padStart(4, '0')}`,
        '温度(℃)': temp,
        '转速(rpm)': rpm,
        '振动(mm/s)': vibration,
        '电流(A)': current,
        '采集时间': `2026-04-${day} ${String(Math.floor(seededRandom(seed + 5) * 24)).padStart(2, '0')}:${String(Math.floor(seededRandom(seed + 6) * 60)).padStart(2, '0')}`
      })
    }
  } else if (name.includes('财务') || name.includes('报表')) {
    const subjects = ['货币资金', '应收账款', '存货', '固定资产', '短期借款', '应付账款', '营业收入', '管理费用']
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const debit = (seededRandom(seed) * 5000).toFixed(2)
      const credit = (seededRandom(seed + 1) * 5000).toFixed(2)
      const day = String(Math.floor(1 + seededRandom(seed + 2) * 28)).padStart(2, '0')
      rows.push({
        '报表编号': `RPT-${String(6001 + i).padStart(4, '0')}`,
        '科目': subjects[Math.floor(seededRandom(seed + 3) * subjects.length)],
        '借方金额(万)': debit,
        '贷方金额(万)': credit,
        '期间': `2026-Q${Math.ceil(seededRandom(seed + 4) * 4)}`,
        '编制日期': `2026-04-${day}`
      })
    }
  } else if (name.includes('能源') || name.includes('电力')) {
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const kwh = Math.floor(100 + seededRandom(seed) * 9900)
      const voltage = (218 + seededRandom(seed + 1) * 10).toFixed(1)
      const ampere = (5 + seededRandom(seed + 2) * 35).toFixed(1)
      const pf = (0.85 + seededRandom(seed + 3) * 0.14).toFixed(3)
      const day = String(Math.floor(1 + seededRandom(seed + 4) * 28)).padStart(2, '0')
      rows.push({
        '电表编号': `MT-${String(7001 + i).padStart(4, '0')}`,
        '用电量(kWh)': kwh.toLocaleString(),
        '电压(V)': voltage,
        '电流(A)': ampere,
        '功率因数': pf,
        '采集时间': `2026-04-${day} ${String(Math.floor(seededRandom(seed + 5) * 24)).padStart(2, '0')}:00`
      })
    }
  } else if (name.includes('工商')) {
    const statuses = ['存续', '在业', '迁出', '注销']
    const industries = ['信息技术', '金融服务', '制造业', '批发零售', '建筑业', '科学研究']
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const capital = Math.floor(50 + seededRandom(seed) * 9950)
      const day = String(Math.floor(1 + seededRandom(seed + 1) * 28)).padStart(2, '0')
      const month = String(Math.floor(1 + seededRandom(seed + 2) * 12)).padStart(2, '0')
      rows.push({
        '统一社会信用代码': `91${String(1000000000 + i * 13).slice(0, 16)}X${i % 10}`,
        '企业名称': `${['华创', '中科', '盛达', '恒信', '博远'][Math.floor(seededRandom(seed + 3) * 5)]}${['科技', '信息', '数据', '智能', '网络'][Math.floor(seededRandom(seed + 4) * 5)]}有限公司`,
        '注册资本(万)': capital.toLocaleString(),
        '成立日期': `20${15 + Math.floor(seededRandom(seed + 5) * 10)}-${month}-${day}`,
        '经营状态': statuses[Math.floor(seededRandom(seed + 6) * statuses.length)],
        '行业分类': industries[Math.floor(seededRandom(seed + 7) * industries.length)]
      })
    }
  } else if (name.includes('车联') || name.includes('车辆')) {
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      const speed = Math.floor(20 + seededRandom(seed) * 120)
      const lng = (116.1 + seededRandom(seed + 1) * 0.6).toFixed(4)
      const lat = (39.7 + seededRandom(seed + 2) * 0.5).toFixed(4)
      const rpm = Math.floor(800 + seededRandom(seed + 3) * 5000)
      const day = String(Math.floor(1 + seededRandom(seed + 4) * 28)).padStart(2, '0')
      rows.push({
        '车辆编号': `VH-${String(8001 + i).padStart(4, '0')}`,
        '车速(km/h)': speed,
        '经度': lng,
        '纬度': lat,
        '发动机转速(rpm)': rpm,
        '采集时间': `2026-04-${day} ${String(Math.floor(seededRandom(seed + 5) * 24)).padStart(2, '0')}:${String(Math.floor(seededRandom(seed + 6) * 60)).padStart(2, '0')}`
      })
    }
  } else {
    // 通用 fallback
    for (let i = 0; i < 20; i++) {
      const seed = id * 100 + i
      rows.push({
        '记录ID': `REC-${String(9001 + i).padStart(4, '0')}`,
        '字段1': (seededRandom(seed) * 1000).toFixed(2),
        '字段2': Math.floor(seededRandom(seed + 1) * 10000),
        '字段3': ['正常', '异常', '待审'][Math.floor(seededRandom(seed + 2) * 3)],
        '字段4': (seededRandom(seed + 3) * 100).toFixed(1),
        '更新时间': `2026-04-${String(Math.floor(1 + seededRandom(seed + 4) * 28)).padStart(2, '0')}`
      })
    }
  }
  return rows
})

// 数据流式加载状态
const isDataStreamming = ref(false)
const previewLastUpdate = ref('')

// 监听采集完成，触发数据流式加载动画
watch(isCollectionCompleted, (completed) => {
  if (completed) {
    isDataStreamming.value = true
    previewLastUpdate.value = new Date().toLocaleString('zh-CN')
    // 模拟数据流读取 1.5s 后展示
    setTimeout(() => {
      isDataStreamming.value = false
    }, 1500)
  } else {
    isDataStreamming.value = false
    previewLastUpdate.value = ''
  }
}, { immediate: true })

// ====== 数据源编辑器 ======
const sourceEditorVisible = ref(false)
const editingSource = ref(null)

const allSourceModes = [
  { type: 'file', name: '文件上传', icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', color: '#8B9DC3' },
  { type: 'database', name: '数据库导入', icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', color: '#7BC67E' },
  { type: 'api', name: 'API接入', icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>', color: '#9B8EC4' },
  { type: 'iot', name: 'IoT连接', icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>', color: '#F0A862' },
  { type: 'agent', name: 'Agent连接', icon: '<path d="M12 2a5 5 0 015 5v3a5 5 0 01-10 0V7a5 5 0 015-5z"/><path d="M2 20a10 10 0 0120 0"/>', color: '#8B9DC4' }
]

const getSourceModeName = (mode) => {
  const modeInfo = allSourceModes.find(m => m.type === mode)
  return modeInfo?.name || mode
}

const getDefaultConfig = (mode) => {
  switch (mode) {
    case 'file': return { name: '', files: [] }
    case 'database': return { name: '', type: 'mysql', host: '', port: '3306', database: '', username: '', password: '' }
    case 'api': return { name: '', url: '', method: 'GET', authType: 'none', apiKey: '', token: '' }
    case 'iot': return { deviceName: '', deviceLocation: '', deviceType: '', deviceModel: '', protocol: 'mqtt', brokerUrl: '', topic: '', collectionType: 'realtime', sampleRate: '5s', dataWindow: '7d' }
    case 'agent': return { name: '', agentType: 'rpa', endpoint: '', authType: 'none', apiKey: '', accessToken: '', schedule: 'daily' }
    default: return {}
  }
}

const openCollectionSourceEditor = (mode) => {
  resetProbeStates()
  editingSource.value = {
    id: 'ds_' + Date.now(),
    mode,
    config: getDefaultConfig(mode)
  }
  sourceEditorVisible.value = true
}

// ====== 探测面板状态 ======
const dbProbeLoading = ref(false)
const dbProbeStatus = ref('idle')
const dbProbeResult = ref(null)
const dbProbeError = ref('')
const dbSelectedTables = ref([])

const apiProbeLoading = ref(false)
const apiProbeStatus = ref('idle')
const apiProbeResult = ref(null)
const apiProbeError = ref('')

const iotProbeLoading = ref(false)
const iotProbeStatus = ref('idle')
const iotProbeResult = ref(null)
const iotProbeError = ref('')

const agentProbeLoading = ref(false)
const agentProbeStatus = ref('idle')
const agentProbeResult = ref(null)
const agentProbeError = ref('')

const resetProbeStates = () => {
  dbProbeLoading.value = false; dbProbeStatus.value = 'idle'; dbProbeResult.value = null; dbProbeError.value = ''; dbSelectedTables.value = []
  apiProbeLoading.value = false; apiProbeStatus.value = 'idle'; apiProbeResult.value = null; apiProbeError.value = ''
  iotProbeLoading.value = false; iotProbeStatus.value = 'idle'; iotProbeResult.value = null; iotProbeError.value = ''
  agentProbeLoading.value = false; agentProbeStatus.value = 'idle'; agentProbeResult.value = null; agentProbeError.value = ''
}

// 数据库探测
const handleDbProbe = async () => {
  if (!editingSource.value?.config) return
  const config = editingSource.value.config
  if (!config.host || !config.database) { ElMessage.warning('请先填写主机地址和数据库名'); return }
  dbProbeLoading.value = true; dbProbeStatus.value = 'loading'; dbProbeError.value = ''; dbSelectedTables.value = []
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    const mockTables = [
      { name: 'orders', rowCount: 125000, fields: [{ name: 'order_id', type: 'BIGINT', sample: '10001' }, { name: 'user_id', type: 'INT', sample: '3052' }, { name: 'amount', type: 'DECIMAL(10,2)', sample: '299.00' }, { name: 'status', type: 'VARCHAR(20)', sample: 'completed' }, { name: 'created_at', type: 'DATETIME', sample: '2026-04-14 10:30' }] },
      { name: 'users', rowCount: 8500, fields: [{ name: 'user_id', type: 'INT', sample: '3052' }, { name: 'username', type: 'VARCHAR(50)', sample: 'zhang_san' }, { name: 'email', type: 'VARCHAR(100)', sample: 'zhang@example.com' }] },
      { name: 'products', rowCount: 3200, fields: [{ name: 'product_id', type: 'INT', sample: '1001' }, { name: 'name', type: 'VARCHAR(100)', sample: '无线蓝牙耳机' }, { name: 'price', type: 'DECIMAL(10,2)', sample: '299.00' }] }
    ]
    dbProbeResult.value = { dbType: config.type?.toUpperCase() || 'MySQL', tableCount: mockTables.length, tables: mockTables }
    dbProbeStatus.value = 'success'; ElMessage.success('连接成功，已获取表结构')
  } catch (error) { dbProbeStatus.value = 'error'; dbProbeError.value = error.message || '连接失败'; ElMessage.error('数据库连接失败') }
  finally { dbProbeLoading.value = false }
}

const toggleDbTable = (tableName) => {
  const index = dbSelectedTables.value.indexOf(tableName)
  if (index > -1) dbSelectedTables.value.splice(index, 1)
  else dbSelectedTables.value.push(tableName)
}

const openTablePreview = (table) => { /* 表字段预览 */ }

// API探测
const handleApiProbe = async () => {
  if (!editingSource.value?.config) return
  if (!editingSource.value.config.url) { ElMessage.warning('请先填写API地址'); return }
  apiProbeLoading.value = true; apiProbeStatus.value = 'loading'; apiProbeError.value = ''
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    apiProbeResult.value = {
      method: editingSource.value.config.method || 'GET', status: 200, duration: 128, recordCount: 3,
      fields: [{ name: 'id', type: 'number', sample: '1001' }, { name: 'name', type: 'string', sample: '温度传感器A01' }, { name: 'value', type: 'number', sample: '36.5' }],
      sampleData: [{ id: 1001, name: '温度传感器A01', value: 36.5 }, { id: 1002, name: '温度传感器A02', value: 37.2 }]
    }
    apiProbeStatus.value = 'success'; ElMessage.success('API请求成功')
  } catch (error) { apiProbeStatus.value = 'error'; apiProbeError.value = error.message || '请求失败'; ElMessage.error('API请求失败') }
  finally { apiProbeLoading.value = false }
}

// IoT探测
const handleIotProbe = async () => {
  if (!editingSource.value?.config) return
  if (!editingSource.value.config.brokerUrl) { ElMessage.warning('请先填写Broker地址'); return }
  iotProbeLoading.value = true; iotProbeStatus.value = 'loading'; iotProbeError.value = ''
  try {
    await new Promise(resolve => setTimeout(resolve, 2500))
    iotProbeResult.value = {
      protocol: editingSource.value.config.protocol || 'mqtt', connected: true, messageCount: 23, duration: 5,
      fields: [{ name: 'device_id', type: 'string', sample: 'TEMP_A01' }, { name: 'temperature', type: 'number', sample: '36.5' }, { name: 'humidity', type: 'number', sample: '68.2' }],
      sampleMessage: { device_id: 'TEMP_A01', temperature: 36.5, humidity: 68.2 }
    }
    iotProbeStatus.value = 'success'; ElMessage.success('IoT连接成功')
  } catch (error) { iotProbeStatus.value = 'error'; iotProbeError.value = error.message || '连接失败'; ElMessage.error('IoT连接失败') }
  finally { iotProbeLoading.value = false }
}

// Agent探测
const handleAgentProbe = async () => {
  if (!editingSource.value?.config) return
  if (!editingSource.value.config.endpoint) { ElMessage.warning('请先填写服务地址'); return }
  agentProbeLoading.value = true; agentProbeStatus.value = 'loading'; agentProbeError.value = ''
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    const agentTypeMap = { rpa: 'RPA机器人', crawler: '网络爬虫', sync: '数据同步', custom: '自定义Agent' }
    agentProbeResult.value = {
      agentType: agentTypeMap[editingSource.value.config.agentType] || 'RPA机器人', version: '2.1.0', lastRun: '10分钟前',
      fields: [{ name: 'task_id', type: 'string', sample: 'TASK_001' }, { name: 'status', type: 'string', sample: 'completed' }, { name: 'data_count', type: 'number', sample: '1250' }],
      sampleOutput: { task_id: 'TASK_001', status: 'completed', data_count: 1250 }
    }
    agentProbeStatus.value = 'success'; ElMessage.success('Agent连接成功')
  } catch (error) { agentProbeStatus.value = 'error'; agentProbeError.value = error.message || '连接失败'; ElMessage.error('Agent连接失败') }
  finally { agentProbeLoading.value = false }
}

// 文件选择/移除
const handleEditorFileSelect = (e) => {
  const files = [...e.target.files]
  if (editingSource.value) editingSource.value.config.files = files
}
const removeEditorFile = (index) => {
  if (editingSource.value?.config?.files) editingSource.value.config.files.splice(index, 1)
}

// 保存数据源
const saveDataSource = () => {
  if (!editingSource.value) return
  const mode = editingSource.value.mode
  const config = editingSource.value.config
  if (mode === 'database' && (!config.name?.trim() || !config.host?.trim() || !config.database?.trim())) { ElMessage.warning('请填写必填字段'); return }
  if (mode === 'api' && (!config.name?.trim() || !config.url?.trim())) { ElMessage.warning('请填写必填字段'); return }
  if (mode === 'iot' && (!config.deviceName?.trim() || !config.brokerUrl?.trim())) { ElMessage.warning('请填写必填字段'); return }
  if (mode === 'agent' && (!config.name?.trim() || !config.endpoint?.trim())) { ElMessage.warning('请填写必填字段'); return }

  // 转为 collectionSources 格式
  const sourceName = config.name || config.deviceName || getDefaultConfig(mode).name || '未命名'
  const metaMap = {
    file: `${config.files?.length || 0} 个文件`,
    database: `${(config.type || 'mysql').toUpperCase()} · ${config.host || '-'}`,
    api: `${config.method || 'GET'} · ${config.url || '-'}`,
    iot: `${(config.protocol || 'mqtt').toUpperCase()} · ${config.brokerUrl || '-'}`,
    agent: `${config.agentType || 'rpa'} · ${config.endpoint || '-'}`
  }
  collectionSources.value.push({
    mode,
    name: sourceName,
    meta: metaMap[mode] || '',
    config: { ...config }
  })
  sourceEditorVisible.value = false
  editingSource.value = null
  ElMessage.success('数据源已添加')
}

// 删除确认弹窗
const showDeleteConfirm = ref(false)
const deleteTarget = ref(null)
const cancelDelete = () => { showDeleteConfirm.value = false; deleteTarget.value = null }
const confirmDelete = () => {
  if (deleteTarget.value) {
    const idx = collectionSources.value.findIndex(s => s.id === deleteTarget.value.id)
    if (idx !== -1) collectionSources.value.splice(idx, 1)
  }
  cancelDelete()
}

// 删除数据源（带确认）
const removeCollectionSource = (source) => {
  deleteTarget.value = source
  showDeleteConfirm.value = true
}

// 工具函数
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
const formatJsonPreview = (data) => {
  if (!data) return ''
  try { return JSON.stringify(data, null, 2) } catch { return String(data) }
}

// ====== 查看数据源结构 ======
const viewSourceData = (source, idx) => {
  // 用预览弹窗展示该数据源的结构化数据
  showPreviewModal.value = true
}

// ====== 存证完成处理 ======
const handleCertifyComplete = () => {
  // 将当前步骤标记为已完成
  const step = currentAsset.value?.steps?.[0]
  if (step) {
    step.state = 'completed'
    step.progress = 100
    step.time = '刚刚'
  }
  // 更新资产状态
  if (currentAsset.value) {
    currentAsset.value.status = '已存证'
    currentAsset.value.statusType = 'done'
  }
  // 为每条数据源添加存证标注
  const now = new Date().toLocaleString('zh-CN')
  collectionSources.value.forEach((src) => {
    src.certified = true
    src.certifyTime = now
    src.dataHash = '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6)
    src.txHash = '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6)
    src.blockHeight = Math.floor(18000 + Math.random() * 1000)
  })
  // 更新 blockchain 数据（模拟生成）
  blockchainMap.value = {
    chainName: '星继链网 Bisyn',
    confirmStatus: 'confirmed',
    statusLabel: '已确认',
    dataHash: '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6),
    txHash: '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6),
    blockHeight: Math.floor(18000 + Math.random() * 1000),
    confirmations: 6,
    requiredConfirms: 6,
    timestamp: now
  }
  // 保存到 localStorage
  saveAssetState()
}

// ====== 删除资产 ======
const deleteAsset = () => {
  openConfirm('确定要删除该资产吗？删除后无法恢复。', () => {
    const assetId = String(route.params.id)
    
    // 从 assetsData 中删除
    const index = assetsData.value.findIndex(a => String(a.id) === assetId)
    if (index !== -1) {
      assetsData.value.splice(index, 1)
    }
    
    // 从 localStorage 中删除
    try {
      const saved = secureGetItem(STORAGE_KEY)
      if (saved && Array.isArray(saved)) {
        const userIndex = saved.findIndex(a => String(a.id) === assetId)
        if (userIndex !== -1) {
          saved.splice(userIndex, 1)
          secureSetItem(STORAGE_KEY, saved)
        }
      }
    } catch (e) {
      console.warn('删除 localStorage 资产失败:', e)
    }
    
    // 跳转到列表页
    router.push('/data')
  })
}

</script>

<style scoped>
/* ========== 加载状态 ========== */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 12px;
  color: #6B7280;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #E5E7EB;
  border-top-color: #3B82F6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ========== 通用样式 ========== */
.asset-detail-view { min-height: 100%; }

.project-overview {
  background: white;
  border-radius: 12px;
  padding: 1.5rem 1.75rem;
  margin-bottom: 1rem;
  border: 1px solid #e8eaee;
}

.overview-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}

.project-title-section { flex: 1; }

.delete-task-btn {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 0.875rem;
  font-size: 0.8125rem;
  color: #9CA3AF;
  background: transparent;
  border: 1px solid #E5E7EB;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.delete-task-btn:hover {
  color: #EF4444;
  border-color: #FCA5A5;
  background: #FEF2F2;
}

.delete-task-btn svg { width: 16px; height: 16px; }

.info-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label { font-size: 0.75rem; color: #9CA3AF; }
.info-value { font-size: 0.875rem; font-weight: 500; color: #374151; }

/* ========== 详情内容区 ========== */
.detail-content { display: flex; gap: 1rem; }

/* ========== 未找到资产 ========== */
.not-found-message {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
  background: white;
  border-radius: 12px;
  text-align: center;
}

.not-found-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.not-found-message h2 {
  font-size: 1.5rem;
  color: #1F2937;
  margin: 0 0 0.5rem 0;
}

.not-found-message p {
  color: #6B7280;
  margin: 0 0 1.5rem 0;
}

.back-btn {
  padding: 0.5rem 1.5rem;
  background: #3B82F6;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.875rem;
}

.back-btn:hover {
  background: #2563EB;
}

.detail-main {
  flex: 65;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* ========== 模块内容区 ========== */
.module-content { background: white; border-radius: 12px; border: 1px solid #e8eaee; }

/* ========== 侧边栏 ========== */
.detail-sidebar { flex: 35; }

/* ========== 弹窗基础样式（TDS统一规范） ========== */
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
.btn-danger { background: #EF4444 !important; border-color: #EF4444 !important; }
.btn-danger:hover { background: #DC2626 !important; }

/* 表单样式 */
.form-item { margin-bottom: 16px; }
.form-label { display: block; font-size: 13px; font-weight: 500; color: #374151; margin-bottom: 6px; }
.form-label .required { color: #EF4444; margin-left: 2px; }
.form-input { width: 100%; padding: 8px 12px; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 13px; color: #111827; transition: all 0.15s; box-sizing: border-box; }
.form-input:focus { outline: none; border-color: #2563EB; box-shadow: 0 0 0 2px rgba(37,99,235,0.1); }
.form-input::placeholder { color: #9CA3AF; }
.form-select { width: 100%; padding: 8px 12px; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 13px; color: #111827; background: #FFF; cursor: pointer; appearance: none; box-sizing: border-box; }
.form-select:focus { outline: none; border-color: #2563EB; }
.select-box { position: relative; }
.select-box::after { content: ''; position: absolute; right: 12px; top: 50%; transform: translateY(-50%); width: 0; height: 0; border-left: 4px solid transparent; border-right: 4px solid transparent; border-top: 5px solid #6B7280; pointer-events: none; }
.form-row { display: flex; gap: 12px; }
.form-row .form-item { flex: 1; }
.form-section-title { font-size: 13px; font-weight: 600; color: #374151; margin: 16px 0 12px; padding-left: 8px; border-left: 3px solid #2563EB; }

/* 上传区域 */
.upload-zone { 
  position: relative; 
}
.file-input { 
  display: none; 
}
.upload-trigger { 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  gap: 8px;  
  border-radius: 8px; 
  cursor: pointer; 
  transition: all 0.2s; color: #9CA3AF; 
}
.upload-trigger:hover { 
  border-color: #2563EB; 
  color: #2563EB; 
}
.upload-icon { 
  width: 32px; 
  height: 32px; 
}
.upload-hint { 
  font-size: 11px; 
  color: #9CA3AF; 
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
  padding: 10px 12px; 
  background: #F9FAFB; 
  border-radius: 6px; 
}
.file-icon { 
  width: 18px; 
  height: 18px; 
  color: #6B7280; 
  flex-shrink: 0; 
}
.file-name { 
  flex: 1; 
  font-size: 13px; 
  color: #374151; 
  overflow: hidden; 
  text-overflow: ellipsis; 
  white-space: nowrap; 
}
.file-size { 
  font-size: 12px; 
  color: #9CA3AF; 
}
.file-remove { 
  width: 24px; 
  height: 24px; 
  border: none; 
  background: none; 
  cursor: pointer; 
  color: #9CA3AF; 
  border-radius: 4px; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
}
.file-remove:hover { 
  background: #FEE2E2; 
  color: #EF4444; 
}
.file-remove svg { 
  width: 14px; 
  height: 14px; 
}

/* 预览面板 */
.preview-panel { border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden; margin-top: 8px; }
.preview-panel-header { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: #F8FAFC; border-bottom: 1px solid #E2E8F0; }
.preview-panel-title { font-size: 13px; font-weight: 500; color: #374151; }
.preview-panel-body { padding: 14px; }
.preview-info-tags { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.info-tag { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 500; }
.info-tag.success { background: #ECFDF5; color: #059669; }
.info-tag.method { background: #EFF6FF; color: #2563EB; }
.info-tag.method.post { background: #F0FDF4; color: #16A34A; }
.info-tag.method.put { background: #FFFBEB; color: #D97706; }
.info-tag.method.delete { background: #FEF2F2; color: #DC2626; }
.info-tag.status { padding: 2px 6px; border-radius: 3px; font-size: 11px; font-weight: 600; }
.info-tag.status.success { background: #ECFDF5; color: #059669; }
.info-tag.status.error { background: #FEF2F2; color: #EF4444; }
.info-text { font-size: 12px; color: #9CA3AF; }

/* 字段预览表格 */
.field-preview-table { width: 100%; }
.field-preview-row { display: flex; gap: 8px; padding: 8px 14px; border-bottom: 1px solid #F1F5F9; font-size: 12px; }
.field-preview-row:last-child { border-bottom: none; }
.field-preview-row.header { background: #F8FAFC; font-weight: 600; color: #6B7280; }
.field-preview-row .field-col { flex: 1; min-width: 0; color: #374151; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.field-preview-row .field-col.type-tag { color: #4338CA; }
.field-preview-row .field-col.sample { color: #9CA3AF; font-size: 11px; }
.field-preview-section { border: 1px solid #E2E8F0; border-radius: 6px; overflow: hidden; margin-bottom: 16px; }
.field-preview-block { overflow-x: auto; }
.field-preview-header { padding: 10px 14px; background: #F8FAFC; border-bottom: 1px solid #E2E8F0; }
.field-preview-title { font-size: 12px; font-weight: 500; color: #374151; }

/* 数据预览框 */
.data-preview-box { background: #1F2937; border-radius: 6px; overflow: hidden; }
.data-preview-header { padding: 8px 14px; border-bottom: 1px solid rgba(255,255,255,0.1); }
.data-preview-title { font-size: 12px; color: #9CA3AF; }
.data-preview-content { padding: 12px 14px; max-height: 200px; overflow-y: auto; }
.json-preview { margin: 0; font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace; font-size: 11px; line-height: 1.6; color: #E5E7EB; white-space: pre-wrap; word-break: break-all; }

/* 探测面板 */
.probe-panel { margin-top: 16px; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden; }
.probe-panel-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: #F8FAFC; border-bottom: 1px solid #E2E8F0; }
.probe-panel-title { font-size: 13px; font-weight: 500; color: #374151; }
.btn-probe { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border: 1px solid #2563EB; border-radius: 6px; font-size: 12px; cursor: pointer; background: #FFF; color: #2563EB; transition: all 0.2s; }
.btn-probe:hover:not(:disabled) { background: #EFF6FF; }
.btn-probe:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-probe .spin-icon { width: 14px; height: 14px; animation: spin 1s linear infinite; }
.btn-probe .status-icon { width: 14px; height: 14px; }
.probe-loading { display: inline-flex; align-items: center; gap: 4px; color: #2563EB; }
.probe-success { display: inline-flex; align-items: center; gap: 4px; color: #059669; }
.probe-error { display: inline-flex; align-items: center; gap: 4px; color: #EF4444; }
.probe-result { padding: 14px; }
.probe-result-info { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.probe-error-info { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: #FEF2F2; border-radius: 6px; margin: 12px 14px; color: #EF4444; font-size: 13px; }
.probe-error-info .error-icon { width: 18px; height: 18px; flex-shrink: 0; }

/* 数据库表选择 */
.table-select-section { margin-top: 12px; }
.table-select-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.table-select-title { font-size: 13px; font-weight: 500; color: #374151; }
.table-select-tip { font-size: 12px; color: #9CA3AF; }
.table-list { display: flex; flex-direction: column; gap: 6px; }
.table-item { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: #FAFAFA; border-radius: 6px; transition: all 0.15s; border: 1px solid transparent; }
.table-item.selected { border-color: #2563EB; background: #EFF6FF; }
.table-item-main { display: flex; align-items: center; gap: 10px; cursor: pointer; flex: 1; }
.table-checkbox { width: 18px; height: 18px; border: 1.5px solid #D1D5DB; border-radius: 4px; display: flex; align-items: center; justify-content: center; transition: all 0.15s; flex-shrink: 0; }
.table-item.selected .table-checkbox { background: #2563EB; border-color: #2563EB; color: #FFF; }
.table-checkbox svg { width: 12px; height: 12px; }
.table-info { display: flex; flex-direction: column; gap: 2px; }
.table-name { font-size: 13px; font-weight: 500; color: #374151; }
.table-meta { font-size: 11px; color: #9CA3AF; }
.table-preview-btn { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border: none; background: transparent; color: #9CA3AF; border-radius: 4px; cursor: pointer; font-size: 12px; transition: all 0.15s; }
.table-preview-btn:hover { background: #E0E7FF; color: #2563EB; }
.table-preview-btn svg { width: 14px; height: 14px; }

/* IoT采集策略 */
.collection-strategy { display: flex; gap: 12px; margin-top: 12px; flex-wrap: wrap; }
.strategy-item { flex: 1; min-width: 120px; }
.strategy-label { display: block; font-size: 12px; color: #6B7280; margin-bottom: 4px; }

/* 确认弹窗 */
.confirm-modal-box { width: 420px; }
.confirm-content { display: flex; flex-direction: column; align-items: center; padding: 32px 24px; }
.confirm-icon { width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; }
.confirm-icon.warning { background: #FEF3C7; color: #F59E0B; }
.confirm-icon svg { width: 24px; height: 24px; }
.confirm-message { font-size: 14px; color: #374151; text-align: center; margin: 0; line-height: 1.6; }

/* 弹窗过渡动画 */
.modal-fade-enter-active { transition: opacity 0.25s ease; }
.modal-fade-leave-active { transition: opacity 0.2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.modal-pop-enter-active { transition: all 0.25s ease; }
.modal-pop-leave-active { transition: all 0.2s ease; }
.modal-pop-enter-from { transform: scale(0.95); opacity: 0; }
.modal-pop-leave-to { transform: scale(0.95); opacity: 0; }

@keyframes spin { to { transform: rotate(360deg); } }
</style>
