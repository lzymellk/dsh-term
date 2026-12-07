import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import React from "react";
import { createRoot } from "react-dom/client";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "test/.out");
mkdirSync(OUT, { recursive: true });
const source = readFileSync(resolve(ROOT, "lib/client.js"), "utf8");

const cssStart = source.indexOf("const CSS = `");
const cssBodyStart = cssStart + "const CSS = `".length;
const cssEnd = source.indexOf("\n`;", cssBodyStart);
const css = source.slice(cssBodyStart, cssEnd);

const dom = new JSDOM("<!doctype html><html><body><div id='app'></div></body></html>", {
  url: "http://localhost:64632/",
  pretendToBeVisual: true,
});
const { window } = dom;
globalThis.window = window;
globalThis.document = window.document;
globalThis.location = window.location;
globalThis.HTMLElement = window.HTMLElement;
globalThis.Element = window.Element;
globalThis.Node = window.Node;
globalThis.getComputedStyle = window.getComputedStyle.bind(window);
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
globalThis.atob = (s) => Buffer.from(s, "base64").toString("binary");
globalThis.btoa = (s) => Buffer.from(s, "binary").toString("base64");
globalThis.TextDecoder = TextDecoder;
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
window.__DSH_TRANSPORT__ = { streamBaseUrl: "http://localhost:64632" };

class FakeWebSocket {
  static instances = [];
  constructor(url) {
    this.url = url;
    this.readyState = 0;
    this.sent = [];
    FakeWebSocket.instances.push(this);
    setTimeout(() => {
      this.readyState = 1;
      if (this.onopen) this.onopen({});
    }, 0);
  }
  send(data) { this.sent.push(data); }
  close() {
    this.readyState = 3;
    const cb = this.onclose;
    this.onclose = null;
    if (cb) cb({});
  }
  deliver(obj) { if (this.onmessage) this.onmessage({ data: JSON.stringify(obj) }); }
}
globalThis.WebSocket = FakeWebSocket;
window.WebSocket = FakeWebSocket;

const pad2 = (n) => String(n).padStart(2, "0");
const ymd = (d) => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const plusDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };

window.localStorage.setItem("dsh-term.connections", JSON.stringify([
  { id: "c1", name: "JTTI-JP", group: "JP", mode: "ssh", host: "103.55.12.8", port: "22", user: "root", auth: "password", password: "x", acceptHostKey: true, expireDate: plusDays(5), amount: "12", currency: "USD", period: "monthly" },
  { id: "c2", name: "YT-HK", group: "HK", mode: "ssh", host: "45.77.9.21", port: "22", user: "root", auth: "password", password: "wrong", expireDate: plusDays(120), amount: "60", currency: "USD", period: "yearly" },
  { id: "c3", name: "本机 Shell", group: "", mode: "shell", shell: "bash -l" },
]));
window.localStorage.setItem("dsh-term.tabs", JSON.stringify([]));

let localeDict = null;
let mainComponent = null;
let captured = null;
window.__ModuleLoader__ = { load(def) { captured = def; } };
(0, eval)(source);
const mod = captured.factory((name) => {
  if (name === "react") return React;
  throw new Error("unexpected require " + name);
});
mod.apply({
  effect: (fn) => fn(),
  locale: {
    register(_ns, dict) { localeDict = dict; },
    bind: () => (key) => (localeDict && localeDict.zh[key] != null ? localeDict.zh[key] : key),
  },
  slots: {
    inject(_n, fn) { fn(); },
    register(opts, comp) { if (opts && opts.name === "main") mainComponent = comp; return () => {}; },
  },
});

const root = createRoot(document.getElementById("app"));
root.render(React.createElement(mainComponent));
await sleep(80);

const monitors = FakeWebSocket.instances.filter((ws) => ws.url.includes("/monitor"));
monitors[0].deliver({ type: "ready" });
monitors[0].deliver({ type: "geo", data: { countryCode: "JP", country: "Japan" } });
monitors[0].deliver({
  type: "metrics",
  data: {
    hostname: "jtti-jp", osName: "Debian GNU/Linux 12 (bookworm)",
    cpu: 13.8, mem: 48.5, memTotal: 8589934592, memUsed: 4162916352, load1: 0.42,
    swap: 6.2, swapTotal: 2147483648, swapUsed: 133143986,
    procTotal: 186,
    uptime: 50 * 86400 + 23 * 3600 + 53 * 60,
    netRx: 12.1 * 1024, netTx: 4.8 * 1024, diskRead: 0, diskWrite: 69.3 * 1024,
    diskUse: 43, diskTotal: 64424509440, diskUsed: 27710401280,
  },
});
monitors[1].deliver({ type: "error", code: "auth", message: "SSH: All configured authentication methods failed" });
monitors[1].close();
await sleep(60);

