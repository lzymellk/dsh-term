// 验证：拿掉 require.cache 里的 poly1305 占位条目后，仅靠 Module._load 拦截也能安全加载 ssh2。
import { apply } from "../lib/index.js";
import { createRequire } from "node:module";

const ctx = {
  subprocess: undefined,
  effect(fn) {
    fn();
    return () => {};
  },
  webServer: {
    registerUpgrade: () => () => {},
    register: () => () => {},
  },
};
apply(ctx);

const req = createRequire(import.meta.url);
const main = req.resolve("ssh2");
const dir = main.replace(/[\\/]lib[\\/]index\.js$/i, "");
const sshReq = createRequire(dir + "/lib/protocol/crypto.js");
const poly = sshReq.resolve("./crypto/poly1305.js");
delete req.cache[poly];
console.log("[test] removed cache entry, left Module._load hook only:", !req.cache[poly]);

const ssh2 = req("ssh2");
console.log("[test] ssh2 loaded:", typeof ssh2.Client, "connect:", typeof ssh2.Client.prototype.connect);
setTimeout(() => {
  console.log("[test] survived 1200ms: no fatal wasm rejection");
  process.exit(0);
}, 1200);
