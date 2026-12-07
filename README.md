# dsh-term

DeepSeek Harness 插件 —— 左侧边栏「SSH 终端」入口 + 中央终端面板。参考 WindTerm 的交互体验：连接远程主机 / 本机 shell / 自定义命令，得到一个可交互的命令行。

从 0.2 开始，连接管理改成 **「服务器」视图**（参考 ShellSFTP）：首次打开默认停在不可关闭的「服务器」标签页，自动连接每台服务器并展示 CPU / 内存 / 流量等监控，点选服务器卡片后再打开对应的终端标签页。

![服务器视图](docs/preview.png)

## 功能

- **固定的「服务器」标签页**：始终排在第一个、不可关闭；首次打开 SSH 终端时默认激活它。
- **自动监控**：打开面板后，每台 SSH 服务器自动建立一条独立监控连接，周期 3 秒推送：
  - CPU 使用率（`/proc/stat` 前后差值）
  - 内存使用率 / 已用 / 总量（`/proc/meminfo`）
  - 网络下行 / 上行速率（`/proc/net/dev`，排除 lo）
  - 磁盘读 / 写速率（`/proc/diskstats`）
  - 运行时长（`/proc/uptime`）与系统版本（`/etc/os-release`）
- **服务器卡片**：深色卡片 + 橙色资源环，展示 CPU、内存、运行时长、网络与磁盘速率；连接中自动收起监控，连接失败会显示原因与「重试」。
- **点击打开终端**：点卡片即打开该连接的终端标签页并连接；同一连接只复用一个标签页。
- **连接管理**：卡片右上角「⋯」可打开终端 / 修改 / 删除；标题栏齿轮菜单可新建连接、管理私钥、全部重连。
- **多标签**：可同时打开多个终端，每个标签绑定一个连接；后台标签保持连接。断开后标签内只能「重连」这个连接（不能换成别的），重连会清屏。支持「复制」标签（复制出同连接的新标签），同连接多开时标签名显示为 `名称:序号`。
- **标签菜单**：标签标题上的「⋯」包含 断开/重连、复制、关闭标签，以及该窗口的**编码**选择（UTF-8 / GBK / GB2312 / GB18030 / Big5 / EUC-JP / Shift_JIS / EUC-KR 等，用浏览器内置 `TextDecoder` 解码）。
- 三种连接方式：**SSH 远程主机**（密码 / 私钥认证）、**本机 shell**、**自定义命令**。
- **连接管理**：连接信息保存在本机，支持分组 + 自定义名称，下次直接连；新建/修改走弹窗表单，不占用主界面。
- **私钥管理**：可保存多把私钥，新建/修改连接时直接选择已保存的私钥（或填私钥内容）。
- 内置自包含 ANSI/VT100 终端模拟器（16/256 色、光标、清屏、SGR、跨分片转义缓冲），不依赖外部前端库。
- 终端尺寸随面板自适应，实时通知远程 `resize`。

## 目录结构

```
dsh-term/
├── package.json          # 包元数据 + dsh.bundle / dsh.client 声明
├── cordis.patch.yml      # bundle 补丁：把插件插进 profile
├── icon.svg              # 插件图标
├── locale/               # zh / en 文案
├── lib/
│   ├── index.js          # 宿主半（Node）：终端 WebSocket + 监控 WebSocket
│   └── client.js         # 浏览器半：服务器视图 + 标签页 + 终端模拟器
├── test/                 # 本地单测 / 冒烟测试 / 预览生成
├── docs/                 # 界面预览图
├── README.md
└── LICENSE
```

## 工作原理

