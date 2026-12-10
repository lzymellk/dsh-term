// dsh-term — 宿主半（Node 进程内运行）。
// 职责：接受浏览器的 WebSocket 连接，SSH 走进程内 ssh2（用宿主网络，
// 不依赖执行环境里的 ssh 二进制），本机 shell/自定义命令走 subprocess
// （优先 PTY，退化到管道），并把输出/输入在 WebSocket 上双向转发。
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { lookup as dnsLookup } from "node:dns/promises";

export const name = "dsh-term";
export const inject = ["webServer", "subprocess"];

const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
const UPGRADE_PATH = "/api/dsh-term/ws";
const HEALTH_PATH = "/api/dsh-term/health";
const GUEST_CWD = "/root"; // 执行世界里可写的家目录

/* ------------------------------------------------------------------ *
 * 极简 RFC 6455 WebSocket（服务端）——只实现文本/二进制帧与 close/ping/pong
 * ------------------------------------------------------------------ */

function wsAccept(key) {
  return createHash("sha1").update(String(key) + WS_GUID).digest("base64");
}

/** 服务端 → 客户端帧（不掩码）。opcode: 1 文本 / 2 二进制 / 8 close / 9 ping / 10 pong */
function encodeFrame(payload, opcode = 1) {
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.from([0x80 | opcode, len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

/**
 * 从缓冲区头部解析一帧客户端帧（掩码）。
 * 返回 { fin, opcode, payload, consumed }，数据不足返回 null。
 */
function parseClientFrame(buf) {
  if (buf.length < 2) return null;
  const b0 = buf[0];
  const b1 = buf[1];
  const fin = (b0 & 0x80) !== 0;
  const opcode = b0 & 0x0f;
  const masked = (b1 & 0x80) !== 0;
  let len = b1 & 0x7f;
  let offset = 2;

  if (len === 126) {
    if (buf.length < 4) return null;
    len = buf.readUInt16BE(2);
    offset = 4;
  } else if (len === 127) {
    if (buf.length < 10) return null;
    const big = buf.readBigUInt64BE(2);
    if (big > BigInt(64 * 1024 * 1024)) return { error: "frame too large" };
    len = Number(big);
    offset = 10;
  }

  let maskKey = null;
  if (masked) {
    if (buf.length < offset + 4) return null;
    maskKey = buf.slice(offset, offset + 4);
    offset += 4;
  }

  if (buf.length < offset + len) return null;
  let payload = buf.subarray(offset, offset + len);
  if (maskKey) {
    const out = Buffer.allocUnsafe(len);
    for (let i = 0; i < len; i++) out[i] = payload[i] ^ maskKey[i & 3];
    payload = out;
  }
  return { fin, opcode, payload, consumed: offset + len };
}

/* ------------------------------------------------------------------ *
 * 连接参数 → 进程 argv
 * ------------------------------------------------------------------ */

function splitCommand(text) {
  // 朴素按空白切分（不支持引号内空格）；对终端场景够用。
  return String(text || "").trim().split(/\s+/).filter(Boolean);
}

function buildArgv(spec) {
  if (spec.mode === "command") {
    const argv = splitCommand(spec.command);
    if (argv.length === 0) throw new Error("empty command");
    return argv;
  }
  if (spec.mode === "shell") {
    const argv = splitCommand(spec.shell || "bash -l");
    if (argv.length === 0) throw new Error("empty shell");
    return argv;
  }
  // 默认 SSH
  const host = String(spec.host || "").trim();
  if (!host) throw new Error("missing host");
  const argv = ["ssh", "-tt"];
  const port = String(spec.port || "22").trim();
  if (port && port !== "22") argv.push("-p", port);
  if (spec.acceptHostKey) argv.push("-y");
  const keyPath = String(spec.keyPath || "").trim();
  if (keyPath) argv.push("-i", keyPath);
  const user = String(spec.user || "").trim();
  argv.push(user ? `${user}@${host}` : host);
  const remote = splitCommand(spec.remoteCommand || "");
  if (remote.length) argv.push(...remote);
  return argv;
}

/* ------------------------------------------------------------------ *
 * ssh2 加载
 *
 * 插件里同时出现过 `import("ssh2")` 在不同宿主/加载器下拿到“不是构造函数”的
 * Client 的情况，所以这里用 createRequire 先走 CommonJS，再对 import 的结果
 * 做逐层解包，最后按原型上的 connect() 确认拿到的确实是 ssh2 的 Client。
 * ------------------------------------------------------------------ */

const nodeRequire = createRequire(import.meta.url);

/**
 * 手机档 DSHM 的 Host Node 以 `--jitless` 运行（host-ready.runtime.jitless=true），
 * 这种模式下 V8 关闭 WebAssembly。ssh2 的 crypto 模块在加载时会立刻初始化
 * wasm 版 Poly1305（只给 chacha20-poly1305 用）；没有 WebAssembly 时这个
 * init Promise 会 reject。rejection 没人接，dsh-app-boot 会把它当成
 * "fatal load failure" 直接退出 Host —— 整个应用就卡死在启动页。
 *
 * 所以无 WebAssembly 的宿主上要做两件事：
 *   1. 在 require ssh2 之前，把 `ssh2/lib/protocol/crypto/poly1305.js`
 *      预置成一个已解析的占位模块，让 crypto.init 正常 resolve；
 *   2. 所有 SSH 连接只协商不需要 Poly1305 的 AES-GCM/CTR 套件。
 * 代价：这类设备不能用 chacha20-poly1305；OpenSSH 默认都支持 AES，日常够用。
 */
const HAS_WASM = typeof WebAssembly !== "undefined";
const NO_WASM_CIPHERS = [
  "aes256-gcm@openssh.com",
  "aes128-gcm@openssh.com",
  "aes256-ctr",
  "aes192-ctr",
  "aes128-ctr",
];

/**
 * 在无 WebAssembly 的宿主上预置 ssh2 的 Poly1305 占位模块。
 * 每次都检查 cache，因为 purgeSsh2Cache() 会把它一起清掉。
 *
 * 两层保险：
 *   1. 用 ssh2 自己的 crypto.js 作为解析起点算缓存键，往 require.cache 塞占位模块；
 *   2. 再在 Module._load 上挂一个只认 ssh2 的 poly1305.js 的拦截器。
 * DSHM 的 Host 在 jitless-env.cjs 里包了 Module._load 并带解析缓存，只靠 1 不够稳。
 */
function ssh2RootDir() {
  const main = nodeRequire.resolve("ssh2");
  return main.replace(/[\\/]lib[\\/]index\.js$/i, "").replace(/[\\/]+$/, "");
}

/** 假的 Poly1305 wasm 模块：crypto.init 只用到这三个成员。 */
function poly1305StubModule() {
  return Promise.resolve({
    _malloc: () => 0,
    cwrap: () => () => {},
    HEAPU8: new Uint8Array(16),
  });
}

let poly1305Hooked = false;

/** 在 Module._load 上拦 ssh2 的 poly1305.js 请求（不依赖缓存键与解析路径）。 */
function hookSsh2Poly1305Request() {
  if (HAS_WASM || poly1305Hooked) return true;
  try {
    const Module = nodeRequire("node:module");
    const originalLoad = Module._load;
    if (typeof originalLoad !== "function") return false;
    Module._load = function dshTermPatchedLoad(request, parent, isMain) {
      if (
        typeof request === "string" &&
        /poly1305\.js$/i.test(request) &&
        parent &&
        typeof parent.filename === "string" &&
        /[\\/]ssh2[\\/]/.test(parent.filename)
      ) {
        return poly1305StubModule;
      }
      return originalLoad.call(this, request, parent, isMain);
    };
    poly1305Hooked = true;
    return true;
  } catch (_e) {
    return false;
  }
}

function patchSsh2Poly1305Stub() {
  if (HAS_WASM) return true;
  let cached = false;
  try {
    const dir = ssh2RootDir();
    // 用 ssh2 自己的 crypto.js 作为解析起点，保证缓存键与它 require 时完全一致
    // （profile 用 pnpm 符号链接安装时，路径字符串差一点就命中不了）。
    const sshRequire = createRequire(dir + "/lib/protocol/crypto.js");
    const polyPath = sshRequire.resolve("./crypto/poly1305.js");
    cached = Boolean(nodeRequire.cache[polyPath]);
    if (!cached) {
      nodeRequire.cache[polyPath] = {
        id: polyPath,
        filename: polyPath,
        path: dir,
        loaded: true,
        children: [],
        paths: [],
        exports: poly1305StubModule,
      };
      cached = true;
    }
  } catch (_e) {
    cached = false;
  }
  // 缓存塞不进去时靠 Module._load 拦截兜底；两者至少要有一个生效。
  return hookSsh2Poly1305Request() || cached;
}

/** 无 WebAssembly 时把连接限制到 AES-GCM/CTR，避免触碰到 wasm Poly1305。 */
function applyNoWasmCiphers(opts) {
  if (!HAS_WASM) opts.algorithms = { cipher: NO_WASM_CIPHERS.slice() };
  return opts;
}

function isSshClient(value) {
  return typeof value === "function" && value.prototype && typeof value.prototype.connect === "function";
}

function findSshClient(value, depth, seen) {
  if (value === null || value === undefined || depth > 4) return null;
  if (typeof value === "function") return isSshClient(value) ? value : null;
  if (typeof value !== "object") return null;
  if (seen.has(value)) return null;
  seen.add(value);
  for (const key of ["Client", "default", "module.exports", "client"]) {
    if (!(key in value)) continue;
    let child;
    try {
      child = value[key];
    } catch (_e) {
      continue;
    }
    const found = findSshClient(child, depth + 1, seen);
    if (found) return found;
  }
  return null;
}

function describeSsh2Shape(mod) {
  if (!mod || typeof mod !== "object") return "typeof=" + typeof mod;
  const keys = Object.keys(mod).slice(0, 12).join(",");
  return "keys=[" + keys + "] Client=" + typeof mod.Client + " default=" + typeof mod.default;
}

/**
 * 清掉 ssh2 在 require 缓存里的半初始化条目。
 *
 * 宿主若先用 ESM `import("ssh2")` 触发加载，index.js 里 `require('./client.js')`
 * 可能拿到一个仍在初始化中的空对象并被缓存，之后怎么 require 都是 `{}`。
 * 这里只清理 ssh2 自己的缓存，再重新 require 一次即可拿到真正的 Client。
 */
function purgeSsh2Cache() {
  try {
    const main = nodeRequire.resolve("ssh2");
    const dir = main.replace(/[\\/]lib[\\/]index\.js$/i, "").replace(/[\\/]+$/, "");
    for (const key of Object.keys(nodeRequire.cache)) {
      if (key === main || key === dir || key.indexOf(dir + "\\") === 0 || key.indexOf(dir + "/") === 0) {
        delete nodeRequire.cache[key];
      }
    }
    return true;
  } catch (_e) {
    return false;
  }
}

/** 返回 ssh2 的 Client 构造函数；失败时抛出带诊断信息的错误。 */
async function loadSsh2Client() {
  if (!HAS_WASM && !patchSsh2Poly1305Stub()) {
    throw new Error(
      "当前宿主 Node 以 --jitless 运行（无 WebAssembly），且无法预置 ssh2 的 Poly1305 占位模块；SSH 不可用",
    );
  }
  const problems = [];
  const candidates = [];
  const tryLoad = (label, fn) => {
    try {
      const mod = fn();
      if (mod) candidates.push(mod);
    } catch (err) {
      problems.push(label + ": " + (err && err.message ? err.message : err));
    }
  };

  // 1) 常规 CommonJS 解析（最可靠，不依赖 ESM ↔ CJS 的命名导出推断）
  tryLoad("require", () => nodeRequire("ssh2"));
  // 1b) 缓存被半初始化条目污染时，清掉 ssh2 的缓存再试一次
  if (!candidates.some((mod) => findSshClient(mod, 0, new Set()))) {
    if (purgeSsh2Cache()) {
      patchSsh2Poly1305Stub();
      candidates.length = 0;
      tryLoad("require-fresh", () => nodeRequire("ssh2"));
    }
  }
  // 2) 万一插件文件被从别处加载，再用 profile 根目录兜底解析一次
  if (!candidates.some((mod) => findSshClient(mod, 0, new Set()))) {
    let profileDir = "";
    try {
      profileDir = (typeof process !== "undefined" && process.env && process.env.DSH_PROFILE_DIR) || "";
      if (!profileDir && typeof process !== "undefined" && process.env) {
        const home = process.env.USERPROFILE || process.env.HOME || "";
        const profile = process.env.DSH_PROFILE || "desktop";
        if (home) profileDir = home.replace(/[\\/]+$/, "") + "/.dsh/profiles/" + profile;
      }
    } catch (_e) {
      /* ignore */
    }
    if (profileDir) {
      const base = profileDir.replace(/[\\/]+$/, "");
      tryLoad("profile", () => nodeRequire(base + "/node_modules/ssh2"));
      tryLoad("profile-resolve", () => createRequire(base + "/noop.cjs")("ssh2"));
    }
  }
  // 3) 最后才用动态 import，并对返回的命名空间做逐层解包；带超时，避免宿主加载器卡死
  if (!candidates.some((mod) => findSshClient(mod, 0, new Set()))) {
    patchSsh2Poly1305Stub();
    try {
      candidates.push(
        await Promise.race([
          import("ssh2"),
          new Promise((_resolve, reject) => setTimeout(() => reject(new Error("dynamic import 超时（3s）")), 3000)),
        ]),
      );
    } catch (err) {
      problems.push("import: " + (err && err.message ? err.message : err));
    }
  }

  for (const mod of candidates) {
    const Client = findSshClient(mod, 0, new Set());
    if (Client) return Client;
  }
  throw new Error(
    "无法加载 ssh2 Client（" + (problems.join("; ") || "导出形态异常") + "；" +
      candidates.map(describeSsh2Shape).join(" / ") + "）",
  );
}

/* ------------------------------------------------------------------ *
 * 会话：spawn + 双向转发
 * ------------------------------------------------------------------ */

function makeSession(ctx, spec, send) {
  // SSH 走进程内 ssh2（宿主网络）；本机 shell / 自定义命令走 subprocess。
  if (spec.mode === "ssh") {
    return makeSsh2Session(spec, send);
  }
  return makeSubprocessSession(ctx, spec, send);
}

function makeSubprocessSession(ctx, spec, send) {
  const sub = ctx.subprocess;
  const argv = buildArgv(spec);
  const cols = Number(spec.cols) || 100;
  const rows = Number(spec.rows) || 30;

  const sendData = (buf) => send({ type: "data", data: Buffer.from(buf).toString("base64") });
  const sendExit = (out) => send({ type: "exit", code: out && out.exitCode != null ? out.exitCode : null, signal: out && out.signal != null ? out.signal : null });

  // 优先 PTY（真交互）；分配失败（如鸿蒙端 node-pty 受限）时退化到管道。
  const tryPty = () => {
    if (!sub || typeof sub.spawnTerminal !== "function") return Promise.reject(new Error("spawnTerminal unavailable"));
    return sub
      .spawnTerminal({ argv, cwd: GUEST_CWD, rows, cols, terminalType: "xterm-256color", graceMs: 30000 })
      .then((term) => {
        term.output.on("data", sendData);
        term.done.then(sendExit).catch(() => sendExit(null));
        return {
          pty: true,
          write: (text) => term.write(String(text)),
          resize: (c, r) => term.resize(Number(c), Number(r)),
          close: () => term.terminate().catch(() => {}),
        };
      });
  };

  const tryPipe = () => {
    try {
      const handle = sub.spawn({
        argv,
        cwd: GUEST_CWD,
        stdio: { stdin: "pipe", stdout: "pipe", stderr: "pipe" },
        graceMs: 30000,
      });
      handle.stdout && handle.stdout.on("data", sendData);
      handle.stderr && handle.stderr.on("data", sendData);
      handle.done.then(sendExit).catch(() => sendExit(null));
      return Promise.resolve({
        pty: false,
        write: (text) => handle.stdin && handle.stdin.write(String(text)),
        resize: () => {},
        close: () => handle.terminate(),
      });
    } catch (err) {
      return Promise.reject(err);
    }
  };

  return tryPty().catch(tryPipe);
}

/** 进程内 SSH（ssh2）：使用宿主进程的网络栈，绕过无网络的 subprocess 执行环境。 */
async function makeSsh2Session(spec, send) {
  const sendData = (buf) => send({ type: "data", data: Buffer.from(buf).toString("base64") });
  const host = String(spec.host || "").trim();
  if (!host) throw new Error("missing host");
  const port = Number(spec.port) || 22;
  const username = String(spec.user || "root").trim();
  const cols = Number(spec.cols) || 100;
  const rows = Number(spec.rows) || 30;

  const Client = await loadSsh2Client();

  let privateKey = String(spec.privateKey || "").trim();
  let password = String(spec.password || "").trim();

  return new Promise((resolve, reject) => {
    const conn = new Client();
    let channel = null;
    let settled = false;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      try {
        conn.end();
      } catch (_e) {
        /* ignore */
      }
      reject(err instanceof Error ? err : new Error(String(err)));
    };

    conn.on("ready", () => {
      conn.shell({ term: "xterm-256color", cols, rows }, (err, stream) => {
        if (err) return fail(err);
        channel = stream;
        stream.on("data", sendData);
        if (stream.stderr) stream.stderr.on("data", sendData);
        stream.on("close", () => {
          send({ type: "exit", code: 0, signal: null });
          try {
            conn.end();
          } catch (_e) {
            /* ignore */
          }
        });
        settled = true;
        resolve({
          pty: true,
          ssh2: true,
          write: (text) => {
            if (channel) channel.write(String(text));
          },
          resize: (c, r) => {
            if (channel) {
              try {
                channel.setWindow(Number(r) || 24, Number(c) || 80);
              } catch (_e) {
                /* ignore */
              }
            }
          },
          close: () => {
            try {
              conn.end();
            } catch (_e) {
              /* ignore */
            }
          },
        });
      });
    });

    conn.on("error", (err) => fail(new Error("SSH: " + (err && err.message ? err.message : err))));
    conn.on("timeout", () => fail(new Error("SSH 连接超时")));

    const opts = applyNoWasmCiphers({
      host,
      port,
      username,
      readyTimeout: 30000,
      keepaliveInterval: 10000,
    });
    if (privateKey) opts.privateKey = privateKey;
    if (password) { opts.password = password; opts.tryKeyboard = true; }
    if (spec.acceptHostKey) opts.hostVerifier = () => true;
    try {
      conn.connect(opts);
    } catch (err) {
      fail(err);
    }
  });
}

/* ------------------------------------------------------------------ *
 * 远程资源监控：服务器标签页自动连接时使用
 *
 * 与终端会话分开：监控走独立 WebSocket，宿主端用 ssh2 连接后周期性执行
 * 一条只读命令（/proc/stat、/proc/meminfo、/proc/net/dev、/proc/diskstats、
 * /proc/uptime），在 Node 里算好速率/百分比再推给浏览器，避免把整屏
 * top 输出塞进终端。
 * ------------------------------------------------------------------ */

const MONITOR_PATH = "/api/dsh-term/monitor";
const GEO_PATH = "/api/dsh-term/geo";
const FLAG_PATH = "/api/dsh-term/flag";
const MONITOR_DEFAULT_INTERVAL = 3000;
const MONITOR_MIN_INTERVAL = 1000;
const MONITOR_MAX_INTERVAL = 30000;

const MONITOR_CMD = [
  "echo DSHTERM_UPTIME; cat /proc/uptime 2>/dev/null",
  "echo DSHTERM_LOAD; cat /proc/loadavg 2>/dev/null",
  "echo DSHTERM_STAT; cat /proc/stat 2>/dev/null",
  "echo DSHTERM_MEM; cat /proc/meminfo 2>/dev/null",
  "echo DSHTERM_NET; cat /proc/net/dev 2>/dev/null",
  "echo DSHTERM_DISK; cat /proc/diskstats 2>/dev/null",
  "echo DSHTERM_DF; df -P / 2>/dev/null",
  "echo DSHTERM_HOST; hostname 2>/dev/null",
  "echo DSHTERM_OS; (cat /etc/os-release 2>/dev/null | head -n 8)",
  "echo DSHTERM_ARCH; uname -m 2>/dev/null",
].join("; ");

/* ------------------------------------------------------------------ *
 * 主机地理位置：解析 IP 后查免费库，供卡片显示国旗（失败静默）
 * ------------------------------------------------------------------ */

const GEO_CACHE = new Map();

function geoTimeout(ms) {
  try {
    if (AbortSignal.timeout) return AbortSignal.timeout(ms);
  } catch (_e) {
    /* fall through */
  }
  const ctrl = new AbortController();
  setTimeout(() => ctrl.abort(), ms);
  return ctrl.signal;
}

async function lookupGeoIp(ip) {
  const providers = [
    async () => {
      const res = await fetch("https://ipwho.is/" + encodeURIComponent(ip), { signal: geoTimeout(4000) });
      const j = await res.json();
      if (j && j.success && j.country_code) return { countryCode: j.country_code, country: j.country || j.country_code, ip };
      return null;
    },
    async () => {
      const res = await fetch("https://ipinfo.io/" + encodeURIComponent(ip) + "/json", { signal: geoTimeout(4000) });
      const j = await res.json();
      if (j && j.country && /^[A-Z]{2}$/.test(j.country)) return { countryCode: j.country, country: j.country, ip: j.ip || ip };
      return null;
    },
    async () => {
      const res = await fetch("http://ip-api.com/json/" + encodeURIComponent(ip) + "?fields=status,country,countryCode", { signal: geoTimeout(4000) });
      const j = await res.json();
      if (j && j.status === "success" && j.countryCode) return { countryCode: j.countryCode, country: j.country || j.countryCode, ip };
      return null;
    },
  ];
  const results = await Promise.all(
    providers.map(async (provider) => {
      try {
        return await provider();
      } catch (_e) {
        return null;
      }
    }),
  );
  const valid = results.filter(Boolean);
  if (!valid.length) return null;
  // 多个库取多数票，降低单库把 HK 误判成 SG 的概率
  const counts = {};
  for (const r of valid) counts[r.countryCode] = (counts[r.countryCode] || 0) + 1;
  let best = valid[0];
  let bestCount = 0;
  for (const r of valid) {
    if ((counts[r.countryCode] || 0) > bestCount) {
      bestCount = counts[r.countryCode] || 0;
      best = r;
    }
  }
  return best;
}

async function geoLookup(host) {
  const key = String(host || "").trim();
  if (!key) return null;
  if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
  let ip = key;
  if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(key)) {
    try {
      const r = await dnsLookup(key, { family: 4 });
      if (r && r.address) ip = r.address;
    } catch (_e) {
      /* keep hostname */
    }
  }
  let out = null;
  try {
    out = await lookupGeoIp(ip);
  } catch (_e) {
    out = null;
  }
  GEO_CACHE.set(key, out);
  return out;
}

const FLAG_CACHE = new Map();
const FLAG_CODE_RE = /^[a-z]{2}$/;

/** 找不到国旗时给一个始终可显示的占位徽标（深色底 + 地区代码）。 */
function flagBadge(code) {
  const label = String(code || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2) || "??";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 30">' +
    '<rect width="40" height="30" rx="4" fill="#2b2b2b"/>' +
    '<rect x="0.5" y="0.5" width="39" height="29" rx="3.5" fill="none" stroke="#f5a623" stroke-opacity=".55"/>' +
    '<text x="20" y="20" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" font-size="13" font-weight="600" fill="#f5a623">' + label + '</text>' +
    '</svg>';
}

/**
 * 手机档 WebView 直接加载外链图片会失败（CSP / 外网限制），
 * 所以国旗改由宿主抓取并缓存，浏览器只从同源 /api/dsh-term/flag 取图。
 * 三个源任意一个成功即可；全失败时回落成地区代码徽标，避免破图。
 */
async function flagSvg(code) {
  const c = String(code || "").toLowerCase();
  if (!FLAG_CODE_RE.test(c)) return flagBadge(c);
  if (FLAG_CACHE.has(c)) return FLAG_CACHE.get(c);
  const urls = [
    "https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/" + c + ".svg",
    "https://flagcdn.com/" + c + ".svg",
    "https://raw.githubusercontent.com/lipis/flag-icons/main/flags/4x3/" + c + ".svg",
  ];
  const results = await Promise.all(urls.map(async (url) => {
    try {
      const res = await fetch(url, { signal: geoTimeout(4500) });
      if (!res.ok) return "";
      const text = await res.text();
      return text && text.indexOf("<svg") !== -1 ? text : "";
    } catch (_e) {
      return "";
    }
  }));
  const svg = results.find(Boolean) || flagBadge(c);
  FLAG_CACHE.set(c, svg);
  return svg;
}

function buildSshOptions(spec) {
  const host = String(spec.host || "").trim();
  if (!host) throw new Error("missing host");
  const opts = {
    host,
    port: Number(spec.port) || 22,
    username: String(spec.user || "root").trim(),
    readyTimeout: 30000,
    keepaliveInterval: 10000,
  };
  const privateKey = String(spec.privateKey || "").trim();
  const password = String(spec.password || "").trim();
  if (privateKey) opts.privateKey = privateKey;
  if (password) {
    opts.password = password;
    opts.tryKeyboard = true;
  }
  if (spec.acceptHostKey) opts.hostVerifier = () => true;
  applyNoWasmCiphers(opts);
  return opts;
}

/** 给监控错误归类，客户端据此决定是否继续自动重连、如何本地化提示。 */
function monitorErrorCode(message) {
  const text = String(message || "");
  if (/监控仅支持 Linux|\/proc/i.test(text)) return "unsupported";
  if (/authentication|permission denied|认证失败|密码/i.test(text)) return "auth";
  if (/timed? ?out|超时/i.test(text)) return "timeout";
  if (/ECONNREFUSED|EHOSTUNREACH|ENETUNREACH|ENOTFOUND|getaddrinfo|EAI_AGAIN/i.test(text)) return "network";
  return "";
}

function monitorError(message) {
  const text = String(message || "监控失败");
  const out = { type: "error", message: text };
  const code = monitorErrorCode(text);
  if (code) out.code = code;
  return out;
}

/** 把一次采集的原始文本按 DSHTERM_* 标记切成块（找不到标记时整段忽略）。 */
function parseMonitorBlocks(text) {
  const tags = ["UPTIME", "LOAD", "STAT", "MEM", "NET", "DISK", "DF", "HOST", "OS", "ARCH"];
  const prefix = "DSHTERM_";
  const blocks = {};
  let current = "";
  for (const raw of String(text || "").split(/\r?\n/)) {
    const line = raw.replace(/\r$/, "");
    const marker = line.trim();
    if (marker.indexOf(prefix) === 0) {
      const name = marker.slice(prefix.length);
      if (tags.indexOf(name) !== -1) {
        current = name;
        blocks[name] = [];
        continue;
      }
    }
    if (current) blocks[current].push(line);
  }
  return blocks;
}

function parseOsName(lines) {
  const list = lines || [];
  for (const key of ["PRETTY_NAME", "NAME"]) {
    for (const line of list) {
      const m = new RegExp("^" + key + "=(.*)$").exec(String(line).trim());
      if (m && m[1].trim()) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  return "";
}

/**
 * 用两次采样之间的差值算 CPU%、网络速率、磁盘速率。
 * prev 为上一次的原始累计值快照；首次采样只有累计值（速率为 null）。
 */
function computeMonitor(blocks, prev, now) {
  const metrics = {
    hostname: (blocks.HOST || []).join("").trim(),
    osName: parseOsName(blocks.OS),
    arch: (blocks.ARCH || []).join(" ").trim(),
    cpu: null,
    mem: null,
    memTotal: 0,
    memUsed: 0,
    memFree: 0,
    load1: null,
    uptime: 0,
    diskUse: null,
    diskTotal: 0,
    diskUsed: 0,
    diskFree: 0,
    netRx: null,
    netTx: null,
    diskRead: null,
    diskWrite: null,
    supported: false,
  };

  const uptime = parseFloat((blocks.UPTIME || [])[0] || "");
  if (Number.isFinite(uptime)) metrics.uptime = uptime;

  const loadLine = String((blocks.LOAD || [])[0] || "").trim();
  const loadBits = loadLine ? loadLine.split(/\s+/) : [];
  const load1 = parseFloat(loadBits[0] || "");
  if (Number.isFinite(load1)) metrics.load1 = load1;

  const mem = {};
  for (const line of blocks.MEM || []) {
    const m = /^([A-Za-z_()]+):\s+(\d+)/.exec(line.trim());
    if (m) mem[m[1]] = Number(m[2]);
  }
  if (mem.MemTotal) {
    const total = mem.MemTotal;
    let avail = mem.MemAvailable;
    if (avail == null) avail = (mem.MemFree || 0) + (mem.Buffers || 0) + (mem.Cached || 0);
    metrics.memTotal = total * 1024;
    metrics.memUsed = Math.max(0, (total - avail) * 1024);
    metrics.memFree = Math.max(0, metrics.memTotal - metrics.memUsed);
    metrics.mem = Math.max(0, Math.min(100, (1 - avail / total) * 100));
  }

  const statLine = (blocks.STAT || []).find((line) => /^cpu\s/.test(line));
  metrics.supported = Boolean(statLine || mem.MemTotal);
  let cpuSnap = null;
  if (statLine) {
    const nums = statLine.trim().split(/\s+/).slice(1).map((n) => Number(n) || 0);
    const idle = (nums[3] || 0) + (nums[4] || 0);
    // guest/guest_nice 已计入 user/nice，只累加前 8 项避免重复计数
    let total = 0;
    for (let i = 0; i < 8; i++) total += nums[i] || 0;
    cpuSnap = { idle, total };
    if (prev && prev.cpu && total > prev.cpu.total) {
      const dTotal = total - prev.cpu.total;
      const dIdle = idle - prev.cpu.idle;
      metrics.cpu = Math.max(0, Math.min(100, (1 - dIdle / dTotal) * 100));
    }
  }

  let rx = 0;
  let tx = 0;
  // 物理网卡才算总流量；容器/网桥/隧道设备会与物理网卡重复计数
  const virtualNic = /^(lo|veth|docker|br-|virbr|vnet|tap|tun|wg|zt|tailscale|flannel|cilium|cali|cni|kube)/;
  for (const line of blocks.NET || []) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const name = line.slice(0, idx).trim();
    if (!name || virtualNic.test(name)) continue;
    const cols = line.slice(idx + 1).trim().split(/\s+/);
    rx += Number(cols[0]) || 0;
    tx += Number(cols[8]) || 0;
  }

  let sectorsRead = 0;
  let sectorsWritten = 0;
  for (const line of blocks.DISK || []) {
    const cols = line.trim().split(/\s+/);
    if (cols.length < 10) continue;
    const name = cols[2];
    // 只统计整盘，跳过分区（sda1）与 loop/ram 等虚拟设备
    if (!/^(sd[a-z]+|vd[a-z]+|xvd[a-z]+|hd[a-z]+|nvme\d+n\d+|mmcblk\d+)$/.test(name)) continue;
    sectorsRead += Number(cols[5]) || 0;
    sectorsWritten += Number(cols[9]) || 0;
  }

  // df -P / 的第二行给出根分区总量/已用（1K 块）。df 缺失时该块为空。
  const dfLines = (blocks.DF || []).map((line) => line.trim()).filter(Boolean);
  if (dfLines.length >= 2) {
    const cols = dfLines[1].split(/\s+/);
    const totalKb = Number(cols[1]);
    const usedKb = Number(cols[2]);
    if (Number.isFinite(totalKb) && totalKb > 0 && Number.isFinite(usedKb)) {
      metrics.diskTotal = totalKb * 1024;
      metrics.diskUsed = Math.max(0, usedKb) * 1024;
      metrics.diskFree = Math.max(0, metrics.diskTotal - metrics.diskUsed);
      metrics.diskUse = Math.max(0, Math.min(100, (usedKb / totalKb) * 100));
    }
  }

  const snap = {
    t: now,
    cpu: cpuSnap,
    net: { rx, tx },
    disk: { read: sectorsRead, write: sectorsWritten },
  };

  if (prev && prev.t) {
    const dt = (now - prev.t) / 1000;
    if (dt > 0.25) {
      metrics.netRx = Math.max(0, (rx - prev.net.rx) / dt);
      metrics.netTx = Math.max(0, (tx - prev.net.tx) / dt);
      metrics.diskRead = Math.max(0, ((sectorsRead - prev.disk.read) * 512) / dt);
      metrics.diskWrite = Math.max(0, ((sectorsWritten - prev.disk.write) * 512) / dt);
    }
  }

  return { metrics, snap };
}

/** 建立一条只用于监控的 SSH 连接，按 interval 轮询；返回 { close }。 */
async function makeMonitorSession(spec, send) {
  const Client = await loadSsh2Client();

  const opts = buildSshOptions(spec);
  opts.readyTimeout = 12000; // 连不上就尽快报错，避免卡片一直停在“连接中”
  const interval = Math.max(
    MONITOR_MIN_INTERVAL,
    Math.min(MONITOR_MAX_INTERVAL, Number(spec.interval) || MONITOR_DEFAULT_INTERVAL),
  );

  return new Promise((resolve, reject) => {
    const conn = new Client();
    let stopped = false;
    let settled = false;
    let busy = false;
    let prev = null;
    let timer = null;
    let warmTimer = null;
    let watchdog = null;

    const clearTimers = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (warmTimer) {
        clearTimeout(warmTimer);
        warmTimer = null;
      }
      if (watchdog) {
        clearTimeout(watchdog);
        watchdog = null;
      }
    };

    const stop = () => {
      stopped = true;
      clearTimers();
      try {
        conn.end();
      } catch (_e) {
        /* ignore */
      }
    };

    const fail = (err) => {
      const error = err instanceof Error ? err : new Error(String(err));
      stop();
      if (!settled) {
        settled = true;
        reject(error);
        return;
      }
      send(monitorError(error.message || error));
    };

    const sample = () => {
      if (stopped || busy) return;
      busy = true;
      const at = Date.now();
      conn.exec(MONITOR_CMD, (err, stream) => {
        if (stopped) {
          busy = false;
          try {
            if (stream) stream.destroy();
          } catch (_e) {
            /* ignore */
          }
          return;
        }
        if (err) {
          busy = false;
          fail(err);
          return;
        }
        // 单次采集看门狗：sshd/命令卡住时不至于让 busy 永远为真
        watchdog = setTimeout(() => {
          watchdog = null;
          if (stopped) return;
          busy = false;
          try {
            stream.destroy();
          } catch (_e) {
            /* ignore */
          }
          fail(new Error("监控采集超时（12s 无响应）"));
        }, 12000);
        let text = "";
        stream.on("data", (chunk) => {
          text += chunk.toString("utf8");
        });
        if (stream.stderr) stream.stderr.on("data", () => {});
        stream.on("close", () => {
          if (watchdog) {
            clearTimeout(watchdog);
            watchdog = null;
          }
          busy = false;
          if (stopped) return;
          try {
            const result = computeMonitor(parseMonitorBlocks(text), prev, at);
            if (!result.metrics.supported) {
              send(monitorError("远程主机没有 /proc，监控仅支持 Linux"));
              stop();
              return;
            }
            prev = result.snap;
            send({ type: "metrics", data: result.metrics });
          } catch (parseErr) {
            send(monitorError("监控数据解析失败：" + (parseErr && parseErr.message ? parseErr.message : parseErr)));
          }
        });
      });
    };

    conn.on("ready", () => {
      settled = true;
      resolve({ close: stop });
      // 立刻采一次（只有累计值），约 400ms 后再采一次以得到真实速率
      sample();
      warmTimer = setTimeout(() => {
        if (stopped) return;
        sample();
        timer = setInterval(sample, interval);
      }, 400);
    });
    conn.on("error", (err) => fail(new Error("SSH: " + (err && err.message ? err.message : err))));
    conn.on("timeout", () => fail(new Error("SSH 连接超时")));
    conn.on("close", () => {
      if (stopped) return;
      stop();
      send({ type: "closed" });
    });

    try {
      conn.connect(opts);
    } catch (err) {
      fail(err);
    }
  });
}

function handleMonitorUpgrade(req, socket, head) {
  let session = null;
  let pending = false;
  let closed = false;

  const conn = openWebSocket(req, socket, head, {
    onMessage(payload, binary) {
      if (binary || closed) return;
      let msg;
      try {
        msg = JSON.parse(payload.toString("utf8"));
      } catch (_e) {
        return;
      }
      if (msg.type === "connect") {
        if (session || pending) return;
        pending = true;
        conn.sendText({ type: "connecting" });
        geoLookup(msg.host)
          .then((geo) => { if (!closed && geo) conn.sendText({ type: "geo", data: geo }); })
          .catch(() => { /* geo 失败不影响监控 */ });
        makeMonitorSession(msg, (m) => {
          if (closed) return;
          conn.sendText(m);
          // 会话级错误（如非 Linux 主机、执行失败）通知完就断开，由客户端退避重连
          if (m.type === "error" || m.type === "closed") setTimeout(() => { if (!closed) conn.close(); }, 80);
        })
          .then((s) => {
            pending = false;
            if (closed) {
              s.close();
              return;
            }
            session = s;
          })
          .catch((err) => {
            pending = false;
            if (closed) return;
            conn.sendText(monitorError(err && err.message ? err.message : err));
            setTimeout(() => { if (!closed) conn.close(); }, 80);
          });
      } else if (msg.type === "close") {
        if (session) {
          try {
            session.close();
          } catch (_e) {
            /* ignore */
          }
          session = null;
        }
        conn.sendText({ type: "closed" });
      }
    },
    onClose() {
      closed = true;
      if (session) {
        try {
          session.close();
        } catch (_e) {
          /* ignore */
        }
        session = null;
      }
    },
  });
}

/* ------------------------------------------------------------------ *
 * WebSocket 连接对象：握手 + 帧收发
 * ------------------------------------------------------------------ */

function openWebSocket(req, socket, head, handlers) {
  const key = req.headers["sec-websocket-key"];
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
      "Upgrade: websocket\r\n" +
      "Connection: Upgrade\r\n" +
      `Sec-WebSocket-Accept: ${wsAccept(key)}\r\n\r\n`,
  );

  let buffer = Buffer.isBuffer(head) && head.length ? Buffer.from(head) : Buffer.alloc(0);
  let closed = false;

  const sendText = (obj) => {
    if (closed) return;
    try {
      socket.write(encodeFrame(Buffer.from(JSON.stringify(obj), "utf8"), 1));
    } catch (_e) {
      /* ignore */
    }
  };
  const sendBinary = (buf) => {
    if (closed) return;
    try {
      socket.write(encodeFrame(Buffer.from(buf), 2));
    } catch (_e) {
      /* ignore */
    }
  };
  const close = () => {
    if (closed) return;
    closed = true;
    try {
      socket.write(encodeFrame(Buffer.alloc(0), 8));
    } catch (_e) {
      /* ignore */
    }
    try {
      socket.end();
    } catch (_e) {
      /* ignore */
    }
  };

  const dispatch = (frame) => {
    const { opcode, payload, fin } = frame;
    if (!fin) return; // 忽略分片（终端消息极小，不处理分片）
    if (opcode === 0x8) {
      close();
      handlers.onClose && handlers.onClose();
      return;
    }
    if (opcode === 0x9) {
      socket.write(encodeFrame(payload, 10)); // pong
      return;
    }
    if (opcode === 0xa) return; // pong
    if (opcode === 0x1 || opcode === 0x2) {
      handlers.onMessage && handlers.onMessage(payload, opcode === 2);
    }
  };

  socket.on("data", (chunk) => {
    if (closed) return;
    buffer = Buffer.concat([buffer, chunk]);
    for (;;) {
      const frame = parseClientFrame(buffer);
      if (!frame) break;
      if (frame.error) {
        close();
        return;
      }
      buffer = buffer.subarray(frame.consumed);
      dispatch(frame);
    }
  });

  socket.on("error", () => close());
  socket.on("close", () => {
    closed = true;
    handlers.onClose && handlers.onClose();
  });

  return { sendText, sendBinary, close };
}

