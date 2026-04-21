<template>
  <div class="data-quality-checker">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>数据质量检测</span>
          <el-button type="primary" @click="handleCheck" :loading="checking">
            <el-icon><Search /></el-icon>
            开始检测
          </el-button>
        </div>
      </template>

      <!-- 质量概览 -->
      <div class="quality-overview" v-if="report">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="score-card" :class="getScoreClass(report.summary.overallScore)">
              <div class="score-value">{{ report.summary.overallScore }}</div>
              <div class="score-label">综合评分</div>
              <div class="score-status">{{ getStatusText(report.summary.status) }}</div>
            </div>
          </el-col>
          <el-col :span="18">
            <el-row :gutter="16">
              <el-col :span="8">
                <div class="metric-card">
                  <div class="metric-header">
                    <span>完整性</span>
                    <el-tag :type="getMetricType(report.metrics.completeness.score)" size="small">
                      {{ report.metrics.completeness.status }}
                    </el-tag>
                  </div>
                  <el-progress
                    :percentage="report.metrics.completeness.score"
                    :stroke-width="8"
                    :color="getProgressColor(report.metrics.completeness.score)"
                  />
                  <div class="metric-value">{{ report.metrics.completeness.score }}%</div>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="metric-card">
                  <div class="metric-header">
                    <span>一致性</span>
                    <el-tag :type="getMetricType(report.metrics.consistency.score)" size="small">
                      {{ report.metrics.consistency.status }}
                    </el-tag>
                  </div>
                  <el-progress
                    :percentage="report.metrics.consistency.score"
                    :stroke-width="8"
                    :color="getProgressColor(report.metrics.consistency.score)"
                  />
                  <div class="metric-value">{{ report.metrics.consistency.score }}%</div>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="metric-card">
                  <div class="metric-header">
                    <span>准确性</span>
                    <el-tag :type="getMetricType(report.metrics.accuracy.score)" size="small">
                      {{ report.metrics.accuracy.status }}
                    </el-tag>
                  </div>
                  <el-progress
                    :percentage="report.metrics.accuracy.score"
                    :stroke-width="8"
                    :color="getProgressColor(report.metrics.accuracy.score)"
                  />
                  <div class="metric-value">{{ report.metrics.accuracy.score }}%</div>
                </div>
              </el-col>
            </el-row>
          </el-col>
        </el-row>
      </div>

      <!-- 质量概览占位 -->
      <div v-else class="quality-placeholder">
        <el-empty description="暂无质量报告，请先执行检测">
          <el-button type="primary" @click="handleCheck">开始检测</el-button>
        </el-empty>
      </div>
    </el-card>

    <!-- 问题列表 -->
    <el-card class="issues-card" v-if="report && report.issues.length > 0">
      <template #header>
        <div class="card-header">
          <span>质量问题 ({{ report.issues.length }})</span>
          <el-space>
            <el-select v-model="issueFilter" placeholder="问题类型" style="width: 120px" clearable>
              <el-option label="全部" value="" />
              <el-option label="空值" value="NULL_VALUE" />
              <el-option label="重复" value="DUPLICATE" />
              <el-option label="格式" value="FORMAT" />
            </el-select>
            <el-select v-model="severityFilter" placeholder="严重程度" style="width: 120px" clearable>
              <el-option label="全部" value="" />
              <el-option label="高" value="HIGH" />
              <el-option label="中" value="MEDIUM" />
              <el-option label="低" value="LOW" />
            </el-select>
          </el-space>
        </div>
      </template>

      <el-table :data="filteredIssues" stripe>
        <el-table-column prop="type" label="问题类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getIssueType(row.type)" size="small">
              {{ getIssueTypeName(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="field" label="问题字段" width="150">
          <template #default="{ row }">
            <span class="field-name">{{ row.field || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="问题描述" min-width="300" />
        <el-table-column prop="rowCount" label="影响行数" width="100" align="center" />
        <el-table-column prop="severity" label="严重程度" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="getSeverityType(row.severity)" size="small">
              {{ row.severity }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewRows(row)">查看数据</el-button>
            <el-button link type="success" @click="handleFix(row)">修复建议</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 修复建议 -->
    <el-card class="recommendations-card" v-if="report && report.recommendations.length > 0">
      <template #header>
        <span>优化建议</span>
      </template>

      <el-space direction="vertical" :size="12" style="width: 100%">
        <el-alert
          v-for="(rec, index) in report.recommendations"
          :key="index"
          :title="rec"
          type="success"
          show-icon
          :closable="false"
        />
      </el-space>
    </el-card>

    <!-- 质量规则配置 -->
    <el-card class="rules-card">
      <template #header>
        <div class="card-header">
          <span>质量检测规则</span>
          <el-button type="primary" size="small" @click="handleAddRule">
            <el-icon><Plus /></el-icon>
            添加规则
          </el-button>
        </div>
      </template>

      <el-table :data="rules" stripe size="small">
        <el-table-column prop="field" label="字段" width="120" />
        <el-table-column prop="type" label="规则类型" width="150">
          <template #default="{ row }">
            <el-select v-model="row.type" size="small" @change="handleRuleChange(row)">
              <el-option label="正则验证" value="REGEX" />
              <el-option label="范围验证" value="RANGE" />
              <el-option label="枚举值" value="ENUM" />
              <el-option label="手机号" value="PHONE" />
              <el-option label="邮箱" value="EMAIL" />
              <el-option label="身份证" value="ID_CARD" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="pattern" label="规则配置" min-width="200">
          <template #default="{ row }">
            <template v-if="row.type === 'REGEX'">
              <el-input v-model="row.pattern" size="small" placeholder="正则表达式" />
            </template>
            <template v-else-if="row.type === 'RANGE'">
              <el-input-number v-model="row.min" size="small" controls-position="right" />
              <span> - </span>
              <el-input-number v-model="row.max" size="small" controls-position="right" />
            </template>
            <template v-else-if="row.type === 'ENUM'">
              <el-select v-model="row.options" multiple size="small" placeholder="选择枚举值">
                <el-option label="是" value="是" />
                <el-option label="否" value="否" />
                <el-option label="未知" value="未知" />
              </el-select>
            </template>
            <template v-else>
              <span class="preset-text">预置规则</span>
            </template>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="启用" width="80" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.enabled" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row, $index }">
            <el-button link type="danger" size="small" @click="handleDeleteRule($index)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加规则对话框 -->
    <el-dialog v-model="ruleDialogVisible" title="添加检测规则" width="500px">
      <el-form :model="ruleForm" label-width="80px">
        <el-form-item label="字段">
          <el-input v-model="ruleForm.field" placeholder="请输入字段名" />
        </el-form-item>
        <el-form-item label="规则类型">
          <el-select v-model="ruleForm.type" style="width: 100%">
            <el-option label="正则验证" value="REGEX" />
            <el-option label="范围验证" value="RANGE" />
            <el-option label="枚举值" value="ENUM" />
            <el-option label="手机号" value="PHONE" />
            <el-option label="邮箱" value="EMAIL" />
            <el-option label="身份证" value="ID_CARD" />
          </el-select>
        </el-form-item>
        <el-form-item label="规则配置">
          <el-input v-model="ruleForm.pattern" placeholder="根据规则类型输入配置" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ruleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRule">确定</el-button>
      </template>
    </el-dialog>

    <!-- 数据预览抽屉 -->
    <el-drawer v-model="dataDrawerVisible" title="问题数据预览" size="50%" direction="rtl">
      <el-table :data="previewData" stripe size="small" max-height="600">
        <el-table-column
          v-for="col in previewColumns"
          :key="col"
          :prop="col"
          :label="col"
        />
      </el-table>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { Search, Plus } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['check-complete']);

// 状态
const checking = ref(false);
const report = ref(null);
const issueFilter = ref('');
const severityFilter = ref('');
const ruleDialogVisible = ref(false);
const dataDrawerVisible = ref(false);
const previewData = ref([]);
const previewColumns = ref([]);

// 规则列表
const rules = ref([
  { field: 'phone', type: 'PHONE', pattern: '', enabled: true },
  { field: 'email', type: 'EMAIL', pattern: '', enabled: true },
  { field: 'idCard', type: 'ID_CARD', pattern: '', enabled: true }
]);

// 规则表单
const ruleForm = reactive({
  field: '',
  type: 'REGEX',
  pattern: ''
});

// 过滤后的质量问题
const filteredIssues = computed(() => {
  if (!report.value) return [];
  let result = report.value.issues;
  
  if (issueFilter.value) {
    result = result.filter(i => i.type === issueFilter.value);
  }
  if (severityFilter.value) {
    result = result.filter(i => i.severity === severityFilter.value);
  }
  
  return result;
});

// 获取评分样式
const getScoreClass = (score) => {
  if (score >= 90) return 'excellent';
  if (score >= 80) return 'good';
  if (score >= 60) return 'fair';
  return 'poor';
};

// 获取状态文本
const getStatusText = (status) => {
  const texts = { EXCELLENT: '优秀', GOOD: '良好', FAIR: '一般', POOR: '较差' };
  return texts[status] || status;
};

// 获取指标类型
const getMetricType = (score) => {
  if (score >= 90) return 'success';
  if (score >= 60) return 'warning';
  return 'danger';
};

// 获取进度条颜色
const getProgressColor = (score) => {
  if (score >= 90) return '#67c23a';
  if (score >= 60) return '#e6a23c';
  return '#f56c6c';
};

// 获取问题类型名称
const getIssueTypeName = (type) => {
  const names = { NULL_VALUE: '空值', DUPLICATE: '重复', FORMAT: '格式' };
  return names[type] || type;
};

// 获取问题类型
const getIssueType = (type) => {
  const types = { NULL_VALUE: 'warning', DUPLICATE: 'danger', FORMAT: 'info' };
  return types[type] || '';
};

// 获取严重程度类型
const getSeverityType = (severity) => {
  const types = { HIGH: 'danger', MEDIUM: 'warning', LOW: 'info' };
  return types[severity] || '';
};

// 开始检测
const handleCheck = async () => {
  checking.value = true;
  
  // 模拟检测过程
  setTimeout(() => {
    report.value = {
      summary: {
        overallScore: 85,
        status: 'GOOD',
        totalRecords: 1000,
        totalFields: 12
      },
      metrics: {
        completeness: { score: 92, status: 'EXCELLENT' },
        consistency: { score: 88, status: 'GOOD' },
        accuracy: { score: 75, status: 'FAIR' }
      },
      issues: [
        {
          type: 'NULL_VALUE',
          field: 'phone',
          description: '字段「phone」存在 25 条空值记录',
          rowCount: 25,
          severity: 'MEDIUM'
        },
        {
          type: 'NULL_VALUE',
          field: 'email',
          description: '字段「email」存在 12 条空值记录',
          rowCount: 12,
          severity: 'LOW'
        },
        {
          type: 'DUPLICATE',
          description: '存在 8 条重复记录',
          rows: [45, 67, 89, 123, 156, 178, 201, 234],
          severity: 'MEDIUM'
        },
        {
          type: 'FORMAT',
          field: 'idCard',
          description: '字段「idCard」存在 5 条格式错误记录',
          rowCount: 5,
          severity: 'HIGH'
        }
      ],
      recommendations: [
        '建议填充空值字段，可使用均值、中位数或默认值填充',
        '建议修正身份证号格式错误的数据值'
      ]
    };
    
    checking.value = false;
    emit('check-complete', report.value);
    ElMessage.success('质量检测完成');
  }, 2000);
};

// 查看数据行
const handleViewRows = (issue) => {
  previewColumns.value = props.data.length > 0 ? Object.keys(props.data[0]) : ['field1', 'field2', 'field3'];
  previewData.value = props.data.slice(0, 20);
  dataDrawerVisible.value = true;
};

// 修复建议
const handleFix = (issue) => {
  ElMessage.info(`生成修复建议: ${issue.description}`);
};

// 添加规则
const handleAddRule = () => {
  ruleForm.field = '';
  ruleForm.type = 'REGEX';
  ruleForm.pattern = '';
  ruleDialogVisible.value = true;
};

// 保存规则
const handleSaveRule = () => {
  rules.value.push({
    field: ruleForm.field,
    type: ruleForm.type,
    pattern: ruleForm.pattern,
    enabled: true
  });
  ruleDialogVisible.value = false;
  ElMessage.success('规则添加成功');
};

// 删除规则
const handleDeleteRule = (index) => {
  rules.value.splice(index, 1);
};

// 规则变更
const handleRuleChange = (rule) => {
  ElMessage.success('规则已更新');
};

// 初始化
onMounted(() => {
  // 可以在这里自动加载数据
});
</script>

<style scoped>
.data-quality-checker {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.quality-overview {
  padding: 20px 0;
}

.score-card {
  text-align: center;
  padding: 30px 20px;
  border-radius: 12px;
  color: #fff;
}

.score-card.excellent { background: linear-gradient(135deg, #67c23a, #85ce61); }
.score-card.good { background: linear-gradient(135deg, #409eff, #66b1ff); }
.score-card.fair { background: linear-gradient(135deg, #e6a23c, #ebb563); }
.score-card.poor { background: linear-gradient(135deg, #f56c6c, #f78989); }

.score-value {
  font-size: 48px;
  font-weight: bold;
  line-height: 1;
}

.score-label {
  margin-top: 8px;
  font-size: 14px;
  opacity: 0.9;
}

.score-status {
  margin-top: 8px;
  font-size: 16px;
  font-weight: 500;
}

.metric-card {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
}

.metric-value {
  margin-top: 8px;
  text-align: right;
  font-size: 20px;
  font-weight: bold;
  color: #303133;
}

.quality-placeholder {
  padding: 60px 0;
}

.field-name {
  font-family: monospace;
  color: #409eff;
}

.preset-text {
  color: #909399;
  font-style: italic;
}

.issues-card,
.recommendations-card,
.rules-card {
  margin-top: 20px;
}
</style>
