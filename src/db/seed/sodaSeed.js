/**
 * SODA 资产金融中心种子数据
 * 包含6条预设金融资产
 */
import { SODA_STATUS } from '../enums/sodaEnums.js'

/**
 * SODA 金融资产种子数据
 */
export const sodaFinanceAssetsSeed = [
  {
    sourceProductId: 1,
    assetName: '华东能源-电力消费数据产品',
    assetId: '#TK2024001',
    category: '能源数据',
    dataSize: '2.5GB',
    status: SODA_STATUS.FINANCE_READY,
    ratingLevel: 'AAA',
    ratingScore: 92,
    ratingAgency: '中诚信国际',
    ratingResult: '可进行金融化应用',
    financeStates: {
      '入表管理': { state: 'completed', completed: true },
      '质押融资': { state: 'completed', completed: true },
      '信托服务': { state: 'completed', completed: true },
      '保险授信': { state: 'completed', completed: true }
    },
    createdAt: new Date('2026-04-08 10:00'),
    updatedAt: new Date('2026-04-20 15:00')
  },
  {
    sourceProductId: 2,
    assetName: '智慧城市-交通流量数据',
    assetId: '#TK2024002',
    category: '交通数据',
    dataSize: '5.8GB',
    status: SODA_STATUS.RATING,
    ratingLevel: null,
    ratingScore: null,
    ratingAgency: null,
    ratingResult: null,
    financeStates: {
      '入表管理': { state: 'pending', completed: false },
      '质押融资': { state: 'pending', completed: false },
      '信托服务': { state: 'pending', completed: false },
      '保险授信': { state: 'pending', completed: false }
    },
    createdAt: new Date('2026-04-09 10:00'),
    updatedAt: new Date('2026-04-09 10:00')
  },
  {
    sourceProductId: null,
    assetName: '物流运输-轨迹数据产品',
    assetId: 'P20240006',
    category: '物流数据',
    dataSize: '1.8GB',
    status: SODA_STATUS.PENDING_RATING,
    ratingLevel: null,
    ratingScore: null,
    ratingAgency: null,
    ratingResult: null,
    financeStates: {
      '入表管理': { state: 'pending', completed: false },
      '质押融资': { state: 'pending', completed: false },
      '信托服务': { state: 'pending', completed: false },
      '保险授信': { state: 'pending', completed: false }
    },
    createdAt: new Date('2026-03-28 10:00'),
    updatedAt: new Date('2026-03-28 10:00')
  },
  {
    sourceProductId: null,
    assetName: '农业科技-土壤检测数据',
    assetId: 'P20240007',
    category: '农业数据',
    dataSize: '8.7TB',
    status: SODA_STATUS.PENDING_RATING,
    ratingLevel: null,
    ratingScore: null,
    ratingAgency: null,
    ratingResult: null,
    financeStates: {
      '入表管理': { state: 'pending', completed: false },
      '质押融资': { state: 'pending', completed: false },
      '信托服务': { state: 'pending', completed: false },
      '保险授信': { state: 'pending', completed: false }
    },
    createdAt: new Date('2026-04-01 10:00'),
    updatedAt: new Date('2026-04-01 10:00')
  },
  {
    sourceProductId: null,
    assetName: '智能制造-产线监控数据',
    assetId: 'P20240008',
    category: '工业数据',
    dataSize: '2000万条',
    status: SODA_STATUS.FINANCE_READY,
    ratingLevel: 'BBB',
    ratingScore: 72,
    ratingAgency: '东方金诚',
    ratingResult: '可进行金融化应用',
    financeStates: {
      '入表管理': { state: 'processing', completed: false },
      '质押融资': { state: 'pending', completed: false },
      '信托服务': { state: 'pending', completed: false },
      '保险授信': { state: 'pending', completed: false }
    },
    createdAt: new Date('2026-04-10 10:00'),
    updatedAt: new Date('2026-04-15 10:00')
  },
  {
    sourceProductId: null,
    assetName: '零售电商-用户行为分析',
    assetId: 'P20240005',
    category: '商业数据',
    dataSize: '1500万条',
    status: SODA_STATUS.FINANCE_READY,
    ratingLevel: 'BBB',
    ratingScore: 70,
    ratingAgency: '联合资信',
    ratingResult: '可进行金融化应用',
    financeStates: {
      '入表管理': { state: 'pending', completed: false },
      '质押融资': { state: 'processing', completed: false },
      '信托服务': { state: 'pending', completed: false },
      '保险授信': { state: 'completed', completed: true }
    },
    createdAt: new Date('2026-04-08 10:00'),
    updatedAt: new Date('2026-04-18 10:00')
  }
]
