/**
 * TDS 数据计算中心种子数据
 * 包含5条预设可信计算任务
 */
import { COMPUTE_TASK_STATUS } from '../enums/computeEnums.js'

/**
 * 可信计算任务种子数据
 */
export const computeTasksSeed = [
  {
    name: '跨域数据融合分析',
    status: '运行中',
    statusType: COMPUTE_TASK_STATUS.RUNNING,
    computeType: '能源电力',
    algorithm: '联邦学习',
    engine: '联邦学习 FL',
    node: '华东0324节点',
    contract: 'TDS-Default-v2.1',
    progress: 67,
    icon: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>',
    iconBg: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
    assets: ['电力消费数据', '用户行为分析数据', '交通流量数据'],
    selectedAssetIds: ['A001', 'A002', 'A005'],
    logs: [
      { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发，计算任务 Task-20260420001 已初始化' },
      { time: '14:30:05', type: 'warn', message: '进度加载指令 Load-001 返回"无动态数据反馈"，标记进度加载异常（Err-001），自动重试 1/3' },
      { time: '14:30:08', type: 'warn', message: '进度加载第2次重试仍无反馈（2/3），累计异常2次，中间结果 Mid-002 正常，加密运算持续执行' },
      { time: '14:30:11', type: 'warn', message: '进度加载第3次重试失败（3/3），终止重试，异常备案 Record-001，间接统计完成率 65%' },
      { time: '14:30:20', type: 'info', message: '运算收尾阶段，中间结果 Mid-005 汇总中，间接统计完成率 95%，进度加载异常未影响主流程' }
    ],
    errorMsg: '',
    tokenMintTime: '',
    scenarioType: 'warn',
    simulationPhase: 0,
    createdAt: new Date('2026-04-20 14:30'),
    updatedAt: new Date('2026-04-21 10:00')
  },
  {
    name: '用户画像模型训练',
    status: '已完成',
    statusType: COMPUTE_TASK_STATUS.DONE,
    computeType: '医疗健康',
    algorithm: '联合建模',
    engine: '联邦学习 FL',
    node: '华东0324节点',
    contract: 'TDS-Secure-v1.8',
    progress: 100,
    icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    assets: ['用户行为分析数据', '医疗健康档案数据'],
    selectedAssetIds: ['A002', 'A004'],
    logs: [
      { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发，计算任务 Task-20260420002 已初始化' },
      { time: '14:30:05', type: 'info', message: '进度加载指令 Load-001 首次成功获取数据，当前进度 ~10%，中间结果 Mid-001 已生成' },
      { time: '14:30:08', type: 'info', message: '多方安全计算执行中，当前步骤 Step-002，中间结果 Mid-002，进度 ~30%' },
      { time: '14:30:11', type: 'info', message: '中间结果交互正常，Mid-003 已生成，进度 ~50%，CPU 42%/内存 48%' },
      { time: '14:30:20', type: 'info', message: '运算接近完成，Mid-004 已生成，进度 ~85%，CPU 48%/内存 52%' },
      { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载全程正常' },
      { time: '14:30:26', type: 'success', message: '计算结果已铸造成数据通证，通证ID：Token-Res-002' }
    ],
    errorMsg: '',
    tokenMintTime: '2026-04-19 13:25',
    scenarioType: 'normal',
    simulationPhase: 2,
    createdAt: new Date('2026-04-19 09:00'),
    updatedAt: new Date('2026-04-19 13:30')
  },
  {
    name: '能源消耗联合统计',
    status: '失败',
    statusType: COMPUTE_TASK_STATUS.FAILED,
    computeType: '能源电力',
    algorithm: '联合统计',
    engine: 'TEE 可信执行环境',
    node: '华东0324节点',
    contract: 'TDS-Default-v2.1',
    progress: 45,
    icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    iconBg: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
    assets: ['电力消费数据', '天气气象数据'],
    selectedAssetIds: ['A001', 'B002'],
    logs: [
      { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发，计算任务 Task-20260418001 已初始化' },
      { time: '14:30:05', type: 'info', message: '计算环境初始化完成，开始运算，中间结果 Mid-001 已生成，进度 ~15%' },
      { time: '14:30:08', type: 'error', message: '检测到计算节点异常：Node-20260418002 连接超时（Err-002），CPU 40%/内存 45%' },
      { time: '14:30:11', type: 'warn', message: '自动重试 1/3：尝试重新建立节点连接，间隔 3 秒' },
      { time: '14:30:14', type: 'info', message: '节点连接恢复，继续计算，中间结果 Mid-002 已生成，进度 ~35%' },
      { time: '14:30:18', type: 'error', message: '二次异常：中间结果校验失败，哈希不匹配（Err-003），可能存在数据篡改风险' },
      { time: '14:30:21', type: 'error', message: '第2次重试失败（2/3）：重新传输数据并校验，仍然失败' },
      { time: '14:30:24', type: 'error', message: '第3次重试失败（3/3）：判定为不可恢复错误，异常备案 Record-002' },
      { time: '14:30:25', type: 'error', message: '计算失败，任务终止，通证未铸造，他人资产调用次数已消耗' }
    ],
    errorMsg: '中间结果校验失败：哈希不匹配（Err-003），节点 Node-20260418002 连接超时后恢复但数据完整性校验未通过，重试3次均失败，任务终止（备案ID：Record-002）',
    tokenMintTime: '',
    scenarioType: 'failed',
    simulationPhase: 2,
    createdAt: new Date('2026-04-18 16:45'),
    updatedAt: new Date('2026-04-18 16:46')
  },
  {
    name: '能源消耗预测',
    status: '运行中',
    statusType: COMPUTE_TASK_STATUS.RUNNING,
    computeType: '能源电力',
    algorithm: '时序预测',
    engine: '联邦学习 FL',
    node: '华南0325节点',
    contract: 'TDS-Default-v2.1',
    progress: 34,
    icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    iconBg: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    assets: ['电力消费数据', '天气气象数据'],
    selectedAssetIds: ['A001', 'B002'],
    logs: [
      { time: '10:00:00', type: 'info', message: '加密计算启动，时序预测任务 Task-20260425001 已初始化' },
      { time: '10:00:05', type: 'info', message: '时间序列数据加载完成，当前进度 ~10%' },
      { time: '10:00:10', type: 'info', message: '时序特征提取中，当前步骤 Step-002，进度 ~30%' },
      { time: '10:00:15', type: 'info', message: '预测模型训练中，进度 ~50%，CPU 42%/内存 48%' }
    ],
    errorMsg: '',
    tokenMintTime: '',
    scenarioType: 'normal',
    simulationPhase: 1,
    createdAt: new Date('2026-04-25 10:00'),
    updatedAt: new Date('2026-04-25 10:15')
  },
  {
    name: '跨域数据融合分析（异常归档）',
    status: '已完成',
    statusType: COMPUTE_TASK_STATUS.DONE,
    computeType: '能源电力',
    algorithm: '联邦学习',
    engine: '联邦学习 FL',
    node: '华东0324节点',
    contract: 'TDS-Default-v2.1',
    progress: 100,
    icon: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>',
    iconBg: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
    assets: ['电力消费数据', '用户行为分析数据', '天气气象数据'],
    selectedAssetIds: ['A001', 'A002', 'B002'],
    logs: [
      { time: '14:30:00', type: 'info', message: '加密计算启动，进度加载指令触发，计算任务 Task-20260420003 已初始化' },
      { time: '14:30:05', type: 'warn', message: '进度加载指令 Load-001 返回"无动态数据反馈"，标记进度加载异常（Err-001），自动重试 1/3' },
      { time: '14:30:08', type: 'warn', message: '进度加载第2次重试仍无反馈（2/3），累计异常2次，中间结果 Mid-002 正常，加密运算持续执行' },
      { time: '14:30:11', type: 'warn', message: '进度加载第3次重试失败（3/3），终止重试，异常备案 Record-001，间接统计完成率 65%' },
      { time: '14:30:20', type: 'info', message: '运算收尾阶段，中间结果 Mid-005 汇总中，间接统计完成率 95%，进度加载异常未影响主流程' },
      { time: '14:30:25', type: 'success', message: '加密计算完成，结果标识 Res-001，耗时 25.555 秒，进度加载全程正常' },
      { time: '14:30:26', type: 'success', message: '计算结果已铸造成数据通证，通证ID：Token-Res-003' },
      { time: '14:30:27', type: 'warn', message: '异常日志已同步推送至资产链管中心存档，备案ID：Record-001，用于后续故障排查' }
    ],
    errorMsg: '',
    tokenMintTime: '2026-04-20 14:31',
    scenarioType: 'warn',
    simulationPhase: 2,
    createdAt: new Date('2026-04-20 14:30'),
    updatedAt: new Date('2026-04-20 14:32')
  }
]
