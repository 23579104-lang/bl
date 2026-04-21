/**
 * 文件处理工具
 * 支持 Excel、CSV、JSON 等格式解析
 */

import * as XLSX from 'xlsx';
import Papa from 'papaparse';

/**
 * 文件处理器
 */
export const FileProcessor = {
  /**
   * 解析 Excel 文件
   * @param {File} file 文件对象
   * @returns {Promise<Object>} 解析结果
   */
  async parseExcel(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array', cellDates: true });
          
          const sheets = workbook.SheetNames.map(name => {
            const sheet = workbook.Sheets[name];
            return {
              name,
              data: XLSX.utils.sheet_to_json(sheet, { defval: '' }),
              range: sheet['!ref']
            };
          });
          
          resolve({
            success: true,
            sheetCount: sheets.length,
            sheets,
            defaultSheet: sheets[0]
          });
        } catch (err) {
          reject({ success: false, error: err.message });
        }
      };
      reader.onerror = () => reject({ success: false, error: '文件读取失败' });
      reader.readAsArrayBuffer(file);
    });
  },

  /**
   * 解析 CSV 文件
   * @param {File} file 文件对象
   * @returns {Promise<Object>} 解析结果
   */
  async parseCSV(file) {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            console.warn('CSV解析警告:', results.errors);
          }
          resolve({
            success: true,
            headers: results.meta.fields || [],
            data: results.data,
            errors: results.errors
          });
        },
        error: (err) => reject({ success: false, error: err.message })
      });
    });
  },

  /**
   * 解析 JSON 文件
   * @param {File} file 文件对象
   * @returns {Promise<Object>} 解析结果
   */
  async parseJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          resolve({
            success: true,
            data: Array.isArray(data) ? data : [data]
          });
        } catch (err) {
          reject({ success: false, error: 'JSON格式错误: ' + err.message });
        }
      };
      reader.onerror = () => reject({ success: false, error: '文件读取失败' });
      reader.readAsText(file);
    });
  },

  /**
   * 解析 XML 文件
   * @param {File} file 文件对象
   * @returns {Promise<Object>} 解析结果
   */
  async parseXML(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(e.target.result, 'text/xml');
          
          // 转换为JSON
          const json = this.xmlToJson(xmlDoc);
          resolve({
            success: true,
            data: Array.isArray(json) ? json : [json]
          });
        } catch (err) {
          reject({ success: false, error: 'XML格式错误: ' + err.message });
        }
      };
      reader.onerror = () => reject({ success: false, error: '文件读取失败' });
      reader.readAsText(file);
    });
  },

  /**
   * XML转JSON
   */
  xmlToJson(xml) {
    const result = [];
    const children = xml.children;
    
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      const obj = { _tag: child.tagName };
      
      if (child.attributes) {
        for (let j = 0; j < child.attributes.length; j++) {
          obj['@' + child.attributes[j].name] = child.attributes[j].value;
        }
      }
      
      if (child.children.length > 0) {
        obj._children = this.xmlToJson(child);
      } else {
        obj._text = child.textContent;
      }
      
      result.push(obj);
    }
    
    return result;
  },

  /**
   * 根据文件类型自动解析
   * @param {File} file 文件对象
   * @returns {Promise<Object>} 解析结果
   */
  async parse(file) {
    const ext = this.getExtension(file.name).toLowerCase();
    
    switch (ext) {
      case 'xlsx':
      case 'xls':
        return this.parseExcel(file);
      case 'csv':
        return this.parseCSV(file);
      case 'json':
        return this.parseJSON(file);
      case 'xml':
        return this.parseXML(file);
      default:
        return { success: false, error: `不支持的文件格式: ${ext}` };
    }
  },

  /**
   * 识别文件格式
   * @param {File} file 文件对象
   * @returns {Object} 格式信息
   */
  identifyFormat(file) {
    const ext = this.getExtension(file.name).toLowerCase();
    const mimeMap = {
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      xls: 'application/vnd.ms-excel',
      csv: 'text/csv',
      json: 'application/json',
      xml: 'application/xml',
      txt: 'text/plain'
    };
    
    return {
      extension: ext,
      mimeType: mimeMap[ext] || file.type,
      type: this.inferType(ext),
      size: this.formatSize(file.size)
    };
  },

  /**
   * 根据扩展名推断数据类型
   */
  inferType(ext) {
    const typeMap = {
      xlsx: 'STRUCTURED',
      xls: 'STRUCTURED',
      csv: 'STRUCTURED',
      json: 'STRUCTURED',
      xml: 'STRUCTURED',
      txt: 'UNSTRUCTURED',
      // 图片
      jpg: 'UNSTRUCTURED',
      jpeg: 'UNSTRUCTURED',
      png: 'UNSTRUCTURED',
      gif: 'UNSTRUCTURED',
      bmp: 'UNSTRUCTURED',
      webp: 'UNSTRUCTURED',
      svg: 'UNSTRUCTURED',
      // 音视频
      mp4: 'UNSTRUCTURED',
      mp3: 'UNSTRUCTURED',
      wav: 'UNSTRUCTURED',
      avi: 'UNSTRUCTURED',
      mov: 'UNSTRUCTURED',
      // 文档
      pdf: 'UNSTRUCTURED',
      doc: 'UNSTRUCTURED',
      docx: 'UNSTRUCTURED',
      ppt: 'UNSTRUCTURED',
      pptx: 'UNSTRUCTURED'
    };
    return typeMap[ext] || 'UNKNOWN';
  },

  /**
   * 获取文件扩展名
   */
  getExtension(filename) {
    return filename.split('.').pop();
  },

  /**
   * 格式化文件大小
   */
  formatSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
};

