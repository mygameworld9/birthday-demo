/**
 * 农历转换工具库单元测试
 */

const Logger = require('../src/js/logger.js');
const LunarConverter = require('../src/js/lunar.js');

const logger = Logger.getLogger('LunarTest');

/**
 * 断言工具
 */
function assert(condition, message) {
  if (!condition) {
    throw new Error(`断言失败: ${message}`);
  }
}

function assertEquals(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`断言失败: ${message}\n  期望: ${expected}\n  实际: ${actual}`);
  }
}

/**
 * 测试生肖计算
 */
function testGetZodiac() {
  logger.info('测试：getZodiac');

  assertEquals(LunarConverter.getZodiac(2000), '龙', '2000年应该是龙年');
  assertEquals(LunarConverter.getZodiac(1996), '鼠', '1996年应该是鼠年');
  assertEquals(LunarConverter.getZodiac(2024), '龙', '2024年应该是龙年');
  assertEquals(LunarConverter.getZodiac(2025), '蛇', '2025年应该是蛇年');

  logger.info('✓ getZodiac 测试通过');
}

/**
 * 测试星座计算
 */
function testGetConstellation() {
  logger.info('测试：getConstellation');

  assertEquals(LunarConverter.getConstellation(3, 21), '白羊座', '3月21日应该是白羊座');
  assertEquals(LunarConverter.getConstellation(8, 15), '狮子座', '8月15日应该是狮子座');
  assertEquals(LunarConverter.getConstellation(12, 25), '摩羯座', '12月25日应该是摩羯座');
  assertEquals(LunarConverter.getConstellation(1, 15), '摩羯座', '1月15日应该是摩羯座');

  logger.info('✓ getConstellation 测试通过');
}

/**
 * 测试星座日期范围获取
 */
function testGetConstellationDateRange() {
  logger.info('测试：getConstellationDateRange');

  const leoRange = LunarConverter.getConstellationDateRange('狮子座');
  assert(leoRange !== null, '应该能获取到狮子座的日期范围');
  assertEquals(leoRange.startMonth, 7, '狮子座起始月应为7月');
  assertEquals(leoRange.startDay, 23, '狮子座起始日应为23日');

  logger.info('✓ getConstellationDateRange 测试通过');
}

/**
 * 测试农历节日日期获取
 */
function testGetFestivalDate() {
  logger.info('测试：getFestivalDate');

  const midAutumn = LunarConverter.getFestivalDate('中秋节');
  assert(midAutumn !== null, '应该能获取到中秋节的日期');
  assertEquals(midAutumn.month, 8, '中秋节应在农历八月');
  assertEquals(midAutumn.day, 15, '中秋节应在农历十五');

  const springFestival = LunarConverter.getFestivalDate('春节');
  assertEquals(springFestival.month, 1, '春节应在农历正月');
  assertEquals(springFestival.day, 1, '春节应在农历初一');

  logger.info('✓ getFestivalDate 测试通过');
}

/**
 * 测试年龄范围转年份
 */
function testGetYearsByAgeRange() {
  logger.info('测试：getYearsByAgeRange');

  const years = LunarConverter.getYearsByAgeRange(25, 28, 2025);
  assertEquals(years.length, 4, '25-28岁应该有4个年份');
  assert(years.includes(1997), '应该包含1997年');
  assert(years.includes(2000), '应该包含2000年');

  logger.info('✓ getYearsByAgeRange 测试通过');
}

/**
 * 测试年龄计算
 */
function testCalculateAge() {
  logger.info('测试：calculateAge');

  assertEquals(LunarConverter.calculateAge(2000, 2025), 25, '2000年出生在2025年应该是25岁');
  assertEquals(LunarConverter.calculateAge(1996, 2025), 29, '1996年出生在2025年应该是29岁');

  logger.info('✓ calculateAge 测试通过');
}

/**
 * 测试农历月份名称
 */
function testGetLunarMonthName() {
  logger.info('测试：getLunarMonthName');

  assertEquals(LunarConverter.getLunarMonthName(1), '正月', '农历1月应该是正月');
  assertEquals(LunarConverter.getLunarMonthName(12), '腊月', '农历12月应该是腊月');
  assertEquals(LunarConverter.getLunarMonthName(11), '冬月', '农历11月应该是冬月');

  logger.info('✓ getLunarMonthName 测试通过');
}

/**
 * 运行所有测试
 */
function runAllTests() {
  logger.info('========== 开始执行农历工具库测试 ==========');

  const tests = [
    testGetZodiac,
    testGetConstellation,
    testGetConstellationDateRange,
    testGetFestivalDate,
    testGetYearsByAgeRange,
    testCalculateAge,
    testGetLunarMonthName
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      test();
      passed++;
    } catch (error) {
      logger.error(`测试失败: ${test.name}`, { error: error.message });
      failed++;
    }
  }

  logger.info('========== 测试完成 ==========');
  logger.info(`通过: ${passed}, 失败: ${failed}`);

  return { passed, failed };
}

// 执行测试
if (require.main === module) {
  const results = runAllTests();
  process.exit(results.failed > 0 ? 1 : 0);
}

module.exports = { runAllTests };

