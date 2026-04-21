/**
 * 数据脱敏工具模块
 * 支持：掩码、替换、泛化、差分隐私、国密加密（SM2/SM3/SM4）
 */

import { SM3, SM4 } from './sm';

/**
 * 掩码脱敏
 * @param {string} value 原始值
 * @param {Object} options 配置项
 * @param {number} options.showStart 前端保留字符数
 * @param {number} options.showEnd 后端保留字符数
 * @param {string} options.maskChar 掩码字符
 */
export function mask(value, options = {}) {
  const { showStart = 0, showEnd = 0, maskChar = '*' } = options;
  if (!value) return value;
  const len = String(value).length;
  const start = String(value).slice(0, showStart);
  const end = String(value).slice(len - showEnd);
  const maskLen = Math.max(0, len - showStart - showEnd);
  return start + maskChar.repeat(maskLen) + end;
}

/**
 * 替换脱敏
 * @param {string} value 原始值
 * @param {Object} options 配置项
 * @param {string} options.replacement 替换字符
 */
export function replace(value, options = {}) {
  const { replacement = '***' } = options;
  return replacement;
}

/**
 * 泛化脱敏（降低精度）
 * @param {string|number} value 原始值
 * @param {Object} options 配置项
 * @param {number} options.precision 精度（小数位数）
 * @param {number} options.coordinatePrecision 坐标精度降低（度数）
 */
export function generalize(value, options = {}) {
  const { precision = 2, coordinatePrecision = 0.01 } = options;
  
  // 处理坐标泛化
  if (typeof value === 'string' && /^\d+\.\d+,\d+\.\d+$/.test(value)) {
    const [lon, lat] = value.split(',').map(Number);
    const roundedLon = Math.round(lon / coordinatePrecision) * coordinatePrecision;
    const roundedLat = Math.round(lat / coordinatePrecision) * coordinatePrecision;
    return `${roundedLon.toFixed(3)},${roundedLat.toFixed(3)}`;
  }
  
  // 处理数值泛化
  if (typeof value === 'number') {
    const factor = Math.pow(10, precision);
    return Math.round(value * factor) / factor;
  }
  
  return value;
}

/**
 * 差分隐私（数值型）- Laplace机制
 * @param {number} value 原始数值
 * @param {Object} options 配置项
 * @param {number} options.epsilon 隐私预算（越小越隐私）
 * @param {number} options.sensitivity 敏感度
 */
export function differentialPrivacy(value, options = {}) {
  const { epsilon = 0.1, sensitivity = 1 } = options;
  // Laplace噪声
  const u = Math.random() - 0.5;
  const noise = -sensitivity / epsilon * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
  return value + noise;
}

/**
 * SM3哈希（不可逆脱敏）
 * @param {string} value 原始值
 */
export function sm3Hash(value) {
  return SM3(value);
}

/**
 * SM4加密
 * @param {string} value 原始值
 * @param {string} key 密钥（16字符）
 */
export function sm4Encrypt(value, key) {
  const sm4 = new SM4(key);
  return sm4.encrypt(value);
}

/**
 * SM4解密
 * @param {string} encrypted 加密值
 * @param {string} key 密钥（16字符）
 */
export function sm4Decrypt(encrypted, key) {
  const sm4 = new SM4(key);
  return sm4.decrypt(encrypted);
}

/**
 * 敏感信息识别器
 */
