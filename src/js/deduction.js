/**
 * 智能推算引擎
 * 
 * 根据用户提供的线索（年龄、生肖、星座、农历信息等）推算可能的生日。
 * 
 * @example
 *   const engine = new DeductionEngine();
 *   const results = engine.deduce({
 *     ageMin: 25,
 *     ageMax: 28,
 *     zodiac: '龙',
 *     constellation: '狮子座'
 *   });
 */
class DeductionEngine {
  /**
   * 创建推算引擎实例
   */
  constructor() {
    this.logger = Logger.getLogger('DeductionEngine');
    this.currentYear = new Date().getFullYear();
    this.currentDate = new Date();
  }

  /**
   * 主推算方法
   * 
   * @param {Object} clues - 线索对象
   * @param {number} clues.ageMin - 最小年龄
   * @param {number} clues.ageMax - 最大年龄
   * @param {string} clues.zodiac - 生肖（可选）
   * @param {string} clues.mode - 记忆模式：'solar'（公历）或 'lunar'（农历）
   * @param {string} clues.constellation - 星座（公历模式）
   * @param {number} clues.solarMonth - 公历月份（公历模式）
   * @param {number} clues.lunarMonth - 农历月份（农历模式）
   * @param {string} clues.lunarFestival - 农历节日（农历模式）
   * @return {Array<Object>} 可能性列表
   * 
   * @example
   *   engine.deduce({
   *     ageMin: 25,
   *     ageMax: 28,
   *     zodiac: '龙',
   *     mode: 'solar',
   *     constellation: '狮子座'
   *   });
   */
  deduce(clues) {
    this.logger.timeStart('deduce');
    this.logger.info('开始推算', { clues });

    try {
      // 1. 初始化年份列表
      const years = this._initializeYears(clues.ageMin, clues.ageMax);
      this.logger.debug('初始化年份范围', { years, count: years.length });

      // 2. 生肖筛选
      const filteredYears = this._filterByZodiac(years, clues.zodiac);
      this.logger.debug('生肖筛选后', { years: filteredYears, count: filteredYears.length });

      // 3. 根据记忆模式分支处理
      let possibilities = [];
      if (clues.mode === 'solar') {
        possibilities = this._processSolarMode(filteredYears, clues);
      } else if (clues.mode === 'lunar') {
        possibilities = this._processLunarMode(filteredYears, clues);
      } else {
        // 无精细线索，返回所有可能年份
        possibilities = this._generateAllPossibilities(filteredYears);
      }

      this.logger.info('推算完成', { count: possibilities.length });
      this.logger.timeEnd('deduce');

      return possibilities;
    } catch (error) {
      this.logger.error('推算失败', { error: error.message, stack: error.stack });
      throw error;
    }
  }

  /**
   * 初始化年份列表
   * 
   * @param {number} ageMin - 最小年龄
   * @param {number} ageMax - 最大年龄
   * @return {Array<number>} 年份数组
   * @private
   */
  _initializeYears(ageMin, ageMax) {
    if (!ageMin || !ageMax || ageMin > ageMax) {
      throw new Error('年龄范围无效');
    }
    return LunarConverter.getYearsByAgeRange(ageMin, ageMax, this.currentYear);
  }

  /**
   * 根据生肖筛选年份
   * 
   * @param {Array<number>} years - 年份数组
   * @param {string} zodiac - 生肖名称（可选）
   * @return {Array<number>} 筛选后的年份数组
   * @private
   */
  _filterByZodiac(years, zodiac) {
    if (!zodiac || zodiac === '不确定') {
      return years;
    }

    return years.filter(year => {
      const yearZodiac = LunarConverter.getZodiac(year);
      return yearZodiac === zodiac;
    });
  }

  /**
   * 处理公历模式
   * 
   * @param {Array<number>} years - 年份数组
   * @param {Object} clues - 线索对象
   * @return {Array<Object>} 可能性列表
   * @private
   */
  _processSolarMode(years, clues) {
    const possibilities = [];

    for (const year of years) {
      let dateRange = null;

      // 优先级：具体日期 > 公历月份 > 星座
      // 具体日期（带浮动范围）
      if (clues.solarDay && clues.solarDay !== 0) {
        const floatDays = clues.solarDayFloat || 0;
        const month = clues.solarMonth || 1;
        const daysInMonth = this._getDaysInMonth(year, month);
        
        const startDay = Math.max(1, clues.solarDay - floatDays);
        const endDay = Math.min(daysInMonth, clues.solarDay + floatDays);
        
        dateRange = {
          startMonth: month,
          startDay: startDay,
          endMonth: month,
          endDay: endDay,
          reason: floatDays > 0 
            ? `公历 ${month}月${clues.solarDay}日 上下${floatDays}天`
            : `公历 ${month}月${clues.solarDay}日`
        };
      }
      // 公历月份筛选（优先于星座）
      else if (clues.solarMonth && clues.solarMonth !== 0) {
        dateRange = {
          startMonth: clues.solarMonth,
          startDay: 1,
          endMonth: clues.solarMonth,
          endDay: this._getDaysInMonth(year, clues.solarMonth),
          reason: `公历月份：${clues.solarMonth}月`
        };
      }
      // 星座筛选
      else if (clues.constellation && clues.constellation !== '不确定') {
        const range = LunarConverter.getConstellationDateRange(clues.constellation);
        if (range) {
          dateRange = {
            startMonth: range.startMonth,
            startDay: range.startDay,
            endMonth: range.endMonth,
            endDay: range.endDay,
            reason: `星座：${clues.constellation}`
          };
        }
      }

      // 如果没有精细线索，添加全年范围
      if (!dateRange) {
        dateRange = {
          startMonth: 1,
          startDay: 1,
          endMonth: 12,
          endDay: 31,
          reason: '全年'
        };
      }

      // 生成可能性
      possibilities.push(this._createPossibility(year, dateRange));
    }

    return possibilities;
  }

