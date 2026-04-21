<template>
  <div class="desensitize-center">
    <DetailPageHeader
      title="数据脱敏"
      :meta-items="[
        { value: `${sensitiveAssets.length} 个敏感资产` }
      ]"
    />
    
    <!-- 敏感信息扫描 -->
    <el-card class="scan-card">
      <template #header>
        <div class="card-header">
          <span>敏感信息扫描</span>
          <el-button type="primary" @click="handleScan">
            <el-icon><Search /></el-icon>
            开始扫描
          </el-button>
        </div>
      </template>

      <div class="scan-stats" v-loading="scanning">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-value">{{ scanStats.totalAssets }}</div>
              <div class="stat-label">数据资产</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-value warning">{{ scanStats.sensitiveAssets }}</div>
              <div class="stat-label">含敏感信息</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-value danger">{{ scanStats.criticalCount }}</div>
              <div class="stat-label">高敏感资产</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-value success">{{ scanStats.protectedCount }}</div>
              <div class="stat-label">已保护</div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 敏感信息分布 -->
      <div class="scan-chart" v-if="scanChartData.length > 0">
        <h4>敏感信息类型分布</h4>
        <div ref="chartRef" class="chart-container"></div>
      </div>
    </el-card>

    <!-- 快速脱敏操作 -->
    <el-card class="quick-action-card">
      <template #header>
        <span>快速脱敏</span>
      </template>

      <el-form :inline="true" :model="quickForm">
        <el-form-item label="选择数据">
          <el-select v-model="quickForm.assetId" placeholder="选择数据资产" style="width: 200px">
            <el-option
              v-for="asset in sensitiveAssets"
              :key="asset.id"
              :label="asset.name"
              :value="asset.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="选择策略">
          <el-select v-model="quickForm.policyId" placeholder="选择脱敏策略" style="width: 200px">
            <el-option
              v-for="policy in policies"
              :key="policy.id"
              :label="policy.name"
              :value="policy.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuickDesensitize">
            立即脱敏
          </el-button>
          <el-button @click="handlePreviewDesensitize">预览效果</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 敏感资产列表 -->
    <el-card class="sensitive-list-card">
      <template #header>
        <div class="card-header">
          <span>敏感数据资产</span>
          <el-space>
            <el-input
              v-model="searchKeyword"
              placeholder="搜索资产名称"
              :prefix-icon="Search"
              style="width: 200px"
              clearable
            />
            <el-select v-model="sensitivityFilter" placeholder="敏感等级" style="width: 120px" clearable>
              <el-option label="全部" value="" />
              <el-option label="高" value="HIGH" />
              <el-option label="中" value="MEDIUM" />
              <el-option label="低" value="LOW" />
            </el-select>
          </el-space>
        </div>
      </template>

      <el-table :data="filteredAssets" stripe>
        <el-table-column prop="name" label="资产名称" min-width="150">
          <template #default="{ row }">
            <div class="asset-name">
              <span>{{ row.name }}</span>
              <el-tag :type="getSensitivityType(row.sensitivity)" size="small">
                {{ row.sensitivity }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="数据类型" width="120" />
        <el-table-column prop="sensitiveTypes" label="敏感字段" min-width="200">
          <template #default="{ row }">
            <el-tag
              v-for="type in row.sensitiveTypes"
              :key="type"
              size="small"
              class="sensitive-type-tag"
            >
              {{ type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastScanTime" label="最近扫描" width="160" />
        <el-table-column prop="status" label="保护状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'PROTECTED' ? 'success' : 'warning'" size="small">
              {{ row.status === 'PROTECTED' ? '已保护' : '未保护' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button link type="warning" @click="handleApplyPolicy(row)">应用策略</el-button>
            <el-button link type="success" @click="handleDesensitize(row)" :disabled="row.status === 'PROTECTED'">
              脱敏
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="敏感信息详情" width="700px">
      <el-descriptions :column="2" border v-if="currentAsset">
        <el-descriptions-item label="资产名称" :span="2">
          {{ currentAsset.name }}
        </el-descriptions-item>
        <el-descriptions-item label="数据类型">
          {{ currentAsset.type }}
        </el-descriptions-item>
        <el-descriptions-item label="敏感等级">
          <el-tag :type="getSensitivityType(currentAsset.sensitivity)">
            {{ currentAsset.sensitivity }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="记录数量">
          {{ currentAsset.recordCount || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="数据大小">
          {{ currentAsset.size || '-' }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider>敏感字段详情</el-divider>

      <el-table :data="currentAsset?.sensitiveFields || []" stripe size="small">
        <el-table-column prop="field" label="字段名称" />
        <el-table-column prop="type" label="敏感类型" />
        <el-table-column prop="count" label="涉及记录" width="100" align="center" />
        <el-table-column prop="sample" label="样例" min-width="150">
          <template #default="{ row }">
            <span class="sample-text">{{ row.sample }}</span>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleDesensitize(currentAsset)">
          立即脱敏
        </el-button>
      </template>
    </el-dialog>

    <!-- 预览对话框 -->
    <el-dialog v-model="previewVisible" title="脱敏效果预览" width="800px">
      <el-table :data="previewData" border size="small">
        <el-table-column prop="field" label="字段" width="120" />
        <el-table-column prop="original" label="原始值" min-width="150">
          <template #default="{ row }">
            <span class="original-value">{{ row.original }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="desensitized" label="脱敏后" min-width="150">
          <template #default="{ row }">
            <span class="desensitized-value">{{ row.desensitized }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="algorithm" label="使用算法" width="120" />
      </el-table>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleConfirmDesensitize">确认脱敏</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { Search } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import DetailPageHeader from '@/components/common/DetailPageHeader.vue';

const emit = defineEmits(['desensitize-complete']);

// 扫描状态
const scanning = ref(false);
const scanStats = reactive({
  totalAssets: 0,
  sensitiveAssets: 0,
  criticalCount: 0,
  protectedCount: 0
});
const scanChartData = ref([]);
const chartRef = ref(null);

// 敏感资产列表
const sensitiveAssets = ref([]);
const searchKeyword = ref('');
const sensitivityFilter = ref('');
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 快速脱敏
const quickForm = reactive({
  assetId: '',
  policyId: ''
});
const policies = ref([]);

// 详情和预览
const detailVisible = ref(false);
const previewVisible = ref(false);
const currentAsset = ref(null);
const previewData = ref([]);

// 过滤后的资产列表
const filteredAssets = computed(() => {
  let result = sensitiveAssets.value;
  if (searchKeyword.value) {
    result = result.filter(a => a.name.includes(searchKeyword.value));
  }
  if (sensitivityFilter.value) {
    result = result.filter(a => a.sensitivity === sensitivityFilter.value);
  }
  return result;
});

// 获取敏感度类型
const getSensitivityType = (level) => {
  const types = { CRITICAL: 'danger', HIGH: 'warning', MEDIUM: 'info', LOW: '' };
  return types[level] || '';
};

// 扫描敏感信息
const handleScan = async () => {
  scanning.value = true;
  
  // 模拟扫描过程
  setTimeout(() => {
    scanStats.totalAssets = 156;
    scanStats.sensitiveAssets = 42;
    scanStats.criticalCount = 8;
    scanStats.protectedCount = 28;
    
    scanChartData.value = [
      { name: '身份证', value: 15 },
      { name: '手机号', value: 28 },
      { name: '银行卡', value: 8 },
      { name: 'GPS坐标', value: 12 },
      { name: '邮箱', value: 18 }
    ];
    
    scanning.value = false;
    ElMessage.success('扫描完成');
  }, 2000);
};

// 快速脱敏
const handleQuickDesensitize = async () => {
  if (!quickForm.assetId || !quickForm.policyId) {
    ElMessage.warning('请选择数据和策略');
    return;
  }
  
  ElMessage.success('脱敏任务已提交');
  emit('desensitize-complete');
};

// 预览脱敏效果
const handlePreviewDesensitize = () => {
  if (!quickForm.assetId) {
    ElMessage.warning('请选择数据资产');
    return;
  }
  
  previewData.value = [
    { field: 'phone', original: '13812345678', desensitized: '138****5678', algorithm: '掩码' },
    { field: 'idCard', original: '110101199001011234', desensitized: '1101**********34', algorithm: '掩码' },
    { field: 'coordinate', original: '116.4196,39.9218', desensitized: '116.4**,39.9**', algorithm: '泛化' }
  ];
  previewVisible.value = true;
};

// 查看详情
const handleViewDetail = (asset) => {
  currentAsset.value = {
    ...asset,
    sensitiveFields: [
      { field: 'phone', type: '手机号', count: 1234, sample: '138****5678' },
      { field: 'idCard', type: '身份证', count: 856, sample: '1101**********34' },
      { field: 'address', type: '地址', count: 432, sample: '北京市海淀区****' }
    ]
  };
  detailVisible.value = true;
};

// 应用策略
const handleApplyPolicy = (asset) => {
  ElMessage.success(`策略已应用到「${asset.name}」`);
};

// 脱敏
const handleDesensitize = (asset) => {
  currentAsset.value = asset;
  detailVisible.value = false;
  handlePreviewDesensitize();
};

// 确认脱敏
const handleConfirmDesensitize = () => {
  previewVisible.value = false;
  ElMessage.success('脱敏任务已提交，正在处理...');
  emit('desensitize-complete');
};

// 分页
const handleSizeChange = (val) => {
  pageSize.value = val;
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
};

// 初始化
onMounted(() => {
  // 加载敏感资产列表（模拟数据）
  sensitiveAssets.value = [
    { id: 1, name: '客户个人信息', type: '结构化', sensitivity: 'CRITICAL', sensitiveTypes: ['身份证', '手机号', '地址'], lastScanTime: '2024-03-15 14:30', status: 'PROTECTED', recordCount: 12580 },
    { id: 2, name: '矿区坐标数据', type: '结构化', sensitivity: 'HIGH', sensitiveTypes: ['GPS坐标', '矿区编号'], lastScanTime: '2024-03-15 14:25', status: 'UNPROTECTED', recordCount: 3420 },
    { id: 3, name: '风控数据', type: '结构化', sensitivity: 'CRITICAL', sensitiveTypes: ['银行卡', '身份证'], lastScanTime: '2024-03-15 14:20', status: 'PROTECTED', recordCount: 8960 },
    { id: 4, name: '医疗病历', type: '非结构化', sensitivity: 'HIGH', sensitiveTypes: ['身份证', '姓名'], lastScanTime: '2024-03-15 14:15', status: 'UNPROTECTED', recordCount: 2340 },
    { id: 5, name: '物流轨迹', type: '结构化', sensitivity: 'MEDIUM', sensitiveTypes: ['GPS坐标', '手机号'], lastScanTime: '2024-03-15 14:10', status: 'PROTECTED', recordCount: 45600 }
  ];
  
  total.value = sensitiveAssets.value.length;
  
  // 加载策略列表
  policies.value = [
    { id: 'p1', name: '通用脱敏策略' },
    { id: 'p2', name: '金融数据脱敏' },
    { id: 'p3', name: '医疗数据脱敏' },
    { id: 'p4', name: '矿区数据脱敏' }
  ];
});
</script>

<style scoped>
.desensitize-center {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.scan-stats {
  padding: 20px 0;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
}

.stat-value.warning {
  color: #e6a23c;
}

.stat-value.danger {
  color: #f56c6c;
}

.stat-value.success {
  color: #67c23a;
}

.stat-label {
  margin-top: 8px;
  color: #909399;
  font-size: 14px;
}

.scan-chart {
  margin-top: 24px;
}

.scan-chart h4 {
  margin-bottom: 16px;
  color: #606266;
}

.chart-container {
  height: 250px;
}

.asset-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sensitive-type-tag {
  margin-right: 4px;
}

.sample-text {
  color: #909399;
  font-family: monospace;
}

.original-value {
  color: #909399;
  font-family: monospace;
}

.desensitized-value {
  color: #67c23a;
  font-weight: bold;
  font-family: monospace;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.quick-action-card {
  margin: 20px 0;
}
</style>
