# 小宠物的考试日记（PWA）

这是一个 React + Vite 项目，带有 Web App Manifest、Service Worker、离线缓存和本地打卡存储。

## 本地运行
需要 Node.js 18 或更新版本。

```bash
npm install
npm run dev
```

## 构建
```bash
npm run build
npm run preview
```

## 安装到手机
将 `dist/` 部署到支持 HTTPS 的静态网站托管服务（或 localhost 测试）。用 Android Chrome 打开部署地址，在浏览器菜单中选择“安装应用”或“添加到主屏幕”。

## 数据
打卡与自定义任务保存在当前浏览器的 localStorage 中。清除浏览器站点数据会清除打卡记录。

## 说明
考试安排依据用户提供的 2026 年 12 月日历截图及后续更正。每日学习时长是可调整的建议安排；请以任课老师实际划定的考试范围为准。
