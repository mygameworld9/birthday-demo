/**
 * 智能生日侦探 - 主应用逻辑
 * 
 * 负责界面交互、用户输入收集、推算触发与结果展示。
 */

// 初始化日志器
const logger = Logger.getLogger('App');

// 全局状态
const appState = {
  engine: null,
  currentMode: 'solar',
  results: []
};

/**
 * 应用初始化
 */
function initApp() {
  logger.info('应用初始化开始');

  // 创建推算引擎实例
  appState.engine = new DeductionEngine();

  // 绑定事件监听器
  bindEventListeners();

  // 初始化界面状态
  updateModeUI();

  logger.info('应用初始化完成');
}

/**
 * 绑定事件监听器
 */
function bindEventListeners() {
  // 记忆模式切换
  const modeRadios = document.querySelectorAll('input[name="mode"]');
  modeRadios.forEach(radio => {
    radio.addEventListener('change', handleModeChange);
  });

  // 推算按钮
  const deduceBtn = document.getElementById('deduceBtn');
  deduceBtn.addEventListener('click', handleDeduce);

  // 重置按钮
  const resetBtn = document.getElementById('resetBtn');
  resetBtn.addEventListener('click', handleReset);

  logger.debug('事件监听器绑定完成');
}

/**
 * 处理记忆模式切换
 * 
 * @param {Event} event - 事件对象
 */
function handleModeChange(event) {
  const newMode = event.target.value;
  logger.info('记忆模式切换', { from: appState.currentMode, to: newMode });

  appState.currentMode = newMode;
  updateModeUI();
}

/**
 * 更新界面模式显示
 */
function updateModeUI() {
  const solarClues = document.getElementById('solarClues');
  const lunarClues = document.getElementById('lunarClues');

  switch (appState.currentMode) {
    case 'solar':
      solarClues.style.display = 'block';
      lunarClues.style.display = 'none';
      break;
    case 'lunar':
      solarClues.style.display = 'none';
      lunarClues.style.display = 'block';
      break;
    case 'none':
      solarClues.style.display = 'none';
      lunarClues.style.display = 'none';
      break;
  }

  logger.debug('界面模式更新', { mode: appState.currentMode });
}

/**
 * 收集用户输入的线索
 * 
 * @return {Object|null} 线索对象，验证失败返回 null
 */
function collectClues() {
  logger.timeStart('collectClues');

  const ageMin = parseInt(document.getElementById('ageMin').value);
  const ageMax = parseInt(document.getElementById('ageMax').value);
  const zodiac = document.getElementById('zodiac').value;

  // 验证年龄范围
  if (isNaN(ageMin) || isNaN(ageMax)) {
    showError('请输入有效的年龄范围');
    logger.warning('年龄范围输入无效', { ageMin, ageMax });
    return null;
  }

  if (ageMin > ageMax) {
    showError('最小年龄不能大于最大年龄');
    logger.warning('年龄范围逻辑错误', { ageMin, ageMax });
    return null;
  }

  if (ageMin < 0 || ageMax > 150) {
    showError('年龄范围应在 0-150 之间');
    logger.warning('年龄范围超出合理值', { ageMin, ageMax });
    return null;
  }

  const clues = {
    ageMin,
    ageMax,
    zodiac,
    mode: appState.currentMode
  };

  // 收集精细线索
  if (appState.currentMode === 'solar') {
    clues.constellation = document.getElementById('constellation').value;
    clues.solarMonth = parseInt(document.getElementById('solarMonth').value);
    clues.solarDay = parseInt(document.getElementById('solarDay').value) || 0;
    clues.solarDayFloat = parseInt(document.getElementById('solarDayFloat').value) || 0;
  } else if (appState.currentMode === 'lunar') {
    clues.lunarMonth = parseInt(document.getElementById('lunarMonth').value);
    clues.lunarFestival = document.getElementById('lunarFestival').value;
    clues.lunarDay = parseInt(document.getElementById('lunarDay').value) || 0;
    clues.lunarDayFloat = parseInt(document.getElementById('lunarDayFloat').value) || 0;
  }

  logger.timeEnd('collectClues');
  logger.info('线索收集完成', { clues });

  return clues;
}

/**
 * 处理推算操作
 */
