# ZGM · 张高民 个人主页

纯静态个人主页，原生 HTML / CSS / JavaScript，无框架、无构建步骤。首页为 bento 卡片墙，另有 Blog、Photos、Notes、Links、About、Music 视图，通过哈希路由切换。

## 本地预览

直接双击 `index.html`，或在本目录起一个静态服务：

```bash
python -m http.server 8080
```

访问 `http://localhost:8080`。

## 目录结构

```
├── index.html      # 页面结构、文案、卡片
├── css/style.css   # 配色、布局、动画样式
├── js/app.js       # 路由、时钟、主题、播放器、拖拽、相册轮播
└── assets/         # 图片素材（立绘、相册、友链截图）
```

## 部署到 GitHub Pages

仓库 **Settings → Pages**，Source 选择 `Deploy from a branch`，分支 `main`、目录 `/(root)`。

上线后访问：`https://2107075896.github.io/homepage`
