/**
 * BORA 资产链管中心种子数据
 * 包含12条预设数据资产及处理步骤
 */
import { ASSET_STATUS, PROCESS_STAGE, PROCESS_STATE } from '../enums/assetEnums.js'

/**
 * BORA 资产种子数据
 */
export const boraAssetsSeed = [
  {
    assetId: '10000001',
    name: '矿区地层结构数据',
    type: '结构化数据',
    importType: 'file',
    provider: '华东能源集团',
    size: '2.5GB',
    sensitivity: '高',
    status: ASSET_STATUS.ACTIVE,
    stage: PROCESS_STAGE.TOKENIZATION,
    category: '地质数据',
    fields: 128,
    rows: 258000,
    updateCycle: '每日',
    description: '包含矿区地质构造、断层分布、岩层厚度等结构化测量数据',
    qualityScore: 92,
    isUserCreated: false,
    createdAt: new Date('2026-04-07 10:30:00'),
    updatedAt: new Date('2026-04-08 09:00:00')
  },
  {
    assetId: '10000002',
    name: '金融风控数据集',
    type: '结构化数据',
    importType: 'database',
    provider: '某商业银行',
    size: '5.8GB',
    sensitivity: '极高',
    status: ASSET_STATUS.APPROVED,
    stage: PROCESS_STAGE.BLOCKCHAIN,
    category: '金融数据',
    fields: 512,
    rows: 2568000,
    updateCycle: '每日',
    description: '银行信贷记录、交易流水、信用评分等金融风控核心数据',
    qualityScore: 95,
    dbType: 'MySQL',
    isUserCreated: false,
    createdAt: new Date('2026-04-06 09:15:00'),
    updatedAt: new Date('2026-04-07 10:00:00')
  },
  {
    assetId: '10000003',
    name: '医疗病历数据库',
    type: '结构化数据',
    importType: 'database',
    provider: '某三甲医院',
    size: '12.3GB',
    sensitivity: '极高',
    status: ASSET_STATUS.ACTIVE,
    stage: PROCESS_STAGE.BLOCKCHAIN,
    category: '医疗数据',
    fields: 384,
    rows: 1850000,
    updateCycle: '实时',
    description: '患者就诊记录、检验报告、处方信息等医疗健康数据',
    qualityScore: 98,
    dbType: 'Oracle',
    isUserCreated: false,
    createdAt: new Date('2026-04-05 08:00:00'),
    updatedAt: new Date('2026-04-06 09:00:00')
  },
  {
    assetId: '10000004',
    name: '气象数据服务',
    type: 'API数据',
    importType: 'api',
    provider: '国家气象局',
    size: '1.8GB',
    sensitivity: '低',
    status: ASSET_STATUS.APPROVED,
    stage: PROCESS_STAGE.DESENSITIZATION,
    category: '气象数据',
    fields: 48,
    rows: 856000,
    updateCycle: '每小时',
    description: '全国气象站实时监测数据、天气预报、空气质量指数等',
    qualityScore: 96,
    apiEndpoint: 'https://api.weather.gov.cn/v1',
    apiMethod: 'GET',
    isUserCreated: false,
    createdAt: new Date('2026-04-04 10:00:00'),
    updatedAt: new Date('2026-04-05 09:00:00')
  },
  {
    assetId: '10000005',
    name: '物流追踪数据',
    type: '结构化数据',
    importType: 'database',
    provider: '某快递公司',
    size: '3.2GB',
    sensitivity: '低',
    status: ASSET_STATUS.APPROVED,
    stage: PROCESS_STAGE.BLOCKCHAIN,
    category: '物流数据',
    fields: 64,
    rows: 15800000,
    updateCycle: '实时',
    description: '快递揽收、运输、派送全链路追踪数据',
    qualityScore: 99,
    dbType: 'PostgreSQL',
    isUserCreated: false,
    createdAt: new Date('2026-04-09 07:00:00'),
    updatedAt: new Date('2026-04-09 07:30:00')
  },
  {
    assetId: '10000006',
    name: '智能制造设备数据',
    type: 'IoT数据',
    importType: 'iot',
    provider: '某制造企业',
    size: '45.2GB',
    sensitivity: '高',
    status: ASSET_STATUS.APPROVED,
    stage: PROCESS_STAGE.GOVERNANCE,
    category: '制造数据',
    fields: 256,
    rows: 358000000,
    updateCycle: '秒级',
    description: '生产线设备运行状态、工艺参数、质量检测数据等',
    qualityScore: 93,
    iotProtocol: 'OPC-UA',
    iotEndpoint: 'opc.tcp://factory.local:4840',
    iotTopic: '/devices/+/telemetry',
    isUserCreated: false,
    createdAt: new Date('2026-04-09 14:00:00'),
    updatedAt: new Date('2026-04-09 15:00:00')
  },
  {
    assetId: '10000007',
    name: '财务报表数据集',
    type: '结构化数据',
    importType: 'file',
    provider: '某会计师事务所',
    size: '856MB',
    sensitivity: '极高',
    status: ASSET_STATUS.ACTIVE,
    stage: PROCESS_STAGE.BLOCKCHAIN,
    category: '财务数据',
    fields: 256,
    rows: 12500,
    updateCycle: '季度',
    description: '包含企业年度财务报表、资产负债表、利润表等敏感财务数据',
    qualityScore: 88,
    isUserCreated: false,
    createdAt: new Date('2026-04-05 08:00:00'),
    updatedAt: new Date('2026-04-06 10:00:00')
  },
  {
    assetId: '10000008',
    name: '能源消耗监测',
    type: 'IoT数据',
    importType: 'iot',
    provider: '某电力公司',
    size: '28.5GB',
    sensitivity: '中',
    status: ASSET_STATUS.APPROVED,
    stage: PROCESS_STAGE.DESENSITIZATION,
    category: '能源数据',
    fields: 32,
    rows: 156800000,
    updateCycle: '5分钟',
    description: '工业用户用电实时监测数据、负荷曲线、能耗分析等',
    qualityScore: 89,
    iotProtocol: 'MQTT',
    iotEndpoint: 'tcp://iot.energy.com:1883',
    iotTopic: '/energy/consumption/#',
    isUserCreated: false,
    createdAt: new Date('2026-04-06 16:00:00'),
    updatedAt: new Date('2026-04-07 09:00:00')
  },
  {
    assetId: '10000009',
    name: '企业工商信息',
    type: 'API数据',
    importType: 'api',
    provider: '工商数据中心',
    size: '2.1GB',
    sensitivity: '中',
    status: ASSET_STATUS.PENDING,
    stage: PROCESS_STAGE.REGISTRATION,
    category: '企业数据',
    fields: 128,
    rows: 45000000,
    updateCycle: '每日',
    description: '全国企业工商注册信息、股东穿透、股权结构等',
    qualityScore: 91,
    apiEndpoint: 'https://api.gsxt.gov.cn/query',
    apiMethod: 'GET',
    isUserCreated: false,
    createdAt: new Date('2026-04-10 08:30:00'),
    updatedAt: new Date('2026-04-10 09:00:00')
  },
  {
    assetId: '10000010',
    name: '车联网数据流',
    type: 'IoT数据',
    importType: 'iot',
    provider: '某车企',
    size: '156GB',
    sensitivity: '极高',
    status: ASSET_STATUS.PENDING,
    stage: PROCESS_STAGE.REGISTRATION,
    category: '交通数据',
    fields: 512,
    rows: 2580000000,
    updateCycle: '实时',
    description: '车辆实时定位、行驶轨迹、驾驶行为分析等车联网数据',
    qualityScore: 82,
    iotProtocol: 'MQTT',
    iotEndpoint: 'tcp://connected.car.com:8883',
    iotTopic: '/vehicle/+/telemetry',
    isUserCreated: false,
    createdAt: new Date('2026-04-10 10:00:00'),
    updatedAt: new Date('2026-04-10 10:00:00')
  },
  {
    assetId: '10000011',
    name: '电力市场交易API',
    type: 'API数据',
    importType: 'api',
    provider: '电力交易中心',
    size: '520MB',
    sensitivity: '中',
    status: ASSET_STATUS.ACTIVE,
    stage: PROCESS_STAGE.TOKENIZATION,
    category: '能源数据',
    fields: 96,
    rows: 258000,
    updateCycle: '15分钟',
    description: '电力现货市场出清价格、交易申报、结算数据等',
    qualityScore: 94,
    apiEndpoint: 'https://api.electricity-market.com/v2',
    apiMethod: 'POST',
    isUserCreated: false,
    createdAt: new Date('2026-04-06 09:00:00'),
    updatedAt: new Date('2026-04-07 16:00:00')
  },
  {
    assetId: '10000012',
    name: '客户影像档案',
    type: '非结构化数据',
    importType: 'file',
    provider: '某电信运营商',
    size: '15.8GB',
    sensitivity: '极高',
    status: ASSET_STATUS.APPROVED,
    stage: PROCESS_STAGE.GOVERNANCE,
    category: '影像数据',
    fields: 3,
    rows: 125000,
    updateCycle: '实时',
    description: '包含客户身份证照片、签名影像、业务办理录像等非结构化数据',
    qualityScore: 75,
    isUserCreated: false,
    createdAt: new Date('2026-04-09 11:00:00'),
    updatedAt: new Date('2026-04-09 14:00:00')
  }
]

