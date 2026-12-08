import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import React from "react";
import { createRoot } from "react-dom/client";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
    this.onopen = null;
    this.onmessage = null;
    this.onclose = null;
    this.onerror = null;
    FakeWebSocket.instances.push(this);
    setTimeout(() => {
      this.readyState = 1;
      if (this.onopen) this.onopen({});
    }, 0);
  }
  send(data) {
    this.sent.push(data);
  }
  close() {
    this.readyState = 3;
    const cb = this.onclose;
    this.onclose = null;
    if (cb) cb({});
  }
  deliver(obj) {
    if (this.onmessage) this.onmessage({ data: JSON.stringify(obj) });
  }
  deliverRaw(data) {
    if (this.onmessage) this.onmessage({ data });
  }
}
globalThis.WebSocket = FakeWebSocket;
window.WebSocket = FakeWebSocket;

const pad2 = (n) => String(n).padStart(2, "0");
const ymd = (d) => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const soonDate = new Date(); soonDate.setDate(soonDate.getDate() + 3);

window.localStorage.setItem(
  "dsh-term.connections",
  JSON.stringify([
    { id: "c1", name: "JTTI-JP", group: "JP", mode: "ssh", host: "1.2.3.4", port: "22", user: "root", auth: "password", password: "x", acceptHostKey: true, expireDate: ymd(soonDate), amount: "25", currency: "CNY", period: "monthly" },
    { id: "c2", name: "YT-HK", group: "HK", mode: "ssh", host: "5.6.7.8", port: "22", user: "root", auth: "password", password: "x" },
  ]),
);
window.localStorage.setItem("dsh-term.tabs", JSON.stringify([]));
window.localStorage.setItem("dsh-term.active", JSON.stringify(""));

let localeDict = null;
let mainComponent = null;
let captured = null;
window.__ModuleLoader__ = {
  load(def) {
    captured = def;
  },
};
const source = readFileSync(resolve(ROOT, "lib/client.js"), "utf8");
(0, eval)(source);
if (!captured || captured.id !== "dsh-term") throw new Error("module loader did not receive dsh-term");

const mod = captured.factory((name) => {
  if (name === "react") return React;
  throw new Error("unexpected require: " + name);
});

const ctx = {
  effect(fn) {
    return fn();
  },
  locale: {
    register(_ns, dict) {
      localeDict = dict;
    },
    bind() {
      return (key) => (localeDict && localeDict.zh[key] != null ? localeDict.zh[key] : key);
    },
  },
  slots: {
    inject(_name, fn) {
      fn();
    },
    register(opts, component) {
      if (opts && opts.name === "main") mainComponent = component;
      return () => {};
    },
  },
};
mod.apply(ctx);
if (!mainComponent) throw new Error("main slot not registered");

const root = createRoot(document.getElementById("app"));
root.render(React.createElement(mainComponent));
await sleep(80);

const text = () => document.body.textContent || "";
const fails = [];
let checkCount = 0;
const ok = (cond, label) => {
  checkCount += 1;
  if (!cond) fails.push(label);
};

ok(text().includes("服务器"), "首屏应包含固定的「服务器」标签页");
ok(document.querySelectorAll(".dterm-tab-pinned").length === 1, "应只有一个固定服务器标签页");
ok(!document.querySelector('.dterm-tab-pinned [title="关闭标签"]'), "服务器标签不应有关闭按钮");
ok(text().includes("JTTI-JP") && text().includes("YT-HK"), "应渲染已保存的服务器卡片");

// 新建连接弹窗应提供到期日期 / 金额 / 币种 / 计费周期
const fab = document.querySelector(".dterm-fab");
ok(!!fab, "服务器视图应有「新建连接」按钮");
fab.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(50);
ok(text().includes("到期日期") && text().includes("金额") && text().includes("币种") && text().includes("计费周期"), "新建连接弹窗应包含计费设置");
ok(!text().includes("分组"), "新建连接弹窗不应再包含分组");

