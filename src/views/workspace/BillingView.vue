<template>
  <div class="billing-view">
    <!-- 统计卡片 -->
    <div class="grid grid-cols-4 gap-4 mb-6">
      <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500 mb-2">本月费用</p>
        <p class="text-3xl font-bold text-gray-800">¥128,450</p>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500 mb-2">待结算</p>
        <p class="text-3xl font-bold text-yellow-600">¥23,800</p>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500 mb-2">已支付</p>
        <p class="text-3xl font-bold text-green-600">¥104,650</p>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500 mb-2">调用次数</p>
        <p class="text-3xl font-bold text-gray-800">1,256</p>
      </div>
    </div>

    <!-- 计费明细 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <h3 class="text-base font-semibold text-gray-800 mb-4">计费明细</h3>
      <table class="w-full">
        <thead>
          <tr class="bg-gray-50">
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">订单号</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">服务类型</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">数量</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">金额</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">状态</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in bills" :key="item.id" class="border-b border-gray-100 hover:bg-gray-50">
            <td class="px-4 py-3 text-sm text-gray-800 font-mono">{{ item.orderId }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ item.serviceType }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ item.quantity }}</td>
            <td class="px-4 py-3 text-sm font-medium text-gray-800">{{ item.amount }}</td>
            <td class="px-4 py-3">
              <span :class="['px-2 py-1 rounded-full text-xs font-medium', item.statusClass]">{{ item.status }}</span>
            </td>
            <td class="px-4 py-3">
              <button v-if="item.status === '待支付'" class="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">支付</button>
              <button v-else class="px-3 py-1 text-sm text-blue-500 border border-blue-200 rounded hover:bg-blue-50 transition-colors">发票</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
const bills = [
  { id: 1, orderId: 'ORD202604070001', serviceType: '算力调用', quantity: '2小时', amount: '¥560', status: '待支付', statusClass: 'bg-yellow-100 text-yellow-700' },
  { id: 2, orderId: 'ORD202604060002', serviceType: '数据调用', quantity: '10次', amount: '¥200', status: '已支付', statusClass: 'bg-green-100 text-green-700' }
]
</script>
