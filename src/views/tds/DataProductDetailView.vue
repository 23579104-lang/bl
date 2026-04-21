<template>
  <div class="product-detail-view">
    <DetailPageHeader
      :title="product.name"
      :meta-items="headerMetaItems"
    />

    <!-- 第一部分：产品信息 + 申请授权 -->
    <div class="overview-section">
      <div class="info-card">
        <!-- 产品信息 -->
        <div class="info-top">
          <div class="product-tags">
            <span class="tag category-tag">{{ product.category }}</span>
            <span class="tag scene-tag" v-for="scene in product.scenes" :key="scene">{{ scene }}</span>
          </div>
          <p class="product-desc">{{ product.description }}</p>
        </div>

        <!-- 虚线间隔 -->
        <div class="dashed-divider"></div>

        <!-- 申请授权模块 -->
        <div class="apply-section">
          <!-- <h3 class="apply-title">申请授权</h3> -->
          <div class="apply-form">
            <!-- 申请用途 -->
            <div class="apply-row">
              <span class="apply-label">申请用途</span>
              <div class="apply-options">
                <button
                  v-for="opt in purposeOptions"
                  :key="opt"
                  :class="['apply-btn', { active: applyPurpose === opt }]"
                  @click="applyPurpose = opt"
                >{{ opt }}</button>
              </div>
            </div>
            <!-- 申请调用权限 -->
            <div class="apply-row">
              <span class="apply-label">调用权限</span>
              <div class="apply-options">
                <button
                  v-for="opt in permissionOptions"
                  :key="opt"
                  :class="['apply-btn', { active: applyPermissions.includes(opt) }]"
                  @click="togglePermission(opt)"
                >{{ opt }}</button>
              </div>
            </div>
            <!-- 申请调用次数 -->
            <div class="apply-row">
              <span class="apply-label">调用次数</span>
              <div class="apply-options">
                <button
                  v-for="opt in countOptions"
                  :key="opt"
                  :class="['apply-btn', { active: applyCount === opt }]"
                  @click="applyCount = opt"
                >{{ opt }}</button>
                <div class="custom-count" v-if="applyCount === '自定义'">
                  <input type="number" v-model="customCount" placeholder="输入次数" min="1" class="count-input" />
                  <span class="count-unit">次</span>
                </div>
              </div>
            </div>
            <!-- 提交按钮 -->
            <div class="apply-row submit-row">
              <button class="submit-btn" @click="handleSubmit" :disabled="!canSubmit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 2L11 13"/>
                  <path d="M22 2L15 22L11 13L2 9L22 2Z"/>
                </svg>
                提交申请
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 第二部分：详情介绍 -->
    <div class="detail-section">
      <div class="detail-card detail-card-row">
        <!-- 左侧：基本信息 -->
        <div class="detail-block detail-block-left">
          <h3 class="detail-block-title">基本信息</h3>
          <div class="info-grid info-grid-single">
            <div class="info-item">
              <span class="info-label">数据名称</span>
              <span class="info-value">{{ product.name }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">数据来源</span>
              <span class="info-value">{{ product.dataSource }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">数据类型</span>
              <span class="info-value">{{ product.category }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">加工方式</span>
              <span class="info-value">{{ product.processMethod }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">使用范围</span>
              <span class="info-value">{{ product.usageScope }}</span>
            </div>
          </div>
        </div>

        <!-- 分隔线 -->
        <div class="vertical-divider"></div>

        <!-- 右侧：产品证书 -->
        <div class="detail-block detail-block-right">
          <h3 class="detail-block-title">产品证书</h3>
          <div class="cert-preview-inline" @click="showCertPreview = true">
            <div class="certificate-container"><div class="certificate-wrapper"><img src="/images/zsmd.png" alt="证书背景" class="certificate-bg" /><div class="certificate-content"><div class="cert-header"><h1 class="cert-title">数据产权存证证书</h1><div class="cert-no">登记编号：{{ product.certNo }}</div></div><div class="cert-body"><div class="cert-item"><span class="cert-label">登记主体</span><span class="cert-value">{{ product.company }}</span></div><div class="cert-item"><span class="cert-label">数据名称</span><span class="cert-value">{{ product.name }}</span></div><div class="cert-item"><span class="cert-label">数据来源</span><span class="cert-value">{{ product.dataSource }}</span></div><div class="cert-item"><span class="cert-label">存证哈希</span><span class="cert-value mono">{{ product.certHash }}</span></div><div class="cert-item"><span class="cert-label">存证时间</span><span class="cert-value">{{ product.certTime }}</span></div><div class="cert-item"><span class="cert-label">发证单位</span><span class="cert-value">{{ product.issuer }}</span></div></div><div class="cert-footer"><div class="cert-qr-section"><div class="cert-qr-code"><img src="/images/ewm.png" alt="二维码" /></div><span class="saoma">扫码查看更多信息</span></div><div class="cert-stamp"><div class="gongzhang1">发证时间：{{ product.certTime.split(' ')[0] }}</div><div class="gongzhang2">{{ product.blockchain }}</div><img class="cert-seal" src="/images/z1.png" alt="印章" /></div></div></div></div></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 证书预览弹窗 -->
    <CertificatePreviewModal
      v-model:visible="showCertPreview"
      :certificate-data="certData"
    />

    <!-- 提交成功弹窗 -->
    <ConfirmModal
      v-model:visible="showSuccessModal"
      title="申请提交成功"
      message="您的数据授权申请已提交，数据提供方将在24小时内审核。审核结果将通过系统通知推送。"
      type="success"
      confirm-text="确定"
      cancel-text=""
      @confirm="showSuccessModal = false"
      @cancel="showSuccessModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CertificatePreviewModal, DetailPageHeader, ConfirmModal } from '@/components/common'

const route = useRoute()
const router = useRouter()

// 获取父组件提供的标题设置方法
const setPageTitle = inject('setPageTitle', null)

// 获取产品ID
const productId = computed(() => route.params.id)

// Mock 产品数据列表
const mockProducts = [
  { id: 'P20240001', name: '华东能源-电力消费数据产品', company: '华东能源集团', category: '消费数据',
    description: '国家电网授权采集的电力消费数据', certNo: 'DATA-20260420-A3F7', certHash: '0x7f3a8b2c1d4e5f6a7b8c9d0e1f2a3b4c', certTime: '2026-04-20 10:15', issuer: '智元数联(上海)科技有限公司', blockchain: '星继链网 Bisyn' },
  { id: 'P20240002', name: '智慧城市-交通流量数据', company: '城市交通管理局', category: '交通数据',
    description: '城市交通流量实时采集数据', certNo: 'DATA-20260415-B2E8', certHash: '0x2b4c6d8e0f1a3c5e7d9b1a3c5e7f9d1b', certTime: '2026-04-15 09:30', issuer: '智元数联(上海)科技有限公司', blockchain: '星继链网 Bisyn' },
  { id: 'P20240003', name: '医疗健康-患者画像数据', company: '医疗数据中心', category: '医疗数据',
    description: '脱敏处理后的患者健康档案数据', certNo: 'DATA-20260410-C1D9', certHash: '0x3c5d7e9f1a2b4c6d8e0f1a3b5c7d9e1f', certTime: '2026-04-10 14:20', issuer: '智元数联(上海)科技有限公司', blockchain: '星继链网 Bisyn' }
]

// 产品数据
const product = ref({ ...mockProducts[0] })

// 详情页头部元信息
const headerMetaItems = computed(() => [
  { value: '#' + product.value.id }, { value: product.value.category }, { value: product.value.company }, { value: product.value.certTime }
])

// 根据ID加载产品数据
const loadProduct = (id) => {
  const found = mockProducts.find(p => p.id === id)
  product.value = found ? { ...found } : { ...mockProducts[0], id }
  if (setPageTitle) setPageTitle(product.value.name)
}

// 页面加载时初始化数据
onMounted(() => { loadProduct(productId.value) })

// 监听路由参数变化
watch(productId, (newId) => { if (newId) loadProduct(newId) })

// 证书预览
const showCertPreview = ref(false)
const certData = computed(() => ({
  companyName: product.value.company,
  assetName: product.value.name,
  dataSource: product.value.dataSource,
  certificateNo: product.value.certNo,
  evidenceHash: product.value.certHash,
  evidenceTime: product.value.certTime,
  issuer: product.value.issuer,
  blockchainName: product.value.blockchain
}))

// 申请授权
const purposeOptions = ['联合建模', '联合统计', '风控评估']
const permissionOptions = ['数据查询', '计算调用', '结果导出']
const countOptions = ['1次', '3次', '10次', '自定义']

const applyPurpose = ref('')
const applyPermissions = ref([])
const applyCount = ref('')
const customCount = ref('')

const togglePermission = (opt) => {
  const idx = applyPermissions.value.indexOf(opt)
  if (idx > -1) {
    applyPermissions.value.splice(idx, 1)
  } else {
    applyPermissions.value.push(opt)
  }
}

const canSubmit = computed(() => {
  return applyPurpose.value && applyPermissions.value.length > 0 && applyCount.value
})

const handleSubmit = () => {
  showSuccessModal.value = true
  // 清空已选值，以便可重复提交
  applyPurpose.value = ''
  applyPermissions.value = []
  applyCount.value = ''
  customCount.value = ''
}

const showSuccessModal = ref(false)
</script>

<style scoped>
.product-detail-view {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ========== 第一部分：产品信息 + 申请授权 ========== */
.info-card {
  background: #fff;
  border: 1px solid #E8EAEE;
  border-radius: 12px;
  padding: 24px;
}

.dashed-divider {
  width: 100%;
  height: 0;
  margin: 20px 0;
  border-top: 1px dashed #DCDFE6;
}

.product-name {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 12px 0;
  line-height: 1.4;
}

.product-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.tag {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.category-tag {
  background: #EFF6FF;
  color: #2563EB;
}

.scene-tag {
  background: #F0FDF4;
  color: #16A34A;
}

.product-desc {
  font-size: 14px;
  color: #6B7280;
  line-height: 1.7;
  margin: 0;
}

/* 右侧下：申请授权 */
.apply-title {
    font-size: 14px;
    font-weight: 500;
    color: #374151;
    margin: 0 0 12px 0;
}

.apply-title::before {
  content: '';
  width: 3px;
  height: 16px;
  background: #8B9DC3;
  border-radius: 2px;
}

.apply-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.apply-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.apply-label {
  font-size: 13px;
  font-weight: 500;
  color: #6B7280;
  white-space: nowrap;
  min-width: 72px;
}

.apply-options {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.apply-btn {
  padding: 6px 16px;
  font-size: 13px;
  font-weight: 500;
  color: #6B7280;
  background: #FFFFFF;
  border: 1px solid #E8EAEE;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.apply-btn:hover {
  border-color: #8A9199;
  color: #3D4551;
  background: #F7F8FA;
}

.apply-btn.active {
  color: white;
  background: #8B9DC3;
  border-color: #8B9DC3;
}

.custom-count {
  display: flex;
  align-items: center;
  gap: 4px;
}

.count-input {
  width: 80px;
  padding: 6px 10px;
  border: 1px solid #E8EAEE;
  border-radius: 8px;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s;
}

.count-input:focus {
  border-color: #8B9DC3;
  box-shadow: 0 0 0 3px rgba(139, 157, 195, 0.1);
}

.count-unit {
  font-size: 13px;
  color: #6B7280;
}

.submit-row {
  margin-top: 4px;
  padding-left: 84px;
}

.submit-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 28px;
  font-size: 14px;
  font-weight: 500;
  color: white;
  background: #8B9DC3;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: #7A8CB3;
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.submit-btn svg {
  width: 15px;
  height: 15px;
}

/* ========== 第二部分：详情介绍 ========== */
.detail-card {
  background: #fff;
  border: 1px solid #E8EAEE;
  border-radius: 12px;
  padding: 24px;
}

.detail-card-row {
  display: flex;
  gap: 0;
}

.detail-block-left {
  flex: 1;
  min-width: 0;
}

.detail-block-right {
  flex: 1;
  min-width: 0;
}

.vertical-divider {
  width: 1px;
  background: #E8EAEE;
  margin: 0 24px;
  align-self: stretch;
}

.detail-block-title {
    font-size: 14px;
    font-weight: 500;
    color: #374151;
    margin: 0 0 12px 0;
}

.detail-block-title::before {
  content: '';
  width: 3px;
  height: 16px;
  background: #8B9DC3;
  border-radius: 2px;
}

/* 基本信息网格 - 一行1列 */
.info-grid {
  display: grid;
  gap: 0;
}

.info-grid-single {
  grid-template-columns: 1fr;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0;
  border-bottom: 1px dashed #F3F4F6;
}

.info-label {
  font-size: 13px;
  color: #9CA3AF;
  font-weight: 500;
  white-space: nowrap;
}

.info-value {
  font-size: 13px;
  color: #1F2937;
  word-break: break-all;
}

/* 证书预览外层容器 */
.cert-preview-inline {
  cursor: pointer;
  transition: all 0.2s;
}

.cert-preview-inline:hover {
  box-shadow: 0 4px 12px rgba(139, 157, 195, 0.12);
}

/* 响应式 */
@media (max-width: 768px) {
  .detail-card-row {
    flex-direction: column;
  }
  .vertical-divider {
    width: 100%;
    height: 1px;
    margin: 20px 0;
  }
}
</style>

<style>
/* 证书预览 - 使用全局样式保持与其他页面一致 */
@import '../styles/components.css';
</style>
