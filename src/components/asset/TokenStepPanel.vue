<template>
  <div class="token-step-panel">
    <div class="panel-header-simple">
      <h3 class="panel-title">
        数字通证
        <span :class="['panel-status-badge', state]">{{ stateLabel }}</span>
      </h3>
      <span class="panel-desc" v-if="state === 'completed'">通证权属登记已完成，数字通证已生成</span>
    </div>

    <div class="panel-body-compact token-panel">
      <!-- 已完成状态 -->
      <template v-if="state === 'completed'">
 
          
          <!-- 通证信息 -->           
          <div class="top-col-left">
            <div class="section-subtitle-row">
              <h4 class="section-subtitle">通证信息</h4>
              <button class="btn-cert-view-main" @click="certPreviewVisible = true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                查看证书
              </button>
            </div>
            <div class="qa-report-card">
              <div class="report-header">
                <span class="report-title">通证详情</span>
              </div>
              <div class="report-content">
                <div class="report-item">
                  <span class="report-label">证书编号</span>
                  <span class="report-value mono">CERT-20260416-001</span>
                </div>
                <div class="report-item">
                  <span class="report-label">区块链网络</span>
                  <span class="report-value">{{ blockchain.chainName || '星继链网' }}</span>
                </div>
                <div class="report-item">
                  <span class="report-label">合约地址</span>
                  <span class="report-value hash mono">0x7f4e...3b9c</span>
                </div>
                <div class="report-item">
                  <span class="report-label">存证哈希</span>
                  <span class="report-value hash mono">0xa3f8c2d1...7e4b</span>
                </div>
                <div class="report-item">
                  <span class="report-label">存证时间</span>
                  <span class="report-value">{{ mintTime }}</span>
                </div>
                <div class="report-item">
                  <span class="report-label">区块高度</span>
                  <span class="report-value mono">#18920340</span>
                </div>
              </div>
            </div>
          </div>

          
            
        

        <!-- 权属信息 -->
        <div class="token-step-section">
          <div class="section-subtitle-row">
            <h4 class="section-subtitle">权属信息</h4>
            
          </div>
          <div class="identity-bind-card">
            <div class="identity-owner-row">
              <div class="owner-avatar">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
              </div>
              <div class="owner-info">
                <span class="owner-name">{{ holderInfo.companyName || '数联智信科技有限公司' }}</span>
                <span class="owner-sub">统一社会信用代码：{{ holderInfo.creditCode || '91110108MA7L2X9B3K' }}</span>
              </div>
              
            </div>
            <div class="identity-bind-items">
              <div class="bind-item">
                <span class="bind-label">企业DID</span>
                <span class="bind-value hash">did:tds:0x7f4e...3b9c</span>
              </div>
              <div class="bind-item">
                <span class="bind-label">法人代表</span>
                <span class="bind-value">{{ holderInfo.legalPerson || '张明远' }}</span>
              </div>
              <div class="bind-item">
                <span class="bind-label">认证方式</span>
                <span class="bind-value">数字证书 + 区块链签名</span>
              </div>
              <div class="bind-item">
                <span class="bind-label">绑定时间</span>
                <span class="bind-value">{{ bindTime }}</span>
              </div>
              <div class="bind-item">
                <span class="bind-label">权属凭证</span>
                <span class="bind-value hash">0xa3f8...e72d</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 数据资产信息 -->
        <div class="token-step-section">
          <div class="section-subtitle-row">
            <h4 class="section-subtitle">数据资产信息</h4>
            <span class="field-summary-tag">前序环节汇总</span>
          </div>
          <div class="asset-info-card">
            <div class="asset-info-list">
              <div class="asset-info-item">
                <div class="asset-info-label">
                  <span class="info-dot governance"></span>
                  治理记录
                </div>
                <div class="asset-info-value">
                  <span class="info-tag done">已脱敏</span>
                  <span class="info-tag done">已清理</span>
                </div>
              </div>
              <div class="asset-info-item">
                <div class="asset-info-label">
                  <span class="info-dot qa"></span>
                  质量检测
                </div>
                <div class="asset-info-value">
                  <span class="info-tag done">质检通过</span>
                  <span class="info-count">合规率 100%</span>
                </div>
              </div>
              <div class="asset-info-item">
                <div class="asset-info-label">
                  <span class="info-dot annotate"></span>
                  标注信息
                </div>
                <div class="asset-info-value">
                  <span class="info-tag done">已标注</span>
                  <span class="info-count">准确率 99.8%</span>
                </div>
              </div>
              <div class="asset-info-item">
                <div class="asset-info-label">
                  <span class="info-dot classify"></span>
                  数据分类
                </div>
                <div class="asset-info-value">
                  <span class="info-tag category">消费数据</span>
                </div>
              </div>
              <div class="asset-info-item">
                <div class="asset-info-label">
                  <span class="info-dot scene"></span>
                  应用场景
                </div>
                <div class="asset-info-value">
                  <span class="info-tag scene">精准营销</span>
                  <span class="info-tag scene">风控评估</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 进行中状态 -->
      <template v-else-if="state === 'active'">
        <div class="active-progress-card">
          <div class="progress-icon">
            <div class="spinner-ring"></div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v12"/><path d="M8 10h8"/><path d="M8 14h8"/></svg>
          </div>
          <div class="progress-info">
            <span class="progress-label">{{ tokenStepLabel }}</span>
            <div class="progress-bar-container">
              <div class="progress-bar-track">
                <div class="progress-bar-fill" :style="{ width: progress + '%' }"></div>
              </div>
              <span class="progress-percent">{{ progress }}%</span>
            </div>
            <div class="progress-sim-data" v-if="progress > 10">
              <div class="sim-data-item">
                <span class="sim-label">当前阶段</span>
                <span class="sim-value">{{ tokenSimData.phase }}</span>
              </div>
              <div class="sim-data-item">
                <span class="sim-label">合约状态</span>
                <span class="sim-value">{{ tokenSimData.contractStatus }}</span>
              </div>
              <div class="sim-data-item">
                <span class="sim-label">确认节点</span>
                <span class="sim-value">{{ tokenSimData.confirmNodes }}</span>
              </div>
              <div class="sim-data-item">
                <span class="sim-label">区块高度</span>
                <span class="sim-value">#{{ tokenSimData.blockHeight }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 待处理状态 -->
      <template v-else>
        <div class="pending-content">
          <span class="pending-text">将数据资产信息与持有方身份绑定，完成通证权属登记，生成可流通的数字通证</span>
          <div class="pending-rules">
            <span class="rule-tag">资产锚定</span>
            <span class="rule-tag">身份绑定</span>
            <span class="rule-tag">权属登记</span>
            <span class="rule-tag">链上存证</span>
          </div>
          <button class="btn btn-start-step" :disabled="!prevStepCompleted" @click="!prevStepCompleted ? null : $emit('apply')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v12"/><path d="M8 10h8"/><path d="M8 14h8"/></svg>
            铸造通证
          </button>
          <p v-if="!prevStepCompleted" class="step-hint">请先完成上一步骤「数据标注」</p>
        </div>
      </template>

      <!-- <div class="action-row" v-if="state === 'completed'">
        <button class="btn btn-outline" @click="$emit('viewContract')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          查看合约
        </button>
        <button class="btn btn-primary" @click="$emit('trade')">
          进入交易
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </button>
      </div> -->
    </div>

    <!-- 证书预览弹窗 -->
    <ReportViewModal
      v-model:visible="certPreviewVisible"
      title="数据资产权属证书"
      preview-type="css"
      :html-content="certHtmlContent"
      :files="certFiles"
      @download="downloadCert"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ReportViewModal } from '@/components/common'

