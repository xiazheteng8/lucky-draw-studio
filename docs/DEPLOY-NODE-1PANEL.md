# VPS / 1Panel 上传文件夹 + NPM 反向代理

[VPS 演示](https://lucky.xiazheteng.fun/) · [YouTube @xiazheteng8](https://www.youtube.com/@xiazheteng8) · [Telegram @xiazheteng8](https://t.me/xiazheteng8)

[返回介绍](../README.md) · [Pages 教程](DEPLOY-PAGES.md) · [小程序教程](DEPLOY-MINIAPP.md) · [API 配置](API-CONFIG.md)

这里的 Node.js / npm 用于运行网站；NPM 指 Nginx Proxy Manager，用于把 HTTPS 域名转发到网站端口。它们是两个不同的软件。

## 1. 下载和上传

从 [v2.2.0 下载页](https://github.com/xiazheteng8/lucky-draw-studio/releases/tag/v2.2.0) 下载 `lucky-draw-vps-v2.2.0.zip`。解压后，在 1Panel 左侧打开“文件”，进入 `/opt`，创建 `lucky-draw` 文件夹，上传解压后的全部文件。打开 `/opt/lucky-draw` 应能直接看到 `package.json`、`src`、`public`、`private` 和 `.env.example`，不要只上传网页文件。

如果下载的是 GitHub 自动生成的完整仓库 ZIP，网站运行目录是其中的 `server` 文件夹。以下命令中的路径应改成你的实际路径。

## 2. 安装 Node.js，启动程序

在服务器准备 Node.js 22 或更新的受支持 LTS 版本。可使用 1Panel 提供的 Node.js 运行环境；不同版本的面板入口可能显示为“运行环境”或“网站 → 运行环境”。在终端执行 `node -v` 和 `npm -v`，能显示版本号再继续。

在 1Panel 终端进入上传目录：

```bash
cd /opt/lucky-draw
npm ci --omit=dev
npm run setup
```

`npm run setup` 只在首次安装执行，用于生成本机 `.env`。已有 `.env` 时保留原文件。用面板文件编辑器打开 `.env`，填写：

```dotenv
PORT=3000
NODE_ENV=production
DATA_DIR=/opt/lucky-draw/data
SETTINGS_ENV_PATH=/opt/lucky-draw/data/settings.env
TRUST_PROXY=1
BASE_URL=https://lucky.example.com
SETUP_KEY=替换为自己保存的一长串随机字符
```

把域名和目录替换为自己的。`SETUP_KEY` 是初始化密钥，不是站长密码，不能发到 GitHub。YouTube、微信等密钥稍后按 [API 教程](API-CONFIG.md) 配置。

先运行：

```bash
npm start
```

另开终端执行 `curl http://127.0.0.1:3000/healthz`，出现 `"ok":true` 表示 Node.js 服务已启动。只关闭这次测试进程时，在运行它的终端按 Ctrl+C。

## 3. 设置长期运行

可使用 1Panel 的 Node.js 项目管理：运行目录填 `/opt/lucky-draw`，启动命令填 `npm start`，端口填 `3000`，环境变量使用上一步的 `.env`。点击启动并查看日志。若面板运行环境提供隔离网络，反代目标要使用该环境对外提供的主机端口。

也可在普通 Linux 终端使用 PM2，二选一，不要重复启动同一个端口：

```bash
npm install -g pm2
cd /opt/lucky-draw
pm2 start src/server.js --name lucky-draw
pm2 save
pm2 startup
```

执行 `pm2 startup` 后，按终端显示的完整命令设置开机启动，再执行 `pm2 save`。`pm2 logs lucky-draw` 可查看错误。

## 4. 配置 NPM 反向代理和 HTTPS

先在域名服务商后台添加 A 记录，指向 VPS 公网 IP。进入已有的 Nginx Proxy Manager 管理界面，选择 **Hosts → Proxy Hosts → Add Proxy Host**：

- Domain Names：你的域名，例如 `lucky.example.com`。
- Scheme：`http`。
- Forward Hostname / IP：Node.js 服务所在机器的、从 NPM 能访问的地址。
- Forward Port：`3000`，或你实际提供的主机端口。
- 开启 Websockets Support，保存。

如果 NPM 运行在容器中，`127.0.0.1` 指的是 NPM 容器自身。应填写它能访问的宿主机地址或同一网络中的服务名，并先确认它能连接该端口。

进入该 Proxy Host 的 **SSL** 页，申请域名证书，成功后开启 Force SSL。申请证书需要域名已经正确解析、验证所用端口能访问。已有证书也可以直接选择。不要把私钥上传到项目仓库。

如果使用 1Panel 自带网站反代，创建“反向代理”网站，把目标填为面板能访问的 `http://服务器地址:3000`，并在网站设置中申请和启用 HTTPS。网站程序仍由上一步的 Node.js 进程运行。

## 5. 创建站长与验收

访问 `https://你的域名/setup`，填写本机 `.env` 中的初始化密钥，创建自己的站长账号和密码。源码版没有可直接登录生产站的通用默认账号密码。

创建自定义名单活动，填写主办方、活动名和奖项，导入至少 4 个测试参与者。打开大屏，依次检查候场、开始抽奖、手动下一位、评论展示、烟花和最终领奖台。再用自动模式测试一场。更新浏览器资源后应关闭旧大屏并重新打开。

微信扫码报名还需要按 [小程序教程](DEPLOY-MINIAPP.md) 填写自己的 AppID、服务地址，并在微信公众平台配置对应 HTTPS 合法域名。仅把域名放进反代不能替代微信平台配置。

## 6. 备份与更新

更新前备份整个 `data` 文件夹、`.env` 和自己额外设置的私密配置。数据库和上传文件都要保留。替换源码时不要用发布包覆盖这些目录。进入原运行目录执行 `npm ci --omit=dev` 后，在 1Panel 重启该 Node.js 项目；PM2 用户执行 `pm2 restart lucky-draw --update-env`。

访问 `/healthz` 检查服务，再重新打开大屏或 Ctrl+F5。发生异常时使用备份恢复程序和数据，不要把数据备份当源码公开上传。
