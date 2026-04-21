<template>
  <div class="product-market-view">
    <!-- 标题行：数据产品市场 + 搜索 -->
     <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">数据产品市场</h1>
        <p class="page-subtitle">汇聚特色数据产品，满足不同场景需求</p>
      </div>
    </header>
    

    <!-- 筛选区 -->
    <div class="filter-section">
      <!-- 数据分类 -->
      <div class="filter-row">
        <span class="filter-label">数据分类</span>
        <div class="filter-options">
          <button
            v-for="cat in allCategoryOptions"
            :key="cat"
            :class="['filter-btn', { active: filterCategory === cat }]"
            @click="filterCategory = cat"
          >{{ cat }}</button>
        </div>
      </div>
      <!-- 虚线间隔 -->
      <div class="divider-horizontal"></div>
      <!-- 应用场景 -->
      <div class="filter-row">
        <span class="filter-label">应用场景</span>
        <div class="filter-options">
          <button
            v-for="scene in allSceneOptions"
            :key="scene"
            :class="['filter-btn', { active: filterScene === scene }]"
            @click="filterScene = scene"
          >{{ scene }}</button>
        </div>
      </div>
    </div>

    <!-- section-header -->
    <div class="section-header">
      <span class="result-count">当前共 {{ filteredProducts.length }} 条</span>
        <div class="search-row">
      <div class="inline-search-wrap">
        <div class="inline-search-box">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" v-model="searchKeyword" placeholder="搜索数据产品..." class="inline-search-input">
        </div>
        <button class="inline-search-btn">搜索</button>
        <button class="inline-reset-btn" @click="searchKeyword = ''">重置</button>
      </div>
    </div>

    </div>
    <!-- 搜索栏 -->
    

    <!-- 数据卡片列表 -->
    <div class="product-grid">
      <article v-for="item in filteredProducts" :key="item.id" class="product-card" @click="goDetail(item)">
        <div class="card-top">
          <span class="type-tag">{{ item.category }}</span>
          <div class="scene-tags">
            <span v-for="scene in item.scenes.slice(0, 2)" :key="scene" class="scene-tag">{{ scene }}</span>
          </div>
        </div>
        <h3 class="product-name">{{ item.name }}</h3>
        <div class="card-meta-row">
          <span class="card-meta-item company-name">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;margin-right:4px;flex-shrink:0">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            </svg>
            {{ item.company }}
          </span>
        </div>
        <p class="product-desc">{{ item.description }}</p>
      </article>
    </div>
    <!-- 空状态 -->
    <div class="empty-state" v-if="filteredProducts.length === 0">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <p>暂无匹配的数据产品</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { DataFlowService } from '@/services/dataFlowService'

const router = useRouter()

// 数据分类选项（增加"全部"）
const categoryOptions = [
  '个人基础信息', '行为偏好数据', '消费数据',
  '金融行业数据', '医疗行业数据', '交易数据',
  '地理位置数据', '社交关系数据'
]
const allCategoryOptions = ['全部', ...categoryOptions]

// 应用场景选项（增加"全部"）
const sceneOptions = [
  '精准营销', '风控评估', '用户画像',
  '信用评估', '数据交易', '行业分析',
  '智能推荐', '合规审计'
]
const allSceneOptions = ['全部', ...sceneOptions]

// 筛选条件
const filterCategory = ref('全部')
const filterScene = ref('全部')
const searchKeyword = ref('')

// 数据产品列表
const products = ref([
  {
    id: 'P20240001',
    name: '华东能源-电力消费数据产品',
    company: '华东能源集团',
    category: '消费数据',
    scenes: ['风控评估', '行业分析'],
    description: '国家电网授权采集的电力消费数据，经清洗加工处理，适用于电力行业研究与能源消费分析。'
  },
  {
    id: 'P20240002',
    name: '智慧城市-交通流量数据',
    company: '智慧城市运营中心',
    category: '地理位置数据',
    scenes: ['行业分析', '智能推荐'],
    description: '城市交通管理局授权的实时交通流量数据，融合计算处理，适用于城市规划与交通研究。'
  },
  {
    id: 'P20240003',
    name: '医疗健康-患者画像数据',
    company: '医疗健康科技',
    category: '医疗行业数据',
    scenes: ['用户画像', '风控评估'],
    description: '经脱敏处理的患者画像数据，覆盖多维度健康指标，适用于医疗研究与健康评估。'
  },
  {
    id: 'P20240004',
    name: '金融科技-消费信贷数据',
    company: '金融科技集团',
    category: '金融行业数据',
    scenes: ['信用评估', '风控评估'],
    description: '消费信贷行为数据，涵盖还款记录与信用评分，适用于金融风控与信用评估模型训练。'
  },
  {
    id: 'P20240005',
    name: '零售电商-用户行为分析',
    company: '零售电商集团',
    category: '行为偏好数据',
    scenes: ['精准营销', '智能推荐'],
    description: '电商平台脱敏后的用户行为数据，适用于市场研究与个性化推荐算法优化。'
  },
  {
    id: 'P20240006',
    name: '社交网络-关系图谱数据',
    company: '社交网络科技',
    category: '社交关系数据',
    scenes: ['用户画像', '合规审计'],
    description: '脱敏处理的社交关系图谱数据，适用于社交网络分析与合规审计。'
  },
  {
    id: 'P20240007',
    name: '个人征信-基础信息数据',
    company: '征信服务中心',
    category: '个人基础信息',
    scenes: ['信用评估', '数据交易'],
    description: '经授权采集的个人征信基础信息，适用于信用评估与数据交易场景。'
  },
  {
    id: 'P20240008',
    name: '电商交易-订单流水数据',
    company: '电商平台',
    category: '交易数据',
    scenes: ['数据交易', '行业分析'],
    description: '电商平台交易订单流水数据，经脱敏处理，适用于行业分析与数据交易。'
  }
])

