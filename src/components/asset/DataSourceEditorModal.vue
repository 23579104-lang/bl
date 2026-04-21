<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="visible" class="modal-mask" @click.self="handleClose">
        <Transition name="modal-pop" appear>
          <div v-if="visible" class="modal-box">
            <!-- 头部 -->
            <div class="modal-head">
              <div class="modal-head-left">
                <div class="modal-dot"></div>
                <h3 class="modal-head-title">{{ dialogTitle }}</h3>
              </div>
              <button class="modal-close" @click="handleClose" aria-label="关闭">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>

            <!-- 表单内容 -->
            <div class="modal-form">
              <!-- 数据源名称 -->
              <div class="form-item">
                <label class="form-label">数据源名称</label>
                <input class="form-input" v-model="formData.name" placeholder="请输入数据源名称" />
              </div>

              <!-- 文件上传 -->
              <template v-if="mode === 'file'">
                <div class="form-item">
                  <label class="form-label">文件类型</label>
                  <select class="form-select" v-model="formData.fileType">
                    <option value="csv">CSV</option>
                    <option value="xlsx">Excel</option>
                    <option value="json">JSON</option>
                    <option value="xml">XML</option>
                  </select>
                </div>
                <div class="form-item">
                  <label class="form-label">上传文件</label>
                  <div class="upload-area" @click="triggerUpload" @dragover.prevent @drop.prevent="handleDrop">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    <span>{{ formData.fileName || '点击或拖拽上传文件' }}</span>
                    <input ref="fileInput" type="file" style="display:none" @change="handleFileChange" />
                  </div>
                </div>
              </template>

              <!-- 数据库导入 -->
              <template v-else-if="mode === 'database'">
                <div class="form-item-row-2col">
                  <div class="form-item">
                    <label class="form-label">数据库类型</label>
                    <select class="form-select" v-model="formData.dbType">
                      <option value="mysql">MySQL</option>
                      <option value="postgresql">PostgreSQL</option>
                      <option value="oracle">Oracle</option>
                      <option value="sqlserver">SQL Server</option>
                    </select>
                  </div>
                  <div class="form-item">
                    <label class="form-label">数据库名</label>
                    <input class="form-input" v-model="formData.database" placeholder="请输入数据库名" />
                  </div>
                </div>
                <div class="form-item">
                  <label class="form-label">连接地址</label>
                  <input class="form-input" v-model="formData.host" placeholder="127.0.0.1:3306" />
                </div>
                <div class="form-item-row-2col">
                  <div class="form-item">
                    <label class="form-label">用户名</label>
                    <input class="form-input" v-model="formData.username" placeholder="请输入用户名" />
                  </div>
                  <div class="form-item">
                    <label class="form-label">密码</label>
                    <input class="form-input" v-model="formData.password" type="password" placeholder="请输入密码" />
                  </div>
                </div>
              </template>

              <!-- API接入 -->
              <template v-else-if="mode === 'api'">
                <div class="form-item-row-2col">
                  <div class="form-item">
                    <label class="form-label">请求方法</label>
                    <select class="form-select" v-model="formData.method">
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                    </select>
                  </div>
                  <div class="form-item">
                    <label class="form-label">认证方式</label>
                    <select class="form-select" v-model="formData.authType">
                      <option value="none">无认证</option>
                      <option value="apikey">API Key</option>
                      <option value="oauth2">OAuth 2.0</option>
                    </select>
                  </div>
                </div>
                <div class="form-item">
                  <label class="form-label">API地址</label>
                  <input class="form-input" v-model="formData.url" placeholder="https://api.example.com/data" />
                </div>
              </template>

              <!-- IoT连接 -->
              <template v-else-if="mode === 'iot'">
                <div class="form-item-row-2col">
                  <div class="form-item">
                    <label class="form-label">协议类型</label>
                    <select class="form-select" v-model="formData.iotProtocol">
                      <option value="mqtt">MQTT</option>
                      <option value="modbus">Modbus</option>
                      <option value="opcua">OPC-UA</option>
                      <option value="coap">CoAP</option>
                    </select>
                  </div>
                  <div class="form-item">
                    <label class="form-label">Topic</label>
                    <input class="form-input" v-model="formData.iotTopic" placeholder="/devices/+/telemetry" />
                  </div>
                </div>
                <div class="form-item">
                  <label class="form-label">连接地址</label>
                  <input class="form-input" v-model="formData.iotEndpoint" placeholder="tcp://broker.example.com:1883" />
                </div>
                <div class="form-item-row-2col">
                  <div class="form-item">
                    <label class="form-label">用户名</label>
                    <input class="form-input" v-model="formData.username" placeholder="请输入用户名（可选）" />
                  </div>
                  <div class="form-item">
                    <label class="form-label">密码</label>
                    <input class="form-input" v-model="formData.password" type="password" placeholder="请输入密码（可选）" />
                  </div>
                </div>
              </template>

              <!-- 流数据 -->
              <template v-else-if="mode === 'stream'">
                <div class="form-item-row-2col">
                  <div class="form-item">
                    <label class="form-label">数据源类型</label>
                    <select class="form-select" v-model="formData.streamType">
                      <option value="kafka">Kafka</option>
                      <option value="rabbitmq">RabbitMQ</option>
                      <option value="redis">Redis</option>
                      <option value="websocket">WebSocket</option>
                    </select>
                  </div>
                  <div class="form-item">
                    <label class="form-label">消费者组</label>
                    <input class="form-input" v-model="formData.consumerGroup" placeholder="请输入消费者组（可选）" />
                  </div>
                </div>
                <div class="form-item-row-2col">
                  <div class="form-item">
                    <label class="form-label">服务器地址</label>
                    <input class="form-input" v-model="formData.streamEndpoint" placeholder="localhost:9092" />
                  </div>
                  <div class="form-item">
                    <label class="form-label">Topic/Channel</label>
                    <input class="form-input" v-model="formData.streamTopic" placeholder="请输入Topic或Channel" />
                  </div>
                </div>
              </template>
            </div>

            <!-- 底部 -->
            <div class="modal-foot">
              <button class="btn-cancel" @click="handleClose">取消</button>
              <button class="btn-submit" @click="handleSave">确认添加</button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  mode: { type: String, default: 'file' }
})

