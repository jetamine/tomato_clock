# GitHub Pages 部署说明

本文档说明 StudyFocusTracker 部署到 GitHub Pages 的流程。

## 1. 准备仓库

确认项目已提交到 GitHub 仓库，仓库名为：

```text
tomato_clock
```

如果仓库名不是 `tomato_clock`，需要同步修改 `vite.config.js` 中的 `base` 配置：

```js
base: process.env.NODE_ENV === 'production' ? '/你的仓库名/' : '/'
```

## 2. 安装依赖

```bash
npm install
```

## 3. 本地构建检查

```bash
npm run build
```

确认命令成功后，`dist/` 目录会生成静态构建产物。

## 4. 部署到 GitHub Pages

项目已配置 GitHub Pages 部署脚本：

```bash
npm run deploy
```

该命令会先执行 `npm run build`，再通过 `npx gh-pages -d dist` 将 `dist/` 目录发布到远程仓库的 `gh-pages` 分支。首次执行时，`npx` 可能会提示安装 `gh-pages` 命令行工具。

## 5. GitHub Pages 设置

进入 GitHub 仓库页面：

```text
Settings -> Pages
```

选择：

```text
Source: Deploy from a branch
Branch: gh-pages
Folder: / (root)
```

保存后等待 GitHub Pages 构建完成。

## 6. 访问地址

部署成功后的访问地址通常为：

```text
https://你的用户名.github.io/tomato_clock/
```
