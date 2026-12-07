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

window.localStorage.setItem("dsh-term.connections", JSON.stringify([
  { id: "c1", name: "JTTI-JP", group: "JP", mode: "ssh", host: "103.55.12.8", port: "22", user: "root", auth: "password", password: "x", acceptHostKey: true },
  { id: "c2", name: "YT-HK", group: "HK", mode: "ssh", host: "45.77.9.21", port: "22", user: "root", auth: "password", password: "wrong" },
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
monitors[0].deliver({
  type: "metrics",
  data: {
    hostname: "jtti-jp", osName: "Debian GNU/Linux 12 (bookworm)",
    cpu: 13.8, mem: 48.5, memTotal: 8589934592, memUsed: 4162916352, load1: 0.42,
    uptime: 50 * 86400 + 23 * 3600 + 53 * 60,
    netRx: 12.1 * 1024, netTx: 4.8 * 1024, diskRead: 0, diskWrite: 69.3 * 1024,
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
html, body { margin: 0; padding: 0; background: #0f0d0b; font-family: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif; }
#root { width: ${width}px; height: ${height}px; display: flex; }
#app { display: flex; width: 100%; height: 100%; }
${css}
</style></head>
<body><div id="root">${document.body.innerHTML}</div></body></html>`;
}

writeFileSync(resolve(OUT, "preview.html"), page(430, 880), "utf8");
writeFileSync(resolve(OUT, "preview-wide.html"), page(960, 760), "utf8");
console.log("preview written to", OUT);
