<template>
  <div class="system-view">
    <!-- 组织与用户 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
      <h3 class="text-base font-semibold text-gray-800 mb-4">组织与用户</h3>
      <div class="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">组织名称</label>
          <input type="text" value="华东能源集团" class="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">管理员</label>
          <input type="text" value="管理员账号" class="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400">
        </div>
      </div>
      <button class="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors">保存</button>
    </div>

    <!-- 角色权限 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <h3 class="text-base font-semibold text-gray-800 mb-4">角色权限</h3>
      <table class="w-full">
        <thead>
          <tr class="bg-gray-50">
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">角色</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">描述</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">用户数</th>
            <th class="text-left px-4 py-3 text-sm font-medium text-gray-500">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="role in roles" :key="role.id" class="border-b border-gray-100 hover:bg-gray-50">
            <td class="px-4 py-3 text-sm font-medium text-gray-800">{{ role.name }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ role.desc }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ role.userCount }}</td>
            <td class="px-4 py-3">
              <button class="px-3 py-1 text-sm text-blue-500 border border-blue-200 rounded hover:bg-blue-50 transition-colors">编辑</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
const roles = [
  { id: 1, name: '超级管理员', desc: '全部权限', userCount: '2' },
  { id: 2, name: '数据管理员', desc: '数据管理权限', userCount: '5' },
  { id: 3, name: '审计人员', desc: '仅查看权限', userCount: '3' }
]
</script>
