<template>
  <div class="space-y-6">
    <!-- 操作栏 -->
    <div class="card p-4">
      <div class="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div class="flex items-center gap-3">
          <button 
            v-for="tab in tabs" 
            :key="tab.id"
            @click="activeTab = tab.id"
            class="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer"
            :class="activeTab === tab.id ? 'bg-primary-100 text-primary-800' : 'text-surface-600 hover:bg-surface-100'"
          >
            {{ tab.name }}
            <span v-if="tab.count !== undefined" class="ml-1.5 text-xs opacity-60">({{ tab.count }})</span>
          </button>
        </div>
        <div class="flex items-center gap-3">
          <div class="relative w-64">
            <IconSearch class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input type="text" placeholder="搜索数据..." class="input-field pl-10 !py-2" />
          </div>
          <button class="btn-primary !py-2">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            上传数据
          </button>
        </div>
      </div>
    </div>

    <!-- 数据列表 -->
    <div class="card overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="border-b border-surface-200 bg-surface-50">
            <th class="px-5 py-3 text-left text-xs font-semibold text-surface-600 uppercase tracking-wider">数据名称</th>
            <th class="px-5 py-3 text-left text-xs font-semibold text-surface-600 uppercase tracking-wider">类型</th>
            <th class="px-5 py-3 text-left text-xs font-semibold text-surface-600 uppercase tracking-wider">大小</th>
            <th class="px-5 py-3 text-left text-xs font-semibold text-surface-600 uppercase tracking-wider">状态</th>
            <th class="px-5 py-3 text-left text-xs font-semibold text-surface-600 uppercase tracking-wider">更新时间</th>
            <th class="px-5 py-3 text-right text-xs font-semibold text-surface-600 uppercase tracking-wider">操作</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-surface-100">
          <tr v-for="item in myDataList" :key="item.id" class="hover:bg-surface-50/50 transition-colors">
            <td class="px-5 py-4">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                  <IconFile class="w-4.5 h-4.5 text-primary-600" />
                </div>
                <div>
                  <p class="font-medium text-sm text-surface-900">{{ item.name }}</p>
                  <p class="text-xs text-surface-500">{{ item.id }}</p>
                </div>
              </div>
            </td>
            <td class="px-5 py-4">
              <span class="badge badge-neutral">{{ item.type }}</span>
            </td>
            <td class="px-5 py-4 text-sm text-surface-700">{{ item.size }}</td>
            <td class="px-5 py-4">
              <span class="badge" :class="`badge-${statusMap[item.status]}`">{{ item.statusText }}</span>
            </td>
            <td class="px-5 py-4 text-sm text-surface-500">{{ item.updatedAt }}</td>
            <td class="px-5 py-4 text-right">
              <div class="flex items-center justify-end gap-2">
                <button class="p-1.5 rounded hover:bg-surface-100 transition-colors cursor-pointer" title="详情">
                  <svg class="w-4 h-4 text-surface-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
                <button class="p-1.5 rounded hover:bg-red-50 transition-colors cursor-pointer" title="删除">
                  <IconTrash class="w-4 h-4 text-red-400" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 分页 -->
      <div class="px-5 py-4 border-t border-surface-200 flex items-center justify-between">
        <p class="text-sm text-surface-500">共 {{ myDataList.length }} 条记录</p>
        <div class="flex items-center gap-1">
          <button class="px-3 py-1.5 rounded border border-surface-300 text-sm text-surface-600 hover:bg-surface-50 cursor-pointer">上一页</button>
          <button class="px-3 py-1.5 rounded bg-primary-600 text-white text-sm">1</button>
          <button class="px-3 py-1.5 rounded border border-surface-300 text-sm text-surface-600 hover:bg-surface-50 cursor-pointer">2</button>
          <button class="px-3 py-1.5 rounded border border-surface-300 text-sm text-surface-600 hover:bg-surface-50 cursor-pointer">3</button>
          <button class="px-3 py-1.5 rounded border border-surface-300 text-sm text-surface-600 hover:bg-surface-50 cursor-pointer">下一页</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import IconSearch from '../components/icons/IconSearch.vue'
import IconFile from '../components/icons/IconFile.vue'
import IconTrash from '../components/icons/IconTrash.vue'

const activeTab = ref('all')
const tabs = [
  { id: 'all', name: '全部', count: undefined },
  { id: 'active', name: '使用中', count: 3 },
  { id: 'pending', name: '待审核', count: 1 }
]

const statusMap = {
  active: 'success',
  pending: 'warning',
  expired: 'error',
  inactive: 'neutral'
}

const myDataList = ref([
  { id: 'DATA-202401-001', name: '用户行为日志_202401.csv', type: 'CSV', size: '256 MB', status: 'active', statusText: '使用中', updatedAt: '2024-01-15 14:23' },
  { id: 'DATA-202401-002', name: '交易流水数据_Q4.parquet', type: 'Parquet', size: '512 MB', status: 'active', statusText: '使用中', updatedAt: '2024-01-15 10:05' },
  { id: 'DATA-202401-003', name: '设备传感器数据.json', type: 'JSON', size: '128 MB', status: 'pending', statusText: '审核中', updatedAt: '2024-01-14 18:30' },
  { id: 'DATA-202401-004', name: '客户画像标签.xlsx', type: 'Excel', size: '96 MB', status: 'inactive', statusText: '未启用', updatedAt: '2024-01-13 09:12' },
  { id: 'DATA-202401-005', name: '风险评分模型_input.feather', type: 'Feather', size: '384 MB', status: 'active', statusText: '使用中', updatedAt: '2024-01-12 16:45' },
  { id: 'DATA-202401-006', name: '历史订单明细.ndjson', type: 'NDJSON', size: '64 MB', status: 'expired', statusText: '已过期', updatedAt: '2024-01-08 11:20' }
])
</script>
