<template>
  <div class="flex h-screen overflow-hidden bg-gray-50">
    <!-- 侧边导航栏 -->
    <aside class="w-56 bg-white border-r border-gray-200 flex flex-col">
      <!-- Logo区域 -->
      <div class="h-14 flex items-center gap-3 px-5 border-b border-gray-100">
        <img src="/images/logo.png" alt="智元数据" class="w-9 h-9 rounded-md object-contain">
        <span class="text-base font-bold text-gray-800">智元数据</span>
      </div>

      <!-- 导航菜单 -->
      <nav class="flex-1 py-3 px-0 space-y-1">
        <router-link to="/dashboard" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          <span>数字资产工作台</span>
        </router-link>
        <router-link to="/data-asset/center" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          <span>BORA资产链管中心</span>
        </router-link>
        <router-link to="/asset-trading" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <span>PODA资产权证中心</span>
        </router-link>
        <router-link to="/asset-finance" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          <span>SODA资产金融中心</span>
        </router-link>
        <div class="sidebar-group">
          <router-link to="/data-compute-center" class="sidebar-item" :class="{ active: isTdsActive }">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>
            <span>TDS数据计算中心</span>
          </router-link>
          <div class="sidebar-sub" v-if="isTdsActive">
            <router-link to="/data-compute-center/product-market" class="sidebar-sub-item" active-class="active">
              <span>数据产品市场</span>
            </router-link>
            <router-link to="/data-compute-center/compute" class="sidebar-sub-item" active-class="active">
              <span>可信计算中心</span>
            </router-link>
            <router-link to="/data-compute-center/asset-manage" class="sidebar-sub-item" active-class="active">
              <span>数据资产管理</span>
            </router-link>
          </div>
        </div>
        <!-- 数据大屏入口已隐藏 -->
        <!-- <router-link to="/data-asset/datav" class="sidebar-item datav-link" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="6" y1="8" x2="6" y2="8.01"/><line x1="10" y1="8" x2="10" y2="8.01"/><line x1="14" y1="8" x2="14" y2="8.01"/><line x1="18" y1="8" x2="18" y2="8.01"/></svg>
          <span>数据大屏</span>
          <span class="new-badge">NEW</span>
        </router-link> -->
        <router-link to="/data-auth" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <span>数据资产可信授权</span>
        </router-link>
        <!-- <router-link to="/compute" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          <span>隐私计算引擎</span>
        </router-link> -->
        <router-link to="/blockchain" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
          <span>Bisyn区块链存证</span>
        </router-link>
        <!-- <router-link to="/monitor" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          <span>任务监控</span>
        </router-link> -->
        <router-link to="/billing" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          <span>计费统计与管理</span>
        </router-link>
        <!-- <router-link to="/system" class="sidebar-item" active-class="active">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          <span>系统管理</span>
        </router-link> -->
      </nav>

      <!-- 底部用户信息 -->
      <div class="p-4 border-t border-gray-100">
        <div class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
          <div class="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">管</div>
          <div><p class="text-sm font-medium text-gray-800">管理员</p><p class="text-xs text-gray-500">华东能源集团</p></div>
        </div>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="flex-1 flex flex-col overflow-hidden">
      <header class="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
        <div class="flex items-center gap-4">
          <button v-if="isDetailPage" @click="goBack" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <h1 class="text-lg font-semibold text-gray-800">{{ currentTitle }}</h1>
        </div>
        <div class="flex items-center gap-3">
          <span class="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">3</span>
          <div class="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm">管</div>
        </div>
      </header>
      <div class="flex-1 overflow-y-auto p-6 bg-gray-50">
        <router-view />
      </div>
    </main>

<!-- 开发环境：数据库调试面板（安全懒加载，不影响主应用） -->
<Suspense>
  <template #default>
    <DebugPanelLazy v-if="isDev" />
  </template>
</Suspense>
  </div>
</template>

<script setup>
import { computed, ref, watch, defineAsyncComponent, provide } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// 开发环境下引入数据库调试面板（懒加载，避免 Dexie/DB 初始化异常导致主应用崩溃）
const isDev = ref(process.env.NODE_ENV === 'development')
const DebugPanelLazy = defineAsyncComponent(() =>
  import('./components/debug/DebugPanel.vue').catch((err) => {
    console.warn('[DebugPanel] 加载失败，不影响主应用运行:', err?.message || err)
    return { render: () => null }
  })
)

const route = useRoute()
const router = useRouter()

// 路由切换时清空动态标题，防止标题错乱
watch(() => route.path, () => {
  customPageTitle.value = ''
})

const isTaskDetail = computed(() => {
  return route.path.startsWith('/task/')
})

const isAssetDetail = computed(() => {
  return route.path.startsWith('/data-asset/detail/')
})

const isTradingDetail = computed(() => {
  return route.path.startsWith('/asset-trading/detail/')
})

