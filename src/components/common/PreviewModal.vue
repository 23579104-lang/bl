<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="visible" class="modal-mask" @click.self="$emit('update:visible', false)">
        <Transition name="modal-pop" appear>
          <div v-if="visible" class="modal-box preview-modal-box">
            <div class="modal-head">
              <div class="modal-head-left">
                <div class="modal-dot"></div>
                <h3 class="modal-head-title">{{ title }}</h3>
              </div>
              <button class="modal-close" @click="$emit('update:visible', false)" aria-label="关闭">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div class="modal-form"><slot></slot></div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
defineProps({ visible: { type: Boolean, default: false }, title: { type: String, default: '预览' } })
defineEmits(['update:visible'])
</script>

<style scoped>
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
.modal-box { background: #FFFFFF; border-radius: 10px; width: 100%; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 4px 20px rgba(0,0,0,0.15); }
.preview-modal-box { max-width: 800px; }
.modal-head { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid #E5E7EB; }
.modal-head-left { display: flex; align-items: center; gap: 10px; }
.modal-dot { width: 8px; height: 8px; background: #6B7B8C; border-radius: 50%; }
.modal-head-title { font-size: 16px; font-weight: 600; color: #1F2937; margin: 0; }
.modal-close { width: 28px; height: 28px; border: none; background: transparent; border-radius: 6px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #9CA3AF; transition: all 0.2s ease; }
.modal-close:hover { background: #F3F4F6; color: #6B7280; }
.modal-close svg { width: 18px; height: 18px; }
.modal-form { padding: 24px; overflow-y: auto; flex: 1; }
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.modal-pop-enter-active { transition: all 0.25s ease-out; }
.modal-pop-leave-active { transition: all 0.2s ease-in; }
.modal-pop-enter-from { transform: scale(0.95); opacity: 0; }
.modal-pop-leave-to { transform: scale(0.95); opacity: 0; }
</style>