- **宿主半** `lib/index.js`：
  - `/api/dsh-term/ws`：终端通道。SSH 模式走**进程内 [ssh2](https://www.npmjs.com/package/ssh2)**（用宿主 Node 的网络栈，密钥认证），本机 shell / 自定义命令走 `ctx.subprocess.spawnTerminal(...)`（优先 PTY，退化到 `spawn(...)` 管道）；再把输出（base64 编码）经 WebSocket 推给浏览器，浏览器输入的按键写回。
  - `/api/dsh-term/monitor`：监控通道。客户端发 `{type:"connect", ...连接参数}` 后，宿主用 ssh2 建立一条独立连接，周期性执行一条只读命令（`cat /proc/...`），在 Node 里算好百分比与速率，再以 `{type:"metrics", data:{...}}` 推送；连接断开时客户端按退避重试（最长 30s）。
- **浏览器半** `lib/client.js`：向 `sidebar.panellist` 槽注册侧栏行、向 `main` 槽注册中央面板；自带终端模拟器渲染 ANSI 输出并捕获键盘输入；服务器视图为每条 SSH 连接维护监控 WebSocket。

## 监控说明

- 监控依赖 Linux 的 `/proc`。非 Linux 主机会提示「监控仅支持 Linux」并停止轮询。
- 网络速率统计物理网卡的总和；`lo`、`veth*`、`docker*`、`br-*`、`tun/tap`、`wg*` 等虚拟/隧道设备会被排除，避免与物理网卡重复计数。磁盘速率只统计整盘（`sda`、`nvme0n1`、`vda`…），不重复统计分区与 loop 设备。
- 连接失败会区分「认证失败」「非 Linux 主机」「超时」等原因；任何失败都只停在错误卡片，**不会自动重连**，点卡片上的「重试」才会重新连接，避免反复登录触发 fail2ban。
- 连接过程中卡片自动收起监控区，只显示「连接中…」，拿到第一帧数据后才展开仪表。
- 首次采样只有累计值，约 400ms 后的第二次采样即得到真实 CPU 百分比与速率。
- 本机 shell / 自定义命令没有远程监控，卡片只显示连接方式，点开即为终端。

## 安装

### 桌面版 DSH（推荐）

```bash
# npm 包（发布后）
dsh plugin --profile web add dsh-term

# 本地 tarball 开发
pnpm pack
dsh plugin --profile web add ./dsh-term-0.2.5.tgz

# GitHub 仓库
dsh plugin --profile web add github:you/dsh-term
```

装完重启宿主，左侧边栏出现「SSH 终端」图标。

### DSHM（HarmonyOS 端侧）

本插件是纯 JS（无原生模块、无构建步骤），可按端侧插件安装通道安装（`pnpm add` 假壳或设置 → 插件 → 安装插件）。安装后需重启 DSHM 应用才挂载生效。

## 前置条件

- **SSH 模式**依赖 `ssh2`（已声明为 `dependencies`，纯 JS、进程内跑，不依赖系统 `ssh` 二进制）。密码或私钥在连接表单里填写；私钥填**内容**（或从已保存私钥里选），不填文件路径。
- 首次连接默认不校验主机指纹；勾选「自动接受主机指纹」会显式放行（`hostVerifier` 恒真），仅建议在可信内网使用。

## 开发与测试

```bash
pnpm install
pnpm test      # 宿主监控解析单测 + jsdom 客户端冒烟测试
pnpm preview   # 用真实渲染结果生成 test/.out/preview*.html，便于视觉检查
```

## 安全说明

- 连接信息（含密码）与私钥保存在浏览器 localStorage（明文）。仅建议在可信设备使用；如介意，可只填主机/用户，连接时再临时输入密码。
- WebSocket 路由以 `anonymous` 注册（本机单用户场景）；如需多用户鉴权，请自行把 `auth` 改为 `required` 并接入会话凭据。
- 监控通道只执行固定的只读命令（`cat /proc/...`、`hostname`），不接受客户端传入的命令文本。

## 局限

- 内置终端模拟器是 ANSI/VT100 的常用子集（够 shell 日常使用，但复杂 TUIs 的少见控制序列可能不完整）。
- 「自定义命令」按空白朴素切分，不支持带引号的参数。
- 中文/IME 输入（合成法）未完整支持，适合 ASCII 命令行场景。
- 监控仅支持 Linux；BSD/macOS 主机会显示不可用。

## License

MIT
