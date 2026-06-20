# 星月阁 · 菩提文玩展示站

> 源头工厂直供 · 星月菩提 / 龙脊菩提 / 菩提根 / 孤品

---

## 📋 项目文件说明

| 文件/目录 | 说明 |
|---|---|
| `index.html` | 首页（商品列表、分类筛选） |
| `product.html` | 商品详情页（图片、规格、联系方式） |
| `admin.html` | 商家后台（新增/编辑/删除商品） |
| `css/style.css` | 全站公共样式 |
| `css/product.css` | 详情页专属样式 |
| `css/admin.css` | 后台专属样式 |
| `js/main.js` | 首页逻辑 |
| `js/product.js` | 详情页逻辑 |
| `js/admin.js` | 后台逻辑 |
| `js/ai-service.js` | 客服对话逻辑 |
| `functions/tables/[[path]].js` | Cloudflare Pages Functions（D1 REST API） |
| `d1-init.sql` | D1 数据库建表 SQL |
| `_headers` | Cloudflare Pages HTTP 响应头配置 |

---

## 🚀 Cloudflare 完整部署教程（纯文字版）

### 概述

整个部署分四个阶段：
1. 把代码推送到 GitHub
2. 在 Cloudflare 创建 Pages 项目并连接 GitHub
3. 在 Cloudflare 创建 D1 数据库并执行建表 SQL
4. 将 D1 数据库绑定到 Pages 项目，重新部署

完成后，访问 Cloudflare 给的网址即可使用。后台地址是 `你的网址/admin.html`，默认密码 `admin123`。

---

### 第一阶段：把代码推送到 GitHub

**步骤 1 — 注册 GitHub（已有账号跳过）**

打开 https://github.com，点右上角 Sign up，填邮箱、密码、用户名完成注册。

**步骤 2 — 新建仓库**

登录 GitHub 后，点右上角头像旁边的加号（+），选 New repository。

仓库名随意填，比如 xingyue-web。

Visibility 选 Public（公开）或 Private（私有）均可。

其他选项不用改，直接点 Create repository。

**步骤 3 — 上传项目文件**

仓库创建后，页面上会出现一个上传区域。点 uploading an existing file，把本项目的所有文件和文件夹拖进去。

注意：需要保持文件夹结构，即 css/、js/、functions/tables/ 这些子目录要一起上传。GitHub 的网页端不支持直接上传文件夹，建议使用以下方式：

方式一（推荐）：安装 GitHub Desktop（桌面客户端），界面简单，直接把项目文件夹拖进去就能提交并推送。下载地址：https://desktop.github.com

方式二：安装 Git，在项目目录执行：
```
git init
git add .
git commit -m "init"
git branch -M main
git remote add origin https://github.com/你的用户名/xingyue-web.git
git push -u origin main
```

推送完成后，在 GitHub 仓库页面能看到所有文件，说明第一阶段完成。

---

### 第二阶段：在 Cloudflare 创建 Pages 项目

**步骤 1 — 注册 Cloudflare（已有账号跳过）**

打开 https://dash.cloudflare.com，点 Sign Up，填邮箱和密码完成注册。不需要购买任何套餐，免费账号即可。

**步骤 2 — 创建 Pages 项目**

登录 Cloudflare Dashboard 后：

点左侧菜单的 Workers & Pages。

点右上角蓝色按钮 Create application。

页面上会看到两个选项卡：Workers 和 Pages。点 Pages 那个。

点 Connect to Git。

**步骤 3 — 连接 GitHub 授权**

点 Connect GitHub，会弹出一个 GitHub 授权页面。

点 Authorize Cloudflare，授权 Cloudflare 访问你的 GitHub 仓库。

授权完成后回到 Cloudflare，在仓库列表里找到刚才创建的 xingyue-web，点选它，再点 Begin setup。

**步骤 4 — 构建设置**

进入构建设置页面：

Project name（项目名）：随意填，比如 xingyue-web。

Production branch（生产分支）：选 main。

Framework preset（框架预设）：选 None（无框架，纯静态）。

Build command（构建命令）：留空，不填。

Build output directory（构建输出目录）：留空或填 /，不填也行。

其他不用改，直接点 Save and Deploy。

**步骤 5 — 等待部署完成**

Cloudflare 会自动拉取 GitHub 代码并部署，过程约需 1~2 分钟。

部署成功后，页面会显示一个绿色的 Success，并给出一个类似 xingyue-web.pages.dev 的网址，这就是你的网站地址。

此时访问这个网址，首页可以看到，但商品区域显示"加载失败"，这是正常的，因为还没有连接数据库。继续下一阶段。

---

### 第三阶段：创建 D1 数据库并建表

**步骤 1 — 创建数据库**

在 Cloudflare Dashboard 左侧菜单，找到 Workers & Pages 下面的 D1 SQL Database，点进去。

点右上角 Create database。

Database name（数据库名）填：xingyue-db（名字自定，记住就行）。

