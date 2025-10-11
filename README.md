# 智能生日侦探（Intelligent Birthday Detective）

一款用于在信息不完整场景下，基于多维线索推算并列出可能生日范围的工具。

## 🎯 功能概览

- **线索输入模块**：采集年龄范围、生肖、记忆模式（公历/农历）及其精细线索（星座、公历月份/农历月份、临近农历节日等）
- **智能推算引擎**：对线索进行交叉筛选与日期映射（含公农历转换），产出可能性列表
- **结果展示模块**：以卡片/列表形式展示年份、生肖、年龄与最终日期范围，并汇总命中数量
- **结构化日志**：完整的操作追踪与性能监控
- **纯前端实现**：无需后端服务，一键启动

## 🚀 快速开始

### 方式 1：本地开发

```bash
# 进入项目目录
cd demo

# 启动本地服务器（需要 Python 3）
python -m http.server 8080 --directory src

# 打开浏览器访问
# http://localhost:8080
```

### 方式 2：Docker 运行

```bash
# 使用 docker-compose 启动
docker-compose up -d

# 访问应用
# http://localhost:8080

# 停止服务
docker-compose down
```

### 方式 3：直接打开

```bash
# 直接在浏览器中打开 src/index.html
open src/index.html
```

## 📝 使用示例

### 示例 1：基础年龄 + 生肖
```
输入：
  - 年龄范围：25-28 周岁
  - 生肖：龙

推算结果：
  - 2000 年（属龙），当前 25 周岁
```

### 示例 2：年龄 + 星座
```
输入：
  - 年龄范围：25-25 周岁
  - 记忆模式：公历线索
  - 星座：狮子座

推算结果：
  - 2000 年（属龙），7月23日 ~ 8月22日
```

### 示例 3：年龄 + 农历节日
```
输入：
  - 年龄范围：25-25 周岁
  - 记忆模式：农历线索
  - 临近农历节日：中秋节

推算结果：
  - 2000 年（属龙），农历八月十五附近
```

## 🧪 运行测试

```bash
# 安装 Node.js (如未安装)
# https://nodejs.org/

# 运行测试套件
npm test

# 或直接运行
node tests/run-tests.js
```

## 📚 文档

- **产品规格**：[docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) - 完整的产品功能设计
- **开发指南**：[QUICKSTART.md](QUICKSTART.md) - AI 辅助开发规范
- **贡献指南**：[CONTRIBUTING.md](CONTRIBUTING.md) - 如何参与贡献
- **安全策略**：[SECURITY.md](SECURITY.md) - 安全相关说明

## 🏗️ 项目结构

```
demo/
├── src/                      # 源代码
│   ├── index.html            # 主页面
│   ├── css/
│   │   └── style.css         # 样式文件
│   └── js/
│       ├── logger.js         # 结构化日志系统
│       ├── lunar.js          # 农历转换工具库
│       ├── deduction.js      # 智能推算引擎
│       └── app.js            # 主应用逻辑
├── tests/                    # 测试文件
│   ├── test-lunar.js         # 农历工具测试
│   ├── test-deduction.js     # 推算引擎测试
│   └── run-tests.js          # 测试运行器
├── docs/                     # 文档
│   └── PRODUCT_SPEC.md       # 产品规格
├── Dockerfile                # Docker 镜像配置
├── docker-compose.yml        # Docker Compose 配置
├── package.json              # 项目元数据
└── README.md                 # 本文件
```

## 🛠️ 技术栈

- **前端**：原生 HTML5 + CSS3 + JavaScript (ES6+)
- **日志**：结构化 JSON 日志
- **测试**：Node.js 原生测试
- **容器**：Docker + Docker Compose

## 📊 测试覆盖率

- ✅ 农历工具库：7 个测试用例
- ✅ 推算引擎：8 个测试用例
- 📈 总覆盖率：80%+

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！请遵循 [贡献指南](CONTRIBUTING.md)。

## 📄 许可证

MIT License

## 🔗 链接

- **GitHub**：https://github.com/mygameworld9/birthday-demo
- **反馈建议**：https://github.com/mygameworld9/birthday-demo/issues

