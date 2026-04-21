<template>
  <div class="data-upload-panel">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>数据接入</span>
          <el-tabs v-model="activeSource" class="source-tabs">
            <el-tab-pane label="文件上传" name="file" />
            <el-tab-pane label="数据库导入" name="database" />
            <el-tab-pane label="API接入" name="api" />
            <el-tab-pane label="IoT连接" name="iot" />
          </el-tabs>
        </div>
      </template>

      <!-- 文件上传 -->
      <div v-show="activeSource === 'file'" class="upload-content">
        <el-upload
          ref="uploadRef"
          class="upload-area"
          drag
          :auto-upload="false"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
          :file-list="fileList"
          accept=".xlsx,.xls,.csv,.json,.xml"
          multiple
        >
          <el-icon class="upload-icon"><UploadFilled /></el-icon>
          <div class="upload-text">
            <span>将文件拖拽到此处，或</span>
            <em>点击上传</em>
          </div>
          <template #tip>
            <div class="upload-tip">
              支持 Excel (.xlsx/.xls)、CSV、JSON、XML 格式，单文件不超过 100MB
            </div>
          </template>
        </el-upload>

        <!-- 文件列表 -->
        <div v-if="fileList.length > 0" class="file-list">
          <h4>待上传文件</h4>
          <el-table :data="fileList" stripe size="small">
            <el-table-column prop="name" label="文件名" min-width="200" />
            <el-table-column prop="size" label="大小" width="100">
              <template #default="{ row }">
                {{ formatSize(row.size) }}
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getFileStatusType(row.status)" size="small">
                  {{ getFileStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ row, $index }">
                <el-button link type="danger" @click="handleRemoveFile($index)">移除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 数据配置 -->
        <div v-if="fileList.length > 0" class="config-section">
          <h4>数据配置</h4>
          <el-form :model="fileConfig" label-width="100px">
            <el-form-item label="数据名称">
              <el-input v-model="fileConfig.name" placeholder="请输入数据名称" />
            </el-form-item>
            <el-form-item label="数据分类">
              <el-cascader
                v-model="fileConfig.category"
                :options="categoryOptions"
                placeholder="请选择数据分类"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="数据描述">
              <el-input
                v-model="fileConfig.description"
                type="textarea"
                :rows="2"
                placeholder="请输入数据描述"
              />
            </el-form-item>
            <el-form-item label="标签">
              <el-select
                v-model="fileConfig.tags"
                multiple
                filterable
                allow-create
                placeholder="选择或输入标签"
                style="width: 100%"
              >
                <el-option
                  v-for="tag in availableTags"
                  :key="tag"
                  :label="tag"
                  :value="tag"
                />
              </el-select>
            </el-form-item>
          </el-form>
        </div>

        <!-- 上传按钮 -->
        <div v-if="fileList.length > 0" class="upload-actions">
          <el-button @click="handleClearAll">清空</el-button>
          <el-button type="primary" :loading="uploading" @click="handleUpload">
            开始上传
          </el-button>
        </div>
      </div>

      <!-- 数据库导入 -->
      <div v-show="activeSource === 'database'" class="database-content">
        <el-form :model="dbConfig" label-width="120px">
          <el-form-item label="数据库类型">
            <el-select v-model="dbConfig.type" placeholder="选择数据库类型" style="width: 100%">
              <el-option label="MySQL" value="mysql" />
              <el-option label="Oracle" value="oracle" />
              <el-option label="PostgreSQL" value="postgresql" />
              <el-option label="SQL Server" value="sqlserver" />
            </el-select>
          </el-form-item>
          <el-form-item label="连接名称">
            <el-input v-model="dbConfig.name" placeholder="请输入连接名称" />
          </el-form-item>
          <el-form-item label="主机地址">
            <el-input v-model="dbConfig.host" placeholder="请输入数据库主机地址" />
          </el-form-item>
          <el-form-item label="端口">
            <el-input-number v-model="dbConfig.port" :min="1" :max="65535" />
          </el-form-item>
          <el-form-item label="数据库名">
            <el-input v-model="dbConfig.database" placeholder="请输入数据库名" />
          </el-form-item>
          <el-form-item label="用户名">
            <el-input v-model="dbConfig.username" placeholder="请输入用户名" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="dbConfig.password" type="password" placeholder="请输入密码" show-password />
          </el-form-item>
          <el-form-item label="数据表">
            <el-select v-model="dbConfig.tables" multiple placeholder="选择要导入的数据表" style="width: 100%">
              <el-option label="用户表 (users)" value="users" />
              <el-option label="订单表 (orders)" value="orders" />
              <el-option label="产品表 (products)" value="products" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="db-actions">
          <el-button @click="handleTestConnection">测试连接</el-button>
          <el-button type="primary" @click="handleImportDatabase">开始导入</el-button>
        </div>
      </div>

      <!-- API接入 -->
      <div v-show="activeSource === 'api'" class="api-content">
        <el-form :model="apiConfig" label-width="100px">
          <el-form-item label="API名称">
            <el-input v-model="apiConfig.name" placeholder="请输入API名称" />
          </el-form-item>
          <el-form-item label="API地址">
            <el-input v-model="apiConfig.url" placeholder="请输入API地址" />
          </el-form-item>
          <el-form-item label="请求方法">
            <el-select v-model="apiConfig.method" style="width: 100%">
              <el-option label="GET" value="GET" />
              <el-option label="POST" value="POST" />
            </el-select>
          </el-form-item>
          <el-form-item label="认证方式">
            <el-select v-model="apiConfig.authType" style="width: 100%">
              <el-option label="无认证" value="none" />
              <el-option label="API Key" value="apikey" />
              <el-option label="OAuth 2.0" value="oauth2" />
              <el-option label="Basic Auth" value="basic" />
            </el-select>
          </el-form-item>
          <template v-if="apiConfig.authType === 'apikey'">
            <el-form-item label="API Key">
              <el-input v-model="apiConfig.apiKey" placeholder="请输入API Key" />
            </el-form-item>
          </template>
          <template v-if="apiConfig.authType === 'basic'">
            <el-form-item label="用户名">
              <el-input v-model="apiConfig.username" placeholder="请输入用户名" />
            </el-form-item>
            <el-form-item label="密码">
              <el-input v-model="apiConfig.password" type="password" placeholder="请输入密码" show-password />
            </el-form-item>
          </template>
          <el-form-item label="刷新频率">
            <el-select v-model="apiConfig.frequency" style="width: 100%">
              <el-option label="实时" value="realtime" />
              <el-option label="每小时" value="hourly" />
              <el-option label="每天" value="daily" />
              <el-option label="每周" value="weekly" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="api-actions">
          <el-button @click="handleTestApi">测试API</el-button>
          <el-button type="primary" @click="handleSaveApi">保存配置</el-button>
        </div>
      </div>

      <!-- IoT连接 -->
      <div v-show="activeSource === 'iot'" class="iot-content">
        <el-form :model="iotConfig" label-width="100px">
          <el-form-item label="设备名称">
            <el-input v-model="iotConfig.name" placeholder="请输入设备名称" />
          </el-form-item>
          <el-form-item label="协议类型">
            <el-select v-model="iotConfig.protocol" style="width: 100%">
              <el-option label="MQTT" value="mqtt" />
              <el-option label="CoAP" value="coap" />
              <el-option label="HTTP" value="http" />
            </el-select>
          </el-form-item>
          <el-form-item label="服务器地址">
            <el-input v-model="iotConfig.broker" placeholder="请输入服务器地址" />
          </el-form-item>
          <el-form-item label="设备ID">
            <el-input v-model="iotConfig.deviceId" placeholder="请输入设备ID" />
          </el-form-item>
          <el-form-item label="Topic">
            <el-select v-model="iotConfig.topics" multiple placeholder="选择订阅的Topic" style="width: 100%">
              <el-option label="传感器数据" value="sensor/data" />
              <el-option label="设备状态" value="device/status" />
              <el-option label="告警信息" value="device/alert" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="iot-actions">
          <el-button @click="handleTestIot">测试连接</el-button>
          <el-button type="primary" @click="handleConnectIot">连接设备</el-button>
        </div>
      </div>
    </el-card>

    <!-- 导入结果对话框 -->
    <el-dialog v-model="resultVisible" title="导入结果" width="600px">
      <el-result
        :icon="importResult.success ? 'success' : 'error'"
        :title="importResult.success ? '导入成功' : '导入失败'"
      >
        <template #sub-title>
          <p>{{ importResult.message }}</p>
        </template>
        <template #extra>
          <el-button type="primary" @click="resultVisible = false">确定</el-button>
        </template>
      </el-result>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const emit = defineEmits(['upload-complete', 'import-complete']);

// 数据源类型
const activeSource = ref('file');

// 文件上传相关
const uploadRef = ref(null);
const fileList = ref([]);
const uploading = ref(false);
const resultVisible = ref(false);
const importResult = reactive({
  success: true,
  message: ''
});

// 文件配置
const fileConfig = reactive({
  name: '',
  category: [],
  description: '',
  tags: []
});

// 数据库配置
const dbConfig = reactive({
  type: 'mysql',
  name: '',
  host: '',
  port: 3306,
  database: '',
  username: '',
  password: '',
  tables: []
});

// API配置
const apiConfig = reactive({
  name: '',
  url: '',
  method: 'GET',
  authType: 'none',
  apiKey: '',
  username: '',
  password: '',
  frequency: 'daily'
});

// IoT配置
const iotConfig = reactive({
  name: '',
  protocol: 'mqtt',
  broker: '',
  deviceId: '',
  topics: []
});

// 分类选项
const categoryOptions = [
  {
    value: 'financial',
    label: '金融数据',
    children: [
      { value: 'risk', label: '风控数据' },
      { value: 'transaction', label: '交易数据' },
      { value: 'customer', label: '客户数据' }
    ]
  },
  {
    value: 'medical',
    label: '医疗数据',
    children: [
      { value: 'patient', label: '病历数据' },
      { value: 'diagnosis', label: '诊断数据' }
    ]
  },
  {
    value: 'industrial',
    label: '工业数据',
    children: [
      { value: 'sensor', label: '传感器数据' },
      { value: 'mining', label: '矿区数据' }
    ]
  }
];

// 可用标签
const availableTags = ['敏感数据', '公开数据', '内部数据', '核心数据'];

// 文件状态
const getFileStatusType = (status) => {
  const types = { ready: 'info', processing: 'warning', success: 'success', error: 'danger' };
  return types[status] || '';
};

const getFileStatusText = (status) => {
  const texts = { ready: '待处理', processing: '处理中', success: '成功', error: '失败' };
  return texts[status] || '';
};

// 格式化文件大小
const formatSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// 文件变化
const handleFileChange = (file, files) => {
  fileList.value = files.map(f => ({
    ...f,
    type: f.name.split('.').pop().toUpperCase(),
    status: 'ready'
  }));
  
  // 自动填充名称
  if (!fileConfig.name && fileList.value.length === 1) {
    fileConfig.name = fileList.value[0].name.replace(/\.[^.]+$/, '');
  }
};

// 移除文件
const handleFileRemove = (file, files) => {
  fileList.value = files;
};

// 移除指定文件
const handleRemoveFile = (index) => {
  fileList.value.splice(index, 1);
};

// 清空
const handleClearAll = () => {
  fileList.value = [];
  fileConfig.name = '';
  fileConfig.category = [];
  fileConfig.description = '';
  fileConfig.tags = [];
};

// 上传
const handleUpload = async () => {
  if (!fileConfig.name) {
    ElMessage.warning('请输入数据名称');
    return;
  }

  uploading.value = true;
  
  // 模拟上传过程
  fileList.value.forEach(f => {
    f.status = 'processing';
  });
  
  setTimeout(() => {
    fileList.value.forEach(f => {
      f.status = 'success';
    });
    
    importing.value = {
      success: true,
      message: `成功上传 ${fileList.value.length} 个文件，数据已入库`
    };
    
    uploading.value = false;
    resultVisible.value = true;
    emit('upload-complete', fileList.value);
    
    // 清空
    handleClearAll();
  }, 3000);
};

// 测试数据库连接
const handleTestConnection = async () => {
  ElMessage.info('正在测试数据库连接...');
  setTimeout(() => {
    ElMessage.success('连接成功');
  }, 1500);
};

// 导入数据库
const handleImportDatabase = () => {
  ElMessage.info('开始导入数据...');
  setTimeout(() => {
    importResult.success = true;
    importResult.message = '数据库连接成功，数据导入完成';
    resultVisible.value = true;
    emit('import-complete', { type: 'database' });
  }, 3000);
};

// 测试API
const handleTestApi = () => {
  ElMessage.info('正在测试API...');
  setTimeout(() => {
    ElMessage.success('API测试成功');
  }, 2000);
};

// 保存API配置
const handleSaveApi = () => {
  ElMessage.success('API配置已保存');
  emit('import-complete', { type: 'api' });
};

// 测试IoT连接
const handleTestIot = () => {
  ElMessage.info('正在测试IoT连接...');
  setTimeout(() => {
    ElMessage.success('连接测试成功');
  }, 2000);
};

// 连接IoT设备
const handleConnectIot = () => {
  ElMessage.success('IoT设备连接成功');
  emit('import-complete', { type: 'iot' });
};
</script>

<style scoped>
.data-upload-panel {
  padding: 0;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 24px;
}

.source-tabs {
  flex: 1;
}

.upload-area {
  width: 100%;
}

.upload-icon {
  font-size: 67px;
  color: #409eff;
  margin-bottom: 16px;
}

.upload-text {
  color: #606266;
  font-size: 14px;
}

.upload-text em {
  color: #409eff;
  font-style: normal;
}

.upload-tip {
  margin-top: 8px;
  color: #909399;
  font-size: 12px;
}

.file-list {
  margin-top: 24px;
}

.file-list h4 {
  margin-bottom: 12px;
  color: #606266;
}

.config-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #ebeef5;
}

.config-section h4 {
  margin-bottom: 16px;
  color: #606266;
}

.upload-actions,
.db-actions,
.api-actions,
.iot-actions {
  margin-top: 24px;
  text-align: right;
}

.database-content,
.api-content,
.iot-content {
  padding: 20px 0;
}
</style>