const props = defineProps({
  state: { type: String, default: 'pending' },
  progress: { type: Number, default: 0 },
  tokenInfo: { type: Object, default: () => ({}) },
  blockchain: { type: Object, default: () => ({}) },
  holderInfo: { type: Object, default: () => ({}) },
  prevStepCompleted: { type: Boolean, default: false },
  collectionSources: { type: Array, default: () => [] },
  assetName: { type: String, default: '' }
})

defineEmits(['apply', 'viewContract', 'trade'])

const stateLabel = computed(() => {
  const labels = { completed: '已完成', active: '进行中', pending: '等待中' }
  return labels[props.state] || '未知'
})

// ========== 证书预览 ==========
const certPreviewVisible = ref(false)

const downloadCert = () => {
  // 模拟下载证书
  const certContent = `数据资产权属登记证书\n\n证书编号: CERT-20260416-001\n持有方: ${props.holderInfo.companyName || '数联智信科技有限公司'}\n统一社会信用代码: ${props.holderInfo.creditCode || '91110108MA7L2X9B3K'}\n数据资产: ${props.tokenInfo.name || 'TDS Asset Token'}\n通证标识: TAT-${props.tokenInfo.symbol || '001'}\n合约地址: 0x7f4e...3b9c\n区块链网络: ${props.blockchain.chainName || '星继链网'}\n存证时间: ${mintTime.value}\n区块高度: #18920340`
  const blob = new Blob([certContent], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `数字资产权属证书_CERT-20260416-001.txt`
  a.click()
  URL.revokeObjectURL(url)
}

// ========== 进行中：通证铸造进度模拟 ==========
const tokenStepLabel = computed(() => {
  const p = props.progress
  if (p < 10) return '正在初始化通证引擎...'
  if (p < 25) return '正在核验资产信息...'
  if (p < 40) return '正在绑定持有方身份...'
  if (p < 55) return '正在执行权属登记...'
  if (p < 70) return '正在生成Token合约...'
  if (p < 85) return '正在部署到区块链...'
  if (p < 95) return '正在完成铸造确认...'
  return '通证铸造完成'
})

const tokenSimData = reactive({
  phase: '-',
  contractStatus: '-',
  confirmNodes: '-',
  blockHeight: 0
})

watch(() => props.progress, (val) => {
  if (val < 10) { tokenSimData.phase = '引擎初始化'; tokenSimData.contractStatus = '-' }
  else if (val < 25) { tokenSimData.phase = '资产核验'; tokenSimData.contractStatus = '待生成' }
  else if (val < 40) { tokenSimData.phase = '身份绑定'; tokenSimData.contractStatus = '待生成' }
  else if (val < 55) { tokenSimData.phase = '权属登记'; tokenSimData.contractStatus = '生成中' }
  else if (val < 70) { tokenSimData.phase = '合约生成'; tokenSimData.contractStatus = '已生成' }
  else if (val < 85) { tokenSimData.phase = '链上部署'; tokenSimData.contractStatus = '部署中' }
  else { tokenSimData.phase = '铸造确认'; tokenSimData.contractStatus = '已部署' }

  if (val >= 70) {
    tokenSimData.confirmNodes = Math.min(21, Math.floor(val / 5)) + '/21'
    tokenSimData.blockHeight = 18920340 + Math.floor(val / 2)
  } else {
    tokenSimData.confirmNodes = '-'
    tokenSimData.blockHeight = 0
  }
})

// ========== 时间 ==========
const bindTime = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
})