const isFinanceDetail = computed(() => {
  return route.path.startsWith('/asset-finance/detail/')
})

const isTdsActive = computed(() => {
  return route.path.startsWith('/data-compute-center')
})

// 统一的详情页判断
const isDetailPage = computed(() => {
  return isTaskDetail.value || isAssetDetail.value || isTradingDetail.value || isFinanceDetail.value
    || route.path.startsWith('/data-compute-center/product-market/detail/')
})

// 子页面可通过此方法动态覆盖标题
const customPageTitle = ref('')

const setPageTitle = (title) => {
  customPageTitle.value = title
}

// 提供给子组件使用
provide('setPageTitle', setPageTitle)

const goBack = () => {
  if (isAssetDetail.value) {
    router.push('/data-asset/center')
  } else if (isTradingDetail.value) {
    router.push('/asset-trading')
  } else if (isFinanceDetail.value) {
    router.push('/asset-finance')
  } else if (isTaskDetail.value && route.path.startsWith('/data-compute-center')) {
    router.push('/data-compute-center/compute')
  } else if (route.path.startsWith('/data-compute-center/product-market/detail/')) {
    router.push('/data-compute-center/product-market')
  } else if (route.path.startsWith('/data-compute-center/compute/detail/')) {
    router.push('/data-compute-center/compute')
  } else if (route.path.startsWith('/data-compute-center/asset-manage/detail/')) {
    router.push('/data-compute-center/asset-manage')
  } else {
    router.push('/dashboard')
  }
}

const currentTitle = computed(() => {
  const titles = {
    '/dashboard': '工作台',
    '/data': 'BORA资产链管中心',
    '/auth': '数据资产可信授权',
    '/data-auth': '数据资产可信授权',
    '/compute': '隐私计算引擎',
    '/blockchain': '区块链存证',
    '/monitor': '任务监控',
    '/billing': '计费管理',
    '/system': '系统管理',
    '/data-asset/center': 'BORA资产链管中心',
    '/asset-trading': 'PODA资产权证中心',
    '/asset-finance': 'SODA资产金融中心',
    '/data-compute-center': 'TDS数据计算中心',
    '/data-compute-center/product-market': '数据产品市场',
    '/data-compute-center/compute': '可信计算中心',
    '/data-compute-center/asset-manage': '数据资产管理'
  }

  // 详情页：优先使用动态标题
  if (isAssetDetail.value) {
    return customPageTitle.value || '资产详情'
  }
  if (isTradingDetail.value) {
    return customPageTitle.value || '交易产品详情'
  }
  if (isFinanceDetail.value) {
    return customPageTitle.value || '金融产品详情'
  }
  if (route.path.startsWith('/data-compute-center/product-market/detail/')) {
    return customPageTitle.value || '数据产品详情'
  }
  if (route.path.startsWith('/data-compute-center/compute/detail/')) {
    return customPageTitle.value || '计算任务详情'
  }
  if (route.path.startsWith('/data-compute-center/asset-manage/detail/')) {
    return customPageTitle.value || '资产详情'
  }

  // 任务详情
  if (isTaskDetail.value) {
    return customPageTitle.value || '任务详情'
  }

  // BORA 资产链管中心子页面
  if (route.path.startsWith('/data-asset')) {
    return titles[route.path] || 'BORA资产链管中心'
  }

  // TDS 数据计算中心子页面
  if (isTdsActive.value) {
    return titles[route.path] || 'TDS数据计算中心'
  }

  return titles[route.path] || '数据可信计算平台'
})
</script>

<style scoped>
.sidebar-group {
  display: flex;
  flex-direction: column;
}

.sidebar-sub {
  display: flex;
  flex-direction: column;
  padding: 0px 16px;
  margin: 8px 0px;
  gap: 8px;
}

.sidebar-sub-item {
  display: flex;
  align-items: center;
  padding: 8px 32px;
  font-size: 14px;
  color: #6B7280;
  text-decoration: none;
  border-radius: 6px;
  transition: all 0.15s;
}

.sidebar-sub-item:hover {
  color: #374151;
  background: #F3F4F6;
}

.sidebar-sub-item.active {
  color: #3B82F6;
  background: #EFF6FF;
  font-weight: 500;
}

.sidebar-item.datav-link {
  color: #3B82F6;
  background: rgba(59, 130, 246, 0.08);
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.sidebar-item.datav-link:hover {
  background: rgba(59, 130, 246, 0.15);
}

.sidebar-item.datav-link.active {
  background: #3B82F6;
  color: white;
  border-color: #3B82F6;
}

.new-badge {
  margin-left: auto;
  padding: 2px 6px;
  font-size: 9px;
  font-weight: 700;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  color: white;
  border-radius: 4px;
  letter-spacing: 0.5px;
}
</style>
