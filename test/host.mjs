import assert from "node:assert/strict";
import { createRequire } from "node:module";
import {
  parseMonitorBlocks,
  computeMonitor,
  MONITOR_CMD,
  buildSshOptions,
  findSshClient,
  loadSsh2Client,
} from "../lib/index.js";

const RealClient = await loadSsh2Client();
assert.equal(typeof RealClient, "function");
assert.equal(typeof RealClient.prototype.connect, "function");
assert.equal(findSshClient({ Client: RealClient }, 0, new Set()), RealClient);
assert.equal(findSshClient({ default: { Client: RealClient } }, 0, new Set()), RealClient);
assert.equal(findSshClient({ Client: { default: RealClient } }, 0, new Set()), RealClient);
assert.equal(findSshClient({ default: RealClient }, 0, new Set()), RealClient);
assert.equal(findSshClient({ Client: {} }, 0, new Set()), null, "非构造函数不应被当作 Client");

// 模拟宿主先经 ESM 加载 ssh2 后留下的半初始化缓存：Client 是空对象
const req = createRequire(import.meta.url);
const mainPath = req.resolve("ssh2");
req.cache[mainPath] = {
  id: mainPath,
  filename: mainPath,
  loaded: true,
  exports: { Client: {}, Server: function Server() {} },
  children: [],
  paths: [],
};
assert.equal(typeof req("ssh2").Client, "object", "缓存确实被污染");
const healed = await loadSsh2Client();
assert.equal(typeof healed, "function", "清理缓存后应能拿到 Client 构造函数");
assert.equal(typeof healed.prototype.connect, "function");

assert.ok(MONITOR_CMD.includes("/proc/stat"));
assert.ok(MONITOR_CMD.includes("/proc/meminfo"));
assert.ok(MONITOR_CMD.includes("DSHTERM_NET"));
assert.ok(MONITOR_CMD.includes("DSHTERM_DF"));
assert.ok(MONITOR_CMD.includes("uname -m"));

const sampleA = `DSHTERM_UPTIME
12345.67 23456.78
DSHTERM_LOAD
0.52 0.41 0.38 1/234 5678
DSHTERM_STAT
cpu  1000 0 500 8000 100 0 50 0 0 0
cpu0 500 0 250 4000 50 0 25 0 0 0
DSHTERM_MEM
MemTotal:        2048000 kB
MemFree:          512000 kB
MemAvailable:    1024000 kB
Buffers:           10000 kB
Cached:           400000 kB
SwapTotal:       1048576 kB
SwapFree:         524288 kB
DSHTERM_NET
Inter-|   Receive                                                |  Transmit
 face |bytes    packets errs drop fifo frame compressed multicast|bytes    packets errs drop fifo colls carrier compressed
    lo: 1000 0 0 0 0 0 0 0 1000 0 0 0 0 0 0 0
  eth0: 1000000 0 0 0 0 0 0 0 2000000 0 0 0 0 0 0 0
docker0: 5000 0 0 0 0 0 0 0 6000 0 0 0 0 0 0 0
veth12ab: 7000 0 0 0 0 0 0 0 8000 0 0 0 0 0 0 0
DSHTERM_DISK
   8       0 sda 1000 0 5000 100 2000 0 8000 200 0 0 0 0 0 0
   8       1 sda1 900 0 4000 100 1900 0 7000 200 0 0 0 0 0 0
   7       0 loop0 10 0 20 0 10 0 20 0 0 0 0 0 0 0
DSHTERM_DF
Filesystem     1024-blocks      Used Available Capacity Mounted on
/dev/sda1        20971520   5242880  15728640      25% /
DSHTERM_HOST
web-01
DSHTERM_OS
NAME="Ubuntu"
PRETTY_NAME="Ubuntu 22.04.3 LTS"
DSHTERM_ARCH
x86_64
`;

