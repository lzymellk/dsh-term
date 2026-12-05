// dsh-term — 宿主半（Node 进程内运行）。
// 职责：接受浏览器的 WebSocket 连接，SSH 走进程内 ssh2（用宿主网络，
// 不依赖执行环境里的 ssh 二进制），本机 shell/自定义命令走 subprocess
// （优先 PTY，退化到管道），并把输出/输入在 WebSocket 上双向转发。
import { createHash } from "node:crypto";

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

  let mod;
  try {
    mod = await import("ssh2");
  } catch (err) {
    throw new Error("SSH 需要 ssh2 依赖（未安装）：" + (err && err.message ? err.message : err));
  }
  const Client = mod.Client || (mod.default && mod.default.Client);
  if (!Client) throw new Error("ssh2 模块缺少 Client 导出");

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

    const opts = { host, port, username, readyTimeout: 30000, keepaliveInterval: 10000 };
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

function handleUpgrade(req, socket, head) {
  let session = null;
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
          if (session) return;
          conn.sendText({ type: "connecting" });
          makeSession({ subprocess: subprocessRef }, msg, send)
            .then((s) => {
              session = s;
              conn.sendText({ type: "ready", pty: s.pty });
            })
            .catch((err) => {
              settled = true;
              conn.sendText({ type: "error", message: String(err && err.message ? err.message : err) });
            });
          return;
        }
        if (!session) return;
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

export function apply(ctx) {
  subprocessRef = ctx.subprocess;

  ctx.effect(() => {
    const disposeUpgrade = ctx.webServer.registerUpgrade({
      path: UPGRADE_PATH,
      auth: "anonymous",
      handler: handleUpgrade,
    });
    const disposeHealth = ctx.webServer.register({
      kind: "exact",
      path: HEALTH_PATH,
      auth: "anonymous",
      handler(_req, res) {
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify({ ok: true, name: "dsh-term" }));
      },
    });
    return () => {
      disposeUpgrade();
      disposeHealth();
    };
  });
}