const emit = defineEmits(['update:visible', 'save'])

const titleMap = {
  file: '文件上传',
  database: '数据库接入',
  api: 'API接入',
  iot: 'IoT设备',
  stream: '流数据源'
}

const dialogTitle = computed(() => titleMap[props.mode] || '数据源配置')

const getDefaultFormData = () => ({
  name: '', fileType: 'csv', fileName: '',
  dbType: 'mysql', host: '', database: '', username: '', password: '',
  url: '', method: 'GET', authType: 'none',
  iotProtocol: 'mqtt', iotEndpoint: '', iotTopic: '',
  streamType: 'kafka', streamEndpoint: '', streamTopic: '', consumerGroup: ''
})

const formData = ref(getDefaultFormData())
const fileInput = ref(null)

watch(() => props.visible, (val) => {
  if (val) formData.value = getDefaultFormData()
})

const handleClose = () => { emit('update:visible', false) }

const triggerUpload = () => { fileInput.value?.click() }

const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (file) { formData.value.fileName = file.name }
}

const handleDrop = (e) => {
  const file = e.dataTransfer.files[0]
  if (file) { formData.value.fileName = file.name }
}

const getMeta = () => {
  switch (props.mode) {
    case 'file': return formData.value.fileType
    case 'database': return formData.value.database || formData.value.host
    case 'api': return formData.value.url
    case 'iot': return `${formData.value.iotProtocol}://${formData.value.iotEndpoint}`
    case 'stream': return `${formData.value.streamType}://${formData.value.streamEndpoint}`
    default: return ''
  }
}

const handleSave = () => {
  emit('save', {
    mode: props.mode,
    name: formData.value.name || `${titleMap[props.mode] || '数据'}数据源`,
    meta: getMeta(),
    ...formData.value
  })
  emit('update:visible', false)
}
</script>

<style scoped>
/* 遮罩层 */
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
.modal-box { background: #FFFFFF; border-radius: 10px; width: 100%; max-width: 520px; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 4px 20px rgba(0,0,0,0.15); }

/* 头部 */
.modal-head { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid #E5E7EB; }
.modal-head-left { display: flex; align-items: center; gap: 10px; }
.modal-dot { width: 8px; height: 8px; background: #6B7B8C; border-radius: 50%; }
.modal-head-title { font-size: 16px; font-weight: 600; color: #1F2937; margin: 0; }
.modal-close { width: 28px; height: 28px; border: none; background: transparent; border-radius: 6px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #9CA3AF; transition: all 0.2s ease; }
.modal-close:hover { background: #F3F4F6; color: #6B7280; }
.modal-close svg { width: 18px; height: 18px; }

/* 表单 */
.modal-form { padding: 24px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; flex: 1; }
.form-item { display: flex; flex-direction: column; gap: 8px; }
.form-item-row-2col { display: flex; gap: 16px; }
.form-item-row-2col .form-item { flex: 1; }
.form-label { font-size: 13px; font-weight: 500; color: #374151; }
.form-input, .form-select { width: 100%; padding: 10px 14px; font-size: 14px; font-family: inherit; color: #1F2937; background: #FFFFFF; border: 1px solid #D1D5DB; border-radius: 6px; transition: all 0.2s ease; box-sizing: border-box; }
.form-input:hover, .form-select:hover { border-color: #9CA3AF; }
.form-input:focus, .form-select:focus { outline: none; border-color: #6B7B8C; box-shadow: 0 0 0 3px rgba(107,123,140,0.1); }
.form-input::placeholder { color: #9CA3AF; }
.form-select { appearance: auto; }

/* 上传区域 */
.upload-area { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 24px; border: 1px dashed #D1D5DB; border-radius: 6px; cursor: pointer; color: #8c8c8c; transition: all 0.2s; background: #FAFBFC; }
.upload-area:hover { border-color: #9CA3AF; background: #F9FAFB; }
.upload-area svg { width: 28px; height: 28px; }
.upload-area span { font-size: 13px; }

/* 底部 */
.modal-foot { display: flex; justify-content: flex-end; gap: 12px; padding: 20px 24px; border-top: 1px solid #E5E7EB; background: #FAFAFA; }
.btn-cancel, .btn-submit { padding: 9px 20px; font-size: 14px; font-family: inherit; font-weight: 500; border-radius: 6px; cursor: pointer; transition: all 0.2s ease; }
.btn-cancel { color: #6B7280; background: #FFFFFF; border: 1px solid #D1D5DB; }
.btn-cancel:hover { background: #F9FAFB; color: #374151; }
.btn-submit { color: #FFFFFF; background: #2563EB; border: none; }
.btn-submit:hover { background: #1D4ED8; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37,99,235,0.3); }

/* 动画 */
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.modal-pop-enter-active { transition: all 0.25s ease-out; }
.modal-pop-leave-active { transition: all 0.2s ease-in; }
.modal-pop-enter-from { transform: scale(0.95); opacity: 0; }
.modal-pop-leave-to { transform: scale(0.95); opacity: 0; }
</style>
