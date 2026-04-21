<template>
  <div class="data-governance-view">
    <DetailPageHeader
      title="数据治理"
      :meta-items="[
        { value: `${assets.length} 个数据资产` }
      ]"
    />
    
    <el-row :gutter="20">
      <!-- 左侧：数据资产列表 -->
      <el-col :span="8">
        <el-card class="asset-list-card">
          <template #header>
            <div class="card-header">
              <span>数据资产</span>
              <el-input
                v-model="searchKeyword"
                placeholder="搜索资产"
                :prefix-icon="Search"
                style="width: 150px"
                clearable
              />
            </div>
          </template>

          <div class="asset-list">
            <div
              v-for="asset in filteredAssets"
              :key="asset.id"
              class="asset-item"
              :class="{ active: selectedAsset?.id === asset.id }"
              @click="handleSelectAsset(asset)"
            >
              <div class="asset-icon">
                <el-icon><Document /></el-icon>
              </div>
              <div class="asset-info">
                <div class="asset-name">{{ asset.name }}</div>
                <div class="asset-meta">
                  <el-tag size="small">{{ asset.type }}</el-tag>
                  <span class="record-count">{{ asset.recordCount }} 条</span>
                </div>
              </div>
              <div class="quality-badge" :class="getQualityClass(asset.qualityScore)">
                {{ asset.qualityScore }}
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：质量检测 -->
      <el-col :span="16">
        <DataQualityChecker
          v-if="selectedAsset"
          :data="selectedAsset.data || []"
          @check-complete="handleCheckComplete"
        />
        <el-card v-else class="empty-card">
          <el-empty description="请选择左侧数据资产进行质量检测">
            <el-button type="primary" @click="handleQuickCheck">快速检测</el-button>
          </el-empty>
        </el-card>
      </el-col>
    </el-row>

    <!-- 清洗工具抽屉 -->
    <el-drawer v-model="cleanerVisible" title="数据清洗工具" size="60%" direction="rtl">
      <div class="cleaner-tools">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>空值处理</span>
              </template>
              <el-form label-width="100px">
                <el-form-item label="处理方式">
                  <el-select v-model="cleanerConfig.fillNull.method" style="width: 100%">
                    <el-option label="删除空值行" value="delete" />
                    <el-option label="填充默认值" value="fill" />
                    <el-option label="填充均值" value="mean" />
                    <el-option label="填充中位数" value="median" />
                    <el-option label="填充前值" value="forward" />
                    <el-option label="填充后值" value="backward" />
                  </el-select>
                </el-form-item>
                <el-form-item label="默认值" v-if="cleanerConfig.fillNull.method === 'fill'">
                  <el-input v-model="cleanerConfig.fillNull.defaultValue" placeholder="请输入默认值" />
                </el-form-item>
                <el-form-item label="适用字段">
                  <el-select v-model="cleanerConfig.fillNull.fields" multiple placeholder="选择字段" style="width: 100%">
                    <el-option
                      v-for="field in selectedAsset?.fields || []"
                      :key="field"
                      :label="field"
                      :value="field"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleFillNull">执行</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>数据去重</span>
              </template>
              <el-form label-width="100px">
                <el-form-item label="去重方式">
                  <el-radio-group v-model="cleanerConfig.deduplicate.method">
                    <el-radio label="exact">完全匹配</el-radio>
                    <el-radio label="partial">部分匹配</el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item label="去重字段">
                  <el-select v-model="cleanerConfig.deduplicate.fields" multiple placeholder="选择字段" style="width: 100%">
                    <el-option
                      v-for="field in selectedAsset?.fields || []"
                      :key="field"
                      :label="field"
                      :value="field"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleDeduplicate">执行</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="20" style="margin-top: 20px">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>格式标准化</span>
              </template>
              <el-form label-width="100px">
                <el-form-item label="标准化类型">
                  <el-select v-model="cleanerConfig.standardize.type" style="width: 100%">
                    <el-option label="日期格式" value="date" />
                    <el-option label="数字格式" value="number" />
                    <el-option label="文本格式" value="text" />
                    <el-option label="手机号" value="phone" />
                    <el-option label="邮箱" value="email" />
                  </el-select>
                </el-form-item>
                <el-form-item label="目标格式" v-if="cleanerConfig.standardize.type === 'date'">
                  <el-select v-model="cleanerConfig.standardize.pattern" style="width: 100%">
                    <el-option label="YYYY-MM-DD" value="YYYY-MM-DD" />
                    <el-option label="YYYY/MM/DD" value="YYYY/MM/DD" />
                    <el-option label="YYYYMMDD" value="YYYYMMDD" />
                  </el-select>
                </el-form-item>
                <el-form-item label="适用字段">
                  <el-select v-model="cleanerConfig.standardize.fields" multiple placeholder="选择字段" style="width: 100%">
                    <el-option
                      v-for="field in selectedAsset?.fields || []"
                      :key="field"
                      :label="field"
                      :value="field"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleStandardize">执行</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>异常值处理</span>
              </template>
              <el-form label-width="100px">
                <el-form-item label="处理方式">
                  <el-select v-model="cleanerConfig.outlier.method" style="width: 100%">
                    <el-option label="删除异常值" value="delete" />
                    <el-option label="替换为边界值" value="cap" />
                    <el-option label="标记不处理" value="mark" />
                  </el-select>
                </el-form-item>
                <el-form-item label="检测方法">
                  <el-select v-model="cleanerConfig.outlier.detectMethod" style="width: 100%">
                    <el-option label="IQR方法" value="iqr" />
                    <el-option label="Z-Score" value="zscore" />
                    <el-option label="固定范围" value="range" />
                  </el-select>
                </el-form-item>
                <el-form-item label="适用字段">
                  <el-select v-model="cleanerConfig.outlier.fields" multiple placeholder="选择字段" style="width: 100%">
                    <el-option
                      v-for="field in selectedAsset?.fields || []"
                      :key="field"
                      :label="field"
                      :value="field"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleOutlier">执行</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>

        <div class="cleaner-actions">
          <el-button type="primary" @click="handleApplyCleaner">应用清洗结果</el-button>
          <el-button @click="handleExportCleaned">导出清洗后数据</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { Search, Document } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import DataQualityChecker from '@/components/DataQuality/DataQualityChecker.vue';