/**
 * 数据质量检测器
 */
export const DataQualityChecker = {
  /**
   * 检测数据质量
   * @param {Array} data 数据列表
   * @param {Object} config 检测配置
   * @returns {Object} 质量报告
   */
  check(data, config = {}) {
    if (!data || data.length === 0) {
      return {
        score: 0,
        completeness: 0,
        consistency: 0,
        accuracy: 0,
        issues: [{ type: 'EMPTY', description: '数据为空' }]
      };
    }

    const headers = Object.keys(data[0]);
    const report = {
      totalRows: data.length,
      totalFields: headers.length,
      completeness: this.checkCompleteness(data, headers),
      consistency: this.checkConsistency(data, headers),
      accuracy: this.checkAccuracy(data, config.rules || []),
      issues: []
    };

    // 计算综合评分
    report.score = Math.round(
      report.completeness * 0.3 +
      report.consistency * 0.3 +
      report.accuracy * 0.4
    );

    // 收集问题
    report.issues = this.collectIssues(data, headers, config);

    return report;
  },

  /**
   * 检查完整性
   */
  checkCompleteness(data, headers) {
    let totalCells = data.length * headers.length;
    let emptyCells = 0;

    for (const row of data) {
      for (const header of headers) {
        if (row[header] === null || row[header] === undefined || row[header] === '') {
          emptyCells++;
        }
      }
    }

    return Math.round((1 - emptyCells / totalCells) * 100);
  },

  /**
   * 检查一致性
   */
  checkConsistency(data, headers) {
    // 检查格式一致性
    const formatIssues = [];
    const formatPatterns = {};

    for (const header of headers) {
      const patterns = new Set();
      for (const row of data) {
        const value = String(row[header] || '');
        if (value) {
          // 检测是否为数字
          if (/^-?\d+\.?\d*$/.test(value)) {
            patterns.add('NUMBER');
          } else if (/^\d+$/.test(value)) {
            patterns.add('INTEGER');
          } else if (/^[a-zA-Z]+$/.test(value)) {
            patterns.add('LETTER');
          } else {
            patterns.add('MIXED');
          }
        }
      }
      if (patterns.size > 1) {
        formatIssues.push(header);
      }
    }

    const issueRatio = formatIssues.length / headers.length;
    return Math.round((1 - issueRatio) * 100);
  },

  /**
   * 检查准确性
   */
  checkAccuracy(data, rules) {
    if (!rules || rules.length === 0) {
      return 100; // 无规则默认通过
    }

    let validCount = 0;
    let totalCount = 0;

    for (const row of data) {
      for (const rule of rules) {
        if (row[rule.field] !== undefined) {
          totalCount++;
          if (this.validateRule(row[rule.field], rule)) {
            validCount++;
          }
        }
      }
    }

    return totalCount > 0 ? Math.round((validCount / totalCount) * 100) : 100;
  },

  /**
   * 验证单条规则
   */
  validateRule(value, rule) {
    const { type, pattern, min, max, options } = rule;
    const strValue = String(value);

    switch (type) {
      case 'REGEX':
        return new RegExp(pattern).test(strValue);
      case 'RANGE':
        const num = Number(value);
        return num >= min && num <= max;
      case 'ENUM':
        return options.includes(value);
      case 'PHONE':
        return /^1[3-9]\d{9}$/.test(strValue);
      case 'EMAIL':
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(strValue);
      case 'ID_CARD':
        return /(^\d{15}$)|(^\d{18}$)/.test(strValue);
      default:
        return true;
    }
  },

  /**
   * 收集问题详情
   */
  collectIssues(data, headers, config) {
    const issues = [];

    // 空值问题
    for (const header of headers) {
      const emptyRows = data.filter(row => 
        row[header] === null || row[header] === undefined || row[header] === ''
      );
      if (emptyRows.length > 0) {
        issues.push({
          type: 'NULL_VALUE',
          field: header,
          description: `字段「${header}」存在 ${emptyRows.length} 条空值记录`,
          rowCount: emptyRows.length,
          severity: emptyRows.length / data.length > 0.1 ? 'HIGH' : 'MEDIUM'
        });
      }
    }

    // 重复数据问题
    const seen = new Set();
    const duplicates = [];
    for (let i = 0; i < data.length; i++) {
      const key = JSON.stringify(data[i]);
      if (seen.has(key)) {
        duplicates.push(i + 1);
      }
      seen.add(key);
    }
    if (duplicates.length > 0) {
      issues.push({
        type: 'DUPLICATE',
        description: `存在 ${duplicates.length} 条重复记录`,
        rows: duplicates.slice(0, 10),
        severity: 'MEDIUM'
      });
    }

    return issues;
  },

  /**
   * 生成质量报告
   */
  generateReport(data, config) {
    const result = this.check(data, config);
    
    return {
      summary: {
        overallScore: result.score,
        status: result.score >= 80 ? 'GOOD' : result.score >= 60 ? 'FAIR' : 'POOR',
        totalRecords: data.length,
        totalFields: result.totalFields
      },
      metrics: {
        completeness: { score: result.completeness, status: this.getMetricStatus(result.completeness) },
        consistency: { score: result.consistency, status: this.getMetricStatus(result.consistency) },
        accuracy: { score: result.accuracy, status: this.getMetricStatus(result.accuracy) }
      },
      issues: result.issues,
      recommendations: this.generateRecommendations(result)
    };
  },

  getMetricStatus(score) {
    if (score >= 90) return 'EXCELLENT';
    if (score >= 80) return 'GOOD';
    if (score >= 60) return 'FAIR';
    return 'POOR';
  },

  generateRecommendations(result) {
    const recommendations = [];

    if (result.completeness < 90) {
      recommendations.push('建议填充空值字段，可使用均值、中位数或默认值填充');
    }
    if (result.consistency < 90) {
      recommendations.push('建议统一字段格式，确保数据类型一致');
    }
    if (result.accuracy < 90) {
      recommendations.push('建议修正不符合规则的数据值');
    }

    return recommendations;
  }
};

export default { FileProcessor, DataQualityChecker };
