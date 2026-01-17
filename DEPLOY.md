# 部署指南

本游戏可以部署到各种静态网站托管服务，让全世界的玩家都可以在线游玩！

## 🚀 快速部署方法

### 方法一：GitHub Pages（免费，推荐）

1. **创建GitHub仓库**
   - 登录GitHub
   - 点击右上角 "+" → "New repository"
   - 仓库名：`scrubbing-game`（或任意名称）
   - 选择 Public
   - 点击 "Create repository"

2. **上传文件**
   ```bash
   git init
   git add index.html game.js README.md
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/scrubbing-game.git
   git push -u origin main
   ```

3. **启用GitHub Pages**
   - 进入仓库设置（Settings）
   - 左侧菜单找到 "Pages"
   - Source 选择 "main" 分支
   - 点击 "Save"
   - 等待几分钟，访问 `https://你的用户名.github.io/scrubbing-game/`

### 方法二：Netlify（免费，最简单）

1. **访问 Netlify**
   - 打开 https://www.netlify.com
   - 使用GitHub账号登录

2. **部署**
   - 点击 "Add new site" → "Deploy manually"
   - 将 `index.html` 和 `game.js` 拖拽到上传区域
   - 等待部署完成
   - 获得一个免费的 `.netlify.app` 域名

3. **或使用Git连接**
   - 点击 "Add new site" → "Import an existing project"
   - 连接GitHub仓库
   - 自动部署，每次推送代码都会自动更新

### 方法三：Vercel（免费，快速）

1. **访问 Vercel**
   - 打开 https://vercel.com
   - 使用GitHub账号登录

2. **部署**
   - 点击 "Add New Project"
   - 导入GitHub仓库
   - 点击 "Deploy"
   - 获得一个免费的 `.vercel.app` 域名

### 方法四：Cloudflare Pages（免费）

1. **访问 Cloudflare Pages**
   - 打开 https://pages.cloudflare.com
   - 登录账号

2. **部署**
   - 点击 "Create a project"
   - 连接GitHub仓库
   - 点击 "Begin setup"
   - 点击 "Save and Deploy"

## 📦 部署文件清单

确保以下文件都在根目录：
- ✅ `index.html` - 游戏主页面
- ✅ `game.js` - 游戏逻辑
- ✅ `README.md` - 说明文档（可选）
- ✅ `netlify.toml` - Netlify配置（可选）
- ✅ `vercel.json` - Vercel配置（可选）

## 🔧 自定义域名

所有平台都支持绑定自定义域名：
- **GitHub Pages**: Settings → Pages → Custom domain
- **Netlify**: Domain settings → Add custom domain
- **Vercel**: Project Settings → Domains
- **Cloudflare Pages**: Custom domains

## ⚡ 性能优化建议

1. **启用HTTPS**：所有平台默认支持
2. **CDN加速**：所有平台都提供全球CDN
3. **压缩文件**：可以压缩 `game.js` 减小体积（可选）

## 📝 注意事项

- 确保所有文件路径都是相对路径（已满足）
- 不要使用本地文件路径（如 `file://`）
- 确保浏览器兼容性（现代浏览器都支持）

## 🌐 分享游戏

部署完成后，将游戏链接分享给朋友：
- 复制部署后的URL
- 通过社交媒体、聊天工具分享
- 或嵌入到其他网站中

---

**现在全世界的玩家都可以游玩你的游戏了！** 🎮✨
