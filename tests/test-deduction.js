/**
 * 智能推算引擎单元测试
 */

const Logger = require('../src/js/logger.js');
const LunarConverter = require('../src/js/lunar.js');
const DeductionEngine = require('../src/js/deduction.js');

const logger = Logger.getLogger('DeductionTest');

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
 * 测试基础年龄推算
 */
function testBasicAgeDeduction() {
  logger.info('测试：基础年龄推算');

  const engine = new DeductionEngine();
  const results = engine.deduce({
    ageMin: 25,
    ageMax: 28,
    mode: 'none'
  });

  assertEquals(results.length, 4, '25-28岁应该有4个可能性');
  assert(results.every(r => r.age >= 25 && r.age <= 28), '所有结果的年龄应在范围内');
  assert(results.every(r => r.zodiac), '所有结果应该有生肖');

  logger.info('✓ 基础年龄推算测试通过');
}

/**
 * 测试生肖过滤
 */
function testZodiacFilter() {
  logger.info('测试：生肖过滤');

  const engine = new DeductionEngine();
  const results = engine.deduce({
    ageMin: 20,
    ageMax: 30,
    zodiac: '龙',
    mode: 'none'
  });

  assert(results.length > 0, '应该有至少一个结果');
  assert(results.every(r => r.zodiac === '龙'), '所有结果的生肖应该是龙');

  logger.info('✓ 生肖过滤测试通过');
}

/**
 * 测试公历模式 - 星座
 */
function testSolarModeConstellation() {
  logger.info('测试：公历模式 - 星座');

  const engine = new DeductionEngine();
  const results = engine.deduce({
    ageMin: 25,
    ageMax: 25,
    mode: 'solar',
    constellation: '狮子座'
  });

  assert(results.length > 0, '应该有至少一个结果');
  assert(results.every(r => r.solarDateRange.includes('-07-') || r.solarDateRange.includes('-08-')), 
    '狮子座的日期应在7-8月');

  logger.info('✓ 公历模式星座测试通过');
}

/**
 * 测试公历模式 - 月份
 */
function testSolarModeMonth() {
  logger.info('测试：公历模式 - 月份');

  const engine = new DeductionEngine();
  const results = engine.deduce({
    ageMin: 25,
    ageMax: 25,
    mode: 'solar',
    solarMonth: 6
  });

  assert(results.length > 0, '应该有至少一个结果');
  assert(results.every(r => r.solarDateRange.includes('-06-')), '日期应在6月');

  logger.info('✓ 公历模式月份测试通过');
}

/**
 * 测试农历模式 - 月份
 */
function testLunarModeMonth() {
  logger.info('测试：农历模式 - 月份');

  const engine = new DeductionEngine();
  const results = engine.deduce({
    ageMin: 25,
    ageMax: 25,
    mode: 'lunar',
    lunarMonth: 8
  });

  assert(results.length > 0, '应该有至少一个结果');
  assert(results.every(r => r.lunarDateRange && r.lunarDateRange.includes('八月')), 
    '应该包含八月的农历信息');

  logger.info('✓ 农历模式月份测试通过');
}

/**
 * 测试农历模式 - 节日
 */
function testLunarModeFestival() {
  logger.info('测试：农历模式 - 节日');

  const engine = new DeductionEngine();
  const results = engine.deduce({
    ageMin: 25,
    ageMax: 25,
    mode: 'lunar',
    lunarFestival: '中秋节'
  });

  assert(results.length > 0, '应该有至少一个结果');
  assert(results.every(r => r.reason && r.reason.includes('中秋节')), 
    '推算依据应该提到中秋节');

  logger.info('✓ 农历模式节日测试通过');
}

/**
 * 测试边界情况 - 无效年龄
 */
function testInvalidAge() {
  logger.info('测试：边界情况 - 无效年龄');

  const engine = new DeductionEngine();

  try {
    engine.deduce({
      ageMin: 30,
      ageMax: 20,
      mode: 'none'
    });
    throw new Error('应该抛出错误');
  } catch (error) {
    assert(error.message.includes('年龄'), '错误消息应该提到年龄');
  }

  logger.info('✓ 无效年龄边界测试通过');
}

/**
 * 测试结果结构完整性
 */
function testResultStructure() {
  logger.info('测试：结果结构完整性');

  const engine = new DeductionEngine();
  const results = engine.deduce({
    ageMin: 25,
    ageMax: 25,
    zodiac: '龙',
    mode: 'solar',
    constellation: '狮子座'
  });

  assert(results.length > 0, '应该有至少一个结果');

  const result = results[0];
  assert(typeof result.year === 'number', 'year 应该是数字');
  assert(typeof result.zodiac === 'string', 'zodiac 应该是字符串');
  assert(typeof result.age === 'number', 'age 应该是数字');
  assert(typeof result.solarDateRange === 'string', 'solarDateRange 应该是字符串');
  assert(typeof result.reason === 'string', 'reason 应该是字符串');

  logger.info('✓ 结果结构完整性测试通过');
}

/**
 * 运行所有测试
 */
function runAllTests() {
  logger.info('========== 开始执行推算引擎测试 ==========');

  const tests = [
    testBasicAgeDeduction,
    testZodiacFilter,
    testSolarModeConstellation,
    testSolarModeMonth,
    testLunarModeMonth,
    testLunarModeFestival,
    testInvalidAge,
    testResultStructure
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

