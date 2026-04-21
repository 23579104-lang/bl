<template>
  <div class="data-preview-table">
    <div class="table-wrapper">
      <table class="preview-table">
        <thead>
          <tr>
            <th v-for="col in columns" :key="col">{{ col }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, idx) in displayData" :key="idx">
            <td v-for="col in columns" :key="col">{{ row[col] || '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="data.length === 0" class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      <span>暂无数据</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  columns: { type: Array, default: () => [] },
  data: { type: Array, default: () => [] }
})

const displayData = computed(() => props.data.slice(0, 10))
</script>

<style scoped>
.data-preview-table {
  width: 100%;
}
.table-wrapper {
  overflow-x: auto;
  max-height: 400px;
  overflow-y: auto;
}
.preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.preview-table th {
  position: sticky;
  top: 0;
  background: #fafafa;
  text-align: left;
  padding: 10px 14px;
  color: #8c8c8c;
  font-weight: 500;
  border-bottom: 1px solid #f0f0f0;
  white-space: nowrap;
}
.preview-table td {
  padding: 10px 14px;
  color: #595959;
  border-bottom: 1px solid #f5f5f5;
  white-space: nowrap;
}
.preview-table tr:hover td {
  background: #fafafa;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px;
  color: #8c8c8c;
}
.empty-state svg {
  width: 48px;
  height: 48px;
}
.empty-state span {
  font-size: 14px;
}
</style>