const mintTime = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
})

// ========== 证书数据 ==========
// 数据来源
const dataSourceLabel = computed(() => {
  if (!props.collectionSources || props.collectionSources.length === 0) {
    return '未知'
  }
  if (props.collectionSources.length > 1) {
    return '多模态数据'
  }
  const mode = props.collectionSources[0].mode
  const modeLabels = {
    file: '文件上传',
    database: '数据库采集',
    api: 'API接口',
    iot: '物联网设备',
    agent: '智能代理'
  }
  return modeLabels[mode] || mode
})

// 证书编号
const certificateNo = computed(() => {
  const now = new Date()
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `DATA-${dateStr}-${randomStr}`
})

// 存证哈希（生成一个模拟的哈希值）
const evidenceHash = computed(() => {
  const hash = '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6)
  return hash
})

// 为证书预览弹窗准备的数据
const certificateDataForModal = computed(() => ({
  companyName: props.holderInfo.companyName || '数联智信科技有限公司',
  creditCode: props.holderInfo.creditCode || '91110108MA7L2X9B3K',
  assetName: props.assetName || props.tokenInfo.name || '数据资产',
  dataSource: dataSourceLabel.value,
  evidenceHash: evidenceHash.value,
  evidenceTime: mintTime.value,
  issuer: '智元数联(上海)科技有限公司',
  blockchainName: props.blockchain.chainName || '星继链网 Bisyn',
  certificateNo: certificateNo.value
}))