// ====== 新增：从数据库加载流转过来的数据产品 ======
onMounted(async () => {
  try {
    const dbProducts = await DataFlowService.getTdsProducts()
    if (dbProducts.length > 0) {
      // 转换DB数据为页面展示格式，并合并
      const dbItems = dbProducts.map(p => ({
        id: `TDS-${p.id}`,
        name: p.name,
        company: p.company || '数据提供方',
        category: p.category || '消费数据',
        scenes: p.scenes || ['风控评估'],
        description: p.description || `${p.name}，经过完整链管和权证认证流程的数据产品`
      }))
      // 合并：DB数据放在前面，去重
      const existingNames = new Set(products.value.map(p => p.name))
      const newItems = dbItems.filter(d => !existingNames.has(d.name))
      products.value = [...newItems, ...products.value]
    }
  } catch (e) {
    console.warn('[数据流转] 从数据库加载TDS产品失败:', e)
  }
})

// 筛选逻辑
const filteredProducts = computed(() => {
  return products.value.filter(p => {
    if (filterCategory.value !== '全部' && p.category !== filterCategory.value) return false
    if (filterScene.value !== '全部' && !p.scenes.includes(filterScene.value)) return false
    if (searchKeyword.value) {
      const kw = searchKeyword.value.toLowerCase()
      return p.name.toLowerCase().includes(kw) ||
             p.company.toLowerCase().includes(kw) ||
             p.description.toLowerCase().includes(kw)
    }
    return true
  })
})

const goDetail = (item) => {
  router.push(`/data-compute-center/product-market/detail/${item.id}`)
}
</script>

<style scoped>
.product-market-view {
  width: 100%;
}

/* ========== 标题行 ========== */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}

.page-subtitle {
  font-size: 14px;
  color: var(--color-text-light);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}



/* ========== section-header ========== */
.section-header {
  display: flex;
justify-content: space-between;
  align-items: center;
  /* margin-bottom: 16px; */
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}

.result-count {
  font-size: 14px;
  font-weight: 500;
  color: #9CA3AF;
}

/* ========== 搜索行 ========== */
.search-row {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}

/* 搜索组件 - 使用通用筛选组件样式 */
.inline-search-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.inline-search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 280px;
  padding: 8px 14px;
  background: #FFFFFF;
  border: 1px solid #E8EAEE;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.inline-search-box:focus-within {
  border-color: #8B9DC3;
  box-shadow: 0 0 0 3px rgba(139, 157, 195, 0.1);
}

.inline-search-box .search-icon {
  width: 16px;
  height: 16px;
  color: #9CA3AF;
  flex-shrink: 0;
}

.inline-search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #1F2937;
  outline: none;
}

.inline-search-input::placeholder {
  color: #9CA3AF;
}

.inline-search-btn,
.inline-reset-btn {
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.inline-search-btn {
  color: white;
  background: #8B9DC3;
}

.inline-search-btn:hover {
  background: #7A8CB3;
}

.inline-reset-btn {
  color: #6B7280;
  background: #FFFFFF;
  border: 1px solid #E8EAEE;
}

.inline-reset-btn:hover {
  color: #1F2937;
  border-color: #8A9199;
}

/* ========== 筛选区 ========== */
.filter-section {
  display: flex;
  background: #fff;
  border: 1px solid #E8EAEE;
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 20px;
  flex-direction: column;
}

.filter-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 8px 0;
}

/* .filter-row + .filter-row {
  border-top: 1px solid #F3F4F6;
} */

.divider-horizontal {
  width: 100%;
  height: 0;
  margin: 16px 0;
  border-top: 1px dashed #dcdfe6;
}


.filter-label {
  font-size: 13px;
  font-weight: 500;
  color: #6B7280;
  white-space: nowrap;
  padding-top: 7px;
  min-width: 56px;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 筛选按钮 - 使用通用筛选组件样式 */
.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  font-size: 13px;
  font-weight: 500;
  color: #8A9199;
  background: #FFFFFF;
  border: 1px solid #E8EAEE;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  border-color: #8A9199;
  color: #3D4551;
  background: #F7F8FA;
}

.filter-btn.active {
  color: white;
  background: #8B9DC3;
  border-color: #8B9DC3;
}

/* ========== 数据卡片 ========== */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.product-card {
  background: #fff;
  border: 1px solid #E8EAEE;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.product-card:hover {
  border-color: #8B9DC3;
  box-shadow: 0 4px 12px rgba(139,157,195,0.1);
  transform: translateY(-1px);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.type-tag {
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  background: #EFF6FF;
  color: #2563EB;
}

.scene-tags {
  display: flex;
  gap: 4px;
}

.scene-tag {
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 11px;
  background: #F0FDF4;
  color: #16A34A;
}

.product-name {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 8px 0;
  line-height: 1.4;
}

.product-desc {
    font-size: 13px;
    color: #6B7280;
    padding-top: 16px;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    border-top: 1px dashed #dcdfe6;
}

.card-meta-row {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.card-meta-item {
  font-size: 12px;
  color: #9CA3AF;
}

.company-name {
  display: flex;
  align-items: center;
  color: #6B7280;
}

/* ========== 空状态 ========== */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #9CA3AF;
}

.empty-state svg {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}
</style>
