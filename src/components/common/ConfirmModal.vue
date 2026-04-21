<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="visible" class="modal-mask" @click.self="handleCancel">
        <Transition name="modal-pop" appear>
          <div v-if="visible" class="modal-box confirm-modal-box">
            <!-- 头部 -->
            <div class="modal-head">
              <div class="modal-head-left">
                <div class="modal-dot"></div>
                <h3 class="modal-head-title">{{ title }}</h3>
              </div>
              <button class="modal-close" @click="handleCancel" aria-label="关闭">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <!-- 内容 -->
            <div class="modal-form confirm-content">
              <div class="confirm-icon" :class="type">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path v-if="type === 'warning'" d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                  <line v-if="type === 'warning'" x1="12" y1="9" x2="12" y2="13"/>
                  <line v-if="type === 'warning'" x1="12" y1="17" x2="12.01" y2="17"/>
                  <polyline v-if="type === 'success'" points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <p class="confirm-message" :class="{ 'success-message': type === 'success' }">{{ message }}</p>
            </div>

            <!-- 底部 -->
            <div class="modal-foot" :class="{ 'single-action': !cancelText }">
              <button v-if="cancelText" class="btn-cancel" @click="handleCancel">{{ cancelText }}</button>
              <button class="btn-submit" :class="{ 'btn-danger': type === 'warning' }" @click="handleConfirm">
                {{ confirmText }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  message: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'warning', // 'warning' | 'success'
    validator: (v) => ['warning', 'success'].includes(v)
  },
  confirmText: {
    type: String,
    default: '确认删除'
  },
  cancelText: {
    type: String,
    default: '取消'
  },
  title: {
    type: String,
    default: '确认操作'
  }
})

const emit = defineEmits(['update:visible', 'confirm', 'cancel'])

const handleConfirm = () => {
  emit('confirm')
  emit('update:visible', false)
}

const handleCancel = () => {
  emit('cancel')
  emit('update:visible', false)
}
</script>

<style scoped>
/* 遮罩层 */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

/* 弹窗框 */
.modal-box {
  background: #FFFFFF;
  border-radius: 10px;
  width: 100%;
  max-width: 420px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

/* 头部 */
.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #E5E7EB;
}

.modal-head-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-dot {
  width: 8px;
  height: 8px;
  background: #6B7B8C;
  border-radius: 50%;
}

.modal-head-title {
  font-size: 16px;
  font-weight: 600;
  color: #1F2937;
  margin: 0;
}

.modal-close {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #9CA3AF;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: #F3F4F6;
  color: #6B7280;
}

.modal-close svg {
  width: 18px;
  height: 18px;
}

/* 内容区 */
.confirm-content {
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.confirm-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.confirm-icon.warning {
  background: #FFF2F0;
  color: #FF4D4F;
}

.confirm-icon.success {
  background: #F6FFED;
  color: #52C41A;
}

.confirm-icon svg {
  width: 28px;
  height: 28px;
}

.confirm-message {
  font-size: 15px;
  color: #374151;
  line-height: 1.6;
  text-align: center;
  margin: 0;
}

.confirm-message.success-message {
  color: #52C41A;
}

/* 底部 */
.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #E5E7EB;
  background: #FAFAFA;
}

.modal-foot.single-action {
  justify-content: center;
}

.btn-cancel,
.btn-submit {
  padding: 9px 20px;
  font-size: 14px;
  font-family: inherit;
  font-weight: 500;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel {
  color: #6B7280;
  background: #FFFFFF;
  border: 1px solid #D1D5DB;
}

.btn-cancel:hover {
  background: #F9FAFB;
  color: #374151;
}

.btn-submit {
  color: #FFFFFF;
  background: #2563EB;
  border: none;
}

.btn-submit:hover {
  background: #1D4ED8;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-submit.btn-danger {
  background: #EF4444;
}

.btn-submit.btn-danger:hover {
  background: #DC2626;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

/* 动画 */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-pop-enter-active {
  transition: all 0.25s ease-out;
}

.modal-pop-leave-active {
  transition: all 0.2s ease-in;
}

.modal-pop-enter-from {
  transform: scale(0.95);
  opacity: 0;
}

.modal-pop-leave-to {
  transform: scale(0.95);
  opacity: 0;
}
</style>