const certFiles = computed(() => {
  const d = certificateDataForModal.value
  return [{
    name: '数据资产权属证书',
    fileNo: d.certificateNo,
    issuer: d.issuer,
    issueDate: (d.evidenceTime || '').split(' ')[0] || new Date().toLocaleDateString('zh-CN')
  }]
})

const certHtmlContent = computed(() => {
  const d = certificateDataForModal.value
  const evidenceDate = (d.evidenceTime || '').split(' ')[0] || new Date().toISOString().split('T')[0]
  return `<div class="certificate-container"><div class="certificate-wrapper"><img src="/images/zsmd.png" alt="证书背景" class="certificate-bg" /><div class="certificate-content"><div class="cert-header"><h1 class="cert-title">数据产权存证证书</h1><div class="cert-no">登记编号：${d.certificateNo}</div></div><div class="cert-body"><div class="cert-item"><span class="cert-label">登记主体</span><span class="cert-value">${d.companyName}</span></div><div class="cert-item"><span class="cert-label">统一信用代码</span><span class="cert-value">${d.creditCode}</span></div><div class="cert-item"><span class="cert-label">数据名称</span><span class="cert-value">${d.assetName}</span></div><div class="cert-item"><span class="cert-label">数据来源</span><span class="cert-value">${d.dataSource}</span></div><div class="cert-item"><span class="cert-label">存证哈希</span><span class="cert-value">${d.evidenceHash}</span></div><div class="cert-item"><span class="cert-label">存证时间</span><span class="cert-value">${d.evidenceTime}</span></div><div class="cert-item"><span class="cert-label">发证单位</span><span class="cert-value">${d.issuer}</span></div></div><div class="cert-footer"><div class="cert-qr-section"><div class="cert-qr-code"><img src="/images/ewm.png" alt="二维码" /></div><span class="saoma">扫码查看更多信息</span></div><div class="cert-stamp"><div class="gongzhang1">发证时间：${evidenceDate}</div><div class="gongzhang2">${d.blockchainName}</div><img class="cert-seal" src="/images/z1.png" alt="印章" /></div></div></div></div></div>`
})
</script>

