<template>
  <div class="monitor-view">
    <!-- 实时监控 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
      <h3 class="text-base font-semibold text-gray-800 mb-4">实时监控</h3>
      <div class="grid grid-cols-3">
        <div class="text-center py-6">
          <div class="text-4xl font-bold text-blue-600">36</div>
          <div class="text-sm text-gray-500 mt-2">进行中任务</div>
        </div>
        <div class="text-center py-6 border-l border-r border-gray-100">
          <div class="text-4xl font-bold text-green-600">24</div>
          <div class="text-sm text-gray-500 mt-2">在线节点</div>
        </div>
        <div class="text-center py-6">
          <div class="text-4xl font-bold text-red-600">2</div>
          <div class="text-sm text-gray-500 mt-2">异常告警</div>
        </div>
      </div>
    </div>

    <!-- 告警记录 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <h3 class="text-base font-semibold text-gray-800 mb-4">告警记录</h3>
      <table class="w-full">
        <thead>
          <tr class="bg-gray-50">
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">告警时间</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">告警类型</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">节点/任务</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">描述</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">状态</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in alerts" :key="item.id" class="border-b border-gray-100 hover:bg-gray-50">
            <td class="px-4 py-3 text-sm text-gray-600">{{ item.time }}</td>
            <td class="px-4 py-3">
              <span :class="['px-2 py-1 rounded-full text-xs font-medium', item.typeClass]">{{ item.type }}</span>
            </td>
            <td class="px-4 py-3 text-sm text-gray-800">{{ item.target }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ item.desc }}</td>
            <td class="px-4 py-3">
              <span :class="['px-2 py-1 rounded-full text-xs font-medium', item.statusClass]">{{ item.status }}</span>
            </td>
            <td class="px-4 py-3">
              <button class="px-3 py-1 text-sm text-blue-500 border border-blue-200 rounded hover:bg-blue-50 transition-colors">{{ item.action }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
const alerts = [
  { id: 1, time: '2026-04-07 15:30', type: '节点异常', typeClass: 'bg-red-100 text-red-700', target: '西南0327节点', desc: '节点连接超时', status: '处理中', statusClass: 'bg-yellow-100 text-yellow-700', action: '处理' },
  { id: 2, time: '2026-04-07 14:20', type: '权限异常', typeClass: 'bg-yellow-100 text-yellow-700', target: '某机构', desc: '超次数调用', status: '已恢复', statusClass: 'bg-green-100 text-green-700', action: '查看' }
]
</script>
