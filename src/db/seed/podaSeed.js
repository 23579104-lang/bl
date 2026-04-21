/**
 * PODA 资产权证中心种子数据
 * 包含5条预设PODA产品
 */
import { PODA_STATUS } from '../enums/podaEnums.js'

/**
 * PODA 产品种子数据
 */
export const podaProductsSeed = [
  {
    name: '华东能源-电力消费数据产品',
    sourceAssetId: 1,
    tokenId: '#TK2024001',
    category: '能源数据',
    dataSize: '2.5GB',
    dataRows: '258000条',
    status: PODA_STATUS.LISTED,
    valuation: '估值 5000万',
    completedCert: 4,
    totalCert: 4,
    certItems: [
      { type: 'financial', label: '财务审计', status: 'completed' },
      { type: 'compliance', label: '合规审计', status: 'completed' },
      { type: 'security', label: '安全审计', status: 'completed' },
      { type: 'valuation', label: '价值评估', status: 'completed' }
    ],
    flowSteps: [
      { title: '资产登记', state: 'completed', progress: 100, time: '2026-04-07 15:30' },
      { title: '多方共证', state: 'completed', progress: 100, time: '2026-04-08 08:00' },
      { title: '资产挂牌', state: 'completed', progress: 100, time: '2026-04-08 09:00' }
    ],
    registerInfo: { registered: true, date: '2026-04-07' },
    sourceMeta: { assetName: '矿区地层结构数据', category: '地质数据' },
    createdAt: new Date('2026-04-07 10:30'),
    updatedAt: new Date('2026-04-08 09:00')
  },
  {
    name: '智慧城市-交通流量数据',
    sourceAssetId: 2,
    tokenId: '#TK2024002',
    category: '交通数据',
    dataSize: '5.8GB',
    dataRows: '15800000条',
    status: PODA_STATUS.CERTIFYING,
    valuation: '估值 8000万',
    completedCert: 2,
    totalCert: 4,
    certItems: [
      { type: 'financial', label: '财务审计', status: 'completed' },
      { type: 'compliance', label: '合规审计', status: 'completed' },
      { type: 'security', label: '安全审计', status: 'processing' },
      { type: 'valuation', label: '价值评估', status: 'pending' }
    ],
    flowSteps: [
      { title: '资产登记', state: 'completed', progress: 100, time: '2026-04-09 07:30' },
      { title: '多方共证', state: 'processing', progress: 50, time: null },
      { title: '资产挂牌', state: 'pending', progress: 0, time: null }
    ],
    registerInfo: { registered: true, date: '2026-04-09' },
    sourceMeta: { assetName: '物流追踪数据', category: '物流数据' },
    createdAt: new Date('2026-04-09 07:00'),
    updatedAt: new Date('2026-04-09 09:00')
  },
  {
    name: '医疗健康-患者画像数据',
    sourceAssetId: 3,
    tokenId: '#TK2024003',
    category: '医疗数据',
    dataSize: '12.3GB',
    dataRows: '1850000条',
    status: PODA_STATUS.REGISTERING,
    valuation: '估值 1.2亿',
    completedCert: 0,
    totalCert: 4,
    certItems: [],
    flowSteps: [
      { title: '资产登记', state: 'processing', progress: 50, time: null },
      { title: '多方共证', state: 'pending', progress: 0, time: null },
      { title: '资产挂牌', state: 'pending', progress: 0, time: null }
    ],
    registerInfo: null,
    sourceMeta: { assetName: '医疗病历数据库', category: '医疗数据' },
    createdAt: new Date('2026-04-05 08:00'),
    updatedAt: new Date('2026-04-06 09:00')
  },
  {
    name: '金融科技-消费信贷数据',
    sourceAssetId: 4,
    tokenId: '#TK2024004',
    category: '金融数据',
    dataSize: '45.2GB',
    dataRows: '2568000条',
    status: PODA_STATUS.UNREGISTERED,
    valuation: '估值 2亿',
    completedCert: 0,
    totalCert: 4,
    certItems: [],
    flowSteps: [
      { title: '资产登记', state: 'pending', progress: 0, time: null },
      { title: '多方共证', state: 'pending', progress: 0, time: null },
      { title: '资产挂牌', state: 'pending', progress: 0, time: null }
    ],
    registerInfo: null,
    sourceMeta: { assetName: '金融风控数据集', category: '金融数据' },
    createdAt: new Date('2026-04-06 09:15'),
    updatedAt: new Date('2026-04-06 09:15')
  },
  {
    name: '零售电商-用户行为分析',
    sourceAssetId: 5,
    tokenId: '#TK2024005',
    category: '商业数据',
    dataSize: '1.8GB',
    dataRows: '125000条',
    status: PODA_STATUS.CERTIFYING,
    valuation: '估值 3000万',
    completedCert: 1,
    totalCert: 4,
    certItems: [
      { type: 'financial', label: '财务审计', status: 'completed' },
      { type: 'compliance', label: '合规审计', status: 'pending' },
      { type: 'security', label: '安全审计', status: 'pending' },
      { type: 'valuation', label: '价值评估', status: 'pending' }
    ],
    flowSteps: [
      { title: '资产登记', state: 'completed', progress: 100, time: '2026-04-09 14:00' },
      { title: '多方共证', state: 'processing', progress: 25, time: null },
      { title: '资产挂牌', state: 'pending', progress: 0, time: null }
    ],
    registerInfo: { registered: true, date: '2026-04-09' },
    sourceMeta: { assetName: '客户影像档案', category: '影像数据' },
    createdAt: new Date('2026-04-09 11:00'),
    updatedAt: new Date('2026-04-09 14:00')
  }
]