import DetailPageHeader from '@/components/common/DetailPageHeader.vue';

const emit = defineEmits(['governance-complete']);

// 搜索关键词
const searchKeyword = ref('');

// 数据资产列表
const assets = ref([
  { id: 1, name: '客户个人信息', type: '结构化', recordCount: 12580, qualityScore: 92, fields: ['name', 'phone', 'email', 'address'] },
  { id: 2, name: '矿区坐标数据', type: '结构化', recordCount: 3420, qualityScore: 78, fields: ['longitude', 'latitude', 'depth', 'type'] },
  { id: 3, name: '风控数据集', type: '结构化', recordCount: 8960, qualityScore: 85, fields: ['amount', 'rate', 'term', 'risk_level'] },
  { id: 4, name: '医疗病历', type: '非结构化', recordCount: 2340, qualityScore: 88, fields: ['patient_id', 'diagnosis', 'prescription'] },
  { id: 5, name: '传感器数据', type: 'IoT', recordCount: 125600, qualityScore: 95, fields: ['device_id', 'temperature', 'pressure', 'humidity'] }
]);

// 选中的资产
const selectedAsset = ref(null);

// 清洗工具可见性
const cleanerVisible = ref(false);

// 清洗配置
const cleanerConfig = reactive({
  fillNull: {
    method: 'fill',
    defaultValue: '',
    fields: []
  },
  deduplicate: {
    method: 'exact',
    fields: []
  },
  standardize: {
    type: 'date',
    pattern: 'YYYY-MM-DD',
    fields: []
  },
  outlier: {
    method: 'delete',
    detectMethod: 'iqr',
    fields: []
  }
});

// 过滤后的资产列表
const filteredAssets = computed(() => {
  if (!searchKeyword.value) return assets.value;
  return assets.value.filter(a => a.name.includes(searchKeyword.value));
});

// 获取质量样式
const getQualityClass = (score) => {
  if (score >= 90) return 'excellent';
  if (score >= 70) return 'good';
  if (score >= 60) return 'fair';
  return 'poor';
};

// 选择资产
const handleSelectAsset = (asset) => {
  selectedAsset.value = asset;
};

// 快速检测
const handleQuickCheck = () => {
  if (assets.value.length > 0) {
    selectedAsset.value = assets.value[0];
    ElMessage.success('已开始快速检测');
  }
};

// 检测完成
const handleCheckComplete = (report) => {
  emit('governance-complete', { asset: selectedAsset.value, report });
  // 打开清洗工具
  cleanerVisible.value = true;
};

// 空值处理
const handleFillNull = () => {
  ElMessage.success('空值处理完成');
};

// 去重
const handleDeduplicate = () => {
  ElMessage.success('去重完成');
};

// 格式标准化
const handleStandardize = () => {
  ElMessage.success('格式标准化完成');
};

// 异常值处理
const handleOutlier = () => {
  ElMessage.success('异常值处理完成');
};

// 应用清洗结果
const handleApplyCleaner = () => {
  cleanerVisible.value = false;
  ElMessage.success('清洗结果已应用');
};

// 导出清洗后数据
const handleExportCleaned = () => {
  ElMessage.info('正在导出数据...');
};
</script>

<style scoped>
.data-governance-view {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.asset-list {
  max-height: 600px;
  overflow-y: auto;
}

.asset-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: #f5f7fa;
}

.asset-item:hover {
  background: #ecf5ff;
}

.asset-item.active {
  background: #409eff;
  color: #fff;
}

.asset-item.active .asset-meta span,
.asset-item.active .record-count {
  color: rgba(255, 255, 255, 0.8);
}

.asset-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: rgba(64, 158, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-size: 20px;
  color: #409eff;
}

.asset-item.active .asset-icon {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.asset-info {
  flex: 1;
}

.asset-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.asset-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #909399;
}

.record-count {
  color: #909399;
}

.quality-badge {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
  color: #fff;
}

.quality-badge.excellent { background: #67c23a; }
.quality-badge.good { background: #409eff; }
.quality-badge.fair { background: #e6a23c; }
.quality-badge.poor { background: #f56c6c; }

.empty-card {
  height: 100%;
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cleaner-tools {
  padding: 20px;
}

.cleaner-actions {
  margin-top: 24px;
  text-align: center;
}
</style>
