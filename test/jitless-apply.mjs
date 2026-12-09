// 模拟 DSH 宿主加载 dsh-term 宿主半，验证在 --jitless（无 WebAssembly）下是否会导致进程退出。
import { pathToFileURL } from "node:url";

const target = process.argv[2] || "../lib/index.js";
const url = new URL(target, import.meta.url);

console.log("[test] WebAssembly:", typeof WebAssembly);
console.log("[test] node:", process.version, "flags:", process.execArgv.join(" "));

let mod;
try {
  mod = await import(url.href);
  console.log("[test] import ok, exports:", Object.keys(mod).join(","), "name:", mod.name, "inject:", JSON.stringify(mod.inject));
} catch (err) {
  console.log("[test] import FAILED:", err && err.stack ? err.stack.split("\n").slice(0, 6).join("\n") : err);
  process.exit(2);
}

const disposers = [];
const ctx = {
  subprocess: undefined,
  effect(fn) {
    const d = fn();
    disposers.push(d);
    return d;
  },
  webServer: {
    registerUpgrade(opts) {
      console.log("[test] registerUpgrade", opts.path);
      return () => {};
    },
    register(opts) {
      console.log("[test] register", opts.path);
      return () => {};
    },
  },
};

try {
  mod.apply(ctx);
  console.log("[test] apply ok");
} catch (err) {
  console.log("[test] apply THREW:", err && err.stack ? err.stack.split("\n").slice(0, 8).join("\n") : err);
  process.exit(3);
}

// 给未处理的 Promise rejection 一个机会冒出来
setTimeout(() => {
  console.log("[test] survived 1500ms, no fatal unhandled rejection");
  process.exit(0);
}, 1500);

process.on("unhandledRejection", (err) => {
  console.log("[test] unhandledRejection:", err && err.message ? err.message.split("\n")[0] : err);
});
