<template>
  <div class="max-w-3xl space-y-6">
    <!-- 基础设置 -->
    <div class="card p-6">
      <h3 class="font-semibold text-surface-900 mb-5 flex items-center gap-2">
        <IconSettings class="w-5 h-5 text-primary-600" />
        基础设置
      </h3>
      
      <div class="space-y-5">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-1.5">组织名称</label>
            <input type="text" value="示例科技有限公司" class="input-field" />
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-1.5">管理员邮箱</label>
            <input type="email" value="admin@tds.com" class="input-field" />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-1.5">默认销毁等级</label>
            <select class="input-field">
              <option>Level 1 - 单次覆写</option>
              <option selected>Level 2 - DoD标准</option>
              <option>Level 3 - NIST Purge</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-surface-700 mb-1.5">TEE环境类型</label>
            <select class="input-field">
              <option selected>Intel SGX DCAP</option>
              <option>ARM TrustZone</option>
              <option>AWS Nitro Enclaves</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- 安全设置 -->
    <div class="card p-6">
      <h3 class="font-semibold text-surface-900 mb-5 flex items-center gap-2">
        <IconLock class="w-5 h-5 text-red-500" />
        安全配置
      </h3>
      
      <div class="space-y-4">
        <!-- 区块链节点 -->
        <div>
          <label class="block text-sm font-medium text-surface-700 mb-1.5">区块链网络端点</label>
          <input type="text" value="wss://fabric-network.example.com:7050" class="input-field font-mono !text-sm" />
        </div>

        <!-- 开关选项 -->
        <div class="space-y-3">
          <label class="flex items-center justify-between p-3 rounded-lg border border-surface-200 cursor-pointer hover:bg-surface-50 transition-colors">
            <div>
              <p class="text-sm font-medium text-surface-900">自动上链验证</p>
              <p class="text-xs text-surface-500">每次数据操作后自动生成链上哈希证明</p>
            </div>
            <div class="relative">
              <input type="checkbox" checked class="sr-only peer" />
              <div class="w-11 h-6 bg-surface-200 peer-checked:bg-primary-600 rounded-full transition-colors"></div>
              <div class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5"></div>
            </div>
          </label>

          <label class="flex items-center justify-between p-3 rounded-lg border border-surface-200 cursor-pointer hover:bg-surface-50 transition-colors">
            <div>
              <p class="text-sm font-medium text-surface-900">强制数据脱敏</p>
              <p class="text-xs text-surface-500">所有输出结果必须经过PII脱敏处理</p>
            </div>
            <div class="relative">
              <input type="checkbox" checked class="sr-only peer" />
              <div class="w-11 h-6 bg-surface-200 peer-checked:bg-primary-600 rounded-full transition-colors"></div>
              <div class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5"></div>
            </div>
          </label>

          <label class="flex items-center justify-between p-3 rounded-lg border border-surface-200 cursor-pointer hover:bg-surface-50 transition-colors">
            <div>
              <p class="text-sm font-medium text-surface-900">审计日志加密存储</p>
              <p class="text-xs text-surface-500">将操作审计日志进行端到端加密保存</p>
            </div>
            <div class="relative">
              <input type="checkbox" class="sr-only peer" />
              <div class="w-11 h-6 bg-surface-200 peer-checked:bg-primary-600 rounded-full transition-colors"></div>
              <div class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5"></div>
            </div>
          </label>
        </div>
      </div>
    </div>

    <!-- 通知设置 -->
    <div class="card p-6">
      <h3 class="font-semibold text-surface-900 mb-5 flex items-center gap-2">
        <svg class="w-5 h-5 text-accent-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
        </svg>
        通知偏好
      </h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label class="flex items-center gap-3 p-3 rounded-lg border border-surface-200 cursor-pointer">
          <input type="checkbox" checked class="w-4 h-4 text-primary-600 rounded border-surface-300 focus:ring-primary-500" />
          <span class="text-sm text-surface-700">任务完成通知</span>
        </label>
        <label class="flex items-center gap-3 p-3 rounded-lg border border-surface-200 cursor-pointer">
          <input type="checkbox" checked class="w-4 h-4 text-primary-600 rounded border-surface-300 focus:ring-primary-500" />
          <span class="text-sm text-surface-700">授权审批通知</span>
        </label>
        <label class="flex items-center gap-3 p-3 rounded-lg border border-surface-200 cursor-pointer">
          <input type="checkbox" checked class="w-4 h-4 text-primary-600 rounded border-surface-300 focus:ring-primary-500" />
          <span class="text-sm text-surface-700">异常告警通知</span>
        </label>
        <label class="flex items-center gap-3 p-3 rounded-lg border border-surface-200 cursor-pointer">
          <input type="checkbox" class="w-4 h-4 text-primary-600 rounded border-surface-300 focus:ring-primary-500" />
          <span class="text-sm text-surface-700">系统更新通知</span>
        </label>
      </div>
    </div>

    <!-- 保存按钮 -->
    <div class="flex justify-end gap-3">
      <button class="btn-secondary">重置</button>
      <button class="btn-primary">保存设置</button>
    </div>
  </div>
</template>

<script setup>
import IconSettings from '../components/icons/IconSettings.vue'
import IconLock from '../components/icons/IconLock.vue'
</script>
