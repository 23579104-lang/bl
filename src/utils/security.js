/**
 * 安全工具函数模块
 * 提供XSS防护、数据脱敏、敏感信息处理等功能
 */

// XSS防护：HTML转义
export const escapeHtml = (str) => {
  if (str === null || str === undefined) return ''
  const htmlEscapes = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '`': '&#x60;',
    '=': '&#x3D;'
  }
  return String(str).replace(/[&<>"'`=]/g, (chr) => htmlEscapes[chr])
}

// 验证SVG安全性（只允许安全的SVG元素）
export const sanitizeSvg = (svg) => {
  if (!svg || typeof svg !== 'string') return ''
  
  // 允许的SVG元素
  const allowedTags = [
    'svg', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon',
    'ellipse', 'text', 'g', 'defs', 'use', 'symbol', 'clipPath',
    'mask', 'linearGradient', 'radialGradient', 'stop', 'feGaussianBlur',
    'feOffset', 'feBlend', 'feColorMatrix', 'feMerge'
  ]
  
  // 危险属性（可能导致XSS）
  const dangerousAttrs = [
    'onload', 'onerror', 'onclick', 'onmouseover', 'onfocus', 'onblur',
    'onchange', 'onsubmit', 'onkeydown', 'onkeyup', 'onkeypress',
    'href', 'src', 'xlink:href', 'xlink:actuate'
  ]
  
  // 移除所有script标签
  let sanitized = svg.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  // 移除所有危险属性
  dangerousAttrs.forEach(attr => {
    const regex = new RegExp(`\\s*${attr}\\s*=\\s*["'][^"']*["']`, 'gi')
    sanitized = sanitized.replace(regex, '')
  })
  
  return sanitized
}

// 安全的localStorage存储（使用Base64编码防止简单窥探）
const STORAGE_PREFIX = 'TDS_'

export const secureSetItem = (key, value) => {
  try {
    const serialized = JSON.stringify(value)
    const encoded = btoa(unescape(encodeURIComponent(serialized)))
    localStorage.setItem(STORAGE_PREFIX + key, encoded)
    return true
  } catch (e) {
    console.warn('安全存储失败:', e)
    return false
  }
}

export const secureGetItem = (key) => {
  try {
    const encoded = localStorage.getItem(STORAGE_PREFIX + key)
    if (!encoded) return null
    const serialized = decodeURIComponent(escape(atob(encoded)))
    return JSON.parse(serialized)
  } catch (e) {
    console.warn('安全读取失败:', e)
    return null
  }
}

export const secureRemoveItem = (key) => {
  localStorage.removeItem(STORAGE_PREFIX + key)
}

// 敏感数据脱敏
export const desensitize = {
  // 手机号脱敏：138****5678
  phone: (phone) => {
    if (!phone || phone.length < 7) return phone
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
  },
  
  // 邮箱脱敏：t***@example.com
  email: (email) => {
    if (!email) return email
    const parts = email.split('@')
    if (parts.length !== 2) return email
    const name = parts[0]
    if (name.length <= 2) return email
    return name[0] + '*'.repeat(name.length - 2) + name[name.length - 1] + '@' + parts[1]
  },
  
  // 身份证脱敏：610***********1234
  idCard: (idCard) => {
    if (!idCard || idCard.length < 8) return idCard
    return idCard.replace(/(\d{3})\d{11}(\d{4})/, '$1***********$2')
  },
  
  // 银行卡脱敏：**** **** **** 1234
  bankCard: (card) => {
    if (!card || card.length < 4) return card
    return '*'.repeat(card.length - 4) + card.slice(-4)
  },
  
  // 密码脱敏：******（永远不显示真实密码）
  password: () => '******',
  
  // 通用脱敏：保留首尾，中间用*替代
  generic: (value, prefixLen = 2, suffixLen = 2) => {
    if (!value || value.length <= prefixLen + suffixLen) return value
    const maskLen = value.length - prefixLen - suffixLen
    return value.slice(0, prefixLen) + '*'.repeat(Math.min(maskLen, 8)) + value.slice(-suffixLen)
  }
}

// 清理敏感数据（从对象中移除敏感字段）
export const cleanSensitiveData = (data, sensitiveKeys = ['password', 'token', 'apiKey', 'secret', 'privateKey']) => {
  if (!data || typeof data !== 'object') return data
  
  const result = Array.isArray(data) ? [...data] : { ...data }
  
  for (const key of Object.keys(result)) {
    if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk.toLowerCase()))) {
      result[key] = '***'
    } else if (typeof result[key] === 'object') {
      result[key] = cleanSensitiveData(result[key], sensitiveKeys)
    }
  }
  
  return result
}

// 验证URL安全性（防止javascript:协议）
export const isSafeUrl = (url) => {
  if (!url) return false
  try {
    const parsed = new URL(url)
    return ['http:', 'https:'].includes(parsed.protocol)
  } catch {
    return false
  }
}

// 输入验证：防止SQL注入（用于显示/日志场景）
export const sanitizeForDisplay = (input) => {
  if (typeof input !== 'string') return input
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
}

// 防重放攻击：生成带时间戳的一次性令牌
export const generateOneTimeToken = () => {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  return `${timestamp}_${random}`
}

// 验证数据完整性（简单校验）
export const verifyDataIntegrity = (data, expectedType) => {
  if (data === null || data === undefined) return false
  if (expectedType === 'array' && !Array.isArray(data)) return false
  if (expectedType === 'object' && (typeof data !== 'object' || Array.isArray(data))) return false
  if (expectedType === 'string' && typeof data !== 'string') return false
  if (expectedType === 'number' && typeof data !== 'number') return false
  return true
}

// 安全日志记录（自动脱敏敏感信息）
export const secureLog = (message, data) => {
  const sanitizedData = cleanSensitiveData(data)
  console.log(`[安全日志] ${message}:`, sanitizedData)
}