  /**
   * 处理农历模式
   * 
   * @param {Array<number>} years - 年份数组
   * @param {Object} clues - 线索对象
   * @return {Array<Object>} 可能性列表
   * @private
   */
  _processLunarMode(years, clues) {
    const possibilities = [];

    for (const year of years) {
      let lunarDateRange = null;

      // 优先级：具体日期 > 农历节日 > 农历月份
      // 具体农历日期（带浮动范围）
      if (clues.lunarDay && clues.lunarDay !== 0) {
        const floatDays = clues.lunarDayFloat || 0;
        const month = clues.lunarMonth || 1;
        
        const startDay = Math.max(1, clues.lunarDay - floatDays);
        const endDay = Math.min(30, clues.lunarDay + floatDays); // 简化：假设农历月最多30天
        
        lunarDateRange = {
          month: month,
          startDay: startDay,
          endDay: endDay,
          reason: floatDays > 0
            ? `农历 ${LunarConverter.getLunarMonthName(month)}${clues.lunarDay}日 上下${floatDays}天`
            : `农历 ${LunarConverter.getLunarMonthName(month)}${clues.lunarDay}日`
        };
      }
      // 农历节日筛选（优先于月份）
      else if (clues.lunarFestival && clues.lunarFestival !== '不确定') {
        const festivalDate = LunarConverter.getFestivalDate(clues.lunarFestival);
        if (festivalDate) {
          lunarDateRange = {
            month: festivalDate.month,
            startDay: festivalDate.day,
            endDay: festivalDate.day,
            reason: `农历节日：${clues.lunarFestival}`
          };
        }
      }
      // 农历月份筛选
      else if (clues.lunarMonth && clues.lunarMonth !== 0) {
        lunarDateRange = {
          month: clues.lunarMonth,
          startDay: 1,
          endDay: 30, // 简化：假设农历月最多 30 天
          reason: `农历月份：${LunarConverter.getLunarMonthName(clues.lunarMonth)}`
        };
      }

      // 如果没有精细线索，添加全年范围（生成12个月的可能性）
      if (!lunarDateRange) {
        for (let m = 1; m <= 12; m++) {
          const lunarRange = {
            month: m,
            startDay: 1,
            endDay: 30,
            reason: '全年'
          };
          const solarRange = this._lunarRangeToSolarRange(year, lunarRange);
          possibilities.push(this._createPossibility(year, solarRange, lunarRange));
        }
      } else {
        // 生成可能性（农历需转换为公历近似）
        const solarRange = this._lunarRangeToSolarRange(year, lunarDateRange);
        possibilities.push(this._createPossibility(year, solarRange, lunarDateRange));
      }
    }

    return possibilities;
  }

  /**
   * 生成无精细线索的所有可能性
   * 
   * @param {Array<number>} years - 年份数组
   * @return {Array<Object>} 可能性列表
   * @private
   */
  _generateAllPossibilities(years) {
    return years.map(year => this._createPossibility(year, {
      startMonth: 1,
      startDay: 1,
      endMonth: 12,
      endDay: 31,
      reason: '全年'
    }));
  }

  /**
   * 创建单个可能性对象
   * 
   * @param {number} year - 年份
   * @param {Object} solarRange - 公历日期范围
   * @param {Object} lunarRange - 农历日期范围（可选）
   * @return {Object} 可能性对象
   * @private
   */
  _createPossibility(year, solarRange, lunarRange = null) {
    const zodiac = LunarConverter.getZodiac(year);
    const age = LunarConverter.calculateAge(year, this.currentYear);

    return {
      year,
      zodiac,
      age,
      solarDateRange: `${year}-${String(solarRange.startMonth).padStart(2, '0')}-${String(solarRange.startDay).padStart(2, '0')} ~ ${year}-${String(solarRange.endMonth).padStart(2, '0')}-${String(solarRange.endDay).padStart(2, '0')}`,
      lunarDateRange: lunarRange ? `${LunarConverter.getLunarMonthName(lunarRange.month)}${lunarRange.startDay}日 ~ ${lunarRange.endDay}日` : null,
      reason: solarRange.reason || '推算结果'
    };
  }

  /**
   * 农历日期范围转公历（简化近似）
   * 
   * @param {number} year - 年份
   * @param {Object} lunarRange - 农历日期范围
   * @return {Object} 公历日期范围
   * @private
   */
  _lunarRangeToSolarRange(year, lunarRange) {
    // 简化算法：农历约比公历晚一个月
    const solarMonth = (lunarRange.month % 12) + 1;
    return {
      startMonth: solarMonth,
      startDay: lunarRange.startDay,
      endMonth: solarMonth,
      endDay: lunarRange.endDay,
      reason: lunarRange.reason
    };
  }

  /**
   * 获取某月的天数
   * 
   * @param {number} year - 年份
   * @param {number} month - 月份
   * @return {number} 天数
   * @private
   */
  _getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  }
}

// 浏览器环境导出
if (typeof window !== 'undefined') {
  window.DeductionEngine = DeductionEngine;
}

// Node.js 环境导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DeductionEngine;
}

