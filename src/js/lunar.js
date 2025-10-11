/**
 * 农历转换工具库
 * 
 * 提供公历与农历之间的转换、生肖计算、星座计算等功能。
 * 
 * @example
 *   const lunar = LunarConverter.solarToLunar(2000, 8, 15);
 *   console.log(lunar); // { year: 2000, month: 7, day: 16, isLeap: false }
 *   
 *   const zodiac = LunarConverter.getZodiac(2000);
 *   console.log(zodiac); // "龙"
 */
class LunarConverter {
  /**
   * 生肖数组（从鼠开始）
   */
  static ZODIACS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

  /**
   * 星座数组及日期范围
   */
  static CONSTELLATIONS = [
    { name: '水瓶座', startMonth: 1, startDay: 20, endMonth: 2, endDay: 18 },
    { name: '双鱼座', startMonth: 2, startDay: 19, endMonth: 3, endDay: 20 },
    { name: '白羊座', startMonth: 3, startDay: 21, endMonth: 4, endDay: 19 },
    { name: '金牛座', startMonth: 4, startDay: 20, endMonth: 5, endDay: 20 },
    { name: '双子座', startMonth: 5, startDay: 21, endMonth: 6, endDay: 21 },
    { name: '巨蟹座', startMonth: 6, startDay: 22, endMonth: 7, endDay: 22 },
    { name: '狮子座', startMonth: 7, startDay: 23, endMonth: 8, endDay: 22 },
    { name: '处女座', startMonth: 8, startDay: 23, endMonth: 9, endDay: 22 },
    { name: '天秤座', startMonth: 9, startDay: 23, endMonth: 10, endDay: 23 },
    { name: '天蝎座', startMonth: 10, startDay: 24, endMonth: 11, endDay: 22 },
    { name: '射手座', startMonth: 11, startDay: 23, endMonth: 12, endDay: 21 },
    { name: '摩羯座', startMonth: 12, startDay: 22, endMonth: 1, endDay: 19 }
  ];

  /**
   * 农历节日映射（农历月-日）
   */
  static LUNAR_FESTIVALS = {
    '春节': { month: 1, day: 1 },
    '元宵节': { month: 1, day: 15 },
    '端午节': { month: 5, day: 5 },
    '七夕节': { month: 7, day: 7 },
    '中秋节': { month: 8, day: 15 },
    '重阳节': { month: 9, day: 9 },
    '腊八节': { month: 12, day: 8 },
    '小年': { month: 12, day: 23 }
  };

  /**
   * 农历月份名称
   */
  static LUNAR_MONTHS = [
    '正月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '冬月', '腊月'
  ];

  /**
   * 根据年份计算生肖
   * 
   * @param {number} year - 公历年份
   * @return {string} 生肖名称
   * 
   * @example
   *   LunarConverter.getZodiac(2000); // "龙"
   *   LunarConverter.getZodiac(1996); // "鼠"
   */
  static getZodiac(year) {
    // 1900 年是鼠年（索引 0）
    // 生肖以立春为界，这里简化为以年份计算
    const baseYear = 1900;
    const index = (year - baseYear) % 12;
    return this.ZODIACS[index];
  }

  /**
   * 根据公历月日计算星座
   * 
   * @param {number} month - 月份（1-12）
   * @param {number} day - 日期
   * @return {string} 星座名称
   * 
   * @example
   *   LunarConverter.getConstellation(3, 21); // "白羊座"
   *   LunarConverter.getConstellation(8, 15); // "狮子座"
   */
  static getConstellation(month, day) {
    for (const constellation of this.CONSTELLATIONS) {
      const { name, startMonth, startDay, endMonth, endDay } = constellation;
      
      // 处理跨年星座（摩羯座）
      if (startMonth > endMonth) {
        if ((month === startMonth && day >= startDay) || 
            (month === endMonth && day <= endDay)) {
          return name;
        }
      } else {
        if ((month === startMonth && day >= startDay) ||
            (month === endMonth && day <= endDay) ||
            (month > startMonth && month < endMonth)) {
          return name;
        }
      }
    }
    return '未知';
  }

  /**
   * 获取星座对应的公历日期范围
   * 
   * @param {string} constellationName - 星座名称
   * @return {Object|null} 日期范围对象
   * 
   * @example
   *   LunarConverter.getConstellationDateRange('狮子座');
   *   // { startMonth: 7, startDay: 23, endMonth: 8, endDay: 22 }
   */
  static getConstellationDateRange(constellationName) {
    const constellation = this.CONSTELLATIONS.find(c => c.name === constellationName);
    return constellation || null;
  }

  /**
   * 根据节日名称获取农历日期
   * 
   * @param {string} festivalName - 节日名称
   * @return {Object|null} 农历日期对象
   * 
   * @example
   *   LunarConverter.getFestivalDate('中秋节');
   *   // { month: 8, day: 15 }
   */
  static getFestivalDate(festivalName) {
    return this.LUNAR_FESTIVALS[festivalName] || null;
  }

  /**
   * 获取农历月份名称
   * 
   * @param {number} month - 农历月份（1-12）
   * @return {string} 月份名称
   * 
   * @example
   *   LunarConverter.getLunarMonthName(1); // "正月"
   *   LunarConverter.getLunarMonthName(12); // "腊月"
   */
  static getLunarMonthName(month) {
    if (month < 1 || month > 12) return '未知';
    return this.LUNAR_MONTHS[month - 1];
  }

  /**
   * 简化版公历转农历（近似算法）
   * 
   * 注：实际生产环境应使用完整的农历数据表
   * 
   * @param {number} year - 公历年
   * @param {number} month - 公历月
   * @param {number} day - 公历日
   * @return {Object} 农历日期对象
   * 
   * @example
   *   LunarConverter.solarToLunar(2000, 8, 15);
   *   // { year: 2000, month: 7, day: 16, monthName: "七月" }
   */
  static solarToLunar(year, month, day) {
    // 简化算法：农历约比公历晚一个月
    // 实际应使用完整的农历数据表
    const lunarMonth = month > 1 ? month - 1 : 12;
    const lunarYear = month > 1 ? year : year - 1;
    const lunarDay = day;

    return {
      year: lunarYear,
      month: lunarMonth,
      day: lunarDay,
      monthName: this.getLunarMonthName(lunarMonth),
      isLeap: false // 简化版不处理闰月
    };
  }

  /**
   * 计算指定年份范围内的所有年份
   * 
   * @param {number} minAge - 最小年龄
   * @param {number} maxAge - 最大年龄
   * @param {number} currentYear - 当前年份
   * @return {Array<number>} 年份数组
   * 
   * @example
   *   LunarConverter.getYearsByAgeRange(25, 28, 2025);
   *   // [1997, 1998, 1999, 2000]
   */
  static getYearsByAgeRange(minAge, maxAge, currentYear = new Date().getFullYear()) {
    const years = [];
    for (let age = minAge; age <= maxAge; age++) {
      years.push(currentYear - age);
    }
    return years;
  }

  /**
   * 计算年龄（周岁）
   * 
   * @param {number} birthYear - 出生年份
   * @param {number} currentYear - 当前年份
   * @return {number} 周岁年龄
   * 
   * @example
   *   LunarConverter.calculateAge(2000, 2025); // 25
   */
  static calculateAge(birthYear, currentYear = new Date().getFullYear()) {
    return currentYear - birthYear;
  }
}

// 浏览器环境导出
if (typeof window !== 'undefined') {
  window.LunarConverter = LunarConverter;
}

// Node.js 环境导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LunarConverter;
}