// 自绘日历：展开后非本月日期应带浅灰类，选择后回填
const dateBtn = document.querySelector(".dterm-date-btn");
ok(!!dateBtn, "应有自绘日期选择按钮");
dateBtn.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(40);
ok(!!document.querySelector(".dterm-cal"), "点击到期日期应展开日历");
ok(document.querySelectorAll(".dterm-cal-out").length > 0, "非本月日期应带浅灰样式类");
const todayBtn = document.querySelector(".dterm-cal-todaybtn");
ok(!!todayBtn, "日历应提供「今天」按钮");
todayBtn.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(40);
ok(!document.querySelector(".dterm-cal"), "选择日期后日历应收起");
ok((document.querySelector(".dterm-date-btn") || {}).textContent.includes(ymd(new Date())), "选择后应回填今天日期");

const closeBtn = document.querySelector(".dterm-modal .dterm-close");
if (closeBtn) closeBtn.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(30);
ok(!document.querySelector(".dterm-overlay"), "关闭后弹窗应消失");

// 主题色：设置菜单切换并持久化
const gear = document.querySelector(".dterm-icon-btn");
ok(!!gear, "应有右上角设置按钮");
gear.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(40);
ok(!!document.querySelector(".dterm-swatches"), "设置菜单应包含主题色选择");
ok(document.querySelectorAll(".dterm-swatch").length >= 4, "应提供多个主主题色");
const panel = document.querySelector(".dterm-panel");
ok(panel.getAttribute("data-theme") === "orange", "默认主题应为橙色");
const blueSwatch = document.querySelector('.dterm-swatch[data-theme="blue"]');
ok(!!blueSwatch, "应有蓝色主题选项");
blueSwatch.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(30);
ok(panel.getAttribute("data-theme") === "blue", "点击主题色应切换 data-theme");
ok(JSON.parse(window.localStorage.getItem("dsh-term.theme") || '""') === "blue", "主题色应写入 localStorage");
const settingsBackdrop = document.querySelector(".dterm-menu-backdrop");
if (settingsBackdrop) settingsBackdrop.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(30);
ok(!document.querySelector(".dterm-menu"), "点击背景应关闭设置菜单");

const tabPersisted = JSON.parse(window.localStorage.getItem("dsh-term.tabs") || "[]");
ok(tabPersisted.length === 1 && tabPersisted[0].kind === "servers", "首次打开应把服务器标签持久化");
ok(JSON.parse(window.localStorage.getItem("dsh-term.active") || '""') === "dsh-term-server-tab", "首次打开应激活服务器标签");

// 监控 WebSocket：每个 SSH 连接一条
const monitorSockets = () => FakeWebSocket.instances.filter((ws) => ws.url.includes("/api/dsh-term/monitor"));
ok(monitorSockets().length === 2, "两个 SSH 连接应各建立一条监控 WebSocket");
const connectMsg = JSON.parse(monitorSockets()[0].sent[0] || "{}");
ok(connectMsg.type === "connect" && connectMsg.host === "1.2.3.4", "监控 WebSocket 应发送 connect + 主机信息");
ok(text().includes("localStorage"), "服务器视图应保留明文存储提示");
ok(document.querySelectorAll(".dterm-gauge").length === 0, "连接中应收起监控仪表");

// 认证失败要显示本地化提示
monitorSockets()[1].deliver({ type: "error", code: "auth", message: "SSH: All configured authentication methods failed" });
await sleep(40);
ok(text().includes("认证失败"), "认证失败应显示本地化提示");