/* ------------------------------------------------------------------ *
 * 插件入口
 * ------------------------------------------------------------------ */

function handleTermUpgrade(req, socket, head) {
  let session = null;
  let pending = false;
  let closeRequested = false;
  let settled = false;

  const send = (msg) => {
    if (!conn || settled) return;
    conn.sendText(msg);
  };

  const conn = openWebSocket(
    req,
    socket,
    head,
    {
      onMessage(payload, binary) {
        if (binary) return; // 客户端上行只用文本 JSON
        let msg;
        try {
          msg = JSON.parse(payload.toString("utf8"));
        } catch (_e) {
          return;
        }
        if (msg.type === "connect") {
          if (session || pending) return;
          pending = true;
          conn.sendText({ type: "connecting" });
          makeSession({ subprocess: subprocessRef }, msg, send)
            .then((s) => {
              pending = false;
              // 连接建立期间 WS 已关闭、或客户端已请求关闭：立刻回收会话
              if (settled || closeRequested) {
                try {
                  s.close();
                } catch (_e) {
                  /* ignore */
                }
                return;
              }
              session = s;
              conn.sendText({ type: "ready", pty: s.pty });
            })
            .catch((err) => {
              pending = false;
              if (settled) return;
              settled = true;
              conn.sendText({ type: "error", message: String(err && err.message ? err.message : err) });
            });
          return;
        }
        if (!session) {
          if (msg.type === "close") closeRequested = true;
          return;
        }
        if (msg.type === "input" && typeof msg.text === "string") {
          session.write(msg.text);
        } else if (msg.type === "resize") {
          session.resize(Number(msg.cols) || 100, Number(msg.rows) || 30);
        } else if (msg.type === "close") {
          session.close();
        }
      },
      onClose() {
        settled = true;
        if (session) {
          try {
            session.close();
          } catch (_e) {
            /* ignore */
          }
          session = null;
        }
      },
    },
  );
}

