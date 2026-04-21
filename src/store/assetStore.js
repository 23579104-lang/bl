/**
 * 资产共享状态管理
 * 用于跨模块（BORA资产链管中心、交易中心、金融中心）共享资产状态
 */
import { reactive, readonly } from 'vue'

// 响应式状态
const state = reactive({
  // 已铸造通证的资产列表（5步全部完成）
  tokenizedAssets: [],

  // 已挂牌的资产列表（交易流程完成）
  listedAssets: [],

  // 已融资的资产列表
  financedAssets: [],

  // 认证服务商列表（按类型分类）
  certificationProviders: [
    {
      id: 'cp001',
      name: '德勤审计',
      type: 'financial',
      typeName: '财务审计',
      logo: 'D',
      rating: 4.9,
      completedProjects: 1280,
      priceRange: '50-200万'
    },
    {
      id: 'cp002',
      name: '普华永道',
      type: 'financial',
      typeName: '财务审计',
      logo: 'P',
      rating: 4.8,
      completedProjects: 1150,
      priceRange: '60-180万'
    },
    {
      id: 'cp003',
      name: '安永咨询',
      type: 'financial',
      typeName: '财务审计',
      logo: 'E',
      rating: 4.7,
      completedProjects: 980,
      priceRange: '45-150万'
    },
    {
      id: 'cp004',
      name: '毕马威',
      type: 'compliance',
      typeName: '合规审计',
      logo: 'K',
      rating: 4.9,
      completedProjects: 860,
      priceRange: '55-160万'
    },
    {
      id: 'cp005',
      name: '中伦律所',
      type: 'compliance',
      typeName: '合规审计',
      logo: 'Z',
      rating: 4.6,
      completedProjects: 720,
      priceRange: '40-120万'
    },
    {
      id: 'cp006',
      name: '启明星辰',
      type: 'security',
      typeName: '安全审计',
      logo: 'Q',
      rating: 4.8,
      completedProjects: 560,
      priceRange: '30-100万'
    },
    {
      id: 'cp007',
      name: '绿盟科技',
      type: 'security',
      typeName: '安全审计',
      logo: 'L',
      rating: 4.7,
      completedProjects: 480,
      priceRange: '35-90万'
    },
    {
      id: 'cp008',
      name: '中国信达',
      type: 'valuation',
      typeName: '资产评估',
      logo: 'X',
      rating: 4.9,
      completedProjects: 890,
      priceRange: '20-80万'
    },
    {
      id: 'cp009',
      name: '中联评估',
      type: 'valuation',
      typeName: '资产评估',
      logo: 'Z',
      rating: 4.6,
      completedProjects: 650,
      priceRange: '25-70万'
    },
    {
      id: 'cp010',
      name: '演示机构',
      type: 'financial',
      typeName: '财务审计',
      logo: 'Y',
      rating: 5.0,
      completedProjects: 999,
      priceRange: '免费',
      isDemo: true
    },
    {
      id: 'cp011',
      name: '演示机构',
      type: 'compliance',
      typeName: '合规审计',
      logo: 'Y',
      rating: 5.0,
      completedProjects: 999,
      priceRange: '免费',
      isDemo: true
    },
    {
      id: 'cp012',
      name: '演示机构',
      type: 'security',
      typeName: '安全审计',
      logo: 'Y',
      rating: 5.0,
      completedProjects: 999,
      priceRange: '免费',
      isDemo: true
    },
    {
      id: 'cp013',
      name: '演示机构',
      type: 'valuation',
      typeName: '资产评估',
      logo: 'Y',
      rating: 5.0,
      completedProjects: 999,
      priceRange: '免费',
      isDemo: true
    }
  ],

  // 交易所列表
  exchanges: [
    {
      id: 'ex001',
      name: '上海数据交易所',
      abbr: 'SHDE',
      region: '华东',
      rating: 4.9,
      fee: '0.5%-1.2%',
      features: ['官方背书', '合规审查', '交易撮合']
    },
    {
      id: 'ex002',
      name: '北京国际大数据交易所',
      abbr: 'BIDE',
      region: '华北',
      rating: 4.8,
      fee: '0.6%-1.5%',
      features: ['跨境数据', '隐私计算', '沙盒监管']
    },
    {
      id: 'ex003',
      name: '深圳数据交易所',
      abbr: 'SZDE',
      region: '华南',
      rating: 4.7,
      fee: '0.4%-1.0%',
      features: ['创新试点', '金融数据', '科技企业']
    },
    {
      id: 'ex004',
      name: '贵阳大数据交易所',
      abbr: 'GYDE',
      region: '西南',
      rating: 4.6,
      fee: '0.3%-0.8%',
      features: ['政府主导', '数据清洗', '区域特色']
    }
  ],

  // 金融机构列表
  financialInstitutions: [
    {
      id: 'fi001',
      name: '浦发银行',
      type: 'bank',
      typeName: '商业银行',
      logo: '浦',
      minAmount: 100,
      maxAmount: 5000,
      rateRange: '3.85%-8.00%',
      maxTerm: 36
    },
    {
      id: 'fi002',
      name: '招商银行',
      type: 'bank',
      typeName: '商业银行',
      logo: '招',
      minAmount: 50,
      maxAmount: 3000,
      rateRange: '4.00%-7.50%',
      maxTerm: 24
    },
    {
      id: 'fi003',
      name: '兴业银行',
      type: 'bank',
      typeName: '商业银行',
      logo: '兴',
      minAmount: 80,
      maxAmount: 4000,
      rateRange: '3.95%-7.80%',
      maxTerm: 36
    },
    {
      id: 'fi004',
      name: '中信信托',
      type: 'trust',
      typeName: '信托公司',
      logo: '信',
      minAmount: 500,
      maxAmount: 10000,
      rateRange: '7.00%-12.00%',
      maxTerm: 60
    },
    {
      id: 'fi005',
      name: '平安保险',
      type: 'insurance',
      typeName: '保险公司',
      logo: '平',
      minAmount: 10,
      maxAmount: 2000,
      rateRange: '4.50%-9.00%',
      maxTerm: 48
    }
  ],

  // 融资方式列表
  financeProducts: [
    {
      id: 'fp001',
      name: '质押融资',
      description: '以数据资产为质押物，向金融机构申请贷款',
      minScore: 0,
      tags: ['审批快', '利率低'],
      icon: 'pledge'
    },
    {
      id: 'fp002',
      name: '资产证券化',
      description: '将数据资产未来收益权打包成标准化证券产品',
      minScore: 80,
      tags: ['高额度', '长期限'],
      icon: 'abs'
    },
    {
      id: 'fp003',
      name: '信托计划',
      description: '通过信托机构发行集合资金信托计划',
      minScore: 60,
      tags: ['灵活度高', '结构多样'],
      icon: 'trust'
    },
    {
      id: 'fp004',
      name: '保险授信',
      description: '通过信用保证保险获得银行授信额度',
      minScore: 0,
      tags: ['无需质押', '门槛低'],
      icon: 'insurance'
    }
  ]
})

