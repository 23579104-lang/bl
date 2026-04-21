import { ref, computed, onMounted, onUnmounted } from 'vue'
import { secureGetItem, secureSetItem } from '@/utils/security'

/**
 * 资产步骤进度动画 Composable
 * @param {Object} asset - 资产对象
 * @param {Function} onComplete - 进度完成回调
 */
export function useAssetProgress(asset, onComplete) {
  const PROGRESS_DURATION = 8000 // 8秒完成
  const PROGRESS_INTERVAL = 50   // 每50ms更新一次
  const STORAGE_KEY = 'tds_user_assets'

  let progressTimer = null
  const animatedValues = ref({
    fieldCount: 0,
    recordCount: 0,
    categoryCount: 0,
    score: 0,
    issueCount: 0,
    sensitiveFields: 0,
    blockHeight: 0,
    nodeCount: 0
  })

  const targetMetricsMap = {
    0: { fieldCount: 28, recordCount: 258000, categoryCount: 5 },
    1: { score: 92, issueCount: 179 },
    2: { sensitiveFields: 4 },
    3: { blockHeight: 18234, nodeCount: 5 },
    4: { tokenValue: 0 }
  }

  const updateAnimatedValues = (progress, stepIndex) => {
    const targets = targetMetricsMap[stepIndex]
    if (!targets) return

    const ratio = progress / 100

    if (stepIndex === 0) {
      animatedValues.value.fieldCount = Math.floor(targets.fieldCount * ratio)
      animatedValues.value.recordCount = Math.floor(targets.recordCount * ratio)
      animatedValues.value.categoryCount = Math.floor(targets.categoryCount * ratio)
    } else if (stepIndex === 1) {
      animatedValues.value.score = Math.floor(targets.score * ratio)
      animatedValues.value.issueCount = Math.floor(targets.issueCount * ratio)
    } else if (stepIndex === 2) {
      animatedValues.value.sensitiveFields = Math.floor(targets.sensitiveFields * ratio)
    } else if (stepIndex === 3) {
      animatedValues.value.blockHeight = Math.floor(targets.blockHeight * ratio)
      animatedValues.value.nodeCount = Math.floor(targets.nodeCount * ratio)
    }
  }

  const startTimer = () => {
    stopTimer()

    const stepIndex = asset.value?.steps?.findIndex(s => s.state === 'active')
    if (stepIndex === -1 || !asset.value?.steps) return

    const step = asset.value.steps[stepIndex]
    const startProgress = step.progress || 0
    const startTime = Date.now()

    progressTimer = setInterval(() => {
      const elapsed = Date.now() - startTime
      const newProgress = Math.min(100, startProgress + Math.floor((elapsed / PROGRESS_DURATION) * (100 - startProgress)))

      const currentIndex = asset.value.steps.findIndex(s => s.state === 'active')
      if (currentIndex !== -1) {
        asset.value.steps[currentIndex].progress = newProgress
        updateAnimatedValues(newProgress, currentIndex)

        if (newProgress >= 100) {
          stopTimer()
          asset.value.steps[currentIndex].progress = 100

          setTimeout(() => {
            const idx = asset.value.steps.findIndex(s => s.state === 'active')
            if (idx !== -1) {
              asset.value.steps[idx].state = 'completed'
              asset.value.steps[idx].time = '刚刚'
              // 步骤完成后同步保存到 localStorage
              saveAssetToStorage()
              if (onComplete) onComplete(idx)
            }
          }, 600)
        }
      }
    }, PROGRESS_INTERVAL)
  }

  const stopTimer = () => {
    if (progressTimer) {
      clearInterval(progressTimer)
      progressTimer = null
    }
  }

  // 步骤完成后将资产数据同步保存到 localStorage
  const saveAssetToStorage = () => {
    try {
      const saved = secureGetItem(STORAGE_KEY)
      const assets = saved && Array.isArray(saved) ? saved : []
      const idx = assets.findIndex(a => String(a.id) === String(asset.value?.id))
      if (idx >= 0) {
        assets[idx] = asset.value
      } else {
        assets.push(asset.value)
      }
      secureSetItem(STORAGE_KEY, assets)
    } catch (e) {
      console.warn('保存资产步骤状态失败:', e)
    }
  }

  onUnmounted(() => {
    stopTimer()
  })

  return {
    animatedValues,
    startTimer,
    stopTimer,
    updateAnimatedValues
  }
}