let subprocessRef = null;

const PLUGIN_VERSION = "0.2.34";
let ssh2Diag = null;

/** 同步采集 ssh2 的解析环境，供 /health 排查“Client is not a constructor”。 */
function collectSsh2Diag() {
  const diag = { url: import.meta.url, profileDir: "", resolved: "", require: "", keys: "", client: "", connect: "", default: "" };
  diag.wasm = HAS_WASM;
  diag.cipherMode = HAS_WASM ? "default" : "aes-only";
  if (!HAS_WASM && !patchSsh2Poly1305Stub()) {
    diag.require = "SKIP: no WebAssembly and ssh2 poly1305 stub unavailable";
    return diag;
  }
  try {
    diag.profileDir = (typeof process !== "undefined" && process.env && process.env.DSH_PROFILE_DIR) || "";
  } catch (_e) {
    /* ignore */
  }
  try {
    diag.resolved = nodeRequire.resolve("ssh2");
  } catch (err) {
    diag.resolved = "ERR " + ((err && err.code) || "") + " " + (err && err.message ? err.message : err);
  }
  let mod = null;
  try {
    mod = nodeRequire("ssh2");
    diag.require = "ok";
  } catch (err) {
    diag.require = "ERR " + ((err && err.code) || "") + " " + (err && err.message ? err.message : err);
  }
  if (mod) {
    diag.keys = Object.keys(mod).slice(0, 15).join(",");
    diag.client = typeof mod.Client;
    diag.default = mod.default ? typeof mod.default + ":" + typeof mod.default.Client : "none";
    diag.node = typeof process !== "undefined" ? process.version : "";
    diag.server = typeof mod.Server;
    diag.utils = typeof mod.utils;
    try {
      diag.connect = typeof (mod.Client && mod.Client.prototype && mod.Client.prototype.connect);
    } catch (_e) {
      diag.connect = "ERR";
    }
    try {
      if (mod.Client && typeof mod.Client === "object") {
        diag.clientKeys = Object.keys(mod.Client).slice(0, 10).join(",");
        diag.clientDefault = mod.Client.default ? typeof mod.Client.default : "none";
        diag.clientTag = mod.Client[Symbol.toStringTag] ? String(mod.Client[Symbol.toStringTag]) : "";
        diag.clientCtor = mod.Client.constructor ? mod.Client.constructor.name : "";
        diag.clientString = String(mod.Client).slice(0, 120);
        try {
          diag.clientInspect = nodeRequire("util").inspect(mod.Client).slice(0, 200);
        } catch (_e) {
          /* ignore */
        }
      }
      if (nodeRequire.cache) {
        const entry = nodeRequire.cache[diag.resolved];
        diag.indexCached = entry ? typeof entry.exports : "none";
        diag.indexSame = entry ? entry.exports === mod : null;
        diag.ssh2Cache = Object.keys(nodeRequire.cache)
          .filter((key) => key.toLowerCase().includes("ssh2"))
          .map((key) => key.split("ssh2").pop())
          .slice(0, 12)
          .join(" ");
      }
    } catch (_e) {
      diag.clientShape = "ERR";
    }
    try {
      const direct = nodeRequire("ssh2/lib/client.js");
      diag.clientFile = typeof direct;
      if (direct && typeof direct === "object") {
        diag.clientFileKeys = Object.keys(direct).slice(0, 10).join(",");
        diag.clientFileDefault = direct.default ? typeof direct.default : "none";
      }
    } catch (err) {
      diag.clientFile = "ERR " + (err && err.message ? err.message : err);
    }
    try {
      purgeSsh2Cache();
      patchSsh2Poly1305Stub();
      const fresh = nodeRequire("ssh2");
      diag.freshClient = typeof (fresh && fresh.Client);
      diag.freshConnect = typeof (fresh && fresh.Client && fresh.Client.prototype && fresh.Client.prototype.connect);
    } catch (err) {
      diag.freshClient = "ERR " + (err && err.message ? err.message : err);
    }
  }
  return diag;
}

