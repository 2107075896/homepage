# ZGM · 张高民 个人主页

纯静态个人主页：原生 HTML / CSS / JavaScript，无框架、无构建步骤。首页为卡片墙（bento），另有 Blog、Photos、Notes、Links、About、Music 六个视图，通过哈希路由切换。

## 一、目录结构

```
homepage/
├── index.html          # 页面结构：所有视图的 HTML 骨架、卡片
├── data/               # 【内容数据】改内容主要改这里，详见第三部分
│   ├── posts.json      # 博客文章列表（标题/日期/摘要/标签）
│   ├── notes.json      # 便签（随记）
│   ├── albums.json     # 相册分组与照片
│   ├── photos-wall.json# 首页照片墙两行图片
│   └── links.json      # 友链
├── .vscode/settings.json  # VS Code 工作区基础配置（缩进、文件关联）
├── css/
│   └── style.css       # 全部样式：配色变量、卡片、布局、动画
├── js/
│   ├── data-loader.js  # 读 data/*.json 并渲染各列表
│   └── app.js          # 交互逻辑：路由、时钟、主题、音乐播放器、卡片拖拽、相册大图轮播
├── 本地预览.cmd        # 双击启动本地服务并打开浏览器
├── assets/             # 图片素材（不要改文件名，JSON 里按名引用）
│   ├── ash.png         # 小智立绘（透明底）
│   ├── pikachu.png     # 皮卡丘（透明底）
│   ├── earth.jpg       # 地球卡片背景
│   ├── music-cover.jpg # 音乐封面兜底（歌单加载前显示）
│   ├── photos/         # Photos 相册：day*（Daily 日常）/ city*（Streets 城市）/ nat*（Nature 自然）/ trv*（Travel 旅途）
│   ├── seed/          # 首页照片墙种子图
│   └── friend/        # Links 友链桌面截图（.webp）
├── 成就/               # 你最初放入的原始照片素材，仅存档用，不参与发布，改动相册时不用动这里
└── src/                # 早期 bundle 快照与备份，日常维护不用动，也不参与发布
```

## 二、本地预览

双击 `本地预览.cmd`：会起本地服务并自动打开 `http://127.0.0.1:8901/`。

**注意**：页面用 `fetch` 读取 `data/*.json`，直接双击 `index.html`（`file://`）会因为浏览器安全策略读不到数据，列表会空。所以本地看效果必须走 `本地预览.cmd`（或任何静态服务器）。

```bash
# 任选其一（需要本机有 python / node）
python -m http.server 8080
npx serve .
```

然后访问 `http://localhost:8080`。改完保存，浏览器刷新即可看到效果。

## 三、常见修改对照

| 想改什么 | 在哪改 | 说明 |
| --- | --- | --- |
| **写一篇博客** | `data/posts.json` | 往数组最前面加一条 `{"d":"2026.12.31","t":"标题","p":"摘要","tags":["标签"]}` |
| **加一条便签** | `data/notes.json` | 加 `{"title":"","body":"","author":"ZGM","date":"12-31"}`，`author` 一般写 ZGM |
| **往相册加照片** | `data/albums.json` + `assets/photos/` | 把图放进 `assets/photos/`，在对应相册的 `shots` 里加一条 `{"style":"left:20%;top:18%;width:62%;transform:rotate(0deg);z-index:0","src":"assets/photos/新图.jpg"}`，并把该相册 `count` 加一 |
| **改首页照片墙** | `data/photos-wall.json` | `top` / `bottom` 两行图片路径数组，每行写满两遍用于无缝滚动 |
| **加友链** | `data/links.json` | 加 `{"href":"","name":"","desc":"","count":null,"shot":null,"avatar":null,"avatarText":"首字"}` |
| 姓名签名、首页简介 | `index.html` → `view-home` 里 `.hero-text` | 签名是三段 SVG 矢量（张/高/民），简介文字在其下方 `<p>` |
| 邮箱 / QQ / 电话 / 微信 | `index.html` → 首页 `.hero-actions`、`view-about` 联系方式区 | 邮箱 `mailto:`，电话 `tel:`；QQ、微信链接还是占位，补了再填 |
| 数据（文章数 / 年限 / 身高 / 坐标） | `index.html` → `view-about` 的 `.stats-grid` | 改 `.num` 和 `.lbl` 文字 |
| 博客文章列表 | `js/app.js` 顶部 `POSTS` 数组 | 每篇是一个对象 `{d:日期, t:标题, p:摘要, tags:[标签]}`，前端分页每页 8 篇，自动出上一页/下一页 |
| 笔记 / 随记 | `index.html` → `view-notes` 的 `.notes-grid` | 每条是一个 `<article class="note">` |
| 友链卡片 | `index.html` → `view-links` 的 `.friend-grid` | 每张是一个 `<a class="friend">`，含头像、截图、描述 |
| 相册照片 | `assets/photos/` 对应文件 + `index.html` → `view-photos` 的 `.album` | 四组 Daily/Streets/Nature/Travel；每组 `.album` 内全部 `.polaroid img` 自动进入点开后的大图轮播，角标数字必须和实际 `<img>` 数量一致 |
| 首页照片墙 | `assets/seed/` 对应文件 + `index.html` 首页照片行 `<img>` | 同上 |
| 音乐歌单 | `js/app.js` 顶部 `PL_ID` | 换成网易云歌单 ID；封面/歌名/歌手由接口自动拉取 |
| 配色主题 | `css/style.css` 最顶部 `:root` 变量 | 改 `--accent`（主色）、`--card`（卡片底）等即可 |
| 网站标题 / 图标 | `index.html` 头部 `<title>` 与 `<link rel="icon">` | 图标是内联 SVG |