function page(width, height) {
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
:root {
  --dsw-alias-bg-layer-1: #2a2018;
  --dsw-alias-bg-layer-2: #211a14;
  --dsw-alias-border-l1: #3a2c20;
  --dsw-alias-border-l2: #4a3726;
  --dsw-alias-border-l3: #5a4a3c;
  --dsw-alias-label-primary: #f4ece3;
  --dsw-alias-label-secondary: #b7a795;
  --dsw-alias-label-error: #ff8a8a;
  --dsw-alias-interactive-bg-hover: #33261c;
  --dsw-focus-ring-color: #ff8a1f;
  --dsw-radius-sm: 8px;
  --dsw-radius-md: 12px;
  --dsw-radius-lg: 16px;
  --dsw-elevation-prominent: 0 16px 40px rgba(0, 0, 0, .55);
}
html, body { margin: 0; padding: 0; background: #0f0d0b; font-family: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif; }
#root { width: ${width}px; height: ${height}px; display: flex; }
#app { display: flex; width: 100%; height: 100%; }
${css}
</style></head>
<body><div id="root">${document.body.innerHTML}</div></body></html>`;
}

writeFileSync(resolve(OUT, "preview.html"), page(430, 880), "utf8");
writeFileSync(resolve(OUT, "preview-wide.html"), page(960, 760), "utf8");
writeFileSync(resolve(OUT, "preview-desktop.html"), page(1360, 820), "utf8");

// 设置菜单预览（主题色）
const gear = document.querySelector(".dterm-icon-btn");
if (gear) {
  const origRect = window.Element.prototype.getBoundingClientRect;
  window.Element.prototype.getBoundingClientRect = function () {
    if (this.classList && this.classList.contains("dterm-icon-btn")) {
      return { left: 1286, top: 37, right: 1322, bottom: 73, width: 36, height: 36, x: 1286, y: 37, toJSON() { return this; } };
    }
    return origRect.call(this);
  };
  gear.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  window.Element.prototype.getBoundingClientRect = origRect;
  await sleep(80);
  writeFileSync(resolve(OUT, "preview-settings.html"), page(1360, 520), "utf8");
  const back = document.querySelector(".dterm-menu-backdrop");
  if (back) back.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await sleep(40);
}

// 蓝色主题预览（验证 data-theme 生效）
const panelEl = document.querySelector(".dterm-panel");
if (panelEl) {
  panelEl.setAttribute("data-theme", "blue");
  writeFileSync(resolve(OUT, "preview-theme-blue.html"), page(1360, 520), "utf8");
  panelEl.setAttribute("data-theme", "orange");
}

// 额外生成「新建连接」弹窗预览（含计费字段）
const fab = document.querySelector(".dterm-fab");
if (fab) {
  fab.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await sleep(80);
  const dateBtn = document.querySelector(".dterm-date-btn");
  if (dateBtn) {
    // jsdom 没有真实布局；给日期按钮一个近似矩形，让预览里的日历锚定在表单附近
    const origRect = window.Element.prototype.getBoundingClientRect;
    window.Element.prototype.getBoundingClientRect = function () {
      if (this.classList && this.classList.contains("dterm-date-btn")) {
        return { left: 96, top: 642, right: 600, bottom: 674, width: 504, height: 32, x: 96, y: 642, toJSON() { return this; } };
      }
      return origRect.call(this);
    };
    dateBtn.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    await sleep(80);
  }
  writeFileSync(resolve(OUT, "preview-modal.html"), page(720, 980), "utf8");
  if (dateBtn) { dateBtn.dispatchEvent(new window.MouseEvent("click", { bubbles: true })); await sleep(80); }
  const regionBtn = document.querySelector(".dterm-region-btn");
  if (regionBtn) {
    regionBtn.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    await sleep(150);
    writeFileSync(resolve(OUT, "preview-region.html"), page(720, 980), "utf8");
  }
  const closeBtn = document.querySelector(".dterm-modal .dterm-close");
  if (closeBtn) closeBtn.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await sleep(50);
}

// 终端预览：显示行号 + 时间
const pinCard = document.querySelector(".dterm-srv-card");
if (pinCard) {
  pinCard.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await sleep(80);
  const termWs = FakeWebSocket.instances.filter((ws) => ws.url.includes("/api/dsh-term/ws"))[0];
  if (termWs) {
    termWs.deliver({ type: "ready" });
    const termText = "\x1b[32mroot@jtti-jp\x1b[0m:~# ls -la\r\n总计 12\r\n-rw-r--r-- 1 root root   12 Dec  8 01:20 a.txt\r\ndrwxr-xr-x 2 root root 4096 Dec  8 01:20 dir\r\n-rw-r--r-- 1 root root  233 Dec  8 01:20 b.log\r\n\r\n\x1b[32mroot@jtti-jp\x1b[0m:~# uptime\r\n 01:20:33 up 50 days, 23:53,  1 user,  load average: 0.42, 0.31, 0.28\r\n\x1b[32mroot@jtti-jp\x1b[0m:~# ";
    termWs.deliver({ type: "data", data: Buffer.from(termText, "utf8").toString("base64") });
    await sleep(100);
    const more = document.querySelector(".dterm-tab-more");
    if (more) { more.dispatchEvent(new window.MouseEvent("click", { bubbles: true })); await sleep(40); }
    const checksNow = () => document.querySelectorAll(".dterm-menu-check");
    if (checksNow()[0]) checksNow()[0].querySelector("input").click();
    await sleep(40);
    if (checksNow()[1]) checksNow()[1].querySelector("input").click();
    await sleep(60);
    writeFileSync(resolve(OUT, "preview-terminal.html"), page(900, 520), "utf8");
  }
}
console.log("preview written to", OUT);
