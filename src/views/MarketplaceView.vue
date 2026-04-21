<template>
  <div class="space-y-6">
    <!-- 搜索和筛选 -->
    <div class="card p-4">
      <div class="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <!-- 搜索框 -->
        <div class="relative w-full md:w-80">
          <IconSearch class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input 
            type="text" 
            v-model="searchQuery"
            placeholder="搜索数据集名称、描述..." 
            class="input-field pl-10"
          />
        </div>
        
        <!-- 分类标签 -->
        <div class="flex items-center gap-2 flex-wrap">
          <button 
            v-for="cat in categories" 
            :key="cat.id"
            @click="activeCategory = cat.id"
            class="px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer"
            :class="activeCategory === cat.id 
              ? 'bg-primary-600 text-white shadow-sm' 
              : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
          >
            {{ cat.name }}
          </button>
        </div>
      </div>
    </div>

    <!-- 数据集列表 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div 
        v-for="dataset in filteredDatasets" 
        :key="dataset.id"
        class="card overflow-hidden cursor-pointer group"
        @click="showDetail(dataset)"
      >
        <!-- 卡片头部 -->
        <div class="h-32 bg-gradient-to-br from-primary-500 to-primary-700 relative p-5">
          <div class="absolute top-3 right-3">
            <span class="badge !bg-white/20 text-white backdrop-blur-sm">{{ dataset.category }}</span>
          </div>
          <div class="absolute bottom-0 left-0 right-0 p-5 pt-10 bg-gradient-to-t from-black/30 to-transparent">
            <h3 class="text-white font-semibold text-lg line-clamp-1">{{ dataset.name }}</h3>
          </div>
        </div>
        
        <!-- 卡片内容 -->
        <div class="p-5">
          <p class="text-sm text-surface-600 line-clamp-2 mb-4">{{ dataset.description }}</p>
          
          <!-- 属性信息 -->
          <div class="flex items-center gap-4 mb-4 text-xs text-surface-500">
            <div class="flex items-center gap-1">
              <IconFile class="w-3.5 h-3.5" />
              {{ dataset.format }}
            </div>
            <div class="flex items-center gap-1">
              <IconChart class="w-3.5 h-3.5" />
              {{ dataset.records }}
            </div>
            <div class="flex items-center gap-1">
              <IconLock class="w-3.5 h-3.5" />
              {{ dataset.level }}
            </div>
          </div>

          <!-- 底部操作 -->
          <div class="flex items-center justify-between pt-3 border-t border-surface-100">
            <div class="flex items-center gap-2">
              <div class="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                <span class="text-[10px] font-bold text-primary-700">{{ dataset.provider.charAt(0) }}</span>
              </div>
              <span class="text-xs text-surface-600">{{ dataset.provider }}</span>
            </div>
            <button 
              class="btn-primary !py-1.5 !px-3 !text-xs"
              @click.stop="openAuthModal(dataset)"
            >
              申请授权
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredDatasets.length === 0" class="card p-12 text-center">
      <svg class="w-16 h-16 mx-auto text-surface-300 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="11" cy="11" r="8"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <p class="text-surface-500">未找到匹配的数据集</p>
    </div>

    <!-- 详情弹窗 -->
    <div v-if="selectedDataset" class="modal-overlay" @click.self="selectedDataset = null">
      <div class="modal-content max-w-2xl">
        <div class="p-6 border-b border-surface-100">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                <IconDatabase class="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 class="font-semibold text-lg text-surface-900">{{ selectedDataset.name }}</h3>
                <p class="text-sm text-surface-500">数据集ID: {{ selectedDataset.id }}</p>
              </div>
            </div>
            <button 
              @click="selectedDataset = null"
              class="p-2 rounded-lg hover:bg-surface-100 transition-colors cursor-pointer"
            >
              <svg class="w-5 h-5 text-surface-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>
        
        <div class="p-6 space-y-5">
          <!-- 基本信息 -->
          <div>
            <h4 class="text-sm font-semibold text-surface-900 mb-3">基本信息</h4>
            <div class="grid grid-cols-2 gap-4">
              <div class="p-3 rounded-lg bg-surface-50">
                <p class="text-xs text-surface-500">数据格式</p>
                <p class="text-sm font-medium text-surface-900 mt-0.5">{{ selectedDataset.format }}</p>
              </div>
              <div class="p-3 rounded-lg bg-surface-50">
                <p class="text-xs text-surface-500">记录数</p>
                <p class="text-sm font-medium text-surface-900 mt-0.5">{{ selectedDataset.records }}</p>
              </div>
              <div class="p-3 rounded-lg bg-surface-50">
                <p class="text-xs text-surface-500">安全等级</p>
                <p class="text-sm font-medium text-surface-900 mt-0.5">{{ selectedDataset.level }}</p>
              </div>
              <div class="p-3 rounded-lg bg-surface-50">
                <p class="text-xs text-surface-500">分类</p>
                <p class="text-sm font-medium text-surface-900 mt-0.5">{{ selectedDataset.category }}</p>
              </div>
            </div>
          </div>

          <!-- 描述 -->
          <div>
            <h4 class="text-sm font-semibold text-surface-900 mb-2">详细描述</h4>
            <p class="text-sm text-surface-600 leading-relaxed">{{ selectedDataset.fullDescription || selectedDataset.description }}</p>
          </div>

          <!-- 提供方 -->
          <div>
            <h4 class="text-sm font-semibold text-surface-900 mb-3">提供方信息</h4>
            <div class="flex items-center gap-3 p-3 rounded-lg border border-surface-200">
              <div class="w-10 h-10 rounded-full bg-accent-100 flex items-center justify-center">
                <span class="text-sm font-bold text-accent-700">{{ selectedDataset.provider.charAt(0) }}</span>
              </div>
              <div>
                <p class="text-sm font-medium text-surface-900">{{ selectedDataset.provider }}</p>
                <p class="text-xs text-surface-500">已认证数据提供商</p>
              </div>
              <span class="badge badge-success ml-auto">认证</span>
            </div>
          </div>
        </div>

        <div class="p-6 border-t border-surface-100 flex justify-end gap-3">
          <button @click="selectedDataset = null" class="btn-secondary">关闭</button>
          <button class="btn-primary" @click="openAuthModal(selectedDataset)">申请使用授权</button>
        </div>
      </div>
    </div>

    <!-- 授权申请弹窗 -->
    <div v-if="authModalOpen" class="modal-overlay" @click.self="authModalOpen = false">
      <div class="modal-content">
        <div class="p-6 border-b border-surface-100">
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-lg text-surface-900">申请数据授权</h3>
            <button @click="authModalOpen = false" class="p-2 rounded-lg hover:bg-surface-100 cursor-pointer transition-colors">
              <svg class="w-5 h-5 text-surface-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        <form @submit.prevent="submitAuth" class="p-6 space-y-5">
          <!-- 申请数据集信息 -->
          <div class="p-4 rounded-lg bg-primary-50 border border-primary-100">
            <div class="flex items-center gap-3">
              <IconDatabase class="w-5 h-5 text-primary-600" />
              <div>
                <p class="text-sm font-medium text-primary-800">{{ authTarget?.name }}</p>
                <p class="text-xs text-primary-600">{{ authTarget?.records }} | {{ authTarget?.format }}</p>
              </div>
            </div>
          </div>

          <!-- 使用目的 -->
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-1.5">使用目的</label>
            <select v-model="authForm.purpose" class="input-field" required>
              <option value="">请选择使用目的</option>
              <option value="analysis">数据分析</option>
              <option value="model">模型训练</option>
              <option value="research">学术研究</option>
              <option value="business">商业应用</option>
            </select>
          </div>

          <!-- 授权期限 -->
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-1.5">授权期限</label>
            <select v-model="authForm.duration" class="input-field" required>
              <option value="">请选择期限</option>
              <option value="7">7天</option>
              <option value="30">30天</option>
              <option value="90">90天</option>
              <option value="365">365天</option>
            </select>
          </div>

          <!-- 计算方式 -->
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-1.5">计算方式</label>
            <div class="grid grid-cols-2 gap-3">
              <label class="relative flex items-center p-3 rounded-lg border cursor-pointer transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="computeType" value="tee" v-model="authForm.computeType" class="sr-only"/>
                <div class="flex items-center gap-2">
                  <IconLock class="w-4 h-4 text-primary-600" />
                  <span class="text-sm">TEE隐私计算</span>
                </div>
              </label>
              <label class="relative flex items-center p-3 rounded-lg border cursor-pointer transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="computeType" value="federated" v-model="authForm.computeType" class="sr-only"/>
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="5" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><circle cx="5" cy="19" r="3"/>
                    <line x1="12" y1="9" x2="12" y2="15"/><line x1="7.5" y1="7" x2="9.5" y2="10"/><line x1="16.5" y1="7" x2="14.5" y2="10"/>
                  </svg>
                  <span class="text-sm">联邦学习</span>
                </div>
              </label>
            </div>
          </div>

          <!-- 备注 -->
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-1.5">申请说明</label>
            <textarea 
              v-model="authForm.note" 
              rows="3" 
              placeholder="请简要说明您的使用场景和预期产出..."
              class="input-field resize-none"
            ></textarea>
          </div>

          <!-- 提交按钮 -->
          <div class="flex gap-3 pt-2">
            <button type="button" @click="authModalOpen = false" class="btn-secondary flex-1">取消</button>
            <button type="submit" class="btn-primary flex-1">提交申请</button>
          </div>
        </form>
      </div>
    </div>

    <!-- 成功提示弹窗 -->
    <div v-if="showSuccessModal" class="modal-overlay" @click.self="showSuccessModal = false">
      <div class="modal-content !max-w-md text-center p-8">
        <div class="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-4">
          <IconCheckCircle class="w-9 h-9 text-green-600" />
        </div>
        <h3 class="text-xl font-semibold text-surface-900 mb-2">申请提交成功!</h3>
        <p class="text-sm text-surface-500 mb-6">您的数据授权申请已提交，数据提供方将在24小时内审核。审核结果将通过系统通知推送。</p>
        <div class="p-4 rounded-lg bg-surface-50 text-left mb-6">
          <p class="text-xs text-surface-500 mb-1">申请编号</p>
          <p class="text-sm font-mono font-semibold text-primary-600">REQ-{{ Date.now().toString(36).toUpperCase() }}</p>
        </div>
        <button @click="showSuccessModal = false; authModalOpen = false" class="btn-primary w-full">确定</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import IconSearch from '../components/icons/IconSearch.vue'
