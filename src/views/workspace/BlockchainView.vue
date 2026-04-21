<template>
  <div class="blockchain-view">
    <!-- 统计卡片 -->
    <div class="grid grid-cols-4 gap-4 mb-6">
      <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500 mb-2">存证总数</p>
        <p class="text-3xl font-bold text-gray-800">8,562</p>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500 mb-2">今日新增</p>
        <p class="text-3xl font-bold text-gray-800">156</p>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500 mb-2">待上链</p>
        <p class="text-3xl font-bold text-yellow-600">12</p>
      </div>
      <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500 mb-2">存证体积</p>
        <p class="text-3xl font-bold text-gray-800">2.4GB</p>
      </div>
    </div>

    <!-- 存证核验 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
      <h3 class="text-base font-semibold text-gray-800 mb-4">存证核验</h3>
      <div class="flex gap-3 mb-4">
        <input type="text" placeholder="输入存证ID进行核验..." class="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400">
        <button class="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors">核验</button>
      </div>
      <div class="h-48 bg-gradient-to-b from-gray-50 to-gray-200 rounded-lg flex items-center justify-center text-gray-400">
        进入存证ID显示核验结果
      </div>
    </div>

    <!-- 存证记录 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <h3 class="text-base font-semibold text-gray-800 mb-4">存证记录</h3>
      <table class="w-full">
        <thead>
          <tr class="bg-gray-50">
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">存证ID</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">存证类型</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">数据名称</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">上链时间</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">区块高度</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in records" :key="item.id" class="border-b border-gray-100 hover:bg-gray-50">
            <td class="px-4 py-3 text-sm text-blue-600 font-mono">{{ item.id }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ item.type }}</td>
            <td class="px-4 py-3 text-sm text-gray-800">{{ item.name }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ item.time }}</td>
            <td class="px-4 py-3 text-sm text-gray-600 font-mono">{{ item.block }}</td>
            <td class="px-4 py-3">
              <button class="px-3 py-1 text-sm text-blue-500 border border-blue-200 rounded hover:bg-blue-50 transition-colors">查看</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
const records = [
  { id: 'TX202604070001', type: '数据接入', name: '矿区地层结构数据', time: '2026-04-07 10:30', block: '12345678' },
  { id: 'TX202604070002', type: '计算结果', name: '风控模型数据', time: '2026-04-07 11:20', block: '12345680' }
]
</script>