<style scoped>
.token-step-panel { display: block; }
.panel-header-simple {
  display: flex; flex-direction: row;
  align-items: center; justify-content: space-between;
  margin-bottom: 16px;
}
.panel-title {
  font-size: 16px; font-weight: 600; color: #262626;
  display: flex; align-items: center; gap: 10px;
}
.panel-status-badge { font-size: 12px; padding: 2px 8px; border-radius: 10px; font-weight: normal; }
.panel-status-badge.completed { background: #f6ffed; color: #52C41A; }
.panel-status-badge.active { background: #e6f7ff; color: #1890ff; }
.panel-status-badge.pending { background: #f5f5f5; color: #8c8c8c; }
.panel-desc { font-size: 13px; color: #8c8c8c; }
.panel-body-compact { padding: 0; }

/* ========== 顶部两栏布局 ========== */
.top-two-col { display: flex; gap: 16px; }
.top-col-left { flex: 1; min-width: 0; }
.top-col-right { flex: 1; min-width: 0; }

.section-subtitle-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.section-subtitle-row .section-subtitle { margin-bottom: 0; }
.section-subtitle { font-size: 14px; font-weight: 500; color: #262626; margin: 0; }
.field-summary-tag { font-size: 12px; color: #8c8c8c; padding: 3px 10px; background: #f5f5f5; border-radius: 4px; }

/* ========== 数据资产信息 ========== */
.asset-info-card {
  padding: 16px; background: #f9f9f9; border-radius: 10px;
}
.asset-info-list { display: flex; flex-direction: column; gap: 8px; }
.asset-info-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 12px; background: #fff; border: 1px solid #f0f0f0;
  border-radius: 8px;
}
.asset-info-label {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; font-weight: 500; color: #262626;
}
.info-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
.info-dot.governance { background: #FA541C; }
.info-dot.qa { background: #1890FF; }
.info-dot.annotate { background: #722ED1; }
.info-dot.classify { background: #13C2C2; }
.info-dot.scene { background: #EB2F96; }
.asset-info-value { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.info-tag { font-size: 11px; padding: 2px 8px; border-radius: 3px; font-weight: 500; }
.info-tag.done { background: #f6ffed; color: #52C41A; }
.info-tag.category { background: #e6fffb; color: #13C2C2; }
.info-tag.scene { background: #fff0f6; color: #EB2F96; }
.info-count { font-size: 12px; color: #8c8c8c; }

/* ========== 证书操作区域 ========== */
.cert-action-wrap {
  display: flex; align-items: center; justify-content: center;
  padding: 40px 0; background: linear-gradient(135deg, #f6ffed 0%, #e6f7ff 100%);
  border-radius: 10px;
}
.btn-cert-view-main {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 8px 16px; background: #fff; border: 1.5px solid #d9f7be;
  border-radius: 8px; font-size: 14px; color: #52C41A; cursor: pointer;
  transition: all 0.2s; font-weight: 500;
}
.btn-cert-view-main:hover { border-color: #52C41A; background: #f6ffed; box-shadow: 0 2px 8px rgba(82,196,26,0.15); }
.btn-cert-view-main svg { width: 18px; height: 18px; }

/* ========== 步骤区段 ========== */

/* ========== 步骤区段 ========== */
.token-step-section { margin-top: 20px; padding-top: 16px; border-top: 1px dashed #e8eaee; }
.token-step-section:first-of-type { margin-top: 20px; }
.step-done-badge {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 3px 10px; background: #f6ffed; color: #52C41A;
  border-radius: 4px; font-size: 12px; font-weight: 500;
}
.step-done-badge svg { width: 14px; height: 14px; }

/* ========== 身份绑定与权属登记 ========== */
.identity-bind-card {
  padding: 16px; background: #f9f9f9; border-radius: 10px;
}
.identity-owner-row {
  display: flex; align-items: center; gap: 14px;
  padding-bottom: 14px; border-bottom: 1px dashed #e8eaee; margin-bottom: 14px;
}
.owner-avatar {
  width: 44px; height: 44px; background: #e6f7ff; border-radius: 10px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.owner-avatar svg { width: 22px; height: 22px; color: #1890FF; }
.owner-info { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.owner-name { font-size: 14px; font-weight: 600; color: #262626; }
.owner-sub { font-size: 12px; color: #8c8c8c; }
.bind-verified-badge {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 10px; background: #f6ffed; color: #52C41A;
  border-radius: 4px; font-size: 12px; font-weight: 500;
}
.bind-verified-badge svg { width: 14px; height: 14px; }
.identity-bind-items { display: flex; flex-direction: column; gap: 24px; }
.bind-item { display: flex; justify-content: space-between; align-items: center; }
.bind-label { font-size: 13px; color: #8c8c8c; }
.bind-value { font-size: 13px; color: #262626; }
.bind-value.hash { font-family: 'SF Mono', 'Fira Code', monospace; font-size: 12px; color: #1890FF; }

/* ========== 权利与义务 ========== */
.rights-duties-card {
  display: flex; gap: 0; background: #f9f9f9; border-radius: 10px; overflow: hidden;
}
.rd-column { flex: 1; padding: 16px; }
.rd-divider { width: 1px; background: #e8eaee; }
.rd-header {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; font-weight: 600; margin-bottom: 12px;
}
.rd-header svg { width: 16px; height: 16px; }
.rd-header.rights { color: #52C41A; }
.rd-header.duties { color: #FA541C; }
.rd-list { display: flex; flex-direction: column; gap: 8px; }
.rd-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #595959; }
.rd-check {
  width: 16px; height: 16px; background: #f6ffed; border: 1px solid #b7eb8f;
  border-radius: 3px; position: relative; flex-shrink: 0;
}
.rd-check::after {
  content: ''; position: absolute; left: 4px; top: 1px;
  width: 5px; height: 9px; border: solid #52C41A; border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.rd-dot {
  width: 16px; height: 16px; border: 1.5px solid #ffd8bf; background: #fff7e6;
  border-radius: 3px; flex-shrink: 0;
}

/* ========== 通证报告卡片 ========== */
.qa-report-card {
  background: #f9f9f9; border-radius: 10px; padding: 16px;
}
.report-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.report-title { font-size: 14px; font-weight: 500; color: #262626; }
.report-date { font-size: 12px; color: #8c8c8c; }
.report-content { display: flex; flex-direction: column; gap: 24px; }
.report-item { display: flex; justify-content: space-between; }
.report-label { font-size: 13px; color: #8c8c8c; }
.report-value { font-size: 13px; color: #262626; }
.report-value.pass { color: #52C41A; font-weight: 500; }
.report-value.hash { font-family: 'SF Mono', 'Fira Code', monospace; font-size: 12px; color: #1890FF; }

/* ========== 进行中 ========== */
.active-progress-card {
  display: flex; gap: 16px; padding: 20px;
  background: linear-gradient(135deg, #f6ffed 0%, #e6f7ff 100%); border-radius: 12px;
}
.progress-icon { width: 48px; height: 48px; position: relative; }
.spinner-ring {
  position: absolute; inset: 0; border: 3px solid #d9f7be; border-top-color: #52C41A;
  border-radius: 50%; animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.progress-icon svg { position: absolute; inset: 0; margin: auto; width: 24px; height: 24px; color: #52C41A; }
.progress-info { flex: 1; }
.progress-label { font-size: 14px; font-weight: 500; color: #262626; }
.progress-bar-container { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.progress-bar-track { flex: 1; height: 8px; background: #d9f7be; border-radius: 4px; overflow: hidden; }
.progress-bar-fill { height: 100%; background: linear-gradient(90deg, #52C41A, #73d13d); border-radius: 4px; transition: width 0.3s; }
.progress-percent { font-size: 14px; font-weight: 600; color: #52C41A; min-width: 40px; }
.progress-sim-data {
  display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px;
  margin-top: 14px; padding-top: 14px; border-top: 1px dashed #b7eb8f;
}
.sim-data-item { display: flex; align-items: center; gap: 6px; min-width: 0; }
.sim-label { font-size: 11px; color: #8c8c8c; white-space: nowrap; flex-shrink: 0; }
.sim-value { font-size: 11px; color: #262626; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ========== 待处理 ========== */
.pending-content { text-align: center; padding: 32px 20px; }
.pending-text { font-size: 15px; color: #2563EB; display: block; margin-bottom: 16px; }
.pending-rules { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; margin-bottom: 160px; }
.rule-tag { font-size: 12px; padding: 4px 10px; background: #f5f5f5; border-radius: 4px; color: #595959; }
.btn-start-step {
  background: #2563EB;
  border: none; color: #fff; padding: 8px 16px; border-radius: 8px;
  font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.2s;
  display: inline-flex; align-items: center; gap: 8px;
}
.btn-start-step:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(24,144,255,0.3); }
.btn-start-step:disabled { opacity: 0.45; cursor: not-allowed; filter: none; transform: none; box-shadow: none; }
.btn-start-step svg { width: 16px; height: 16px; }
.step-hint { font-size: 14px; color: #999; margin-top: 10px; }

/* ========== 底部操作 ========== */
.action-row { display: flex; gap: 12px; margin-top: 20px; justify-content: center; }
.btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px; }
.btn-outline { background: #fff; border: 1px solid #d9d9d9; color: #595959; }
.btn-outline:hover { border-color: #1890ff; color: #1890ff; }
.btn-primary { background: #1890ff; border: 1px solid #1890ff; color: #fff; }
.btn-primary:hover { background: #40a9ff; }
.btn svg { width: 16px; height: 16px; }
</style>
