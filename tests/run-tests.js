#!/usr/bin/env node

/**
 * 测试运行器
 * 
 * 运行所有测试并生成报告
 */

const lunarTests = require('./test-lunar.js');
const deductionTests = require('./test-deduction.js');

console.log('\n🧪 智能生日侦探 - 测试套件\n');
console.log('='.repeat(60));

// 运行所有测试模块
const testModules = [
  { name: '农历工具库', run: lunarTests.runAllTests },
  { name: '推算引擎', run: deductionTests.runAllTests }
];

let totalPassed = 0;
let totalFailed = 0;

for (const module of testModules) {
  console.log(`\n▶ 模块: ${module.name}`);
  const results = module.run();
  totalPassed += results.passed;
  totalFailed += results.failed;
}

// 生成总结报告
console.log('\n' + '='.repeat(60));
console.log('\n📊 测试总结');
console.log(`   ✅ 通过: ${totalPassed}`);
console.log(`   ❌ 失败: ${totalFailed}`);
console.log(`   📈 覆盖率: ${((totalPassed / (totalPassed + totalFailed)) * 100).toFixed(1)}%\n`);

if (totalFailed === 0) {
  console.log('🎉 所有测试通过！\n');
  process.exit(0);
} else {
  console.log('⚠️  部分测试失败，请检查日志。\n');
  process.exit(1);
}