import IconFile from '../components/icons/IconFile.vue'
import IconChart from '../components/icons/IconChart.vue'
import IconLock from '../components/icons/IconLock.vue'
import IconDatabase from '../components/icons/IconDatabase.vue'
import IconCheckCircle from '../components/icons/IconCheckCircle.vue'

const searchQuery = ref('')
const activeCategory = ref('all')

const categories = [
  { id: 'all', name: '全部' },
  { id: 'finance', name: '金融' },
  { id: 'healthcare', name: '医疗' },
  { id: 'retail', name: '零售' },
  { id: 'logistics', name: '物流' }
]

const datasets = ref([
  {
    id: 'DS-FIN-001',
    name: '企业信用评分数据',
    description: '包含超过50万家企业的多维度信用评估指标，覆盖财务、经营、风险等多个维度。',
    fullDescription: '本数据集收录了全国范围内超过50万家企业的综合信用评估数据，包括财务健康度、经营稳定性、履约能力、法律合规等核心维度。数据经过严格脱敏处理，符合《个人信息保护法》要求，适用于信用风控、反欺诈、KYC等业务场景。',
    category: '金融',
    format: 'Parquet',
    records: '52万条',
    level: 'L3 敏感',
    provider: '信通研究院'
  },
  {
    id: 'DS-HLT-001',
    name: '医疗诊断影像标注集',
    description: '基于三甲医院的胸部CT影像及专业医师的病灶标注数据。',
    fullDescription: '本数据集来自国内多家三甲医院合作的医学研究项目，包含超过10万份经过资深放射科医生标注的胸部CT影像数据。每份数据均包含原始DICOM文件和多层级病灶区域标注（肺结节、肺炎征象等），可用于AI辅助诊断模型的训练与验证。',
    category: '医疗',
    format: 'NIfTI+JSON',
    records: '10.8万条',
    level: 'L4 高敏',
    provider: '协和医学中心'
  },
  {
    id: 'DS-RTL-001',
    name: '消费者行为轨迹数据',
    description: '覆盖华东地区主要城市消费者的线上线下购物行为全链路数据。',
    fullDescription: '该数据集追踪记录了华东地区主要城市消费者在多个渠道（线上电商、线下门店、社交平台）的消费行为轨迹，涵盖商品浏览、加购、下单、支付、评价、售后等完整链路。数据时间跨度为最近12个月，支持用户画像构建、推荐算法优化、营销效果分析等场景。',
    category: '零售',
    format: 'CSV+Parquet',
    records: '280万条',
    level: 'L2 一般',
    provider: '零售数据实验室'
  },
  {
    id: 'DS-LOG-001',
    name: '物流配送路径优化数据',
    description: '城市级末端物流配送的历史路径、时效和成本结构化数据。',
    fullDescription: '本数据集汇集了全国15个重点城市的末端物流配送历史数据，包括骑手/司机轨迹、订单分布、配送时效、路况影响等多维度字段。数据粒度精确到单次配送事件，可支撑路径规划算法训练、运力调度优化、ETA预测等应用场景的开发。',
    category: '物流',
    format: 'GeoJSON+CSV',
    records: '156万条',
    level: 'L2 一般',
    provider: '智慧物流联盟'
  },
  {
    id: 'DS-FIN-002',
    name: '反欺诈交易特征库',
    description: '银行级别的可疑交易行为特征提取数据，含标签样本。',
    fullDescription: '基于某大型商业银行的真实脱敏交易流水，经专家规则引擎筛选并标注的可疑交易样本库。包含账户行为模式、交易频率异常、金额偏离度、设备指纹等200+维特征向量，标签覆盖电信诈骗、盗刷、洗钱等多种欺诈类型。',
    category: '金融',
    format: 'Feather',
    records: '85万条',
    level: 'L3 敏感',
    provider: '金融安全中心'
  },
  {
    id: 'DS-HLT-002',
    name: '电子病历脱敏文本语料',
    description: '结构化的电子病历文本数据，已完成实体识别和脱敏处理。',
    fullDescription: '从合作医疗机构获取的电子病历文本数据，已经过专业的NLP管线进行实体识别（人名、地址、日期、疾病名、药品名等）和匿名化脱敏处理。数据质量高，适用于医疗大语言模型的预训练/微调、临床决策支持系统开发等方向。',
    category: '医疗',
    format: 'JSONL',
    records: '42万条',
    level: 'L4 高敏',
    provider: '医渡云科技'
  }
])

const filteredDatasets = computed(() => {
  let result = datasets.value
  if (activeCategory.value !== 'all') {
    result = result.filter(d => d.category === activeCategory.value)
  }
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(d => 
      d.name.toLowerCase().includes(q) || 
      d.description.toLowerCase().includes(q)
    )
  }
  return result
})

const selectedDataset = ref(null)
const authModalOpen = ref(false)
const showSuccessModal = ref(false)
const authTarget = ref(null)

const authForm = ref({
  purpose: '',
  duration: '',
  computeType: 'tee',
  note: ''
})

function showDetail(dataset) {
  selectedDataset.value = dataset
}

function openAuthModal(dataset) {
  authTarget.value = dataset
  authModalOpen.value = true
  authForm.value = { purpose: '', duration: '', computeType: 'tee', note: '' }
}

function submitAuth() {
  if (!authForm.value.purpose || !authForm.value.duration) return
  authModalOpen.value = false
  showSuccessModal.value = true
}
</script>
