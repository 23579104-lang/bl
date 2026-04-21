<template>
  <div class="desensitize-policy-manager">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>脱敏策略管理</span>
          <el-button type="primary" :icon="Plus" @click="handleCreatePolicy">
            创建策略
          </el-button>
        </div>
      </template>

      <!-- 策略列表 -->
      <el-table :data="policies" stripe v-loading="loading">
        <el-table-column prop="name" label="策略名称" width="180">
          <template #default="{ row }">
            <el-input v-if="row.editing" v-model="row.name" size="small" />
            <span v-else>{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="mode" label="脱敏模式" width="120">
          <template #default="{ row }">
            <el-tag :type="row.mode === 'STATIC' ? 'warning' : 'success'" size="small">
              {{ row.mode === 'STATIC' ? '静态脱敏' : '动态脱敏' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetTypes" label="适用数据类型" min-width="150">
          <template #default="{ row }">
            <el-tag
              v-for="type in row.targetTypes"
              :key="type"
              size="small"
              class="type-tag"
            >
              {{ getTypeName(type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ruleCount" label="关联规则" width="100" align="center">
          <template #default="{ row }">
            <el-badge :value="row.rules?.length || 0" type="primary" />
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.enabled" @change="handleToggleStatus(row)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEditRules(row)">编辑规则</el-button>
            <el-button link type="warning" @click="handlePreview(row)">预览</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 创建/编辑策略对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑策略' : '创建策略'"
      width="700px"
    >
      <el-form :model="policyForm" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="策略名称" prop="name">
          <el-input v-model="policyForm.name" placeholder="请输入策略名称" />
        </el-form-item>
        <el-form-item label="策略描述" prop="description">
          <el-input
            v-model="policyForm.description"
            type="textarea"
            :rows="2"
            placeholder="请输入策略描述"
          />
        </el-form-item>
        <el-form-item label="脱敏模式" prop="mode">
          <el-radio-group v-model="policyForm.mode">
            <el-radio label="STATIC">静态脱敏（存储前）</el-radio>
            <el-radio label="DYNAMIC">动态脱敏（访问时）</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="适用类型" prop="targetTypes">
          <el-checkbox-group v-model="policyForm.targetTypes">
            <el-checkbox label="STRUCTURED">结构化数据</el-checkbox>
            <el-checkbox label="UNSTRUCTURED">非结构化数据</el-checkbox>
            <el-checkbox label="API">API数据</el-checkbox>
            <el-checkbox label="IOT">IoT数据</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        
        <!-- 关联规则 -->
        <el-form-item label="关联规则">
          <div class="rules-container">
            <div
              v-for="(rule, index) in policyForm.rules"
              :key="index"
              class="rule-item"
            >
              <el-select v-model="rule.ruleId" placeholder="选择规则" size="small">
                <el-option
                  v-for="r in availableRules"
                  :key="r.id"
                  :label="r.name"
                  :value="r.id"
                />
              </el-select>
              <el-select v-model="rule.field" placeholder="选择字段" size="small">
                <el-option
                  v-for="f in availableFields"
                  :key="f"
                  :label="f"
                  :value="f"
                />
              </el-select>
              <el-button
                type="danger"
                :icon="Delete"
                circle
                size="small"
                @click="removeRule(index)"
              />
            </div>
            <el-button size="small" @click="addRule">添加规则</el-button>
          </div>
        </el-form-item>

        <!-- 差分隐私配置 -->
        <el-form-item label="差分隐私">
          <el-switch v-model="policyForm.differentialPrivacy.enabled" />
          <template v-if="policyForm.differentialPrivacy.enabled">
            <el-input-number
              v-model="policyForm.differentialPrivacy.epsilon"
              :min="0.01"
              :max="10"
              :step="0.1"
              size="small"
              style="margin-left: 16px"
            />
            <span style="margin-left: 8px; color: #909399">隐私预算 ε</span>
          </template>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 预览对话框 -->
    <el-dialog v-model="previewVisible" title="脱敏效果预览" width="700px">
      <el-table :data="previewData" border size="small">
        <el-table-column prop="field" label="字段" width="120" />
        <el-table-column prop="original" label="原始值" min-width="150">
          <template #default="{ row }">
            <span class="original-text">{{ row.original }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="desensitized" label="脱敏后" min-width="150">
          <template #default="{ row }">
            <span class="desensitized-text">{{ row.desensitized }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="algorithm" label="算法" width="100" />
      </el-table>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { Plus, Delete } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

const emit = defineEmits(['policy-change']);

const loading = ref(false);
const policies = ref([]);
const dialogVisible = ref(false);
const previewVisible = ref(false);
const isEdit = ref(false);
const formRef = ref(null);

const policyForm = reactive({
  id: '',
  name: '',
  description: '',
  mode: 'STATIC',
  targetTypes: [],
  rules: [],
  differentialPrivacy: {
    enabled: false,
    epsilon: 0.1
  },
  enabled: true
});

const previewData = ref([]);

// 预设规则列表（简化示例）
const availableRules = ref([
  { id: 'preset_idcard_mask', name: '身份证号掩码' },
  { id: 'preset_phone_replace', name: '手机号替换' },
  { id: 'preset_bankcard_mask', name: '银行卡号掩码' },
  { id: 'preset_coordinate_generalize', name: 'GPS坐标泛化' }
]);

// 可用字段列表（实际应从数据资产获取）
const availableFields = ref(['idCard', 'phone', 'bankCard', 'email', 'coordinate', 'name', 'address']);

const rules = {
  name: [{ required: true, message: '请输入策略名称', trigger: 'blur' }],
  mode: [{ required: true, message: '请选择脱敏模式', trigger: 'change' }],
  targetTypes: [{ required: true, message: '请选择适用类型', trigger: 'change' }]
};

// 获取数据类型名称
const getTypeName = (type) => {
  const names = {
    STRUCTURED: '结构化',
    UNSTRUCTURED: '非结构化',
    API: 'API',
    IOT: 'IoT'
  };
  return names[type] || type;
};

// 创建策略
const handleCreatePolicy = () => {
  isEdit.value = false;
  resetForm();
  dialogVisible.value = true;
};

// 编辑规则
const handleEditRules = (policy) => {
  isEdit.value = true;
  Object.assign(policyForm, JSON.parse(JSON.stringify(policy)));
  dialogVisible.value = true;
};

// 切换状态
const handleToggleStatus = async (policy) => {
  ElMessage.success(`策略「${policy.name}」已${policy.enabled ? '启用' : '禁用'}`);
  emit('policy-change', policies.value);
};

// 预览
const handlePreview = (policy) => {
  // 模拟预览数据
  previewData.value = [
    { field: 'phone', original: '13812345678', desensitized: '138****5678', algorithm: 'MASK' },
    { field: 'idCard', original: '110101199001011234', desensitized: '1101**********34', algorithm: 'MASK' },
    { field: 'coordinate', original: '116.4196,39.9218', desensitized: '116.4**,39.9**', algorithm: 'GENERALIZE' }
  ];
  previewVisible.value = true;
};

// 删除
const handleDelete = async (policy) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除策略「${policy.name}」吗？`,
      '提示',
      { type: 'warning' }
    );
    policies.value = policies.value.filter(p => p.id !== policy.id);
    ElMessage.success('删除成功');
    emit('policy-change', policies.value);
  } catch {
    // 用户取消
  }
};

// 添加规则
const addRule = () => {
  policyForm.rules.push({ ruleId: '', field: '' });
};

// 移除规则
const removeRule = (index) => {
  policyForm.rules.splice(index, 1);
};

// 提交
const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  if (isEdit.value) {
    const index = policies.value.findIndex(p => p.id === policyForm.id);
    if (index !== -1) {
      policies.value[index] = { ...policyForm };
    }
    ElMessage.success('策略更新成功');
  } else {
    policies.value.push({
      ...policyForm,
      id: `policy_${Date.now()}`,
      editing: false
    });
    ElMessage.success('策略创建成功');
  }

  dialogVisible.value = false;
  emit('policy-change', policies.value);
};

// 重置表单
const resetForm = () => {
  Object.assign(policyForm, {
    id: '',
    name: '',
    description: '',
    mode: 'STATIC',
    targetTypes: [],
    rules: [],
    differentialPrivacy: { enabled: false, epsilon: 0.1 },
    enabled: true
  });
};

// 获取策略列表
const getPolicies = () => policies.value;

defineExpose({ getPolicies });
</script>

<style scoped>
.desensitize-policy-manager {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.type-tag {
  margin-right: 4px;
}

.rules-container {
  width: 100%;
}

.rule-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.rule-item .el-select {
  flex: 1;
}

.original-text {
  color: #909399;
  font-family: monospace;
}

.desensitized-text {
  color: #67c23a;
  font-weight: bold;
  font-family: monospace;
}
</style>