export const SensitiveDataDetector = {
  // 常用正则模式
  patterns: {
    idCard: {
      // 身份证号（15位或18位）
      regex: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/,
      description: '身份证号',
      priority: 'CRITICAL'
    },
    phone: {
      // 手机号
      regex: /^1[3-9]\d{9}$/,
      description: '手机号',
      priority: 'HIGH'
    },
    bankCard: {
      // 银行卡号（14-19位）
      regex: /^([1-9]{1})\d{14,18}$/,
      description: '银行卡号',
      priority: 'CRITICAL'
    },
    email: {
      // 邮箱
      regex: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      description: '邮箱地址',
      priority: 'MEDIUM'
    },
    ipAddress: {
      // IP地址
      regex: /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
      description: 'IP地址',
      priority: 'MEDIUM'
    },
    coordinate: {
      // 经纬度坐标
      regex: /^(-?\d+(\.\d+)?),\s*(-?\d+(\.\d+)?)$/,
      description: 'GPS坐标',
      priority: 'HIGH'
    },
    address: {
      // 详细地址
      regex: /.*省.*市.*区.*路.*号.*/,
      description: '详细地址',
      priority: 'MEDIUM'
    }
  },

  /**
   * 检测文本中的敏感信息
   * @param {string} text 待检测文本
   * @returns {Array} 检测到的敏感信息列表
   */
  detect(text) {
    const results = [];
    
    for (const [type, pattern] of Object.entries(this.patterns)) {
      if (pattern.regex.test(text)) {
        results.push({
          type,
          description: pattern.description,
          priority: pattern.priority,
          value: text,
          matchedPattern: pattern.regex.source
        });
      }
    }
    
    return results;
  },

  /**
   * 检测对象中的敏感字段
   * @param {Object} obj 待检测对象
   * @param {Object} fieldMapping 字段映射（中文名称）
   * @returns {Object} 检测结果
   */
  detectObject(obj, fieldMapping = {}) {
    const sensitiveFields = [];
    const sensitiveValues = [];

    for (const [key, value] of Object.entries(obj)) {
      const fieldName = fieldMapping[key] || key;
      const valueStr = String(value);
      
      // 检测字段名是否包含敏感词
      const sensitiveKeywords = ['身份证', '手机', '电话', '银行卡', '密码', '地址', '坐标', '姓名', 'email'];
      const isSensitiveField = sensitiveKeywords.some(kw => 
        fieldName.includes(kw) || key.toLowerCase().includes(kw.toLowerCase())
      );

      // 检测字段值
      const valueMatches = this.detect(valueStr);

      if (isSensitiveField || valueMatches.length > 0) {
        sensitiveFields.push({
          field: key,
          fieldName,
          matchedTypes: valueMatches.map(m => m.type)
        });
        
        sensitiveValues.push({
          field: key,
          value: value,
          matches: valueMatches
        });
      }
    }

    return {
      hasSensitive: sensitiveFields.length > 0,
      sensitiveFields,
      sensitiveValues,
      overallPriority: this.calculateOverallPriority(sensitiveFields)
    };
  },

  /**
   * 计算整体敏感度等级
   */
  calculateOverallPriority(fields) {
    const priorityOrder = { 'CRITICAL': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
    const maxPriority = Math.max(...fields.map(f => {
      const types = f.matchedTypes || [];
      return Math.max(...types.map(t => priorityOrder[this.patterns[t]?.priority] || 0));
    }));
    
    const priorityMap = { 4: 'CRITICAL', 3: 'HIGH', 2: 'MEDIUM', 1: 'LOW' };
    return priorityMap[maxPriority] || 'LOW';
  }
};

/**
 * 数据脱敏引擎
 */
export class DesensitizationEngine {
  constructor(config = {}) {
    this.rules = config.rules || [];
    this.defaultPolicy = config.defaultPolicy || 'MASK';
  }

  /**
   * 添加脱敏规则
   */
  addRule(rule) {
    this.rules.push(rule);
  }

  /**
   * 应用单个脱敏规则
   */
  applyRule(value, rule) {
    const { algorithm, params = {} } = rule;
    
    switch (algorithm) {
      case 'MASK':
        return mask(value, params);
      case 'REPLACE':
        return replace(value, params);
      case 'GENERALIZE':
        return generalize(value, params);
      case 'DIFF_PRIVACY':
        return differentialPrivacy(value, params);
      case 'SM3':
        return sm3Hash(value);
      case 'SM4':
        return sm4Encrypt(value, params.key || 'defaultKey12345678');
      default:
        return value;
    }
  }

  /**
   * 批量脱敏数据
   * @param {Array} dataList 数据列表
   * @param {Object} policy 脱敏策略
   * @returns {Array} 脱敏后的数据
   */
  batchProcess(dataList, policy) {
    const { rules, mode = 'STATIC' } = policy;
    
    return dataList.map(item => {
      const desensitized = { ...item };
      
      for (const rule of rules) {
        const { field, algorithm, params } = rule;
        
        if (desensitized[field] !== undefined) {
          desensitized[field] = this.applyRule(desensitized[field], { algorithm, params });
          desensitized[`${field}_desensitized`] = true;
        }
      }
      
      return desensitized;
    });
  }

  /**
   * 预览脱敏效果
   */
  preview(data, policy) {
    const results = this.batchProcess([data], policy);
    return {
      original: data,
      desensitized: results[0]
    };
  }
}

/**
 * 预设脱敏规则
 */
export const PresetRules = {
  // 身份证号掩码
  idCardMask: {
    id: 'preset_idcard_mask',
    name: '身份证号掩码',
    field: 'idCard',
    algorithm: 'MASK',
    params: { showStart: 4, showEnd: 2 }
  },
  
  // 手机号替换
  phoneReplace: {
    id: 'preset_phone_replace',
    name: '手机号替换',
    field: 'phone',
    algorithm: 'MASK',
    params: { showStart: 3, showEnd: 4 }
  },
  
  // 银行卡号掩码
  bankCardMask: {
    id: 'preset_bankcard_mask',
    name: '银行卡号掩码',
    field: 'bankCard',
    algorithm: 'MASK',
    params: { showStart: 0, showEnd: 4 }
  },
  
  // 邮箱掩码
  emailMask: {
    id: 'preset_email_mask',
    name: '邮箱地址掩码',
    field: 'email',
    algorithm: 'MASK',
    params: { showStart: 2, showEnd: 0 }
  },
  
  // 坐标泛化（矿区场景）
  coordinateGeneralize: {
    id: 'preset_coordinate_generalize',
    name: 'GPS坐标泛化',
    field: 'coordinate',
    algorithm: 'GENERALIZE',
    params: { coordinatePrecision: 0.01 } // 降低约1km精度
  },
  
  // 坐标高精度泛化
  coordinateGeneralizeHigh: {
    id: 'preset_coordinate_generalize_high',
    name: 'GPS坐标高精度泛化',
    field: 'coordinate',
    algorithm: 'GENERALIZE',
    params: { coordinatePrecision: 0.1 } // 降低约10km精度
  }
};

export default {
  mask,
  replace,
  generalize,
  differentialPrivacy,
  sm3Hash,
  sm4Encrypt,
  sm4Decrypt,
  SensitiveDataDetector,
  DesensitizationEngine,
  PresetRules
};