// 模拟监控数据
for (const ws of monitorSockets()) {
  ws.deliver({ type: "ready" });
  ws.deliver({
    type: "metrics",
    data: {
      hostname: "srv",
      osName: "Ubuntu 22.04",
      cpu: 13.8,
      mem: 48.5,
      memTotal: 2147483648,
      memUsed: 1040187392,
      swap: 3,
      swapTotal: 1073741824,
      swapUsed: 32212254,
      load1: 0.42,
      procTotal: 312,
      uptime: 50 * 86400 + 23 * 3600 + 53 * 60,
      netRx: 12.1 * 1024,
      netTx: 4.8 * 1024,
      diskRead: 0,
      diskWrite: 69.3 * 1024,
      diskUse: 25,
      diskTotal: 42949672960,
      diskUsed: 10737418240,
    },
  });
}
await sleep(50);

const flagByName = document.querySelector("img.dterm-flag");
ok(!!flagByName && String(flagByName.getAttribute("src")).includes("/jp.svg"), "连接名中的地区应显示国旗图片");
monitorSockets()[0].deliver({ type: "geo", data: { countryCode: "JP", country: "Japan", ip: "1.2.3.4" } });
await sleep(40);
const flagEl = document.querySelector("img.dterm-flag");
ok(!!flagEl && String(flagEl.getAttribute("src")).includes("/jp.svg"), "主机地理位置应显示国旗图片");

ok(text().includes("13.8%") && text().includes("48.5%"), "卡片应显示 CPU / 内存百分比");
ok(text().includes("12.1 KB/s") && text().includes("69.3 KB/s"), "卡片应显示网络与磁盘速率");
ok(text().includes("0.42"), "卡片应显示系统负载");
ok(text().includes("25.0%"), "卡片应显示磁盘占用率");
ok(!text().includes("交换") && !text().includes("进程"), "卡片不应再显示交换与进程");
ok(text().includes("¥25 / 每月"), "卡片应显示金额与计费周期");
ok(text().includes("到期 " + ymd(soonDate)), "卡片应显示到期日期");
ok(text().includes("剩余 3 天"), "临近到期应醒目显示剩余天数");
ok(text().includes("50 天 23:53"), "卡片应显示运行时长");
ok(text().includes("Ubuntu 22.04"), "卡片应显示系统信息");
ok(document.querySelectorAll(".dterm-gauge-value").length >= 2, "应渲染资源仪表环");

// 拖动卡片调整顺序
const cardA = [...document.querySelectorAll(".dterm-srv-card")].find((el) => (el.textContent || "").includes("JTTI-JP"));
const cardB = [...document.querySelectorAll(".dterm-srv-card")].find((el) => (el.textContent || "").includes("YT-HK"));
ok(!!cardA && !!cardB, "应能找到两张服务器卡片");
cardA.dispatchEvent(new window.Event("dragstart", { bubbles: true }));
await sleep(20);
cardB.dispatchEvent(new window.Event("dragover", { bubbles: true, cancelable: true }));
cardB.dispatchEvent(new window.Event("drop", { bubbles: true, cancelable: true }));
await sleep(40);
const reordered = JSON.parse(window.localStorage.getItem("dsh-term.connections") || "[]");
ok(reordered[0] && reordered[0].id === "c2" && reordered[1] && reordered[1].id === "c1", "拖拽应调整卡片顺序");

// 点击服务器卡片 → 打开终端标签页
const card = [...document.querySelectorAll(".dterm-srv-card")].find((el) => (el.textContent || "").includes("JTTI-JP"));
if (!card) throw new Error("未找到 JTTI-JP 卡片");
card.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(80);

const tabs = JSON.parse(window.localStorage.getItem("dsh-term.tabs") || "[]");
ok(tabs.length === 2 && tabs[0].kind === "servers" && tabs[1].connId === "c1", "点击服务器应新增一个终端标签页");
ok(text().includes("JTTI-JP"), "终端标签页应显示连接名称");

const termSockets = FakeWebSocket.instances.filter((ws) => ws.url.includes("/api/dsh-term/ws"));
ok(termSockets.length === 1, "打开终端后应建立一条终端 WebSocket");
const termConnect = JSON.parse(termSockets[0].sent[0] || "{}");
ok(termConnect.type === "connect" && termConnect.host === "1.2.3.4", "终端 WebSocket 应携带 SSH 连接参数");

