# StudyFocusTracker

## 项目介绍

轻量化学习专注打卡工具。

## Online Demo

https://jetamine.github.io/tomato_clock/

StudyFocusTracker 是一个面向大学生、研究生自习场景的单页 Web 应用，用于管理学习任务、进行番茄专注计时、完成每日学习打卡，并通过图表查看学习时间变化。

核心功能：

- 番茄专注计时
- 学习任务管理
- 每日学习打卡
- 学习数据统计

## 技术栈

- Vue3
- Vite
- Axios
- ECharts
- LocalStorage
- Mock API

## 功能展示

项目首页截图位置：

![StudyFocusTracker 首页](docs/images/home.png)

功能模块：

- 番茄专注计时：默认 25 分钟学习、5 分钟休息，支持自定义时长、开始、暂停、重置和完成提醒。
- 学习任务管理：支持添加、修改、删除、完成状态切换和清空任务。
- 每日学习打卡：每日一次打卡，自动防止重复打卡，并展示历史记录。
- 学习数据统计：使用 ECharts 展示最近 7 天柱状图和最近 30 天趋势折线图。
- 数据持久化：优先调用 Mock API，失败时自动 fallback 到 LocalStorage。

## 项目结构

```text
src/
 ├── api/
 │    ├── request.js
 │    ├── timer.js
 │    ├── task.js
 │    ├── clock.js
 │    └── statistics.js
 ├── components/
 │    ├── PomodoroTimer.vue
 │    ├── TaskList.vue
 │    ├── ClockCalendar.vue
 │    └── StatisticsChart.vue
 ├── mock/
 │    └── mockData.js
 ├── utils/
 │    ├── storage.js
 │    └── timer.js
 ├── views/
 │    └── Home.vue
 ├── App.vue
 └── main.js
```

## 项目启动

```bash
npm install
npm run dev
```

本地开发默认地址：

```text
http://localhost:5173
```

## 项目构建

```bash
npm run build
```

构建产物输出到 `dist/` 目录。

## 项目部署说明

项目已支持 GitHub Pages 部署。默认仓库名按 `tomato_clock` 配置，生产环境构建 base 为 `/tomato_clock/`。

```bash
npm run deploy
```

详细流程见 [docs/deploy.md](docs/deploy.md)。

## Mock API 说明

项目通过 Axios 自定义 adapter 实现 Mock API，并统一返回：

```js
{
  code: 200,
  msg: '',
  data: {}
}
```

如需模拟 API 失败并验证 LocalStorage 兜底，可在浏览器控制台执行：

```js
localStorage.setItem('study-focus-tracker-force-api-fail', '1')
```

恢复 Mock API：

```js
localStorage.removeItem('study-focus-tracker-force-api-fail')
```

## AI Coding 辅助说明

本项目由 AI Coding 辅助完成工程初始化、组件拆分、Mock API 设计、LocalStorage 兜底、ECharts 图表、响应式 UI 和交付文档整理。代码按真实前端工程目录组织，避免将业务逻辑堆叠在单个组件中。
