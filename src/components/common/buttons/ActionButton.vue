<template>
  <el-button
    :type="type"
    :size="size"
    :plain="plain"
    :round="round"
    :loading="loading"
    :disabled="disabled"
    :icon="iconComponent"
    @click="handleClick"
    class="action-button"
  >
    <slot></slot>
  </el-button>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'primary'
  },
  size: {
    type: String,
    default: 'default'
  },
  icon: String,
  plain: {
    type: Boolean,
    default: false
  },
  round: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click'])

const iconComponent = computed(() => {
  if (!props.icon) return null
  return props.icon
})

const handleClick = (event) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>

<style scoped>
.action-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
</style>