termSockets[0].deliver({ type: "ready" });
await sleep(30);
ok(text().includes("[已连接]"), "终端应处理 ready 消息");
termSockets[0].deliver({ type: "data", data: Buffer.from("\x1b[32mhello-ssh\x1b[0m", "utf8").toString("base64") });
await sleep(30);
ok(text().includes("hello-ssh"), "终端应渲染远端输出");
ok(!!document.querySelector(".dterm-tab-active"), "应存在激活的标签页");

// 终端标签「⋯」菜单：显示行号 / 时间
const styleEl = document.querySelector('style[data-dsh-plugin="dsh-term"]');
const moreBtn = document.querySelector(".dterm-tab-more");
ok(!!moreBtn, "终端标签应有「更多」按钮");
moreBtn.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(40);
ok(document.querySelectorAll(".dterm-menu-check").length >= 2, "「更多」菜单应包含行号与时间选项");
document.querySelectorAll(".dterm-menu-check")[0].querySelector("input").click();
await sleep(60);
ok(document.querySelectorAll(".dterm-gutter").length > 0, "开启行号后终端应渲染 gutter");
ok(/^\s*\d+/.test((document.querySelector(".dterm-gutter") || {}).textContent || ""), "gutter 应包含行号");
document.querySelectorAll(".dterm-menu-check")[1].querySelector("input").click();
await sleep(60);
const gutters = [...document.querySelectorAll(".dterm-gutter")];
ok(gutters.some((el) => /\d{2}:\d{2}:\d{2}/.test(el.textContent || "")), "开启时间后 gutter 应包含时分秒");
ok(gutters.some((el) => /\[\d{2}:\d{2}:\d{2}\]/.test(el.textContent || "")), "时间应使用方括号");
ok(!gutters.some((el) => (el.textContent || "").includes("--:--:--")), "未使用行不应显示时间占位");
const gridLines = document.querySelectorAll(".dterm-grid .dterm-line").length;
ok(gutters.length < gridLines, "未使用行不应渲染 gutter");
ok(!!styleEl && styleEl.textContent.includes(".dterm-gutter") && styleEl.textContent.includes("user-select: none"), "行号/时间 gutter 应不可选中");
const tabBackdrop = document.querySelector(".dterm-menu-backdrop");
if (tabBackdrop) tabBackdrop.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(40);
ok(document.activeElement && document.activeElement.classList.contains("dterm-keycatcher"), "关闭「⋯」菜单后应自动聚焦终端");

// 关闭服务器标签不应生效
const pinned = document.querySelector(".dterm-tab-pinned");
pinned.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(30);
const stillThere = JSON.parse(window.localStorage.getItem("dsh-term.tabs") || "[]");
ok(stillThere.some((t) => t.kind === "servers"), "服务器标签页应始终存在");

// ---- 切走再回来：监控不重建、直接沿用上次数据 ----
const countMonitors = () => FakeWebSocket.instances.filter((ws) => ws.url.includes("/api/dsh-term/monitor")).length;
const beforeSwitch = countMonitors();
root.unmount();
await sleep(50);
const holder = document.createElement("div");
document.body.appendChild(holder);
const rootHold = createRoot(holder);
rootHold.render(React.createElement(mainComponent));
await sleep(80);
ok(countMonitors() === beforeSwitch, "切回服务器页不应重建监控连接");
ok((holder.textContent || "").includes("13.8%") && (holder.textContent || "").includes("JTTI-JP"), "切回应沿用上次监控数据");
rootHold.unmount();
await sleep(40);