// 同步已通证资产
const syncTokenizedAssets = (assets) => {
  state.tokenizedAssets = assets
  console.log('[AssetStore] 同步已通证资产:', assets.length)
}

// 同步已挂牌资产
const syncListedAssets = (assets) => {
  state.listedAssets = assets
  console.log('[AssetStore] 同步已挂牌资产:', assets.length)
}

// 同步已融资资产
const syncFinancedAssets = (assets) => {
  state.financedAssets = assets
  console.log('[AssetStore] 同步已融资资产:', assets.length)
}

// 添加单个已通证资产
const addTokenizedAsset = (asset) => {
  if (!state.tokenizedAssets.find(a => a.id === asset.id)) {
    state.tokenizedAssets.push(asset)
  }
}

// 添加单个已挂牌资产
const addListedAsset = (asset) => {
  if (!state.listedAssets.find(a => a.id === asset.id)) {
    state.listedAssets.push(asset)
  }
}

// 添加单个已融资资产
const addFinancedAsset = (asset) => {
  if (!state.financedAssets.find(a => a.id === asset.id)) {
    state.financedAssets.push(asset)
  }
}

// 按类型获取认证服务商
const getProvidersByType = (type) => {
  return state.certificationProviders.filter(p => p.type === type)
}

// 按评分推荐融资方式
const getRecommendedProducts = (score) => {
  return state.financeProducts.filter(p => score >= p.minScore)
}

export const assetStore = {
  state: readonly(state),
  syncTokenizedAssets,
  syncListedAssets,
  syncFinancedAssets,
  addTokenizedAsset,
  addListedAsset,
  addFinancedAsset,
  getProvidersByType,
  getRecommendedProducts
}
