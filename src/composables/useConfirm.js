import { ref } from 'vue'

export function useConfirm(options = {}) {
  const { confirmText = '确认删除', cancelText = '取消' } = options

  const visible = ref(false)
  const message = ref('')
  const title = ref('确认操作')
  const type = ref('warning')
  const callback = ref(null)

  const open = (msg, cb, opts = {}) => {
    message.value = msg
    title.value = opts.title || '确认操作'
    callback.value = cb
    type.value = opts.type || 'warning'
    visible.value = true
  }

  const close = () => {
    visible.value = false
    message.value = ''
    title.value = '确认操作'
    callback.value = null
  }

  const confirm = () => {
    if (callback.value) callback.value()
    close()
  }

  return { visible, message, title, type, confirmText, cancelText, open, close, confirm }
}
