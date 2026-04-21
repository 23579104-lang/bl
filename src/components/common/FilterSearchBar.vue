<template>
  <div class="filter-search-bar">
    <div class="type-filter">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        :class="['filter-btn', { active: modelValue === tab.value }]"
        @click="$emit('update:modelValue', tab.value)"
      >
        {{ tab.label }}
        <span class="filter-count" v-if="tab.count !== undefined">{{ tab.count }}</span>
      </button>
    </div>
    <div class="inline-search-wrap">
      <div class="inline-search-box">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text"
          :value="searchKeyword"
          @input="$emit('update:searchKeyword', $event.target.value)"
          :placeholder="placeholder"
          class="inline-search-input"
        >
      </div>
      <button class="inline-search-btn">搜索</button>
      <button class="inline-reset-btn" @click="handleReset">重置</button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  tabs: {
    type: Array,
    default: () => []
  },
  modelValue: {
    type: String,
    default: 'all'
  },
  searchKeyword: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: '搜索...'
  }
})

const emit = defineEmits(['update:modelValue', 'update:searchKeyword', 'reset'])

const handleReset = () => {
  emit('update:searchKeyword', '')
  emit('update:modelValue', 'all')
  emit('reset')
}
</script>

<style scoped>
.filter-search-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.type-filter {
  display: flex;
  gap: 8px;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: #8A9199;
  background: #FFFFFF;
  border: 1px solid #E8EAEE;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  border-color: #8A9199;
  color: #3D4551;
  background: #F7F8FA;
}

.filter-btn.active {
  color: white;
  background: #8B9DC3;
  border-color: #8B9DC3;
}

.filter-count {
  padding: 2px 6px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 10px;
}

.inline-search-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.inline-search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 280px;
  padding: 8px 14px;
  background: #FFFFFF;
  border: 1px solid #E8EAEE;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.inline-search-box:focus-within {
  border-color: #8B9DC3;
  box-shadow: 0 0 0 3px rgba(139, 157, 195, 0.1);
}

.inline-search-box .search-icon {
  width: 16px;
  height: 16px;
  color: #9CA3AF;
  flex-shrink: 0;
}

.inline-search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #1F2937;
  outline: none;
}

.inline-search-input::placeholder {
  color: #9CA3AF;
}

.inline-search-btn,
.inline-reset-btn {
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.inline-search-btn {
  color: white;
  background: #8B9DC3;
}

.inline-search-btn:hover {
  background: #7A8CB3;
}

.inline-reset-btn {
  color: #6B7280;
  background: #FFFFFF;
  border: 1px solid #E8EAEE;
}

.inline-reset-btn:hover {
  color: #1F2937;
  border-color: #8A9199;
}

@media (max-width: 768px) {
  .filter-search-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .inline-search-wrap {
    width: 100%;
    margin-left: 0;
  }

  .inline-search-box {
    width: auto;
    flex: 1;
  }
}
</style>