## 四、新增内容的模板

### 新增一篇博客
在 `js/app.js` 的 `POSTS` 数组末尾加一个对象（日期倒序排列，新文章放最前面）：

```js
{d:'2026.12.25', t:'文章标题', p:'一段话摘要，写清这篇讲了什么。', tags:['标签一','标签二']},
```

分页、上一页/下一页按钮和搜索过滤由 `POSTS` 数组自动生成，不用改 HTML。

### 新增一条笔记
复制一个 `<article class="note">`，贴到 `.notes-grid` 末尾：

```html
<article class="note">
  <h3>笔记标题</h3>
  <p>随记正文。</p>
  <div class="note-meta"><span>ZGM</span><span>12-25</span></div>
</article>
```

### 新增一个友链
复制一个 `<a class="friend">`，贴到 `.friend-grid` 末尾；截图放 `assets/friend/`，头像可留外链或删掉 `<img>` 用字母占位。

### 替换 / 增减相册照片
- **只换图、不换数量**：把新图片按原文件名覆盖到 `assets/photos/`（如 `day4.jpg`），HTML 不用动。
- **加照片**：图片存进 `assets/photos/`（按组命名：日常 `dayN`、城市 `cityN`、自然 `natN`、旅途 `trvN`），在对应 `.album` 的 `.album-stack` 里复制一个 `<div class="polaroid">…<figure><img src="assets/photos/xxx.jpg" alt=""></figure></div>`，再把该组 `.album-count` 数字改成实际张数。
- **删照片**：删掉对应的 `<img>` 所在 `.polaroid`，同步改小 `.album-count` 数字。
- 大图弹窗会自动列出本组全部 `<img>`，并在角标显示 `组名 当前/总数`；不用在 JS 里单独维护图片清单。

## 五、音乐歌单说明

- 当前接入网易云歌单 ID 写在 `js/app.js`：`var PL_ID=5269873216;`
- 曲目、封面、歌手、歌词链接都经 Meting 代理实时拉取，**不用把歌曲文件放进仓库**。
- 播放器在首页小卡和音乐单页（`#music`）共用一套状态，切换曲目两边同步。
- VIP / 付费曲目若被代理拦截，会自动跳到下一首。

## 六、发布上线

改完本地确认无误后，发布到线上应用（应用 ID `app_17m53hwq4dh`）：

```powershell
Set-Location -LiteralPath "C:\Users\张高民\Desktop\pcb艺术\homepage"
lark-cli apps +deploy --file-path ./index.html --app-id app_17m53hwq4dh
```

返回 `release_id` 后轮询到 `finished`：

```powershell
lark-cli apps +release-get --app-id app_17m53hwq4dh --release-id <release_id>
```

状态为 `finished` 即上线完成。CSS、JS、`assets/` 会随 `index.html` 一起打包，无需单独上传。

## 七、关于"网页后台管理模式"

当前是**纯静态站**，没有后端、数据库和登录态。所以：

- **现在的维护方式**：在 VS Code 里改上面对应的文件，再重新发布。内容只存在于这份工程里，改一次发一次。
- **要不要做网页后台直接写文章？** 那需要：后端接口 + 数据库 + 对象存储 + 登录鉴权。当前静态托管不提供这些，要另搭一套服务（Node / 数据库 / 存储），开发量和后续维护成本都明显更高。
- **建议**：个人博客内容更新不频繁时，用"改文件 → 发布"最轻量；等文章量大、想随时手机写作时，再考虑接 CMS 或搭后台。

## 八、技术备注

- 路由：`#home / #blog / #photos / #notes / #links / #about / #music`，改视图名要同步 `js/app.js` 里的 `VIEWS`。
- 卡片可拖拽排序是前端临时状态，刷新后恢复默认布局。
- 主题深浅色选择存在浏览器 `localStorage`（键 `zgm-theme`）。
- 不要把图片、音频转成 Base64 内嵌进 HTML；素材一律放 `assets/` 并用路径引用。
