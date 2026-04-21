import { createRouter, createWebHashHistory } from 'vue-router'

// 动态导入容错：chunk加载失败时自动刷新页面清除缓存
const lazyLoad = (importFn) => () => importFn().catch((err) => {
  console.error('[路由懒加载失败]', err)
  // 刷新页面以加载最新资源
  window.location.reload()
})

// ========== 工作台与系统模块 ==========
import DashboardView from '../views/workspace/DashboardView.vue'
import BlockchainView from '../views/workspace/BlockchainView.vue'
import MonitorView from '../views/workspace/MonitorView.vue'
import BillingView from '../views/workspace/BillingView.vue'
import SystemView from '../views/workspace/SystemView.vue'
import ComputeView from '../views/workspace/ComputeView.vue'
import TaskDetailView from '../views/workspace/TaskDetailView.vue'
import MyDataView from '../views/workspace/MyDataView.vue'
import MarketplaceView from '../views/workspace/MarketplaceView.vue'

// ========== BORA资产链管中心模块视图 ==========
import DataCenterView from '../views/bora/DataCenterView.vue'
import DataCenterDatavView from '../views/bora/DataCenterDatavView.vue'
import DataImportView from '../views/bora/DataImportView.vue'
import DataGovernanceView from '../views/bora/DataGovernanceView.vue'
import DesensitizeCenterView from '../views/bora/DesensitizeCenterView.vue'
import DestructionCenterView from '../views/bora/DestructionCenterView.vue'
import ComplianceAuditView from '../views/bora/ComplianceAuditView.vue'
import AssetDetailView from '../views/bora/AssetDetailView.vue'

const routes = [
  { path: '/', redirect: '/dashboard' },

  // ========== 工作台与系统 ==========
  { path: '/dashboard', name: 'Dashboard', component: DashboardView },
  { path: '/data', name: 'DataCenter', component: DataCenterView },
  { path: '/compute', name: 'Compute', component: ComputeView },
  { path: '/task/:id', name: 'TaskDetail', component: TaskDetailView },
  { path: '/blockchain', name: 'Blockchain', component: BlockchainView },
  { path: '/monitor', name: 'Monitor', component: MonitorView },
  { path: '/billing', name: 'Billing', component: BillingView },
  { path: '/system', name: 'System', component: SystemView },
  { path: '/my-data', name: 'MyData', component: MyDataView },
  { path: '/marketplace', name: 'Marketplace', component: MarketplaceView },

  // ========== BORA资产链管中心完整路由 ==========
  {
    path: '/data-asset',
    name: 'DataAsset',
    redirect: '/data-asset/center',
    children: [
      {
        path: 'center',
        name: 'DataAssetCenter',
        component: DataCenterView,
        meta: { title: '资产总览' }
      },
      {
        path: 'datav',
        name: 'DataAssetDatav',
        component: DataCenterDatavView,
        meta: { title: '数据可视化大屏' }
      },
      {
        path: 'import',
        name: 'DataImport',
        component: DataImportView,
        meta: { title: '数据接入' }
      },
      {
        path: 'governance',
        name: 'DataGovernance',
        component: DataGovernanceView,
        meta: { title: '数据治理' }
      },
      {
        path: 'desensitize',
        name: 'DataDesensitize',
        component: DesensitizeCenterView,
        meta: { title: '数据脱敏' }
      },
      {
        path: 'lifecycle',
        name: 'DataLifecycle',
        component: DestructionCenterView,
        meta: { title: '生命周期管理' }
      },
      {
        path: 'compliance',
        name: 'ComplianceAudit',
        component: ComplianceAuditView,
        meta: { title: '合规审计' }
      }
    ]
  },
  // ========== BORA资产链管中心模块 END ==========

  // ========== 资产详情页 ==========
  { path: '/data-asset/detail/:id', name: 'AssetDetail', component: AssetDetailView, meta: { title: '资产详情' } },

  // ========== PODA资产权证中心 ==========
  { path: '/asset-trading', name: 'AssetTrading', component: lazyLoad(() => import('../views/poda/AssetTradingView.vue')), meta: { title: 'PODA资产权证中心' } },
  { path: '/asset-trading/detail/:id', name: 'TradingProductDetail', component: lazyLoad(() => import('../views/poda/TradingProductDetailView.vue')), meta: { title: '交易产品详情' } },

  // ========== SODA资产金融中心 ==========
  { path: '/asset-finance', name: 'AssetFinance', component: lazyLoad(() => import('../views/soda/AssetFinanceView.vue')), meta: { title: 'SODA资产金融中心' } },
  { path: '/asset-finance/detail/:id', name: 'FinanceProductDetail', component: lazyLoad(() => import('../views/soda/FinanceProductDetailView.vue')), meta: { title: '金融资产详情' } },

  // ========== 数据资产可信授权 ==========
  { path: '/data-auth', name: 'DataAuth', component: lazyLoad(() => import('../views/auth/DataAuthView.vue')), meta: { title: '数据资产可信授权' } },

  // ========== TDS数据计算中心 ==========
  {
    path: '/data-compute-center',
    name: 'DataComputeCenter',
    redirect: '/data-compute-center/product-market',
    component: lazyLoad(() => import('../views/tds/DataComputeCenterLayout.vue')),
    meta: { title: 'TDS数据计算中心' },
    children: [
      {
        path: 'product-market',
        name: 'DataProductMarket',
        component: lazyLoad(() => import('../views/tds/DataProductMarketView.vue')),
        meta: { title: '数据产品市场' }
      },
      {
        path: 'compute',
        name: 'TrustedCompute',
        component: lazyLoad(() => import('../views/tds/DataComputeCenterView.vue')),
        meta: { title: '可信计算中心' }
      },
      {
        path: 'asset-manage',
        name: 'DataAssetManage',
        component: lazyLoad(() => import('../views/tds/DataAssetManageView.vue')),
        meta: { title: '数据资产管理' }
      },
      {
        path: 'product-market/detail/:id',
        name: 'DataProductDetail',
        component: lazyLoad(() => import('../views/tds/DataProductDetailView.vue')),
        meta: { title: '数据产品详情' }
      },
      {
        path: 'compute/task/:id',
        name: 'ComputeTaskDetail',
        component: lazyLoad(() => import('../views/tds/ComputeTaskDetailView.vue')),
        meta: { title: '计算任务详情' }
      }
    ]
  },
  // ========== TDS数据计算中心 END ==========

  // 404
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