// ---- 超时与“失败不自动重连”场景：重新挂载后不发送任何监控数据 ----
window.localStorage.setItem(
  "dsh-term.connections",
  JSON.stringify([
    { id: "c9", name: "SLOW-HOST", mode: "ssh", host: "10.0.0.9", port: "22", user: "root", auth: "password", password: "x" },
  ]),
);
window.localStorage.setItem("dsh-term.tabs", JSON.stringify([]));
const baseMonitorCount = FakeWebSocket.instances.filter((ws) => ws.url.includes("/api/dsh-term/monitor")).length;
const app2 = document.createElement("div");
document.body.appendChild(app2);
const root2 = createRoot(app2);
root2.render(React.createElement(mainComponent));
await sleep(100);
const monitorCountBefore = FakeWebSocket.instances.filter((ws) => ws.url.includes("/api/dsh-term/monitor")).length;
ok(monitorCountBefore - baseMonitorCount === 1, "新面板应只建立一条监控连接");
await sleep(10600);
const text2 = app2.textContent || "";
ok(text2.includes("监控超时"), "10 秒拿不到监控数据应判超时");
const monitorCountAfter = FakeWebSocket.instances.filter((ws) => ws.url.includes("/api/dsh-term/monitor")).length;
ok(monitorCountAfter === monitorCountBefore, "监控失败后不应自动重连");root2.unmount();

// ---- 成功连上过再断开：自动重连一次；重连成功后再武装一次；重连失败停止 ----
await sleep(60);
window.localStorage.setItem(
  "dsh-term.connections",
  JSON.stringify([
    { id: "c1", name: "JTTI-JP", mode: "ssh", host: "1.2.3.4", port: "22", user: "root", auth: "password", password: "x" },
  ]),
);
window.localStorage.setItem("dsh-term.tabs", JSON.stringify([]));
const app3 = document.createElement("div");
document.body.appendChild(app3);
const root3 = createRoot(app3);
root3.render(React.createElement(mainComponent));
await sleep(100);

const monitorList = () => FakeWebSocket.instances.filter((ws) => ws.url.includes("/api/dsh-term/monitor"));
const text3 = () => app3.textContent || "";
const metrics3 = {
  hostname: "srv",
  osName: "Ubuntu 22.04",
  cpu: 13.8,
  mem: 48.5,
  load1: 0.42,
  uptime: 50 * 86400 + 23 * 3600 + 53 * 60,
  netRx: 12.1 * 1024,
  netTx: 4.8 * 1024,
  diskRead: 0,
  diskWrite: 69.3 * 1024,
};

const firstFresh = monitorList()[monitorList().length - 1];
firstFresh.deliver({ type: "ready" });
firstFresh.deliver({ type: "metrics", data: metrics3 });
await sleep(60);
ok(text3().includes("13.8%"), "新面板首次连接应显示监控数据");

const socketsAfterFirst = monitorList().length;
firstFresh.close();
await sleep(300);
ok(text3().includes("自动重连中"), "断开后应显示「自动重连中…」");
await sleep(1200);
ok(monitorList().length === socketsAfterFirst + 1, "断开后应自动重连一次");

const secondFresh = monitorList()[monitorList().length - 1];
secondFresh.deliver({ type: "ready" });
secondFresh.deliver({ type: "metrics", data: metrics3 });
await sleep(60);
ok(text3().includes("13.8%"), "自动重连成功应恢复监控");
const socketsAfterSecond = monitorList().length;
secondFresh.close();
await sleep(1500);
ok(monitorList().length === socketsAfterSecond + 1, "重连成功后再断开，应再自动重连一次");

const thirdFresh = monitorList()[monitorList().length - 1];
thirdFresh.close();
await sleep(1500);
ok(monitorList().length === socketsAfterSecond + 1, "自动重连失败后不应继续重连");
ok(text3().includes("已断开") || text3().includes("监控失败"), "重连失败应回到错误状态");
root3.unmount();

console.log("TEXT SAMPLE:", text().slice(0, 400).replace(/\s+/g, " "));
if (fails.length) {
  console.error("FAILED:");
  for (const f of fails) console.error(" - " + f);
  process.exit(1);
}
console.log("SMOKE OK: " + checkCount + " assertions passed");
