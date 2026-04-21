<template>
  <el-drawer
    v-model="visible"
    :title="title"
    :size="size"
    :direction="direction"
    :show-close="true"
    :destroy-on-close="destroyOnClose"
    @close="handleClose"
  >
    <div class="drawer-content">
      <slot></slot>
    </div>
    <template #footer>
      <div class="drawer-footer" v-if="$slots.footer">
        <slot name="footer"></slot>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: '50%'
  },
  direction: {
    type: String,
    default: 'rtl'
  },
  destroyOnClose: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue', 'close'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const handleClose = () => {
  emit('close')
}
</script>

<style scoped>
.drawer-content {
  padding: 16px;
  height: calc(100% - 60px);
  overflow-y: auto;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #ebeef5;
}
</style>