Location（位置）选 Asia Pacific（亚太地区，国内访问快一些）。

点 Create 完成创建。

**步骤 2 — 建表（执行 SQL）**

数据库创建好后，点进去，顶部会有几个标签：Overview、Tables、Console、Backups 等。

点 Console 标签。

在 Console 里有一个输入框，把项目里 d1-init.sql 文件的全部内容复制进去，然后点 Execute 执行。

执行成功后，输出框会显示类似 Query returned 0 results in Xms 的信息（建表语句不返回行数，这是正常的）。

**步骤 3 — 验证建表成功**

在 Console 里再执行这行验证 SQL：

```
SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;
```

输出结果里能看到 orders、products、skus 三张表，就说明建表成功。

如果切换到 Tables 标签，也能看到这三张表的列表。

---

### 第四阶段：将 D1 绑定到 Pages 项目

这是最关键的一步。没有这一步，前端调用 /tables/products 时 Functions 找不到数据库，会返回"数据库未绑定"的 500 错误。

**步骤 1 — 进入 Pages 项目设置**

在 Cloudflare Dashboard 左侧点 Workers & Pages。

在列表里找到你的 Pages 项目（比如 xingyue-web），点进去。

顶部有几个标签：Deployments、Functions、Settings 等。点 Settings。

**步骤 2 — 找到 Bindings（绑定）设置**

在 Settings 页面左侧，点 Bindings（绑定）。

页面上会出现几个绑定类型的区域，找到 D1 database bindings（D1 数据库绑定）那一栏。

点 Add binding（添加绑定）。

**步骤 3 — 填写绑定信息**

弹出一个对话框，填两项内容：

Variable name（变量名）：填 XINGYUE_WEB_DB

注意：这里必须和代码里完全一致，包括大小写和下划线，一个字符都不能错。代码里写的就是 env.XINGYUE_WEB_DB。

D1 database（选择数据库）：在下拉菜单里选择你刚才创建的 xingyue-db。

填完后点 Save。

**步骤 4 — 重新部署让绑定生效**

绑定保存后，必须重新触发一次部署，新的绑定才会在 Functions 里生效。

点顶部的 Deployments 标签。

找到列表里最新的那条部署记录，点右边的三个点（...）或者 Manage 按钮。

选 Retry deployment（重试部署）。

等待约 1 分钟，部署成功后会显示 Active 状态。

---

### 验证是否打通

部署成功后，在浏览器地址栏输入：

```
https://你的网址.pages.dev/tables/products
```

如果看到类似下面的 JSON 响应，说明数据库已完全打通：

```json
{"data":[],"total":0,"page":1,"limit":200,"table":"products"}
```

data 是空数组是正常的，因为还没有添加商品。

**访问后台添加商品**

打开 https://你的网址.pages.dev/admin.html

输入密码 admin123 登录

点右上角"新增商品"，填写商品名称、选择分类、填写主图 URL、添加规格（珠径+售价）

点"保存商品"，稍等片刻

回到 Deployments 等... 不对，直接刷新首页 https://你的网址.pages.dev，应该能看到刚才添加的商品了。

---

## ⚠️ 常见问题

**问：后台保存商品提示"请求失败 HTTP 500"**

答：D1 绑定未生效。检查两点：
一是 Settings → Bindings 里变量名是否准确填写了 XINGYUE_WEB_DB（全大写）；
二是绑定保存后是否重新部署了（Deployments → Retry deployment）。

**问：后台保存商品提示"请求失败 HTTP 404"**

答：functions/tables/[[path]].js 这个文件路径不对，或文件名里的双方括号不是真正的方括号而被转义了。确认 GitHub 上 functions/tables/ 目录下有这个文件，文件名是两个左括号 + path + 两个右括号 + .js。

**问：首页商品图片不显示**

答：添加商品时主图 URL 必须是可以公开访问的图片链接，比如上传到 Cloudflare R2、阿里云 OSS、或者图床服务后得到的直链地址。微信图片、朋友圈链接等无法公开访问的链接不行。

**问：顶部有黑色圆点**

答：如果访问的是 Cloudflare Pages 的 Preview URL（网址里包含 commit hash，类似 abc123.xingyue-web.pages.dev），Cloudflare 会自动注入一个调试徽标。使用 Production URL（即 xingyue-web.pages.dev，没有那串 hash）就不会有。在 Deployments 页面，带 Production 标签的那条部署就是正式地址。

**问：修改了代码，如何重新部署**

答：只需要把修改后的文件推送到 GitHub 的 main 分支，Cloudflare Pages 会自动检测到变化并触发新的部署，全程无需手动操作，约 1~2 分钟完成。

---

## 🔑 后台密码

默认密码：admin123

如需修改，编辑 js/admin.js 第一行的 ADMIN_PWD 常量，改成你想要的密码，然后推送到 GitHub 重新部署即可。

---

## 📞 联系信息

微信：erenjager-1

电话：13040298298

地址：海南省文昌市
