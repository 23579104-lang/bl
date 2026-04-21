<template>
  <div class="data-table-wrapper">
    <el-table
      :data="data"
      :loading="loading"
      :stripe="stripe"
      :border="border"
      :highlight-current-row="highlightCurrentRow"
      :empty-text="emptyText"
      @selection-change="handleSelectionChange"
      @row-click="handleRowClick"
      class="data-table"
    >
      <el-table-column
        v-if="showSelection"
        type="selection"
        width="55"
        align="center"
      />

      <el-table-column
        v-if="showIndex"
        type="index"
        label="序号"
        width="60"
        align="center"
      />

      <slot></slot>

      <el-table-column
        v-if="showActions"
        label="操作"
        :width="actionsWidth"
        :fixed="actionsFixed"
        align="center"
      >
        <template #default="{ row }">
          <slot name="actions" :row="row"></slot>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="showPagination" class="table-pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="currentPageSize"
        :page-sizes="pageSizes"
        :total="total"
        :background="true"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  stripe: {
    type: Boolean,
    default: true
  },
  border: {
    type: Boolean,
    default: true
  },
  highlightCurrentRow: {
    type: Boolean,
    default: false
  },
  showSelection: {
    type: Boolean,
    default: false
  },
  showIndex: {
    type: Boolean,
    default: true
  },
  showActions: {
    type: Boolean,
    default: true
  },
  showPagination: {
    type: Boolean,
    default: true
  },
  actionsWidth: {
    type: [Number, String],
    default: 150
  },
  actionsFixed: {
    type: String,
    default: 'right'
  },
  emptyText: {
    type: String,
    default: '暂无数据'
  },
  pagination: {
    type: Object,
    default: () => ({ page: 1, pageSize: 10 })
  },
  total: {
    type: Number,
    default: 0
  },
  pageSizes: {
    type: Array,
    default: () => [10, 20, 50, 100]
  }
})

const emit = defineEmits([
  'update:pagination',
  'selection-change',
  'row-click',
  'page-change',
  'size-change'
])

const currentPage = ref(props.pagination.page || 1)
const currentPageSize = ref(props.pagination.pageSize || 10)

watch(() => props.pagination, (val) => {
  if (val) {
    currentPage.value = val.page || 1
    currentPageSize.value = val.pageSize || 10
  }
}, { immediate: true })

const handleSelectionChange = (selection) => {
  emit('selection-change', selection)
}

const handleRowClick = (row) => {
  emit('row-click', row)
}

const handleSizeChange = (size) => {
  currentPageSize.value = size
  emit('update:pagination', { page: currentPage.value, pageSize: size })
  emit('size-change', size)
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  emit('update:pagination', { page, pageSize: currentPageSize.value })
  emit('page-change', page)
}
</script>

<style scoped>
.data-table-wrapper {
  background: #fff;
}

.data-table {
  width: 100%;
}

.table-pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
}
</style>
