<template>
  <div class="space-y-6">
    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm text-surface-500">全部任务</span>
          <div class="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
            <IconClipboard class="w-5 h-5 text-blue-600" />
          </div>
        </div>
        <p class="text-3xl font-bold text-surface-900">28</p>
      </div>
      <div class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm text-surface-500">运行中</span>
          <div class="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
            <IconClock class="w-5 h-5 text-amber-600" />
          </div>
        </div>
        <p class="text-3xl font-bold text-amber-600">3</p>
      </div>
      <div class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm text-surface-500">已完成</span>
          <div class="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center">
            <IconCheckCircle class="w-5 h-5 text-green-600" />
          </div>
        </div>
        <p class="text-3xl font-bold text-green-600">24</p>
      </div>
      <div class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm text-surface-500">异常任务</span>
          <div class="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center">
            <IconTrash class="w-5 h-5 text-red-600" />
          </div>
        </div>
        <p class="text-3xl font-bold text-red-600">1</p>
      </div>
    </div>

    <!-- 任务列表 -->
    <div class="card p-6">
      <div class="flex items-center justify-between mb-5">
        <h3 class="font-semibold text-surface-900">任务列表</h3>
        <select class="input-field !w-auto !py-1.5 !text-sm">
          <option>全部状态</option>
          <option>运行中</option>
          <option>已完成</option>
          <option>异常</option>
        </select>
      </div>

      <div class="space-y-3">
        <div 
          v-for="task in tasks" 
          :key="task.id"
          class="flex items-center gap-4 p-4 rounded-xl border border-surface-200 hover:border-surface-300 hover:shadow-card transition-all cursor-pointer"
        >
          <!-- 状态指示器 -->
          <div class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
               :class="taskStatusBg[task.status]">
            <component :is="taskStatusIcon[task.status]" class="w-5 h-5" :class="`text-white`" />
          </div>

          <!-- 任务信息 -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <h4 class="font-medium text-sm text-surface-900 truncate">{{ task.name }}</h4>
              <span class="badge flex-shrink-0" :class="`badge-${taskBadgeType[task.status]}`">{{ task.statusText }}</span>
            </div>
            <div class="flex items-center gap-4 text-xs text-surface-500">
              <span>ID: {{ task.id }}</span>
              <span>{{ task.datasets }} 个数据集</span>
              <span>创建于 {{ task.createdAt }}</span>
            </div>
            
            <!-- 进度条（仅运行中显示） -->
            <div v-if="task.status === 'running'" class="mt-2">
              <div class="h-1.5 bg-surface-100 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500" 
                     :style="{ width: task.progress + '%' }"></div>
              </div>
              <p class="text-xs text-surface-500 mt-1">{{ task.currentPhase }} - 进度 {{ task.progress }}%</p>
            </div>
          </div>

          <!-- 右侧操作 -->
          <div class="text-right flex-shrink-0">
            <p class="text-xs text-surface-500">{{ task.duration || '-' }}</p>
            <button v-if="task.status === 'completed'" class="btn-secondary !py-1 !px-2.5 !text-xs mt-2">
              查看报告
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import IconClipboard from '../components/icons/IconClipboard.vue'
import IconClock from '../components/icons/IconClock.vue'
import IconCheckCircle from '../components/icons/IconCheckCircle.vue'
import IconTrash from '../components/icons/IconTrash.vue'
import IconCode from '../components/icons/IconCode.vue'

const taskStatusBg = {
  running: 'bg-amber-500',
  completed: 'bg-green-500',
  error: 'bg-red-500'
}

const taskStatusIcon = {
  running: IconClock,
  completed: IconCheckCircle,
  error: IconTrash
}

const taskBadgeType = {
  running: 'warning',
  completed: 'success',
  error: 'error'
}

const tasks = ref([
  {
    id: 'TASK-202401-028',
    name: '用户画像联合分析计算',
    status: 'running',
    statusText: '合约处理中',
    datasets: 5,
    createdAt: '2024-01-15 14:20',
    duration: '00:06:32',
    progress: 67,
    currentPhase: '合约执行'
  },
  {
    id: 'TASK-202401-027',
    name: '反欺诈模型训练任务',
    status: 'running',
    statusText: '数据采集中',
    datasets: 3,
    createdAt: '2024-01-15 13:45',
    duration: '00:21:18',
    progress: 35,
    currentPhase: '数据上传'
  },
  {
    id: 'TASK-202401-026',
    name: '零售销量预测分析',
    status: 'running',
    statusText: '销毁中',
    datasets: 2,
    createdAt: '2024-01-15 11:30',
    duration: '00:42:55',
    progress: 89,
    currentPhase: '安全销毁'
  },
  {
    id: 'TASK-202401-025',
    name: '信用风险评估批量计算',
    status: 'completed',
    statusText: '已完成',
    datasets: 4,
    createdAt: '2024-01-14 16:22',
    duration: '00:15:43',
    progress: 100
  },
  {
    id: 'TASK-202401-024',
    name: '医疗影像联邦学习训练',
    status: 'completed',
    statusText: '已完成',
    datasets: 6,
    createdAt: '2024-01-13 09:15',
    duration: '02:34:12',
    progress: 100
  },
  {
    id: 'TASK-202401-023',
    name: '物流路径优化计算',
    status: 'error',
    statusText: '执行异常',
    datasets: 2,
    createdAt: '2024-01-12 14:50',
    duration: '00:03:21',
    progress: 23
  }
])
</script>