/**
 * 生成处理步骤种子数据
 * @param {Array} assetIds - 资产ID数组（按插入顺序）
 * @returns {Array} 处理步骤数组
 */
export function generateProcessingStepsSeed(assetIds) {
  const stepsConfig = [
    // 资产1 - 全部完成(5/5) - 数据通证阶段
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-07 10:30'), completedAt: new Date('2026-04-07 15:30') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-07 15:30'), completedAt: new Date('2026-04-07 16:20') },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-07 16:20'), completedAt: new Date('2026-04-07 17:00') },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-07 17:00'), completedAt: new Date('2026-04-08 08:00') },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-08 08:00'), completedAt: new Date('2026-04-08 09:00') }
    ],
    // 资产2 - 待通证化(4/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 09:15'), completedAt: new Date('2026-04-06 10:00') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 10:00'), completedAt: new Date('2026-04-06 11:30') },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 11:30'), completedAt: new Date('2026-04-06 16:00') },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 16:00'), completedAt: new Date('2026-04-07 10:00') },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产3 - 待上链(3/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-05 08:00'), completedAt: new Date('2026-04-05 09:00') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-05 09:00'), completedAt: new Date('2026-04-05 12:00') },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-05 12:00'), completedAt: new Date('2026-04-05 18:00') },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产4 - 待脱敏(2/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-04 10:00'), completedAt: new Date('2026-04-04 10:30') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-04 10:30'), completedAt: new Date('2026-04-04 11:00') },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产5 - 待上链(3/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-09 07:00'), completedAt: new Date('2026-04-09 07:30') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-09 07:30'), completedAt: new Date('2026-04-09 08:00') },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-09 08:00'), completedAt: new Date('2026-04-09 09:00') },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产6 - 待脱敏(1/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-09 14:00'), completedAt: new Date('2026-04-09 15:00') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产7 - 待上链(3/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-05 08:00'), completedAt: new Date('2026-04-05 09:00') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-05 09:00'), completedAt: new Date('2026-04-05 12:00') },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-05 12:00'), completedAt: new Date('2026-04-05 18:00') },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产8 - 待脱敏(2/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 16:00'), completedAt: new Date('2026-04-06 17:00') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 17:00'), completedAt: new Date('2026-04-07 09:00') },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产9 - 待治理(0/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-10 08:30'), completedAt: new Date('2026-04-10 09:00') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产10 - 待治理(0/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-10 10:00'), completedAt: new Date('2026-04-10 11:00') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产11 - 待通证化(4/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 09:00'), completedAt: new Date('2026-04-06 10:00') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 10:00'), completedAt: new Date('2026-04-06 12:00') },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 12:00'), completedAt: new Date('2026-04-06 18:00') },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-06 18:00'), completedAt: new Date('2026-04-07 14:00') },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ],
    // 资产12 - 待治理(1/5)
    [
      { stepType: PROCESS_STAGE.REGISTRATION, state: PROCESS_STATE.COMPLETED, progress: 100, startedAt: new Date('2026-04-09 11:00'), completedAt: new Date('2026-04-09 14:00') },
      { stepType: PROCESS_STAGE.GOVERNANCE, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.DESENSITIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.BLOCKCHAIN, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null },
      { stepType: PROCESS_STAGE.TOKENIZATION, state: PROCESS_STATE.PENDING, progress: 0, startedAt: null, completedAt: null }
    ]
  ]

  const result = []
  assetIds.forEach((assetId, index) => {
    if (stepsConfig[index]) {
      stepsConfig[index].forEach(step => {
        result.push({ assetId, ...step })
      })
    }
  })
  return result
}