function handleDeduce() {
  logger.info('开始执行推算操作');

  try {
    // 收集线索
    const clues = collectClues();
    if (!clues) {
      return;
    }

    // 禁用按钮防止重复提交
    const deduceBtn = document.getElementById('deduceBtn');
    deduceBtn.disabled = true;
    deduceBtn.textContent = '⏳ 推算中...';

    // 执行推算
    logger.timeStart('deduction');
    const results = appState.engine.deduce(clues);
    logger.timeEnd('deduction');

    appState.results = results;

    // 显示结果
    displayResults(results);

    // 恢复按钮状态
    setTimeout(() => {
      deduceBtn.disabled = false;
      deduceBtn.textContent = '🔍 开始推算';
    }, 500);

    logger.info('推算操作完成', { resultsCount: results.length });
  } catch (error) {
    logger.error('推算操作失败', { error: error.message, stack: error.stack });
    showError(`推算失败：${error.message}`);

    // 恢复按钮状态
    const deduceBtn = document.getElementById('deduceBtn');
    deduceBtn.disabled = false;
    deduceBtn.textContent = '🔍 开始推算';
  }
}

/**
 * 显示推算结果
 * 
 * @param {Array<Object>} results - 推算结果数组
 */
function displayResults(results) {
  logger.timeStart('displayResults');

  const resultsSection = document.getElementById('results');
  const resultsSummary = document.getElementById('resultsSummary');
  const resultsList = document.getElementById('resultsList');

  // 显示结果区域
  resultsSection.style.display = 'block';

  // 更新汇总信息
  resultsSummary.textContent = `根据您的线索，共找到 ${results.length} 个可能性`;

  // 清空之前的结果
  resultsList.innerHTML = '';

  // 渲染结果卡片
  results.forEach((result, index) => {
    const card = createResultCard(result, index + 1);
    resultsList.appendChild(card);

    // 添加动画延迟
    card.style.animationDelay = `${index * 0.05}s`;
  });

  // 滚动到结果区域
  setTimeout(() => {
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 300);

  logger.timeEnd('displayResults');
  logger.info('结果展示完成', { count: results.length });
}

/**
 * 创建结果卡片 DOM 元素
 * 
 * @param {Object} result - 结果对象
 * @param {number} index - 索引（从 1 开始）
 * @return {HTMLElement} 卡片元素
 */
function createResultCard(result, index) {
  const card = document.createElement('div');
  card.className = 'result-card';

  card.innerHTML = `
    <div class="result-card-header">
      <div>
        <span class="result-number">可能性 #${index}</span>
      </div>
      <div>
        <span class="result-year">${result.year} 年</span>
        <span class="result-zodiac">(属${result.zodiac})</span>
      </div>
    </div>
    <div class="result-details">
      <div class="result-item">
        <span class="result-label">当前年龄</span>
        <span class="result-value">${result.age} 周岁</span>
      </div>
      <div class="result-item">
        <span class="result-label">公历日期范围</span>
        <span class="result-value">${result.solarDateRange}</span>
      </div>
      ${result.lunarDateRange ? `
        <div class="result-item">
          <span class="result-label">农历日期范围</span>
          <span class="result-value">${result.lunarDateRange}</span>
        </div>
      ` : ''}
      <div class="result-item">
        <span class="result-label">推算依据</span>
        <span class="result-value">${result.reason}</span>
      </div>
    </div>
  `;

  return card;
}

/**
 * 处理重置操作
 */
function handleReset() {
  logger.info('执行重置操作');

  // 重置表单
  document.getElementById('ageMin').value = '';
  document.getElementById('ageMax').value = '';
  document.getElementById('zodiac').value = '';
  document.getElementById('constellation').value = '';
  document.getElementById('solarMonth').value = '0';
  document.getElementById('solarDay').value = '';
  document.getElementById('solarDayFloat').value = '0';
  document.getElementById('lunarMonth').value = '0';
  document.getElementById('lunarFestival').value = '';
  document.getElementById('lunarDay').value = '';
  document.getElementById('lunarDayFloat').value = '0';

  // 重置模式为公历
  const solarRadio = document.querySelector('input[name="mode"][value="solar"]');
  solarRadio.checked = true;
  appState.currentMode = 'solar';
  updateModeUI();

  // 隐藏结果
  const resultsSection = document.getElementById('results');
  resultsSection.style.display = 'none';

  // 清空结果
  appState.results = [];

  logger.info('重置完成');
}

/**
 * 显示错误消息
 * 
 * @param {string} message - 错误消息
 */
function showError(message) {
  // 简单的 alert 提示，可以替换为更优雅的 UI
  alert(`❌ ${message}`);
  logger.warning('显示错误消息', { message });
}

// DOM 加载完成后初始化应用
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// 导出供测试使用
if (typeof window !== 'undefined') {
  window.BirthdayApp = {
    collectClues,
    displayResults,
    handleReset
  };
}

