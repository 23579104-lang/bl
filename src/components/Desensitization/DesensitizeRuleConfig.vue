<template>
  <div class="desensitize-rule-config">
    <el-card class="rule-card">
      <template #header>
        <div class="card-header">
          <span>脱敏规则配置</span>
          <el-button type="primary" :icon="Plus" @click="handleAddRule">
            新建规则
          </el-button>
        </div>
      </template>
      
      <!-- 预设规则 -->
      <div class="preset-rules">
        <h4>预设规则</h4>
        <div class="rule-list">
          <el-tag
            v-for="rule in presetRules"
            :key="rule.id"
            class="rule-tag"
            :type="getRuleType(rule.algorithm)"
            effect="plain"
            @click="handleApplyPreset(rule)"
          >
            {{ rule.name }}
          </el-tag>
        </div>
      </div>
      
      <!-- 自定义规则 -->
      <div class="custom-rules">
        <h4>自定义规则</h4>
        <el-table :data="customRules" stripe>
          <el-table-column prop="name" label="规则名称" width="150" />
          <el-table-column prop="field" label="适用字段" width="150">
            <template #default="{ row }">
              <el-input v-model="row.field" placeholder="字段名" size="small" />
            </template>
          </el-table-column>
          <el-table-column prop="algorithm" label="算法" width="150">
            <template #default="{ row }">
              <el-select v-model="row.algorithm" placeholder="选择算法" size="small">
                <el-option label="掩码" value="MASK" />
                <el-option label="替换" value="REPLACE" />
                <el-option label="泛化" value="GENERALIZE" />
                <el-option label="差分隐私" value="DIFF_PRIVACY" />
                <el-option label="SM3哈希" value="SM3" />
                <el-option label="SM4加密" value="SM4" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="params" label="参数配置" min-width="200">
            <template #default="{ row }">
              <template v-if="row.algorithm === 'MASK'">
                <el-input-number v-model="row.params.showStart" :min="0" size="small" />
                <span>前</span>
                <el-input-number v-model="row.params.showEnd" :min="0" size="small" />
                <span>后</span>
              </template>
              <template v-else-if="row.algorithm === 'GENERALIZE'">
                精度:
                <el-input-number v-model="row.params.precision" :min="0" :step="0.01" size="small" />
              </template>
              <template v-else-if="row.algorithm === 'DIFF_PRIVACY'">
                ε值:
                <el-input-number v-model="row.params.epsilon" :min="0.01" :max="10" :step="0.1" size="small" />
              </template>
              <template v-else>
                <span class="no-params">无参数</span>
              </template>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row, $index }">
              <el-button link type="primary" @click="handlePreview(row)">预览</el-button>
              <el-button link type="danger" @click="handleDeleteRule($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 预览对话框 -->
    <el-dialog v-model="previewVisible" title="脱敏效果预览" width="600px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="原始值">
          <code class="original-value">{{ previewData.original }}</code>
        </el-descriptions-item>
        <el-descriptions-item label="脱敏后">
          <code class="desensitized-value">{{ previewData.desensitized }}</code>
        </el-descriptions-item>
        <el-descriptions-item label="使用算法">
          {{ previewData.algorithm }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleApplyRule">应用此规则</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { PresetRules, DesensitizationEngine } from '@/utils/desensitization';

const emit = defineEmits(['rule-added', 'rule-applied']);

const presetRules = Object.values(PresetRules);
const customRules = reactive([]);
const previewVisible = ref(false);
const previewData = reactive({
  original: '',
  desensitized: '',
  algorithm: ''
});
const engine = new DesensitizationEngine();

// 获取规则标签类型
const getRuleType = (algorithm) => {
  const typeMap = {
    MASK: 'primary',
    REPLACE: 'success',
    GENERALIZE: 'warning',
    DIFF_PRIVACY: 'info',
    SM3: 'danger',
    SM4: 'danger'
  };
  return typeMap[algorithm] || '';
};

// 添加新规则
const handleAddRule = () => {
  customRules.push({
    id: `custom_${Date.now()}`,
    name: `自定义规则${customRules.length + 1}`,
    field: '',
    algorithm: 'MASK',
    params: {
      showStart: 3,
      showEnd: 4
    }
  });
};

// 应用预设规则
const handleApplyPreset = (rule) => {
  customRules.push({ ...rule, id: `preset_${Date.now()}` });
  ElMessage.success(`已添加预设规则: ${rule.name}`);
};

// 预览脱敏效果
const handlePreview = (rule) => {
  const testValue = '13812345678'; // 默认测试值
  const result = engine.preview({ [rule.field || 'test']: testValue }, {
    rules: [{ ...rule }]
  });
  
  previewData.original = testValue;
  previewData.desensitized = result.desensitized[rule.field || 'test'];
  previewData.algorithm = rule.algorithm;
  previewVisible.value = true;
};

// 应用规则
const handleApplyRule = () => {
  previewVisible.value = false;
  emit('rule-applied', customRules[customRules.length - 1]);
};

// 删除规则
const handleDeleteRule = (index) => {
  customRules.splice(index, 1);
  ElMessage.info('规则已删除');
};

// 获取所有规则
const getAllRules = () => {
  return [...presetRules, ...customRules];
};

defineExpose({ getAllRules });
</script>

<style scoped>
.desensitize-rule-config {
  padding: 0;
}

.rule-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preset-rules,
.custom-rules {
  margin-bottom: 24px;
}

.preset-rules h4,
.custom-rules h4 {
  margin-bottom: 12px;
  color: #606266;
  font-size: 14px;
}

.rule-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.rule-tag {
  cursor: pointer;
  padding: 8px 16px;
}

.rule-tag:hover {
  opacity: 0.8;
}

.original-value {
  color: #909399;
  background: #f4f4f5;
  padding: 4px 8px;
  border-radius: 4px;
}

.desensitized-value {
  color: #67c23a;
  background: #f0f9eb;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: bold;
}

.no-params {
  color: #909399;
  font-style: italic;
}
</style>
