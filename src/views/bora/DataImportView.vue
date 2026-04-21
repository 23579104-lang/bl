<template>
  <div class="data-import-view">
    <DetailPageHeader
      title="数据接入"
      :meta-items="[
        { value: formatDate() }
      ]"
    />
    
    <DataUploadPanel @upload-complete="handleUploadComplete" @import-complete="handleImportComplete" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import DataUploadPanel from '@/components/DataImport/DataUploadPanel.vue';
import DetailPageHeader from '@/components/common/DetailPageHeader.vue';

const emit = defineEmits(['import-success']);

const formatDate = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

const handleUploadComplete = (files) => {
  emit('import-success', { type: 'file', files });
};

const handleImportComplete = (config) => {
  emit('import-success', config);
};
</script>

<style scoped>
.data-import-view {
  padding: 20px;
}
</style>
