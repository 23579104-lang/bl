<template>
  <div class="home-view">
    <!-- 欢迎卡片 + 企业信息 -->
    <div class="grid grid-cols-3 gap-6 mb-6">
      <!-- 欢迎卡片 -->
      <div class="col-span-2 bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-white">
        <h2 class="text-2xl font-bold mb-2">欢迎使用 TDS 数据可信计算平台</h2>
        <p class="text-primary-100">安全、可信、高效的数据计算与共享服务</p>
      </div>
      <!-- 企业信息卡片 -->
      <div class="bg-white rounded-2xl p-6 shadow-sm border border-surface-200">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
            <svg class="w-6 h-6 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
          </div>
          <div>
            <h3 class="font-semibold text-surface-900">腾讯云计算</h3>
            <p class="text-sm text-surface-500">企业认证</p>
          </div>
        </div>
        <div class="space-y-2 text-sm">
          <div class="flex justify-between">
            <span class="text-surface-500">节点数</span>
            <span class="font-medium text-surface-900">3 个</span>
          </div>
          <div class="flex justify-between">
            <span class="text-surface-500">可信等级</span>
            <span class="font-medium text-green-600">L3 级</span>
          </div>
          <div class="flex justify-between">
            <span class="text-surface-500">服务到期</span>
            <span class="font-medium text-surface-900">2025-12-31</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-4 gap-4 mb-6">
      <div class="bg-white rounded-xl p-6 shadow-sm border border-surface-100">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
            <svg class="w-6 h-6 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6z"/></svg>
          </div>
          <div>
            <p class="text-2xl font-bold text-surface-900">12</p>
            <p class="text-sm text-surface-500">数据总量</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-6 shadow-sm border border-surface-100">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
            <svg class="w-6 h-6 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div>
            <p class="text-2xl font-bold text-surface-900">8</p>
            <p class="text-sm text-surface-500">可信任务</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-6 shadow-sm border border-surface-100">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
            <svg class="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
          </div>
          <div>
            <p class="text-2xl font-bold text-surface-900">5</p>
            <p class="text-sm text-surface-500">合作节点</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-6 shadow-sm border border-surface-100">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
            <svg class="w-6 h-6 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div>
            <p class="text-2xl font-bold text-surface-900">3</p>
            <p class="text-sm text-surface-500">运行中任务</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近任务 -->
    <div class="bg-white rounded-xl shadow-sm border border-surface-100 p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-surface-900">最近任务</h3>
        <button class="text-sm text-primary-600 hover:text-primary-700">查看全部</button>
      </div>
      <div class="space-y-3">
        <div v-for="task in recentTasks" :key="task.id" class="flex items-center justify-between p-4 rounded-lg bg-surface-50 hover:bg-surface-100 transition-colors">
          <div class="flex items-center gap-3">
            <div :class="['w-10 h-10 rounded-lg flex items-center justify-center', task.iconBg]">
              <svg :class="['w-5 h-5', task.iconColor]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div>
              <p class="font-medium text-surface-900">{{ task.name }}</p>
              <p class="text-sm text-surface-500">{{ task.time }}</p>
            </div>
          </div>
          <span :class="['px-3 py-1 rounded-full text-xs font-medium', task.statusClass]">{{ task.status }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const recentTasks = [
  { id: 1, name: '医疗数据分析', time: '2024-01-15 14:30', status: '运行中', statusClass: 'bg-green-100 text-green-700', iconBg: 'bg-primary-100', iconColor: 'text-primary-600' },
  { id: 2, name: '金融风控模型训练', time: '2024-01-15 10:20', status: '已完成', statusClass: 'bg-blue-100 text-blue-700', iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { id: 3, name: '用户画像聚类', time: '2024-01-14 16:45', status: '已完成', statusClass: 'bg-blue-100 text-blue-700', iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
  { id: 4, name: '跨机构数据比对', time: '2024-01-14 09:00', status: '已失败', statusClass: 'bg-red-100 text-red-700', iconBg: 'bg-red-100', iconColor: 'text-red-600' }
]
</script>
