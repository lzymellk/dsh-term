window.__ModuleLoader__.load({
	id: "dsh-term",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

		const React = require("react");
		const h = React.createElement;
		const { useEffect, useRef, useState } = React;

		const NS = "dsh-term";
		const PANEL_ID = "dsh-term";
		const WS_PATH = "/api/dsh-term/ws";
		const K_CONN = "dsh-term.connections";
		const K_KEY = "dsh-term.keys";
		const ENCODINGS = [
			["utf-8", "UTF-8"],
			["gbk", "GBK"],
			["gb2312", "GB2312"],
			["gb18030", "GB18030"],
			["big5", "Big5"],
			["iso-8859-1", "Latin-1"],
			["windows-1252", "Windows-1252"],
			["euc-jp", "EUC-JP"],
			["shift_jis", "Shift_JIS"],
			["euc-kr", "EUC-KR"],
		];

		/* ------------------------------------------------------------------ *
		 * 文案
		 * ------------------------------------------------------------------ */

		const zh = {
			nav: "SSH 终端",
			title: "SSH 终端",
			subtitle: "多标签终端：每个标签一个连接。",
			mode: "方式", modeSsh: "SSH", modeShell: "本机 shell", modeCommand: "命令",
			host: "主机", port: "端口", user: "用户",
			name: "名称", group: "分组",
			auth: "认证方式", authPassword: "密码", authKey: "私钥",
			password: "密码", placeholderPassword: "登录密码",
			key: "私钥", selectKey: "选择私钥", newKey: "新建私钥…", keyName: "私钥名称", keyContent: "私钥内容",
			placeholderKeyName: "例如：我的服务器",
			acceptHostKey: "自动接受主机指纹",
			shell: "Shell", command: "命令",
			connect: "连接", disconnect: "断开", reconnect: "重连", openConn: "打开",
			newConn: "新建连接", editConn: "修改", deleteConn: "删除", manageKeys: "私钥管理",
			save: "保存", cancel: "取消", addKey: "添加私钥", close: "关闭",
			closeTab: "关闭标签",
			duplicate: "复制",
			collapse: "收起",
			expand: "展开",
			encoding: "编码",
			menu: "菜单",
			statusIdle: "未连接", statusConnecting: "连接中…", statusConnected: "已连接", statusError: "连接失败",
			exit: "已退出", disconnected: "已断开",
			groupDefault: "默认分组",
			noConnections: "还没有保存的连接，点「新建连接」添加。",
			noKeys: "还没有保存的私钥。",
			noTabs: "还没有打开的终端：选一个连接后点「打开」。",
			selectConn: "选择连接…",
			deletedConn: "(连接已删除)",
			deleteConfirm: "确定删除「{name}」？",
			confirmDelete: "确认删除",
			welcome: "正在连接 / 已就绪。断开后可「重连」这个连接。",
			placeholderHost: "192.168.2.18",
			placeholderUser: "root",
			placeholderShell: "bash -l",
			placeholderCommand: "nc 192.168.2.18 23",
			placeholderGroup: "默认分组",
			nameRequired: "请填写名称",
			hostRequired: "请填写主机",
			keyRequired: "请填写私钥名称与内容",
			hint: "连接信息与私钥保存在本机浏览器 localStorage 中（明文），请只在可信设备使用。",
		};

		const en = {
			nav: "SSH Terminal",
			title: "SSH Terminal",
			subtitle: "Multi-tab terminal: one connection per tab.",
			mode: "Mode", modeSsh: "SSH", modeShell: "shell", modeCommand: "cmd",
			host: "Host", port: "Port", user: "User",
			name: "Name", group: "Group",
			auth: "Auth", authPassword: "Password", authKey: "Key",
			password: "Password", placeholderPassword: "login password",
			key: "Key", selectKey: "Select key", newKey: "New key…", keyName: "Key name", keyContent: "Key content",
			placeholderKeyName: "e.g. my server",
			acceptHostKey: "Auto-accept host key",
			shell: "Shell", command: "Command",
			connect: "Connect", disconnect: "Disconnect", reconnect: "Reconnect", openConn: "Open",
			newConn: "New", editConn: "Edit", deleteConn: "Delete", manageKeys: "Keys",
			save: "Save", cancel: "Cancel", addKey: "Add key", close: "Close",
			closeTab: "Close tab",
			duplicate: "Duplicate",
			collapse: "Collapse",
			expand: "Expand",
			encoding: "Encoding",
			menu: "Menu",
			statusIdle: "Disconnected", statusConnecting: "Connecting…", statusConnected: "Connected", statusError: "Connection failed",
			exit: "Exited", disconnected: "Connection closed",
			groupDefault: "Default",
			noConnections: "No saved connections yet. Click New to add one.",
			noKeys: "No saved keys yet.",
			noTabs: "No open terminals. Pick a connection and click Open.",
			selectConn: "Select connection…",
			deletedConn: "(deleted)",
			deleteConfirm: "Delete \"{name}\"?",
			confirmDelete: "Confirm delete",
			welcome: "Connecting / ready. After disconnect you can Reconnect this connection.",
			placeholderHost: "192.168.2.18",
			placeholderUser: "root",
			placeholderShell: "bash -l",
			placeholderCommand: "nc 192.168.2.18 23",
			placeholderGroup: "Default",
			nameRequired: "Name is required",
			hostRequired: "Host is required",
			keyRequired: "Key name and content are required",
			hint: "Connections and keys are stored in this browser's localStorage (plaintext). Use only on a trusted device.",
		};

		/* ------------------------------------------------------------------ *
		 * 终端模拟器
		 * ------------------------------------------------------------------ */

		const PALETTE = (function buildPalette() {
			const p = [];
			const std = [
				"#1e1e1e", "#e05561", "#8cc265", "#d18f52", "#4aa5f0", "#c162de", "#42b3c2", "#d7d7d7",
				"#5f5f5f", "#ff7b86", "#b5e08c", "#ffd68f", "#7cc4ff", "#e29bff", "#7de0e8", "#ffffff",
			];
			for (let i = 0; i < 16; i++) p.push(std[i]);
			const steps = [0, 95, 135, 175, 215, 255];
			for (let r = 0; r < 6; r++) for (let g = 0; g < 6; g++) for (let b = 0; b < 6; b++)
				p.push("rgb(" + steps[r] + "," + steps[g] + "," + steps[b] + ")");
			for (let i = 0; i < 24; i++) { const v = 8 + i * 10; p.push("rgb(" + v + "," + v + "," + v + ")"); }
			return p;
		})();

		function colorOf(idx) {
			if (idx < 0 || idx >= PALETTE.length) return "inherit";
			return PALETTE[idx];
		}

		function defaultCell() {
			return { ch: " ", fg: -1, bg: -1, bold: false, dim: false, inv: false, ul: false };
		}

		function escapeHtml(s) {
			return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
		}

		class Term {
			constructor(cols, rows) {
				this.cols = cols;
				this.rows = rows;
				this.onRender = null;
				this._raf = 0;
				this.pending = "";
				this.active = false;
				this.reset();
			}

			reset() {
				this.lines = [];
				for (let i = 0; i < this.rows; i++) this.lines.push(this.blankLine());
				this.x = 0;
				this.y = 0;
				this.saved = null;
				this.sgr = { fg: -1, bg: -1, bold: false, dim: false, inv: false, ul: false };
				this.scrollback = [];
				this.pending = "";
			}

			blankLine() {
				const a = [];
				for (let i = 0; i < this.cols; i++) a.push(defaultCell());
				return a;
			}

			resize(cols, rows) {
				cols = Math.max(2, Math.floor(cols));
				rows = Math.max(2, Math.floor(rows));
				if (cols === this.cols && rows === this.rows) return;
				const newLines = [];
				for (let y = 0; y < rows; y++) {
					const line = [];
					for (let x = 0; x < cols; x++) {
						line.push(this.lines[y] && this.lines[y][x] ? this.lines[y][x] : defaultCell());
					}
					newLines.push(line);
				}
				this.lines = newLines;
				this.cols = cols;
				this.rows = rows;
				this.x = Math.min(this.x, cols - 1);
				this.y = Math.min(this.y, rows - 1);
			}

			scheduleRender() {
				if (this._raf || !this.onRender) return;
				this._raf = requestAnimationFrame(() => {
					this._raf = 0;
					if (this.onRender) this.onRender();
				});
			}

			scrollUp() {
				const top = this.lines.shift();
				this.scrollback.push(top.map((c) => c.ch).join(""));
				if (this.scrollback.length > 500) this.scrollback.shift();
				this.lines.push(this.blankLine());
			}

			putChar(ch) {
				const line = this.lines[this.y];
				const cell = line[this.x];
				cell.ch = ch;
				cell.fg = this.sgr.fg;
				cell.bg = this.sgr.bg;
				cell.bold = this.sgr.bold;
				cell.dim = this.sgr.dim;
				cell.inv = this.sgr.inv;
				cell.ul = this.sgr.ul;
				this.x++;
				if (this.x >= this.cols) {
					this.x = 0;
					if (this.y === this.rows - 1) this.scrollUp();
					else this.y++;
				}
			}

			linefeed() { if (this.y === this.rows - 1) this.scrollUp(); else this.y++; }
			cr() { this.x = 0; }
			backspace() { if (this.x > 0) this.x--; }
			tab() { this.x = Math.min(this.cols - 1, (Math.floor(this.x / 8) + 1) * 8); }
			cursorUp(n) { this.y = Math.max(0, this.y - n); }
			cursorDown(n) { this.y = Math.min(this.rows - 1, this.y + n); }
			cursorFwd(n) { this.x = Math.min(this.cols - 1, this.x + n); }
			cursorBack(n) { this.x = Math.max(0, this.x - n); }
			setCol(n) { this.x = Math.max(0, Math.min(this.cols - 1, n - 1)); }
			setRow(n) { this.y = Math.max(0, Math.min(this.rows - 1, n - 1)); }
			setPos(row, col) { this.y = Math.max(0, Math.min(this.rows - 1, row - 1)); this.x = Math.max(0, Math.min(this.cols - 1, col - 1)); }

			eraseLine(mode) {
				const line = this.lines[this.y];
				let s = 0, e = this.cols;
				if (mode === 0) s = this.x;
				else if (mode === 1) e = this.x + 1;
				for (let i = s; i < e && i < this.cols; i++) line[i] = defaultCell();
			}

			eraseDisplay(mode) {
				if (mode === 2) {
					for (let y = 0; y < this.rows; y++) this.lines[y] = this.blankLine();
				} else if (mode === 0) {
					this.eraseLine(0);
					for (let y = this.y + 1; y < this.rows; y++) this.lines[y] = this.blankLine();
				} else if (mode === 1) {
					this.eraseLine(1);
					for (let y = 0; y < this.y; y++) this.lines[y] = this.blankLine();
				}
			}

			saveCursor() { this.saved = { x: this.x, y: this.y, sgr: Object.assign({}, this.sgr) }; }
			restoreCursor() {
				if (!this.saved) return;
				this.x = this.saved.x;
				this.y = this.saved.y;
				this.sgr = Object.assign({}, this.saved.sgr);
			}

			applySgr(params) {
				const set = this.sgr;
				let i = 0;
				while (i < params.length) {
					const c = params[i];
					if (c === 0) { set.fg = -1; set.bg = -1; set.bold = false; set.dim = false; set.inv = false; set.ul = false; }
					else if (c === 1) set.bold = true;
					else if (c === 2) set.dim = true;
					else if (c === 4) set.ul = true;
					else if (c === 7) set.inv = true;
					else if (c === 22) { set.bold = false; set.dim = false; }
					else if (c === 24) set.ul = false;
					else if (c === 27) set.inv = false;
					else if (c >= 30 && c <= 37) set.fg = c - 30;
					else if (c === 38) {
						if (params[i + 1] === 5 && i + 2 < params.length) { set.fg = params[i + 2]; i += 2; }
						else if (params[i + 1] === 2 && i + 4 < params.length) { set.fg = params[i + 2] * 36 + params[i + 3] * 6 + params[i + 4] + 16; i += 4; }
					}
					else if (c === 39) set.fg = -1;
					else if (c >= 40 && c <= 47) set.bg = c - 40;
					else if (c === 48) {
						if (params[i + 1] === 5 && i + 2 < params.length) { set.bg = params[i + 2]; i += 2; }
						else if (params[i + 1] === 2 && i + 4 < params.length) { set.bg = params[i + 2] * 36 + params[i + 3] * 6 + params[i + 4] + 16; i += 4; }
					}
					else if (c === 49) set.bg = -1;
					else if (c >= 90 && c <= 97) set.fg = c - 90 + 8;
					else if (c >= 100 && c <= 107) set.bg = c - 100 + 8;
					i++;
				}
			}

			csi(params, fin) {
				let p = params.split(";").map((x) => (x === "" ? 0 : parseInt(x, 10) || 0));
				if (params.charAt(0) === "?") p = params.slice(1).split(";").map((x) => (x === "" ? 0 : parseInt(x, 10) || 0));
				const n = (k) => (p[k] === undefined ? 0 : p[k]);
				switch (fin) {
					case "A": this.cursorUp(n(0) || 1); break;
					case "B": this.cursorDown(n(0) || 1); break;
					case "C": this.cursorFwd(n(0) || 1); break;
					case "D": this.cursorBack(n(0) || 1); break;
					case "E": this.cursorDown(n(0) || 1); this.cr(); break;
					case "F": this.cursorUp(n(0) || 1); this.cr(); break;
					case "G": this.setCol(n(0) || 1); break;
					case "H": case "f": this.setPos(n(0) || 1, n(1) || 1); break;
					case "d": this.setRow(n(0) || 1); break;
					case "J": this.eraseDisplay(n(0)); break;
					case "K": this.eraseLine(n(0)); break;
					case "m": this.applySgr(p); break;
					case "s": this.saveCursor(); break;
					case "u": this.restoreCursor(); break;
					default: break;
				}
			}

			write(s) {
				const full = this.pending + s;
				this.pending = "";
				let i = 0;
				for (; i < full.length; i++) {
					const c = full.charCodeAt(i);
					if (c === 0x1b) {
						const nxt = full.charCodeAt(i + 1);
						if (Number.isNaN(nxt)) { this.pending = full.slice(i); break; }
						if (nxt === 0x5b) {
							let j = i + 2;
							while (j < full.length) {
								const cc = full.charCodeAt(j);
								if (cc >= 0x40 && cc <= 0x7e) break;
								j++;
							}
							if (j >= full.length) { this.pending = full.slice(i); break; }
							this.csi(full.slice(i + 2, j), full[j]);
							i = j;
						} else if (nxt === 0x5d) {
							let j = i + 2;
							while (j < full.length) {
								if (full.charCodeAt(j) === 0x07) break;
								if (full.charCodeAt(j) === 0x1b && full.charCodeAt(j + 1) === 0x5c) { j += 2; break; }
								j++;
							}
							if (j >= full.length) { this.pending = full.slice(i); break; }
							i = j;
						} else if (nxt === 0x37 || nxt === 0x38 || nxt === 0x63 || nxt === 0x3d || nxt === 0x3e) {
							if (nxt === 0x37) this.saveCursor();
							else if (nxt === 0x38) this.restoreCursor();
							else if (nxt === 0x63) this.reset();
							i++;
						} else {
							i++;
						}
					} else if (c === 0x0a) this.linefeed();
					else if (c === 0x0d) this.cr();
					else if (c === 0x08) this.backspace();
					else if (c === 0x09) this.tab();
					else if (c === 0x07 || c < 0x20 || c === 0x7f) { /* 忽略 */ }
					else this.putChar(full[i]);
				}
				this.scheduleRender();
			}

			cellCss(cell) {
				let fg = cell.fg, bg = cell.bg;
				if (cell.inv) { const t = fg; fg = bg; bg = t; }
				const parts = [];
				if (fg >= 0) parts.push("color:" + colorOf(fg));
				if (bg >= 0) parts.push("background:" + colorOf(bg));
				if (cell.bold) parts.push("font-weight:700");
				if (cell.dim) parts.push("opacity:.55");
				if (cell.ul) parts.push("text-decoration:underline");
				return parts.length ? parts.join(";") : null;
			}

			lineHtml(line, y) {
				let html = "";
				let runCss = null, runText = "";
				const flush = () => {
					if (runText.length) html += '<span' + (runCss ? ' style="' + runCss + '"' : "") + ">" + escapeHtml(runText) + "</span>";
					runText = "";
					runCss = null;
				};
				for (let x = 0; x < line.length; x++) {
					const cell = line[x];
					if (x === this.x && y === this.y && this.active) {
						flush();
						const fg = cell.inv ? (cell.bg < 0 ? 0 : cell.bg) : (cell.fg < 0 ? 7 : cell.fg);
						const bg = cell.inv ? (cell.fg < 0 ? 7 : cell.fg) : (cell.bg < 0 ? 0 : cell.bg);
						html += '<span class="dterm-cursor" style="color:' + colorOf(bg) + ";background:" + colorOf(fg) + '">' + escapeHtml(cell.ch) + "</span>";
						continue;
					}
					const css = this.cellCss(cell);
					if (runCss === css) runText += cell.ch;
					else { flush(); runCss = css; runText = cell.ch; }
				}
				flush();
				return html || " ";
			}
		}

		/* ------------------------------------------------------------------ *
		 * 存储 / 工具
		 * ------------------------------------------------------------------ */

		function loadJSON(key, fallback) {
			try {
				const v = window.localStorage.getItem(key);
				return v ? JSON.parse(v) : fallback;
			} catch (_e) {
				return fallback;
			}
		}
		function saveJSON(key, val) {
			try { window.localStorage.setItem(key, JSON.stringify(val)); } catch (_e) { /* ignore */ }
		}
		function uid() { return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8); }
		function b64ToBytes(b64) {
			const bin = atob(b64);
			const bytes = new Uint8Array(bin.length);
			for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
			return bytes;
		}

		function makeDecoder(enc) {
			try { return new TextDecoder(enc || "utf-8", { fatal: false }); }
			catch (_e) { return new TextDecoder("utf-8", { fatal: false }); }
		}

		// 会话存活区：面板切换（组件卸载）时保持 Term / WebSocket 等对象存活
		const LIVE = {};
		function getLive(tabId) {
			if (!LIVE[tabId]) {
				const term = new Term(100, 30);
				LIVE[tabId] = { term, ws: null, decoder: null, status: "idle", statusText: "", ended: false };
			}
			return LIVE[tabId];
		}
		const K_TABS = "dsh-term.tabs";
		const K_ACTIVE = "dsh-term.active";

		function blankConn() {
			return { id: "", name: "", group: "", mode: "ssh", host: "", port: "22", user: "root",
				auth: "password", password: "", keyId: "", acceptHostKey: false, shell: "bash -l", command: "" };
		}

		/* ------------------------------------------------------------------ *
		 * 基础组件
		 * ------------------------------------------------------------------ */

		function TerminalGlyph({ size }) {
			const edge = size || 16;
			return h(
				"svg",
				{ viewBox: "0 0 24 24", width: edge, height: edge, fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", focusable: "false" },
				h("rect", { x: 2.5, y: 3.5, width: 19, height: 17, rx: 2.5 }),
				h("path", { d: "M6.5 8.2 L9.8 11.5 L6.5 14.8" }),
				h("line", { x1: 11.5, y1: 15.5, x2: 17, y2: 15.5 })
			);
		}

		function SidebarIcon(owner = {}) {
			const edge = owner.size || 16;
			return h(
				"span",
				{ style: { display: "inline-flex", alignItems: "center", justifyContent: "center", width: edge, height: edge, opacity: owner.active ? 1 : 0.85 } },
				h(TerminalGlyph, { size: edge })
			);
		}

		function Field({ label, children, className }) {
			return h("label", { className: "dterm-field " + (className || "") }, h("span", { className: "dterm-field-label" }, label), children);
		}

		function Modal({ title, onClose, children, foot }) {
			return h(
				"div",
				{ className: "dterm-overlay", onClick: (e) => { if (e.target === e.currentTarget) onClose(); } },
				h(
					"div",
					{ className: "dterm-modal" },
					h("div", { className: "dterm-modal-head" }, h("span", { className: "dterm-modal-title" }, title), h("button", { type: "button", className: "dterm-close", onClick: onClose, "aria-label": "close" }, "×")),
					h("div", { className: "dterm-modal-body" }, children),
					foot ? h("div", { className: "dterm-modal-foot" }, foot) : null
				)
			);
		}

		function ConfirmModal({ t, message, onConfirm, onCancel }) {
			return h(
				Modal,
				{ title: t("confirmDelete"), onClose: onCancel,
					foot: [
						h("button", { key: "c", type: "button", className: "dterm-btn", onClick: onCancel }, t("cancel")),
						h("button", { key: "ok", type: "button", className: "dterm-btn dterm-btn-danger", onClick: onConfirm }, t("deleteConn")),
					] },
				h("div", { className: "dterm-confirm-text" }, message)
			);
		}

		function ConnectionModal({ t, conn, keys, groups, onSave, onCancel }) {
			const [form, setForm] = useState(() => Object.assign(blankConn(), conn || {}));
			const [newKeyName, setNewKeyName] = useState("");
			const [newKeyContent, setNewKeyContent] = useState("");
			const [error, setError] = useState("");

			const setField = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
			const isNewKey = form.auth === "key" && (form.keyId === "__new__" || (!form.keyId && keys.length === 0));

			function save() {
				const f = form;
				if (!f.name.trim()) { setError(t("nameRequired")); return; }
				if (f.mode === "ssh" && !f.host.trim()) { setError(t("hostRequired")); return; }
				let keyId = "";
				let newKey = null;
				if (f.auth === "key") {
					const needsNew = f.keyId === "__new__" || (!f.keyId && keys.length === 0);
					if (needsNew) {
						if (!newKeyName.trim() || !newKeyContent.trim()) { setError(t("keyRequired")); return; }
						newKey = { name: newKeyName.trim(), content: newKeyContent };
						keyId = "__new__";
					} else if (!f.keyId) {
						setError(t("keyRequired"));
						return;
					} else {
						keyId = f.keyId;
					}
				}
				onSave(Object.assign({}, f, { keyId }), newKey);
			}

			return h(
				Modal,
				{ title: conn && conn.id ? t("editConn") : t("newConn"), onClose: onCancel,
					foot: [
						h("button", { key: "c", type: "button", className: "dterm-btn dterm-btn-danger", onClick: onCancel }, t("cancel")),
						h("button", { key: "s", type: "button", className: "dterm-btn dterm-btn-primary", onClick: save }, t("save")),
					] },
				h(Field, { label: t("name") }, h("input", { className: "dterm-input", value: form.name, onChange: (e) => setField("name", e.target.value) })),
				h(Field, { label: t("group") },
					h("input", { className: "dterm-input", list: "dterm-group-list", value: form.group, placeholder: t("placeholderGroup"), onChange: (e) => setField("group", e.target.value) }),
					h("datalist", { id: "dterm-group-list" },
						(groups || []).map((g) => h("option", { key: g, value: g }))
					)
				),
				h(Field, { label: t("mode") },
					h("select", { className: "dterm-select", value: form.mode, onChange: (e) => setField("mode", e.target.value) },
						h("option", { value: "ssh" }, t("modeSsh")),
						h("option", { value: "shell" }, t("modeShell")),
						h("option", { value: "command" }, t("modeCommand"))
					)
				),
				form.mode === "ssh" ? h("div", { className: "dterm-row" },
					h(Field, { label: t("host") }, h("input", { className: "dterm-input", value: form.host, placeholder: t("placeholderHost"), onChange: (e) => setField("host", e.target.value) })),
					h(Field, { label: t("port"), className: "dterm-field-num" }, h("input", { className: "dterm-input", value: form.port, inputMode: "numeric", placeholder: "22", onChange: (e) => setField("port", e.target.value) })),
					h(Field, { label: t("user") }, h("input", { className: "dterm-input", value: form.user, placeholder: t("placeholderUser"), onChange: (e) => setField("user", e.target.value) }))
				) : null,
				form.mode === "ssh" ? h(Field, { label: t("auth") },
					h("select", { className: "dterm-select", value: form.auth, onChange: (e) => setField("auth", e.target.value) },
						h("option", { value: "password" }, t("authPassword")),
						h("option", { value: "key" }, t("authKey"))
					)
				) : null,
				form.mode === "ssh" && form.auth === "password" ? h(Field, { label: t("password") },
					h("input", { className: "dterm-input", type: "password", value: form.password, placeholder: t("placeholderPassword"), onChange: (e) => setField("password", e.target.value) })
				) : null,
				form.mode === "ssh" && form.auth === "key" ? h(Field, { label: t("key") },
					h("select", { className: "dterm-select", value: form.keyId || (keys.length ? "" : "__new__"), onChange: (e) => setField("keyId", e.target.value) },
						h("option", { value: "" }, t("selectKey")),
						keys.map((k) => h("option", { key: k.id, value: k.id }, k.name)),
						h("option", { value: "__new__" }, t("newKey"))
					)
				) : null,
				form.mode === "ssh" && form.auth === "key" && isNewKey ? h("div", { className: "dterm-row" },
					h(Field, { label: t("keyName") }, h("input", { className: "dterm-input", value: newKeyName, placeholder: t("placeholderKeyName"), onChange: (e) => setNewKeyName(e.target.value) })),
					h(Field, { label: t("keyContent"), className: "dterm-field-full" }, h("textarea", { className: "dterm-textarea", value: newKeyContent, spellCheck: false, onChange: (e) => setNewKeyContent(e.target.value) }))
				) : null,
				form.mode === "ssh" ? h("label", { className: "dterm-check" },
					h("input", { type: "checkbox", checked: !!form.acceptHostKey, onChange: (e) => setField("acceptHostKey", e.target.checked) }),
					h("span", null, t("acceptHostKey"))
				) : null,
				form.mode === "shell" ? h(Field, { label: t("shell") }, h("input", { className: "dterm-input", value: form.shell, placeholder: t("placeholderShell"), onChange: (e) => setField("shell", e.target.value) })) : null,
				form.mode === "command" ? h(Field, { label: t("command") }, h("input", { className: "dterm-input", value: form.command, placeholder: t("placeholderCommand"), onChange: (e) => setField("command", e.target.value) })) : null,
				error ? h("div", { className: "dterm-error" }, error) : null
			);
		}

		function KeyManagerModal({ t, keys, onAdd, onDelete, onClose }) {
			const [name, setName] = useState("");
			const [content, setContent] = useState("");
			const [error, setError] = useState("");
			function add() {
				if (!name.trim() || !content.trim()) { setError(t("keyRequired")); return; }
				onAdd({ name: name.trim(), content });
				setName(""); setContent(""); setError("");
			}
			return h(
				Modal,
				{ title: t("manageKeys"), onClose: onClose, foot: h("button", { type: "button", className: "dterm-btn", onClick: onClose }, t("close")) },
				keys.length ? h("div", { className: "dterm-keylist" },
					keys.map((k) => h("div", { key: k.id, className: "dterm-keyrow" },
						h("span", { className: "dterm-keyname" }, k.name),
						h("button", { type: "button", className: "dterm-btn dterm-btn-danger dterm-btn-sm", onClick: () => onDelete(k.id) }, t("deleteConn"))
					))
				) : h("div", { className: "dterm-muted" }, t("noKeys")),
				h(Field, { label: t("keyName") }, h("input", { className: "dterm-input", value: name, placeholder: t("placeholderKeyName"), onChange: (e) => setName(e.target.value) })),
				h(Field, { label: t("keyContent") }, h("textarea", { className: "dterm-textarea", value: content, spellCheck: false, onChange: (e) => setContent(e.target.value) })),
				error ? h("div", { className: "dterm-error" }, error) : null,
				h("div", { className: "dterm-modal-foot" },
					h("button", { type: "button", className: "dterm-btn dterm-btn-primary", onClick: add }, t("addKey"))
				)
			);
		}

		/* ------------------------------------------------------------------ *
		 * 单个标签（一个连接一个终端）
		 * ------------------------------------------------------------------ */

		function TabView({ t, tabId, conn, keys, encoding, active, cmd, onStatus }) {
			const live = getLive(tabId);
			const [status, setStatusState] = useState(live.status);
			const [statusText, setStatusText] = useState(live.statusText || "");
			const encodingRef = useRef(encoding);
			encodingRef.current = encoding;
			const gridRef = useRef(null);
			const scrollRef = useRef(null);
			const screenRef = useRef(null);
			const inputRef = useRef(null);

			const setStatus = (s, text) => {
				live.status = s;
				setStatusState(s);
				if (text !== undefined) { live.statusText = text; setStatusText(text); }
				onStatus(s);
			};

			live.term.onRender = () => renderTerm();

			function renderTerm() {
				const term = live.term;
				if (!term) return;
				if (scrollRef.current) scrollRef.current.textContent = term.scrollback.join("\n");
				if (gridRef.current) {
					const parts = [];
					for (let y = 0; y < term.rows; y++) parts.push('<div class="dterm-line">' + term.lineHtml(term.lines[y], y) + "</div>");
					gridRef.current.innerHTML = parts.join("");
				}
				if (screenRef.current) screenRef.current.scrollTop = screenRef.current.scrollHeight;
			}

			function focusInput() { if (active && inputRef.current) inputRef.current.focus(); }

			function sendInput(text) {
				const ws = live.ws;
				if (ws && ws.readyState === 1 && live.status === "connected") ws.send(JSON.stringify({ type: "input", text }));
			}

			function buildSpec() {
				const term = live.term;
				const c = conn || {};
				const spec = { mode: c.mode || "shell", cols: term.cols, rows: term.rows };
				if (c.mode === "ssh") {
					spec.host = c.host; spec.port = c.port; spec.user = c.user;
					spec.acceptHostKey = !!c.acceptHostKey;
					if (c.auth === "password") spec.password = c.password || "";
					else if (c.auth === "key") {
						const k = keys.find((x) => x.id === c.keyId);
						spec.privateKey = k ? k.content : "";
					}
				} else if (c.mode === "shell") {
					spec.shell = c.shell;
				} else {
					spec.command = c.command;
				}
				return spec;
			}

			function connLabel() {
				const c = conn || {};
				if (c.mode === "ssh") return "ssh " + (c.user ? c.user + "@" : "") + c.host + (c.port && c.port !== "22" ? ":" + c.port : "");
				if (c.mode === "shell") return "shell: " + (c.shell || "bash -l");
				if (c.mode === "command") return "cmd: " + (c.command || "");
				return c.mode || "?";
			}

			function termLog(text, color) {
				const term = live.term;
				if (term) term.write("\r\n\x1b[" + (color || 90) + "m" + text + "\x1b[0m\r\n");
			}

			function endSession(notice) {
				if (live.ended) return;
				live.ended = true;
				const term = live.term;
				if (term) {
					term.active = false;
					if (notice) term.write("\r\n\x1b[90m[" + notice + "]\x1b[0m\r\n");
				}
				const w = live.ws;
				if (w) {
					try { w.send(JSON.stringify({ type: "close" })); } catch (_e) {}
					try { w.close(); } catch (_e) {}
					live.ws = null;
				}
				setStatus("idle", "");
			}

			function connect(clearAtStart) {
				if (!conn) return;
				const cur = live.ws;
				if (cur && (cur.readyState === 0 || cur.readyState === 1)) return;
				live.ended = false;
				const term = live.term;
				if (clearAtStart) term.reset();
				term.active = false;
				termLog("[连接 " + connLabel() + " ...]", 90);
				live.decoder = makeDecoder(encodingRef.current);
				const origin = (typeof window !== "undefined" && window.__DSH_TRANSPORT__ && window.__DSH_TRANSPORT__.streamBaseUrl) || location.origin;
				const ws = new WebSocket(origin.replace(/^http/, "ws") + WS_PATH);
				live.ws = ws;
				setStatus("connecting", "");
				ws.onopen = () => ws.send(JSON.stringify(Object.assign({ type: "connect" }, buildSpec())));
				ws.onmessage = (evt) => {
					if (typeof evt.data !== "string") return;
					let msg;
					try { msg = JSON.parse(evt.data); } catch (_e) { return; }
					if (msg.type === "ready") {
						term.active = true;
						termLog("[已连接]", 92);
						setStatus("connected", "");
						focusInput();
					} else if (msg.type === "connecting") {
						setStatus("connecting", "");
					} else if (msg.type === "error") {
						term.active = false;
						live.ended = true;
						const m = String(msg.message || "未知错误");
						termLog("[错误] " + m, 91);
						setStatus("error", m);
						const w = live.ws;
						if (w) { try { w.close(); } catch (_e) {} live.ws = null; }
					} else if (msg.type === "exit") {
						endSession(t("exit") + (msg.code != null ? " (" + msg.code + ")" : ""));
					} else if (msg.type === "data" && typeof msg.data === "string") {
						term.write(live.decoder.decode(b64ToBytes(msg.data), { stream: true }));
					}
				};
				ws.onclose = () => {
					if (live.ws !== ws) return;
					live.ws = null;
					if (live.status === "error") { live.ended = true; return; }
					endSession(t("disconnected"));
				};
				ws.onerror = () => {
					term.active = false;
					termLog("[WebSocket 连接失败]", 91);
					setStatus("error", "WebSocket error");
				};
			}

			function disconnect() { endSession(t("disconnected")); }
			function reconnect() {
				if (!conn) return;
				const w = live.ws;
				live.ws = null;
				if (w) {
					w.onmessage = null;
					w.onclose = null;
					w.onerror = null;
					try { w.close(); } catch (_e) {}
				}
				connect(true);
			}

			// 挂载：绑定渲染 + 立即渲染 + 已连接则复用（卸载时保持 ws 存活）
			useEffect(() => {
				live.term.onRender = () => renderTerm();
				renderTerm();
				onStatus(live.status);
				connect(false);
			}, []);

			// 编码变化：重建解码器（影响后续输出）
			useEffect(() => {
				live.decoder = makeDecoder(encoding);
			}, [encoding]);

			// 来自标签菜单的命令：断开 / 重连
			useEffect(() => {
				if (!cmd || cmd.tabId !== tabId) return;
				if (cmd.action === "disconnect") disconnect();
				else if (cmd.action === "reconnect") reconnect();
			}, [cmd]);

			// 连上后聚焦（仅当前可见标签）
			useEffect(() => {
				if (active && status === "connected") focusInput();
			}, [status, active]);

			// 尺寸自适应（隐藏标签跳过，避免被压成 0）
			useEffect(() => {
				const el = screenRef.current;
				if (!el) return;
				const measure = () => {
					const term = live.term;
					if (!term || !el || !el.clientWidth || !el.clientHeight) return;
					const cs = getComputedStyle(el);
					const fontSize = parseFloat(cs.fontSize) || 13;
					const charW = fontSize * 0.6, charH = fontSize * 1.25, pad = 16;
					const cols = Math.max(20, Math.floor((el.clientWidth - pad) / charW));
					const rows = Math.max(6, Math.floor((el.clientHeight - pad) / charH));
					if (Math.abs(cols - term.cols) > 1 || Math.abs(rows - term.rows) > 1) {
						term.resize(cols, rows);
						renderTerm();
						const ws = live.ws;
						if (ws && ws.readyState === 1 && live.status === "connected") {
							ws.send(JSON.stringify({ type: "resize", cols: term.cols, rows: term.rows }));
						}
					}
				};
				measure();
				const ro = new ResizeObserver(measure);
				ro.observe(el);
				return () => ro.disconnect();
			}, []);

			return h(
				"div",
				{ className: "dterm-tabview", style: active ? undefined : { display: "none" } },
				h(
					"div",
					{ className: "dterm-screen", ref: screenRef, onClick: focusInput },
					h("div", { className: "dterm-scrollback", ref: scrollRef }),
					h("div", { className: "dterm-grid", ref: gridRef })
				),
				h("textarea", {
					ref: inputRef,
					className: "dterm-keycatcher",
					autoFocus: active,
					spellCheck: false,
					autoCapitalize: "off",
					autoCorrect: "off",
					"aria-label": "terminal input",
					onKeyDown: (e) => {
						if (e.ctrlKey) {
							const k = e.key;
							if (k.length === 1 && /[a-z]/i.test(k)) { sendInput(String.fromCharCode(k.toLowerCase().charCodeAt(0) - 96)); e.preventDefault(); return; }
							if (k === "[") { sendInput("\x1b"); e.preventDefault(); return; }
						}
						switch (e.key) {
							case "Enter": sendInput("\r"); e.preventDefault(); break;
							case "Backspace": sendInput("\x7f"); e.preventDefault(); break;
							case "Tab": sendInput("\t"); e.preventDefault(); break;
							case "ArrowUp": sendInput("\x1b[A"); e.preventDefault(); break;
							case "ArrowDown": sendInput("\x1b[B"); e.preventDefault(); break;
							case "ArrowRight": sendInput("\x1b[C"); e.preventDefault(); break;
							case "ArrowLeft": sendInput("\x1b[D"); e.preventDefault(); break;
							case "Escape": sendInput("\x1b"); e.preventDefault(); break;
							case "Home": sendInput("\x1b[H"); e.preventDefault(); break;
							case "End": sendInput("\x1b[F"); e.preventDefault(); break;
							case "PageUp": sendInput("\x1b[5~"); e.preventDefault(); break;
							case "PageDown": sendInput("\x1b[6~"); e.preventDefault(); break;
							case "Delete": sendInput("\x1b[3~"); e.preventDefault(); break;
							case "Insert": sendInput("\x1b[2~"); e.preventDefault(); break;
							default: break;
						}
					},
					onInput: (e) => {
						const v = e.currentTarget.value;
						if (v) { sendInput(v); e.currentTarget.value = ""; }
					},
				})
			);
		}

		/* ------------------------------------------------------------------ *
		 * 标签管理面板
		 * ------------------------------------------------------------------ */

		function TermPanel({ t }) {
			const [connections, setConnections] = useState(() => loadJSON(K_CONN, []));
			const [keys, setKeys] = useState(() => loadJSON(K_KEY, []));
			const [tabs, setTabs] = useState(() => loadJSON(K_TABS, []));
			const [activeTabId, setActiveTabId] = useState(() => loadJSON(K_ACTIVE, ""));
			const [statusMap, setStatusMap] = useState({});
			const [selectedConnId, setSelectedConnId] = useState("");
			const [connModal, setConnModal] = useState(false);
			const [editingId, setEditingId] = useState(null);
			const [keyModal, setKeyModal] = useState(false);
			const [collapsed, setCollapsed] = useState(false);
			const [tabMenu, setTabMenu] = useState(null);
			const [tabCmd, setTabCmd] = useState(null);
			const [deleteTarget, setDeleteTarget] = useState(null);

			// 持久化标签列表 + 当前标签（跨面板切换/重启恢复）
			useEffect(() => {
				saveJSON(K_TABS, tabs);
				saveJSON(K_ACTIVE, activeTabId);
			}, [tabs, activeTabId]);

			const groups = {};
			for (const c of connections) {
				const g = c.group || t("groupDefault");
				(groups[g] = groups[g] || []).push(c);
			}
			const groupNames = [...new Set(connections.map((c) => (c.group || "").trim()).filter(Boolean))].sort();

			const selectedConn = connections.find((c) => c.id === selectedConnId) || null;

			function openTab(connId) {
				if (!connId) return;
				const existing = tabs.find((tb) => tb.connId === connId);
				if (existing) { setActiveTabId(existing.id); return; }
				const tab = { id: uid(), connId, encoding: "utf-8" };
				setTabs((prev) => prev.concat([tab]));
				setActiveTabId(tab.id);
				setCollapsed(true);
			}

			function duplicateTab(connId, encoding) {
				if (!connId) return;
				const tab = { id: uid(), connId, encoding: encoding || "utf-8" };
				setTabs((prev) => prev.concat([tab]));
				setActiveTabId(tab.id);
				setCollapsed(true);
			}

			function setTabEncoding(tabId, enc) {
				setTabs((prev) => prev.map((tb) => (tb.id === tabId ? Object.assign({}, tb, { encoding: enc }) : tb)));
			}

			function triggerTabCmd(tabId, action) {
				setTabCmd({ tabId, action, seq: Date.now() });
			}

			function closeTab(tabId) {
				const live = LIVE[tabId];
				if (live) {
					const w = live.ws;
					if (w) { w.onmessage = null; w.onclose = null; w.onerror = null; try { w.close(); } catch (_e) {} }
					delete LIVE[tabId];
				}
				const next = tabs.filter((tb) => tb.id !== tabId);
				setTabs(next);
				if (activeTabId === tabId) setActiveTabId(next.length ? next[next.length - 1].id : "");
				setStatusMap((m) => { const n = Object.assign({}, m); delete n[tabId]; return n; });
				if (!next.length) setCollapsed(false);
			}

			function closeTabsForConn(connId) {
				const ids = tabs.filter((tb) => tb.connId === connId).map((tb) => tb.id);
				if (!ids.length) return;
				ids.forEach((id) => {
					const live = LIVE[id];
					if (live) {
						const w = live.ws;
						if (w) { w.onmessage = null; w.onclose = null; w.onerror = null; try { w.close(); } catch (_e) {} }
						delete LIVE[id];
					}
				});
				const next = tabs.filter((tb) => ids.indexOf(tb.id) === -1);
				setTabs(next);
				if (ids.indexOf(activeTabId) !== -1) setActiveTabId(next.length ? next[next.length - 1].id : "");
				setStatusMap((m) => { const n = Object.assign({}, m); ids.forEach((id) => delete n[id]); return n; });
				if (!next.length) setCollapsed(false);
			}

			function handleSaveConnection(conn, newKey) {
				const isNew = !conn.id;
				let nextKeys = keys;
				if (newKey) {
					const created = { id: uid(), name: newKey.name, content: newKey.content };
					nextKeys = keys.concat([created]);
					conn = Object.assign({}, conn, { keyId: created.id });
					saveJSON(K_KEY, nextKeys);
					setKeys(nextKeys);
				}
				let next;
				if (isNew) {
					conn = Object.assign({}, conn, { id: uid() });
					next = connections.concat([conn]);
				} else {
					next = connections.map((c) => (c.id === conn.id ? conn : c));
				}
				saveJSON(K_CONN, next);
				setConnections(next);
				setSelectedConnId(conn.id);
				setConnModal(false);
				setEditingId(null);
			}

			function handleDeleteConnection() {
				if (!selectedConn) return;
				setDeleteTarget(selectedConn);
			}

			function handleConfirmDelete() {
				if (!deleteTarget) return;
				const id = deleteTarget.id;
				const next = connections.filter((c) => c.id !== id);
				saveJSON(K_CONN, next);
				setConnections(next);
				closeTabsForConn(id);
				setSelectedConnId("");
				setDeleteTarget(null);
			}

			function handleAddKey(k) { const next = keys.concat([Object.assign({ id: uid() }, k)]); saveJSON(K_KEY, next); setKeys(next); }
			function handleDeleteKey(id) { const next = keys.filter((k) => k.id !== id); saveJSON(K_KEY, next); setKeys(next); }

			function tabDot(st) {
				return st === "connected" ? "dterm-status-on" : st === "error" ? "dterm-status-err" : st === "connecting" ? "dterm-status-wait" : "dterm-status-off";
			}

			// 同一连接多开时，标签名加 :序号 区分
			const connCounts = {};
			for (const tb of tabs) connCounts[tb.connId] = (connCounts[tb.connId] || 0) + 1;
			const tabSeen = {};

			function renderTabMenu() {
				const m = tabMenu;
				if (!m) return null;
				const tb = tabs.find((x) => x.id === m.tabId);
				const st = statusMap[m.tabId] || "idle";
				const busy = st === "connecting" || st === "connected";
				const enc = tb ? tb.encoding || "utf-8" : "utf-8";
				return h(
					"div",
					{ className: "dterm-menu-backdrop", onClick: () => setTabMenu(null) },
					h(
						"div",
						{ className: "dterm-menu", style: { left: m.x, top: m.y }, onClick: (e) => e.stopPropagation() },
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { triggerTabCmd(m.tabId, busy ? "disconnect" : "reconnect"); setTabMenu(null); } }, busy ? t("disconnect") : t("reconnect")),
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { duplicateTab(m.connId, enc); setTabMenu(null); } }, t("duplicate")),
						h("div", { className: "dterm-menu-row" },
							h("span", { className: "dterm-menu-label" }, t("encoding")),
							h("select", { className: "dterm-select dterm-menu-select", value: enc, onChange: (e) => setTabEncoding(m.tabId, e.target.value) },
								ENCODINGS.map((pair) => h("option", { key: pair[0], value: pair[0] }, pair[1]))
							)
						)
					)
				);
			}

			return h(
				"section",
				{ className: "dterm-panel", "aria-label": t("title") },
				h(
					"header",
					{ className: "dterm-bar" + (collapsed ? " dterm-bar-collapsed" : "") },
					h("div", { className: "dterm-head" },
						h("span", { className: "dterm-mark" }, h(TerminalGlyph, { size: 18 })),
						h("div", { className: "dterm-headtext" },
							h("div", { className: "dterm-title" }, t("title")),
							collapsed ? null : h("div", { className: "dterm-sub" }, t("subtitle"))
						),
						h("span", { style: { flex: 1 } }),
						h("button", { type: "button", className: "dterm-btn dterm-btn-sm dterm-toggle", onClick: () => setCollapsed((v) => !v), "aria-expanded": !collapsed },
							collapsed ? t("expand") : t("collapse"),
							h("span", { className: "dterm-chevron" }, collapsed ? "▾" : "▴")
						)
					),
					collapsed ? null : h(
						"div",
						{ className: "dterm-toolbar" },
						h("select", { className: "dterm-select dterm-select-conn", value: selectedConnId, onChange: (e) => setSelectedConnId(e.target.value) },
							h("option", { value: "" }, connections.length ? t("selectConn") : t("noConnections")),
							Object.keys(groups).sort().map((g) =>
								h("optgroup", { key: g, label: g }, groups[g].map((c) => h("option", { key: c.id, value: c.id }, c.name)))
							)
						),
						h("button", { type: "button", className: "dterm-btn dterm-btn-primary", disabled: !selectedConnId, onClick: () => openTab(selectedConnId) }, t("openConn")),
						h("button", { type: "button", className: "dterm-btn", onClick: () => { setEditingId(null); setConnModal(true); } }, t("newConn")),
						h("button", { type: "button", className: "dterm-btn", disabled: !selectedConn, onClick: () => { setEditingId(selectedConnId); setConnModal(true); } }, t("editConn")),
						h("button", { type: "button", className: "dterm-btn", disabled: !selectedConn, onClick: handleDeleteConnection }, t("deleteConn")),
						h("button", { type: "button", className: "dterm-btn", onClick: () => setKeyModal(true) }, t("manageKeys"))
					),
					collapsed ? null : h("div", { className: "dterm-hint" }, t("hint"))
				),
				tabs.length ? h(
					"div",
					{ className: "dterm-tabs" },
					tabs.map((tab) => {
						const conn = connections.find((c) => c.id === tab.connId);
						const st = statusMap[tab.id] || "idle";
						const total = connCounts[tab.connId] || 1;
						tabSeen[tab.connId] = (tabSeen[tab.connId] || 0) + 1;
						const ordinal = tabSeen[tab.connId];
						const base = conn ? conn.name : t("deletedConn");
						const title = total > 1 ? base + ":" + ordinal : base;
						return h(
							"div",
							{ key: tab.id, className: "dterm-tab" + (tab.id === activeTabId ? " dterm-tab-active" : ""), onClick: () => setActiveTabId(tab.id) },
							h("span", { className: "dterm-tab-dot " + tabDot(st) }),
							h("span", { className: "dterm-tab-name" }, title),
							h("button", { type: "button", className: "dterm-tab-icon", title: t("reconnect"), onClick: (e) => { e.stopPropagation(); triggerTabCmd(tab.id, "reconnect"); } }, "⟳"),
							h("button", { type: "button", className: "dterm-tab-icon", title: t("closeTab"), onClick: (e) => { e.stopPropagation(); closeTab(tab.id); } }, "×"),
							h("button", { type: "button", className: "dterm-tab-more", onClick: (e) => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); setTabMenu((m) => (m && m.tabId === tab.id ? null : { tabId: tab.id, connId: tab.connId, x: r.left, y: r.bottom + 4 })); }, "aria-label": t("menu") }, "⋯")
						);
					})
				) : h("div", { className: "dterm-empty" }, t("noTabs")),
				tabMenu ? renderTabMenu() : null,
				tabs.map((tab) => {
					const conn = connections.find((c) => c.id === tab.connId);
					return h(TabView, {
						key: tab.id,
						t,
						tabId: tab.id,
						conn,
						keys,
						encoding: tab.encoding || "utf-8",
						active: tab.id === activeTabId,
						cmd: tabCmd,
						onStatus: (st) => setStatusMap((m) => (m[tab.id] === st ? m : Object.assign({}, m, { [tab.id]: st }))),
					});
				}),
				connModal ? h(ConnectionModal, {
					t,
					conn: editingId ? connections.find((c) => c.id === editingId) : null,
					keys,
					groups: groupNames,
					onSave: handleSaveConnection,
					onCancel: () => { setConnModal(false); setEditingId(null); },
				}) : null,
				keyModal ? h(KeyManagerModal, {
					t, keys, onAdd: handleAddKey, onDelete: handleDeleteKey, onClose: () => setKeyModal(false),
				}) : null,
				deleteTarget ? h(ConfirmModal, {
					t,
					message: t("deleteConfirm").replace("{name}", deleteTarget.name),
					onConfirm: handleConfirmDelete,
					onCancel: () => setDeleteTarget(null),
				}) : null
			);
		}

		/* ------------------------------------------------------------------ *
		 * 插件模块
		 * ------------------------------------------------------------------ */

		const name = "dsh-term";
		const inject = ["slots", "locale"];

		const CSS = `
.dterm-panel { height: 100%; min-height: 0; display: flex; flex-direction: column; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: var(--dsw-font-family); }
.dterm-bar { flex: none; display: flex; flex-direction: column; gap: 10px; padding: 14px 18px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dterm-bar-collapsed { padding: 10px 18px; }
.dterm-chevron { margin-left: 4px; font-size: 10px; line-height: 1; }
.dterm-toggle { margin-left: 8px; }
.dterm-head { display: flex; align-items: center; gap: 12px; }
.dterm-mark { width: 30px; height: 30px; flex: none; display: grid; place-items: center; border-radius: var(--dsw-radius-md); background: color-mix(in srgb, #2b8a3e 15%, transparent); color: #40c057; }
.dterm-headtext { min-width: 0; }
.dterm-title { font-size: 15px; line-height: 20px; font-weight: 650; }
.dterm-sub { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dterm-hint { font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.dterm-toolbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dterm-select-conn { flex: 1 1 220px; min-width: 160px; height: 32px; }
.dterm-row { display: flex; gap: 10px; flex-wrap: wrap; }
.dterm-field { display: flex; flex-direction: column; gap: 4px; flex: 1 1 160px; min-width: 0; }
.dterm-modal-body > .dterm-field { flex: 0 0 auto; }
.dterm-field-num { flex: 0 0 80px; }
.dterm-field-full { flex: 1 1 100%; }
.dterm-field-label { font-size: 11px; color: var(--dsw-alias-label-secondary); }
.dterm-input, .dterm-select, .dterm-textarea {
  font: inherit; font-size: 13px; color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm);
}
.dterm-input, .dterm-select { height: 32px; padding: 0 9px; }
.dterm-textarea { min-height: 110px; resize: vertical; padding: 8px 9px; font-family: "Cascadia Mono", Consolas, monospace; font-size: 12px; }
.dterm-input:focus, .dterm-select:focus, .dterm-textarea:focus { outline: 2px solid var(--dsw-focus-ring-color); outline-offset: 1px; }
.dterm-check { display: inline-flex; align-items: center; gap: 6px; height: 30px; font-size: 12px; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.dterm-btn { height: 32px; padding: 0 14px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; border-radius: var(--dsw-radius-sm); border: 1px solid transparent; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dterm-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.dterm-btn:disabled { opacity: .45; cursor: default; }
.dterm-btn-primary { background: #2b8a3e; color: #fff; }
.dterm-btn-primary:hover:not(:disabled) { background: #237032; }
.dterm-btn-danger { background: transparent; color: var(--dsw-alias-label-error); border-color: var(--dsw-alias-border-l1); }
.dterm-btn-danger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.dterm-btn-sm { height: 26px; padding: 0 10px; font-size: 12px; }
.dterm-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.dterm-status-on { background: #40c057; box-shadow: 0 0 0 3px rgba(64,192,87,.18); }
.dterm-status-off { background: var(--dsw-alias-state-idle-primary, #8a94a6); }
.dterm-status-wait { background: #f0b400; }
.dterm-status-err { background: var(--dsw-alias-state-error-primary, #ff6b6b); }
.dterm-status-label { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.dterm-status-text { font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.dterm-error { color: var(--dsw-alias-state-error-primary, #ff6b6b); font-size: 12px; }
.dterm-confirm-text { font-size: 13px; line-height: 20px; }
.dterm-muted { font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.dterm-empty { flex: 1; display: grid; place-items: center; padding: 24px; color: var(--dsw-alias-label-tertiary); font-size: 13px; }
.dterm-tabs { flex: none; display: flex; align-items: center; gap: 4px; padding: 6px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); overflow-x: auto; }
.dterm-tab { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 8px 0 10px; border-radius: var(--dsw-radius-sm); border: 1px solid transparent; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 13px; white-space: nowrap; }
.dterm-tab:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dterm-tab-active { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l1); color: var(--dsw-alias-label-primary); }
.dterm-tab-dot { width: 7px; height: 7px; border-radius: 50%; }
.dterm-tab-name { max-width: 160px; overflow: hidden; text-overflow: ellipsis; }
.dterm-tab-close { border: none; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 16px; line-height: 1; cursor: pointer; padding: 0 2px; border-radius: 4px; }
.dterm-tab-close:hover { background: var(--dsw-alias-interactive-bg-active); color: var(--dsw-alias-label-primary); }
.dterm-tab-more { border: none; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 15px; line-height: 1; cursor: pointer; padding: 0 3px; border-radius: 4px; }
.dterm-tab-more:hover { background: var(--dsw-alias-interactive-bg-active); color: var(--dsw-alias-label-primary); }
.dterm-tab-icon { border: none; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 1; cursor: pointer; padding: 0 3px; border-radius: 4px; }
.dterm-tab-icon:hover { background: var(--dsw-alias-interactive-bg-active); color: var(--dsw-alias-label-primary); }
.dterm-menu-backdrop { position: fixed; inset: 0; z-index: 9998; }
.dterm-menu { position: fixed; z-index: 9999; min-width: 160px; padding: 4px; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); box-shadow: var(--dsw-elevation-prominent); display: flex; flex-direction: column; gap: 2px; }
.dterm-menu-item { text-align: left; padding: 7px 10px; font-size: 13px; border: none; background: transparent; color: var(--dsw-alias-label-primary); cursor: pointer; border-radius: var(--dsw-radius-sm); }
.dterm-menu-item:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dterm-menu-row { display: flex; align-items: center; gap: 8px; padding: 6px 10px; }
.dterm-menu-label { font-size: 12px; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.dterm-menu-select { flex: 1; height: 28px; font-size: 12px; }
.dterm-tabview { flex: 1; min-height: 0; display: flex; flex-direction: column; position: relative; }
.dterm-tabview-bar { flex: none; display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dterm-screen { position: relative; flex: 1; min-height: 0; overflow: auto; padding: 8px 12px; background: #0b0f14; color: #d8dee9; font-family: "Cascadia Mono", Consolas, "Courier New", monospace; font-size: 13px; line-height: 1.25; }
.dterm-scrollback { white-space: pre; color: #6b7789; }
.dterm-grid { white-space: pre; }
.dterm-line { height: 1.25em; }
.dterm-cursor { animation: dterm-blink 1.1s steps(1) infinite; }
@keyframes dterm-blink { 50% { opacity: 0; } }
.dterm-welcome { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; color: #6b7789; font-size: 13px; text-align: center; pointer-events: none; }
.dterm-keycatcher { position: absolute; left: -9999px; top: 0; width: 2px; height: 2px; opacity: 0; border: 0; padding: 0; }
.dterm-overlay { position: fixed; inset: 0; z-index: 9999; background: rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; padding: 20px; }
.dterm-modal { width: 580px; max-width: 100%; max-height: 88vh; overflow: auto; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-lg); box-shadow: var(--dsw-elevation-prominent); }
.dterm-modal-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dterm-modal-title { font-size: 15px; font-weight: 650; }
.dterm-close { width: 28px; height: 28px; border: none; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 20px; line-height: 1; cursor: pointer; border-radius: var(--dsw-radius-sm); }
.dterm-close:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dterm-modal-body { padding: 16px 18px; display: flex; flex-direction: column; gap: 10px; }
.dterm-modal-foot { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 18px; border-top: 1px solid var(--dsw-alias-border-l1); }
.dterm-keylist { display: flex; flex-direction: column; gap: 6px; }
.dterm-keyrow { display: flex; align-items: center; justify-content: space-between; padding: 6px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); }
.dterm-keyname { font-size: 13px; }
`;

		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-term: dictionaries");
			const t = ctx.locale.bind(NS);

			ctx.effect(() => {
				const style = document.createElement("style");
				style.dataset.dshPlugin = "dsh-term";
				style.textContent = CSS;
				document.head.appendChild(style);
				return () => style.remove();
			}, "dsh-term: styles");

			ctx.slots.inject("sidebar.panellist", () =>
				ctx.slots.register(
					{ name: "sidebar.panellist", id: PANEL_ID, order: 20, label: () => t("nav"), locale: NS },
					(owner = {}) => h(SidebarIcon, owner)
				)
			);

			ctx.slots.inject("main", () =>
				ctx.slots.register(
					{ name: "main", key: PANEL_ID, locale: NS, inject: () => ({ t }) },
					() => h(TermPanel, { t })
				)
			);
		}

		exports.name = name;
		exports.inject = inject;
		exports.apply = apply;
		return module.exports;
	},
});