const first = computeMonitor(parseMonitorBlocks(sampleA), null, 1_000_000);
assert.equal(first.metrics.hostname, "web-01");
assert.equal(first.metrics.supported, true);
assert.equal(first.metrics.osName, "Ubuntu 22.04.3 LTS");
assert.equal(first.metrics.arch, "x86_64");
assert.equal(first.metrics.uptime, 12345.67);
assert.equal(first.metrics.load1, 0.52);
assert.equal(first.metrics.diskUse, 25);
assert.equal(first.metrics.diskTotal, 20971520 * 1024);
assert.equal(first.metrics.diskUsed, 5242880 * 1024);
assert.equal(first.metrics.diskFree, (20971520 - 5242880) * 1024);
assert.equal(first.metrics.cpu, null, "首次采样没有 CPU 差值");
assert.equal(first.metrics.memTotal, 2048000 * 1024);
assert.equal(first.metrics.memUsed, 1024000 * 1024);
assert.equal(first.metrics.memFree, 1024000 * 1024);
assert.equal(Math.round(first.metrics.mem * 100) / 100, 50);
assert.equal(first.snap.net.rx, 1000000, "lo 不计入网络流量");
assert.equal(first.snap.net.tx, 2000000);
assert.equal(first.snap.disk.read, 5000, "分区 sda1 与 loop0 不重复计入");
assert.equal(first.snap.disk.write, 8000);

// 2 秒后的第二次采样
const sampleB = `DSHTERM_UPTIME
12347.67 23456.78
DSHTERM_LOAD
0.60 0.45 0.40 1/234 5678
DSHTERM_STAT
cpu  1200 0 600 9000 100 0 50 0 0 0
DSHTERM_MEM
MemTotal:        2048000 kB
MemFree:          400000 kB
MemAvailable:     921600 kB
DSHTERM_NET
    lo: 1000 0 0 0 0 0 0 0 1000 0 0 0 0 0 0 0
  eth0: 1204800 0 0 0 0 0 0 0 2102400 0 0 0 0 0 0 0
DSHTERM_DISK
   8       0 sda 1100 0 6024 100 2100 0 10048 200 0 0 0 0 0 0
DSHTERM_DF
Filesystem     1024-blocks      Used Available Capacity Mounted on
/dev/sda1        20971520   6291456  14680064      30% /
DSHTERM_HOST
web-01
DSHTERM_OS
PRETTY_NAME="Ubuntu 22.04.3 LTS"
`;
const second = computeMonitor(parseMonitorBlocks(sampleB), first.snap, 1_002_000);
assert.equal(Math.round(second.metrics.cpu * 1000) / 1000, Math.round((1 - 1000 / 1300) * 100 * 1000) / 1000);
assert.equal(second.metrics.netRx, 102400);
assert.equal(second.metrics.netTx, 51200);
assert.equal(second.metrics.diskRead, (512 * 1024) / 2);
assert.equal(second.metrics.diskWrite, (512 * 2048) / 2);
assert.equal(Math.round(second.metrics.mem * 100) / 100, 55);

const empty = computeMonitor(parseMonitorBlocks("DSHTERM_STAT\n"), null, 1);
assert.equal(empty.metrics.supported, false, "非 Linux 主机应标记为不支持");

const opts = buildSshOptions({ host: "1.2.3.4", port: "2222", user: "root", password: "x", acceptHostKey: true });assert.equal(opts.host, "1.2.3.4");
if (typeof WebAssembly === "undefined") {
  assert.ok(opts.algorithms && Array.isArray(opts.algorithms.cipher), "无 WebAssembly 时应限制到 AES 套件");
  assert.ok(!opts.algorithms.cipher.includes("chacha20-poly1305@openssh.com"), "不应再协商 chacha20-poly1305");
  assert.ok(opts.algorithms.cipher.includes("aes256-ctr"));
} else {
  assert.equal(opts.algorithms, undefined, "有 WebAssembly 时保持 ssh2 默认套件");
}
assert.equal(opts.port, 2222);
assert.equal(opts.username, "root");
assert.equal(opts.password, "x");
assert.equal(typeof opts.hostVerifier, "function");

const keyOpts = buildSshOptions({ host: "h", privateKey: "KEY" });
assert.equal(keyOpts.privateKey, "KEY");
assert.equal(keyOpts.password, undefined);

console.log("HOST OK: parse/compute/options assertions passed");
