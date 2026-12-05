# dsh-term

DeepSeek Harness 插件 —— 左侧边栏「SSH 终端」入口 + 中央终端面板。参考 WindTerm 的交互体验：连接远程主机 / 本机 shell / 自定义命令，得到一个可交互的命令行。

## 功能

- 左侧边栏新增一个终端图标入口，点击切换到中央「SSH 终端」面板。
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
│   ├── index.js          # 宿主半（Node）：WebSocket + spawn ssh/shell + 双向转发
│   └── client.js         # 浏览器半：侧栏入口 + 面板 + 终端模拟器
├── README.md
└── LICENSE
```

## 工作原理

- **宿主半** `lib/index.js`：注册一条 WebSocket 升级路由 `/api/dsh-term/ws`。SSH 模式走**进程内 [ssh2](https://www.npmjs.com/package/ssh2)**（用宿主 Node 的网络栈，密钥认证），本机 shell / 自定义命令走 `ctx.subprocess.spawnTerminal(...)`（优先 PTY，退化到 `spawn(...)` 管道）；再把输出（base64 编码）经 WebSocket 推给浏览器，浏览器输入的按键写回。
- **浏览器半** `lib/client.js`：向 `sidebar.panellist` 槽注册侧栏行、向 `main` 槽注册中央面板，自带终端模拟器渲染 ANSI 输出并捕获键盘输入。

## 安装

### 桌面版 DSH（推荐）

```bash
# npm 包（发布后）
dsh plugin --profile web add dsh-term

# 本地 tarball 开发
pnpm pack
dsh plugin --profile web add ./dsh-term-0.1.0.tgz

# GitHub 仓库
dsh plugin --profile web add github:lzymellk/dsh-term
```

装完重启宿主，左侧边栏出现「SSH 终端」图标。

### DSHM（HarmonyOS 端侧）

本插件是纯 JS（无原生模块、无构建步骤），可按端侧插件安装通道安装（`pnpm add` 假壳或设置 → 插件 → 安装插件）。安装后需重启 DSHM 应用才挂载生效。

## 前置条件

- **SSH 模式**依赖 `ssh2`（已声明为 `dependencies`，纯 JS、进程内跑，不依赖系统 `ssh` 二进制）。密码或私钥在连接表单里填写；私钥填**内容**（或从已保存私钥里选），不填文件路径。
- 首次连接默认不校验主机指纹；勾选「自动接受主机指纹」会显式放行（`hostVerifier` 恒真），仅建议在可信内网使用。

## 安全说明

- 连接信息（含密码）与私钥保存在浏览器 localStorage（明文）。仅建议在可信设备使用；如介意，可只填主机/用户，连接时再临时输入密码。
- WebSocket 路由以 `anonymous` 注册（本机单用户场景）；如需多用户鉴权，请自行把 `auth` 改为 `required` 并接入会话凭据。

## 局限

- 内置终端模拟器是 ANSI/VT100 的常用子集（够 shell 日常使用，但复杂 TUIs 的少见控制序列可能不完整）。
- 「自定义命令」按空白朴素切分，不支持带引号的参数。
- 中文/IME 输入（合成法）未完整支持，适合 ASCII 命令行场景。

## License

MIT
