/**
 * 事件总线 - 用于组件间通信
 */
class EventBus {
  constructor() {
    this.listeners = new Map()
  }

  /**
   * 监听事件
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event).add(callback)
    return () => this.off(event, callback)
  }

  /**
   * 取消监听
   */
  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback)
    }
  }

  /**
   * 发送事件
   */
  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data)
        } catch (err) {
          console.error(`Error in event handler for ${event}:`, err)
        }
      })
    }
  }

  /**
   * 只监听一次
   */
  once(event, callback) {
    const wrapper = (data) => {
      this.off(event, wrapper)
      callback(data)
    }
    this.on(event, wrapper)
  }
}

const eventBus = new EventBus()

const EVENTS = {
  ASSET_UPDATED: 'asset-updated',
  ASSET_DELETED: 'asset-deleted',
  ASSET_CREATED: 'asset-created'
}

export { eventBus, EVENTS }
