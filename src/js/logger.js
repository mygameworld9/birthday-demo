/**
 * 结构化日志系统
 * 
 * 提供统一的日志记录接口，支持多级别日志和结构化输出。
 * 
 * @example
 *   const logger = Logger.getLogger('MyModule');
 *   logger.info('Processing started', { userId: 123 });
 *   logger.error('Failed to process', { error: err.message });
 */
class Logger {
  /**
   * 日志等级枚举
   */
  static LEVELS = {
    DEBUG: 0,
    INFO: 1,
    WARNING: 2,
    ERROR: 3
  };

  /**
   * 创建 Logger 实例
   * 
   * @param {string} module - 模块名称
   * @param {number} minLevel - 最低日志等级（默认 INFO）
   */
  constructor(module, minLevel = Logger.LEVELS.INFO) {
    this.module = module;
    this.minLevel = minLevel;
    this.env = 'dev'; // dev | stg | prod
    this.requestId = this._generateRequestId();
  }

  /**
   * 获取或创建 Logger 实例
   * 
   * @param {string} module - 模块名称
   * @return {Logger} Logger 实例
   */
  static getLogger(module) {
    return new Logger(module);
  }

  /**
   * 生成唯一请求 ID
   * 
   * @return {string} 请求 ID
   * @private
   */
  _generateRequestId() {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * 格式化日志条目为结构化 JSON
   * 
   * @param {string} level - 日志等级
   * @param {string} event - 事件名称
   * @param {string} msg - 日志消息
   * @param {Object} extra - 额外字段
   * @return {Object} 结构化日志对象
   * @private
   */
  _formatLog(level, event, msg, extra = {}) {
    const logEntry = {
      ts: Date.now(),
      level,
      logger: 'BirthdayDetective',
      module: this.module,
      event,
      msg,
      request_id: this.requestId,
      env: this.env,
      ...extra
    };

    // 脱敏处理
    return this._sanitize(logEntry);
  }

  /**
   * 脱敏敏感信息
   * 
   * @param {Object} logEntry - 日志条目
   * @return {Object} 脱敏后的日志条目
   * @private
   */
  _sanitize(logEntry) {
    const sensitiveFields = ['token', 'password', 'secret', 'apiKey'];
    const sanitized = { ...logEntry };

    Object.keys(sanitized).forEach(key => {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
        sanitized[key] = '***REDACTED***';
      }
    });

    return sanitized;
  }

  /**
   * 输出日志（JSON + 可读格式）
   * 
   * @param {Object} logEntry - 日志条目
   * @param {string} consoleMethod - console 方法名
   * @private
   */
  _output(logEntry, consoleMethod = 'log') {
    // 生产环境：仅 JSON
    if (this.env === 'prod') {
      console[consoleMethod](JSON.stringify(logEntry));
      return;
    }

    // 开发环境：JSON + 可读格式
    const timestamp = new Date(logEntry.ts).toISOString();
    const readable = `[${timestamp}] [${logEntry.level}] [${logEntry.module}]: ${logEntry.msg}`;
    
    console[consoleMethod](readable);
    if (Object.keys(logEntry).length > 8) {
      console[consoleMethod]('Details:', logEntry);
    }
  }

  /**
   * 记录 DEBUG 级别日志
   * 
   * @param {string} msg - 日志消息
   * @param {Object} extra - 额外字段
   */
  debug(msg, extra = {}) {
    if (this.minLevel > Logger.LEVELS.DEBUG) return;
    const logEntry = this._formatLog('DEBUG', 'debug', msg, extra);
    this._output(logEntry, 'debug');
  }

  /**
   * 记录 INFO 级别日志
   * 
   * @param {string} msg - 日志消息
   * @param {Object} extra - 额外字段
   */
  info(msg, extra = {}) {
    if (this.minLevel > Logger.LEVELS.INFO) return;
    const logEntry = this._formatLog('INFO', 'info', msg, extra);
    this._output(logEntry, 'log');
  }

  /**
   * 记录 WARNING 级别日志
   * 
   * @param {string} msg - 日志消息
   * @param {Object} extra - 额外字段
   */
  warning(msg, extra = {}) {
    if (this.minLevel > Logger.LEVELS.WARNING) return;
    const logEntry = this._formatLog('WARNING', 'warning', msg, extra);
    this._output(logEntry, 'warn');
  }

  /**
   * 记录 ERROR 级别日志
   * 
   * @param {string} msg - 日志消息
   * @param {Object} extra - 额外字段
   */
  error(msg, extra = {}) {
    const logEntry = this._formatLog('ERROR', 'error', msg, extra);
    this._output(logEntry, 'error');
  }

  /**
   * 计时器：开始
   * 
   * @param {string} label - 计时器标签
   */
  timeStart(label) {
    this._timers = this._timers || {};
    this._timers[label] = Date.now();
    this.debug(`Timer started: ${label}`);
  }

  /**
   * 计时器：结束
   * 
   * @param {string} label - 计时器标签
   */
  timeEnd(label) {
    if (!this._timers || !this._timers[label]) {
      this.warning(`Timer not found: ${label}`);
      return;
    }
    const latency = Date.now() - this._timers[label];
    this.info(`Timer ended: ${label}`, { latency_ms: latency });
    delete this._timers[label];
  }
}

// 浏览器环境导出
if (typeof window !== 'undefined') {
  window.Logger = Logger;
}

// Node.js 环境导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Logger;
}

