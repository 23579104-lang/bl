<template>
  <div class="search-bar">
    <el-input
      v-model="searchValue"
      :placeholder="placeholder"
      :prefix-icon="Search"
      clearable
      @input="handleInput"
      @clear="handleClear"
      @keyup.enter="handleSearch"
      class="search-input"
    />
    <el-button
      v-if="showFilter"
      :icon="Filter"
      class="filter-btn"
      @click="handleFilterClick"
    />
    <el-button type="primary" @click="handleSearch" class="search-btn">
      {{ searchText }}
    </el-button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Search, Filter } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: '搜索...'
  },
  searchText: {
    type: String,
    default: '搜索'
  },
  showFilter: {
    type: Boolean,
    default: false
  },
  debounce: {
    type: Number,
    default: 300
  }
})

const emit = defineEmits(['update:modelValue', 'search', 'filter', 'clear'])

const searchValue = ref(props.modelValue)
let debounceTimer = null

const handleInput = (value) => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  debounceTimer = setTimeout(() => {
    emit('update:modelValue', value)
  }, props.debounce)
}

const handleSearch = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  emit('update:modelValue', searchValue.value)
  emit('search', searchValue.value)
}

const handleClear = () => {
  emit('update:modelValue', '')
  emit('clear')
}

const handleFilterClick = () => {
  emit('filter')
}
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  width: 300px;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 20px;
}

.filter-btn {
  border-radius: 20px;
}

.search-btn {
  border-radius: 20px;
}
</style>
