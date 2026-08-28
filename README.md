# 人生回测流 · past_forward_api

知乎黑客松 2026（跨次元游乐场赛道）参赛项目：互动式"人生回测"产品。

用户从出生年份出发逐年做选择；系统在每个节点通过「检索 → 排序 → 生成」从知乎真实内容中动态合成"平行宇宙管理员"NPC，展示"做过类似选择的人"的时代背景、动机、代价与后来；支持回溯、前进、前瞻，并在领悟后自然进入知识付费 / 盐选转化。

## 目录结构

```
.
├── docs/                    # GitHub Pages 静态演示站点（入口）
│   ├── index.html           # 项目落地页
│   └── life-backtest.html   # 动态 NPC 合成演示
├── zhihu-demo/              # 完整 Node 工程（本地运行，走官方 zhihu-cli）
│   ├── server.mjs           # 本地服务 + 知乎开放平台接口封装
│   ├── public/              # 本地演示页面
│   ├── tests/
│   └── README.md
├── 人生回测流-设计.md        # 产品设计文档
└── 人生回测流.txt           # 原始设计思路
```

## Pages 演示

GitHub Pages 启用方式：仓库 Settings → Pages → Source 选择 `Deploy from a branch` → 分支 `main`、目录 `/docs`。

在线演示：`https://<你的用户名>.github.io/past_forward_api/`

## 本地运行完整版

```bash
cd zhihu-demo
npm install   # 若需要
npm run check
npm test
npm start
```

打开 http://127.0.0.1:4173/ 体验；动态 NPC 演示页为 http://127.0.0.1:4173/life-backtest.html 。

真实接口需配置知乎开放平台 Access Secret（官方 zhihu Skill），配置后演示页的模拟数据可无缝切换为真实检索。

## 数据与合规

- 仅调用知乎开放平台公开接口，遵守单日调用上限并做缓存；
- NPC 素材仅来自可检索的公开内容，每条旁白带作者与原文链接，不虚构真实用户完整人生。