/**
 * BORA 操作日志种子数据
 */
export const boraOperationLogsSeed = [
  { userId: '系统管理员', action: 'governance', module: '数据治理', details: { action: '完成数据质量检测', time: '2026-04-07 15:30' }, createdAt: new Date('2026-04-07 15:30') },
  { userId: '数据安全员', action: 'governance', module: '数据治理', details: { action: '执行敏感字段脱敏', time: '2026-04-07 16:20' }, createdAt: new Date('2026-04-07 16:20') },
  { userId: '合规审核员', action: 'governance', module: '数据治理', details: { action: '脱敏质量审查通过', time: '2026-04-07 17:00' }, createdAt: new Date('2026-04-07 17:00') },
  { userId: '区块链服务', action: 'governance', module: '数据治理', details: { action: '链上存证写入成功', time: '2026-04-07 18:00' }, createdAt: new Date('2026-04-07 18:00') },
  { userId: '系统管理员', action: 'governance', module: '数据治理', details: { action: '数据库连接成功', time: '2026-04-06 10:00' }, createdAt: new Date('2026-04-06 10:00') },
  { userId: '数据同步服务', action: 'governance', module: '数据治理', details: { action: '完成全量数据同步', time: '2026-04-06 11:30' }, createdAt: new Date('2026-04-06 11:30') },
  { userId: '隐私计算引擎', action: 'governance', module: '数据治理', details: { action: '执行差分隐私脱敏', time: '2026-04-06 14:00' }, createdAt: new Date('2026-04-06 14:00') },
  { userId: '安全审核员', action: 'governance', module: '数据治理', details: { action: '脱敏效果验证通过', time: '2026-04-06 16:00' }, createdAt: new Date('2026-04-06 16:00') },
  { userId: '区块链服务', action: 'governance', module: '数据治理', details: { action: '链上存证写入成功', time: '2026-04-07 10:00' }, createdAt: new Date('2026-04-07 10:00') }
]

/**
 * BORA 审计日志种子数据
 */
export const boraAuditLogsSeed = [
  { operator: 'admin', operation: 'asset_create', result: 'success', riskLevel: 'low', details: { name: '矿区地层结构数据' }, createdAt: new Date('2026-04-07 10:30') },
  { operator: 'admin', operation: 'asset_create', result: 'success', riskLevel: 'medium', details: { name: '金融风控数据集' }, createdAt: new Date('2026-04-06 09:15') },
  { operator: 'system', operation: 'desensitization_complete', result: 'success', riskLevel: 'low', details: { recordsProcessed: 258000 }, createdAt: new Date('2026-04-07 17:00') },
  { operator: 'system', operation: 'desensitization_complete', result: 'success', riskLevel: 'low', details: { recordsProcessed: 1850000 }, createdAt: new Date('2026-04-05 18:00') },
  { operator: 'system', operation: 'desensitization_complete', result: 'success', riskLevel: 'low', details: { recordsProcessed: 15800000 }, createdAt: new Date('2026-04-09 09:00') },
  { operator: 'admin', operation: 'asset_create', result: 'success', riskLevel: 'medium', details: { name: '电力市场交易API' }, createdAt: new Date('2026-04-06 09:00') }
]