/**
 * 按需加载 ssh2 采集诊断（只由 /health?diag=1 触发）。
 * 报错都收敛成 JSON 字段，绝不让异常冒到 boot。
 */
function getSsh2Diag() {
  if (ssh2Diag && ssh2Diag.require !== "deferred(boot-safe)") return ssh2Diag;
  try {
    ssh2Diag = collectSsh2Diag();
  } catch (err) {
    ssh2Diag = { error: String(err && err.message ? err.message : err), wasm: HAS_WASM };
  }
  return ssh2Diag;
}

export function apply(ctx) {
  subprocessRef = ctx.subprocess;
  if (!HAS_WASM) patchSsh2Poly1305Stub();

  // 启动期绝不 require("ssh2")：jitless 宿主上任何未处理的 wasm rejection 都会被
  // dsh-app-boot 判成 fatal load failure 并让 Host 退出。这里只做安全解析，
  // 真正的 ssh2 加载推迟到第一次 SSH 连接（或显式 /health?diag=1）。
  let resolvedSsh2 = "";
  try {
    resolvedSsh2 = nodeRequire.resolve("ssh2");
  } catch (err) {
    resolvedSsh2 = "ERR " + ((err && err.code) || "") + " " + (err && err.message ? err.message : err);
  }
  ssh2Diag = {
    lazy: true,
    wasm: HAS_WASM,
    cipherMode: HAS_WASM ? "default" : "aes-only",
    poly1305Stubbed: HAS_WASM ? "not-needed" : String(Boolean(patchSsh2Poly1305Stub())),
    resolved: resolvedSsh2,
    require: "deferred(boot-safe)",
  };

  ctx.effect(() => {
    const disposeUpgrade = ctx.webServer.registerUpgrade({
      path: UPGRADE_PATH,
      auth: "anonymous",
      handler: handleTermUpgrade,
    });
    const disposeMonitor = ctx.webServer.registerUpgrade({
      path: MONITOR_PATH,
      auth: "anonymous",
      handler: handleMonitorUpgrade,
    });
    const disposeHealth = ctx.webServer.register({
      kind: "exact",
      path: HEALTH_PATH,
      auth: "anonymous",
      handler(req, res) {
        res.setHeader("content-type", "application/json");
        let wantDiag = false;
        try {
          wantDiag = new URL(req.url, "http://localhost").searchParams.get("diag") === "1";
        } catch (_e) {
          /* ignore */
        }
        const diag = wantDiag ? getSsh2Diag() : ssh2Diag;
        res.end(JSON.stringify({ ok: true, name: "dsh-term", version: PLUGIN_VERSION, diag }));
      },
    });
    const disposeGeo = ctx.webServer.register({
      kind: "exact",
      path: GEO_PATH,
      auth: "anonymous",
      async handler(req, res) {
        res.setHeader("content-type", "application/json");
        let host = "";
        try {
          const u = new URL(req.url, "http://localhost");
          host = u.searchParams.get("host") || "";
        } catch (_e) {
          /* ignore */
        }
        const geo = host ? await geoLookup(host) : null;
        res.end(JSON.stringify(geo || null));
      },
    });
    const disposeFlag = ctx.webServer.register({
      kind: "exact",
      path: FLAG_PATH,
      auth: "anonymous",
      async handler(req, res) {
        let code = "";
        try {
          code = new URL(req.url, "http://localhost").searchParams.get("code") || "";
        } catch (_e) {
          /* ignore */
        }
        const svg = await flagSvg(code);
        res.setHeader("content-type", "image/svg+xml; charset=utf-8");
        res.setHeader("cache-control", "public, max-age=604800, immutable");
        res.setHeader("x-content-type-options", "nosniff");
        res.end(svg);
      },
    });
    return () => {
      disposeUpgrade();
      disposeMonitor();
      disposeGeo();
      disposeFlag();
      disposeHealth();
    };
  });
}

// 纯函数导出：便于单元测试与二次开发（DSH 只使用 name / inject / apply）。
export { parseMonitorBlocks, computeMonitor, buildSshOptions, MONITOR_CMD, MONITOR_PATH, findSshClient, loadSsh2Client };
