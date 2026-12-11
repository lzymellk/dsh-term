window.__ModuleLoader__.load({
	id: "@lzymellk/dsh-term",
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
		const MONITOR_PATH = "/api/dsh-term/monitor";
		const FLAG_PATH = "/api/dsh-term/flag";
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
			subtitle: "服务器监控 + 多标签终端。",
			servers: "服务器",
			serversHint: "自动连接并监控 CPU / 内存 / 流量；连上过的服务器断开后会自动重连一次，失败请点「重试」。",
			cpu: "CPU",
			mem: "内存",
			read: "读",
			write: "写",
			load: "负载",
			disk: "磁盘",
			swap: "交换",
			proc: "进程",
			expireDate: "到期日期",
			amount: "金额",
			currency: "币种",
			period: "计费周期",
			periodMonthly: "每月",
			periodQuarterly: "每季",
			periodSemiannual: "每半年",
			periodYearly: "每年",
			periodCustom: "自定义",
			periodDays: "天数",
			periodDayUnit: " 天",
			expireLabel: "到期",
			daysLeftPrefix: "剩余 ",
			daysLeftSuffix: " 天",
			expiredPrefix: "已过期 ",
			expiredSuffix: " 天",
			expireToday: "今天到期",
			billingInfo: "计费信息",
			months: "1月,2月,3月,4月,5月,6月,7月,8月,9月,10月,11月,12月",
			weekdays: "一,二,三,四,五,六,日",
			placeholderDate: "选择日期",
			todayBtn: "今天",
			clearBtn: "清除",
			themeColor: "前景色",
			themeOrange: "橙色",
			themeBlue: "蓝色",
			themeGreen: "绿色",
			themePurple: "紫色",
			themeRed: "红色",
			themeTeal: "青色",
			bgColor: "背景色",
			bgGreen: "深绿",
			bgBrown: "深棕",
			bgBlack: "纯黑",
			bgNavy: "深蓝",
			bgGray: "深灰",
			daysUnit: " 天",
			monitorError: "监控失败",
			monitorRetry: "重试",
			monitorUnsupported: "监控不可用：该主机没有 /proc（仅支持 Linux）",
			monitorAuthFailed: "认证失败：请检查用户名 / 密码 / 私钥",
			monitorTimeout: "监控超时：主机无响应",
			reconnecting: "自动重连中…",
			reconnectAll: "全部重连",
			openTerminal: "打开终端",
			more: "更多",
			settings: "设置",
			mode: "方式", modeSsh: "SSH", modeShell: "本机 shell", modeCommand: "命令",
			host: "主机", port: "端口", user: "用户",
			name: "名称", group: "分组",
			region: "地区",
			regionPlaceholder: "自动检测（如 HK）",
			regionAuto: "自动检测",
			regionSuggested: "推荐（按当前主机）",
			regionLoading: "查询中…",
			regionAll: "全部地区",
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
			showLineNumbers: "显示行号",
			showLineTime: "显示时间",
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
			subtitle: "Server monitoring + multi-tab terminal.",
			servers: "Servers",
			serversHint: "Auto-connects and monitors CPU / memory / traffic. A server that was connected is retried once after a disconnect; otherwise use Retry.",
			cpu: "CPU",
			mem: "Memory",
			read: "Read",
			write: "Write",
			load: "Load",
			disk: "Disk",
			swap: "Swap",
			proc: "Procs",
			expireDate: "Expiry date",
			amount: "Amount",
			currency: "Currency",
			period: "Billing cycle",
			periodMonthly: "monthly",
			periodQuarterly: "quarterly",
			periodSemiannual: "semi-annual",
			periodYearly: "yearly",
			periodCustom: "Custom",
			periodDays: "Days",
			periodDayUnit: "d",
			expireLabel: "Expires",
			daysLeftPrefix: "",
			daysLeftSuffix: " days left",
			expiredPrefix: "",
			expiredSuffix: " days ago",
			expireToday: "expires today",
			billingInfo: "Billing",
			months: "January,February,March,April,May,June,July,August,September,October,November,December",
			weekdays: "Mo,Tu,We,Th,Fr,Sa,Su",
			placeholderDate: "Select date",
			todayBtn: "Today",
			clearBtn: "Clear",
			themeColor: "Foreground",
			themeOrange: "Orange",
			themeBlue: "Blue",
			themeGreen: "Green",
			themePurple: "Purple",
			themeRed: "Red",
			themeTeal: "Teal",
			bgColor: "Background",
			bgGreen: "Deep green",
			bgBrown: "Deep brown",
			bgBlack: "Black",
			bgNavy: "Navy",
			bgGray: "Dark gray",
			daysUnit: "d",
			monitorError: "Monitoring failed",
			monitorRetry: "Retry",
			monitorUnsupported: "Monitoring unavailable: no /proc on this host (Linux only)",
			monitorAuthFailed: "Authentication failed: check user / password / key",
			monitorTimeout: "Monitoring timed out: host is not responding",
			reconnecting: "Reconnecting…",
			reconnectAll: "Reconnect all",
			openTerminal: "Open terminal",
			more: "More",
			settings: "Settings",
			mode: "Mode", modeSsh: "SSH", modeShell: "shell", modeCommand: "cmd",
			host: "Host", port: "Port", user: "User",
			name: "Name", group: "Group",
			region: "Region",
			regionPlaceholder: "Auto (e.g. HK)",
			regionAuto: "Auto-detect",
			regionSuggested: "Suggested (current host)",
			regionLoading: "Looking up…",
			regionAll: "All regions",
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
			showLineNumbers: "Line numbers",
			showLineTime: "Timestamps",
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

		function clockText(ms) {
			if (!ms) return "[--:--:--]";
			const d = new Date(ms);
			return "[" + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + ":" + String(d.getSeconds()).padStart(2, "0") + "]";
		}

		function lineHasContent(line) {
			if (!line) return false;
			for (let i = 0; i < line.length; i++) {
				const cell = line[i];
				if (cell && cell.ch && cell.ch !== " ") return true;
			}
			return false;
		}

		function flagEmoji(code) {
			const c = String(code || "").toUpperCase();
			if (!/^[A-Z]{2}$/.test(c)) return "";
			try {
				return String.fromCodePoint(...[...c].map((ch) => 0x1F1E6 + ch.charCodeAt(0) - 65));
			} catch (_e) {
				return "";
			}
		}

		const REGIONS = [
			["HK", "香港"], ["MO", "澳门"], ["TW", "台湾"], ["SG", "新加坡"], ["JP", "日本"], ["KR", "韩国"],
			["US", "美国"], ["CA", "加拿大"], ["GB", "英国"], ["DE", "德国"], ["NL", "荷兰"], ["FR", "法国"],
			["CH", "瑞士"], ["SE", "瑞典"], ["NO", "挪威"], ["FI", "芬兰"], ["DK", "丹麦"], ["PL", "波兰"],
			["CZ", "捷克"], ["AT", "奥地利"], ["BE", "比利时"], ["IE", "爱尔兰"], ["IT", "意大利"], ["ES", "西班牙"],
			["PT", "葡萄牙"], ["RU", "俄罗斯"], ["UA", "乌克兰"], ["AU", "澳大利亚"], ["NZ", "新西兰"], ["IN", "印度"],
			["VN", "越南"], ["TH", "泰国"], ["MY", "马来西亚"], ["ID", "印度尼西亚"], ["PH", "菲律宾"], ["TR", "土耳其"],
			["BR", "巴西"], ["AR", "阿根廷"], ["CL", "智利"], ["MX", "墨西哥"], ["ZA", "南非"], ["AE", "阿联酋"],
			["IL", "以色列"], ["SA", "沙特"], ["EG", "埃及"], ["NG", "尼日利亚"],
		];
		const REGION_SET = new Set(REGIONS.map((r) => r[0]));
		function regionName(code) {
			const c = String(code || "").toUpperCase();
			const hit = REGIONS.find((r) => r[0] === c);
			return hit ? hit[1] : c;
		}
		/** 从连接名/主机名里推断地区代码，如 "YT-HK" / "yt-hk.example.com" → HK、"YT香港" → HK。 */
		function regionFromName(name) {
			const s = String(name || "");
			const parts = s.split(/[-_\s.]+/);
			for (let i = parts.length - 1; i >= 0; i--) {
				const c = parts[i].toUpperCase();
				if (REGION_SET.has(c)) return c;
			}
			for (const [code, label] of REGIONS) {
				if (label && s.indexOf(label) !== -1) return code;
			}
			return "";
		}
		function flagUrl(code) {
			return FLAG_PATH + "?code=" + encodeURIComponent(String(code || "").toLowerCase());
		}
		/** 宿主路由不可用时的兜底：直接内联一个地区代码徽标，避免破图。 */
		function flagFallbackUrl(code) {
			const label = String(code || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2) || "??";
			const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 30">' +
				'<rect width="40" height="30" rx="4" fill="#2b2b2b"/>' +
				'<rect x="0.5" y="0.5" width="39" height="29" rx="3.5" fill="none" stroke="#f5a623" stroke-opacity=".55"/>' +
				'<text x="20" y="20" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="#f5a623">' + label + '</text>' +
				'</svg>';
			return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
		}
		function flagImgProps(code) {
			return {
				src: flagUrl(code),
				alt: flagEmoji(code),
				draggable: false,
				onError: (e) => {
					const el = e.currentTarget;
					el.onerror = null;
					el.src = flagFallbackUrl(code);
				},
			};
		}

		/** 行号 / 时间 gutter，user-select:none 保证选中终端文字时不会被一起复制。 */
		function gutterHtml(no, time, showNo, showTime) {
			let s = "";
			if (showNo) s += String(no).padStart(4, " ");
			if (showTime) s += (s ? " " : "") + clockText(time);
			if (!s) return "";
			return '<span class="dterm-gutter">' + escapeHtml(s + " ") + "</span>";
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
				this.lineTimes = new Array(this.rows).fill(0);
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
				const newTimes = [];
				for (let y = 0; y < rows; y++) newTimes.push(this.lineTimes && this.lineTimes[y] ? this.lineTimes[y] : 0);
				this.lineTimes = newTimes;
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
				const topTime = this.lineTimes.shift() || Date.now();
				this.scrollback.push({ text: top.map((c) => c.ch).join(""), time: topTime });
				if (this.scrollback.length > 500) this.scrollback.shift();
				this.lines.push(this.blankLine());
				this.lineTimes.push(Date.now());
			}

			putChar(ch) {
				if (!this.lineTimes[this.y]) this.lineTimes[this.y] = Date.now();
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

			linefeed() {
				if (this.y === this.rows - 1) this.scrollUp();
				else this.y++;
				this.lineTimes[this.y] = Date.now();
			}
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
					for (let y = 0; y < this.rows; y++) { this.lines[y] = this.blankLine(); this.lineTimes[y] = 0; }
				} else if (mode === 0) {
					this.eraseLine(0);
					for (let y = this.y + 1; y < this.rows; y++) { this.lines[y] = this.blankLine(); this.lineTimes[y] = 0; }
				} else if (mode === 1) {
					this.eraseLine(1);
					for (let y = 0; y < this.y; y++) { this.lines[y] = this.blankLine(); this.lineTimes[y] = 0; }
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
		const K_THEME = "dsh-term.theme.v3";
		const K_BG = "dsh-term.bg.v2";

		// 服务器监控存活区：切到别的面板（组件卸载）后仍保留监控连接与最近一次数据，
		// 切回来直接复用，卡片不再重新「连接中…」。
		const SERVERS = { recs: {}, data: {}, sig: {}, listener: null };
		function serverApply(id, patch) {
			SERVERS.data[id] = Object.assign({}, SERVERS.data[id] || {}, patch);
			if (SERVERS.listener) SERVERS.listener(Object.assign({}, SERVERS.data));
		}
		function serverForget(id) {
			delete SERVERS.recs[id];
			delete SERVERS.data[id];
			delete SERVERS.sig[id];
			if (SERVERS.listener) SERVERS.listener(Object.assign({}, SERVERS.data));
		}

		// 计费：主流币种与周期
		const CURRENCIES = [
			{ code: "CNY", symbol: "¥" }, { code: "USD", symbol: "$" }, { code: "EUR", symbol: "€" },
			{ code: "GBP", symbol: "£" }, { code: "JPY", symbol: "JP¥" }, { code: "HKD", symbol: "HK$" },
			{ code: "TWD", symbol: "NT$" }, { code: "SGD", symbol: "S$" }, { code: "KRW", symbol: "₩" },
			{ code: "AUD", symbol: "A$" }, { code: "CAD", symbol: "C$" }, { code: "INR", symbol: "₹" },
			{ code: "RUB", symbol: "₽" }, { code: "USDT", symbol: "₮" },
		];
		const PERIOD_KEYS = { monthly: "periodMonthly", quarterly: "periodQuarterly", semiannual: "periodSemiannual", yearly: "periodYearly" };

		// 主题色预设（右上角设置里切换）
		const THEMES = [
			{ id: "orange", labelKey: "themeOrange", accent: "#ff8a1f" },
			{ id: "blue", labelKey: "themeBlue", accent: "#4da3ff" },
			{ id: "green", labelKey: "themeGreen", accent: "#6fcf97" },
			{ id: "purple", labelKey: "themePurple", accent: "#b678ff" },
			{ id: "red", labelKey: "themeRed", accent: "#ff6b7a" },
			{ id: "teal", labelKey: "themeTeal", accent: "#2ec6c6" },
		];
		const THEME_IDS = THEMES.map((th) => th.id);
		function readTheme() {
			const saved = loadJSON(K_THEME, "blue");
			return THEME_IDS.indexOf(saved) !== -1 ? saved : "blue";
		}

		// 背景色预设（与前景/主题色独立）
		const BACKGROUNDS = [
			{ id: "green", labelKey: "bgGreen", panel: "#0f1712", card: "#1b2820", hover: "#213329", border: "#2a3a2f", strong: "#3a5244", divider: "#2b3a31", menu: "#18241d" },
			{ id: "brown", labelKey: "bgBrown", panel: "#14110f", card: "#2a2018", hover: "#31251b", border: "#33261c", strong: "#4a3726", divider: "#3a2c20", menu: "#241b15" },
			{ id: "black", labelKey: "bgBlack", panel: "#0b0b0b", card: "#171717", hover: "#222222", border: "#2a2a2a", strong: "#3a3a3a", divider: "#262626", menu: "#141414" },
			{ id: "navy", labelKey: "bgNavy", panel: "#0d1117", card: "#161b22", hover: "#1f2630", border: "#30363d", strong: "#3d444d", divider: "#21262d", menu: "#10151b" },
			{ id: "gray", labelKey: "bgGray", panel: "#101112", card: "#1c1d1f", hover: "#26282b", border: "#2e3033", strong: "#3d4045", divider: "#26282b", menu: "#161719" },
		];
		const BG_IDS = BACKGROUNDS.map((b) => b.id);
		function readBg() {
			const saved = loadJSON(K_BG, "black");
			return BG_IDS.indexOf(saved) !== -1 ? saved : "black";
		}
		function currencySymbol(code) {
			const c = CURRENCIES.find((x) => x.code === code);
			return c ? c.symbol : "";
		}
		function periodText(conn, t) {
			const p = conn.period || "monthly";
			if (p === "custom") {
				const n = Number(conn.periodDays);
				return (Number.isFinite(n) && n > 0 ? String(n) : "?") + t("periodDayUnit");
			}
			return t(PERIOD_KEYS[p] || "periodMonthly");
		}
		function daysUntilDate(dateStr) {
			const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || ""));
			if (!m) return null;
			const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			return Math.round((target.getTime() - today.getTime()) / 86400000);
		}
		function parseYmd(str) {
			const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || "").trim());
			if (!m) return null;
			const y = Number(m[1]);
			const mo = Number(m[2]) - 1;
			const d = Number(m[3]);
			if (mo < 0 || mo > 11 || d < 1 || d > 31) return null;
			return { y, m: mo, d };
		}
		function toYmd(y, m, d) {
			return y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
		}
		function hasBilling(conn) {
			const amount = conn.amount == null ? "" : String(conn.amount).trim();
			return Boolean(amount) || Boolean(conn.expireDate);
		}

		function blankConn() {
			return { id: "", name: "", group: "", mode: "ssh", host: "", port: "22", user: "root",
				auth: "password", password: "", keyId: "", acceptHostKey: false, shell: "bash -l", command: "",
				expireDate: "", amount: "", currency: "CNY", period: "monthly", periodDays: "", region: "" };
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

		/** 自绘日期选择器：非本月日期用浅灰显示。 */
		function DatePicker({ t, value, onChange }) {
			const today = new Date();
			const sel = parseYmd(value);
			const [open, setOpen] = useState(false);
			const [view, setView] = useState(() => (sel ? { y: sel.y, m: sel.m } : { y: today.getFullYear(), m: today.getMonth() }));
			const [pos, setPos] = useState(null);
			const wrapRef = useRef(null);
			const btnRef = useRef(null);

			useEffect(() => {
				if (!open) return undefined;
				const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
				document.addEventListener("mousedown", onDoc);
				return () => document.removeEventListener("mousedown", onDoc);
			}, [open]);

			const months = String(t("months") || "").split(",");
			const weekdays = String(t("weekdays") || "").split(",");
			const first = new Date(view.y, view.m, 1);
			const startDow = (first.getDay() + 6) % 7; // 周一为一周起点
			const start = new Date(view.y, view.m, 1 - startDow);
			const cells = [];
			for (let i = 0; i < 42; i++) {
				const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
				const val = toYmd(d.getFullYear(), d.getMonth(), d.getDate());
				cells.push({
					val,
					day: d.getDate(),
					out: d.getMonth() !== view.m,
					isToday: d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate(),
					isSel: val === value,
				});
			}

			const shift = (delta) => setView((v) => {
				const total = v.y * 12 + v.m + delta;
				return { y: Math.floor(total / 12), m: ((total % 12) + 12) % 12 };
			});

			const toggle = () => {
				if (!open) {
					const base = sel || { y: today.getFullYear(), m: today.getMonth() };
					setView({ y: base.y, m: base.m });
					const btn = btnRef.current;
					const r = btn ? btn.getBoundingClientRect() : null;
					if (r && (r.width || r.height)) {
						const calW = 300;
						const calH = 352;
						let left = Math.min(r.left, window.innerWidth - calW - 12);
						if (left < 12) left = 12;
						let top = r.bottom + 8;
						if (top + calH > window.innerHeight - 12) top = Math.max(12, r.top - calH - 8);
						setPos({ left, top });
					} else {
						setPos({ left: 20, top: 20 });
					}
				}
				setOpen(!open);
			};

			return h(
				"div",
				{ className: "dterm-date", ref: wrapRef },
				h(
					"button",
					{ type: "button", ref: btnRef, className: "dterm-date-btn" + (open ? " dterm-date-open" : ""), onClick: toggle },
					h("span", { className: value ? "dterm-date-value" : "dterm-date-ph" }, value || t("placeholderDate")),
					h("span", { className: "dterm-date-ico", "aria-hidden": "true" }, "▾")
				),
				open
					? h(
						"div",
						{ className: "dterm-cal", style: pos ? { left: pos.left + "px", top: pos.top + "px" } : null },
						h(
							"div",
							{ className: "dterm-cal-head" },
							h("button", { type: "button", className: "dterm-cal-nav", onClick: () => shift(-1), "aria-label": "prev" }, "‹"),
							h("span", { className: "dterm-cal-title" }, view.y + " " + (months[view.m] || "")),
							h("button", { type: "button", className: "dterm-cal-nav", onClick: () => shift(1), "aria-label": "next" }, "›")
						),
						h("div", { className: "dterm-cal-week" }, weekdays.map((w, i) => h("span", { key: i }, w))),
						h(
							"div",
							{ className: "dterm-cal-grid" },
							cells.map((c, i) =>
								h(
									"button",
									{
										key: i,
										type: "button",
										className: "dterm-cal-day" + (c.out ? " dterm-cal-out" : "") + (c.isToday ? " dterm-cal-today" : "") + (c.isSel ? " dterm-cal-sel" : ""),
										onClick: () => { onChange(c.val); setOpen(false); },
									},
									c.day
								)
							)
						),
						h(
							"div",
							{ className: "dterm-cal-foot" },
							h("button", { type: "button", className: "dterm-cal-todaybtn", onClick: () => { onChange(toYmd(today.getFullYear(), today.getMonth(), today.getDate())); setOpen(false); } }, t("todayBtn")),
							h("button", { type: "button", className: "dterm-cal-clearbtn", onClick: () => { onChange(""); setOpen(false); } }, t("clearBtn"))
						)
					)
					: null
			);
		}

		function RegionPicker({ t, value, host, name, onChange }) {
			const [open, setOpen] = useState(false);
			const [suggested, setSuggested] = useState([]);
			const [loading, setLoading] = useState(false);
			const wrapRef = useRef(null);

			useEffect(() => {
				if (!open) return undefined;
				const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
				document.addEventListener("mousedown", onDoc);
				return () => document.removeEventListener("mousedown", onDoc);
			}, [open]);

			function buildSuggestions() {
				const list = [];
				const saved = String(value || "").toUpperCase();
				if (REGION_SET.has(saved)) list.push(saved);
				const hint = regionFromName(name || "") || regionFromName(host || "");
				if (hint && list.indexOf(hint) === -1) list.push(hint);
				const addCommon = () => {
					for (const code of ["HK", "JP", "SG", "US"]) {
						if (list.indexOf(code) === -1 && list.length < 4) list.push(code);
					}
				};
				// 已有连接（已存地区 / 名称 / 主机名能看出地区）：用已有信息推荐，不再查 IP
				if (list.length) { addCommon(); setSuggested(list); setLoading(false); return; }
				// 新连接但有 IP/域名：按绑定 IP 查询
				const h = String(host || "").trim();
				if (!h || typeof fetch !== "function") { addCommon(); setSuggested(list); return; }
				setLoading(true);
				const base = (typeof window !== "undefined" && window.__DSH_TRANSPORT__ && window.__DSH_TRANSPORT__.streamBaseUrl) || (typeof location !== "undefined" ? location.origin : "");
				try {
					fetch(base + "/api/dsh-term/geo?host=" + encodeURIComponent(h))
						.then((r) => r.json())
						.then((geo) => {
							if (geo && geo.countryCode) {
								const c = String(geo.countryCode).toUpperCase();
								if (REGION_SET.has(c)) list.push(c);
							}
							addCommon();
							setSuggested(list);
						})
						.catch(() => { addCommon(); setSuggested(list); })
						.then(() => setLoading(false));
				} catch (_e) {
					addCommon();
					setSuggested(list);
					setLoading(false);
				}
			}

			function toggle() {
				if (!open) buildSuggestions();
				setOpen(!open);
			}

			function pick(code) { setOpen(false); onChange(code); }

			const all = REGIONS.filter(([code]) => suggested.indexOf(code) === -1);
			return h("div", { className: "dterm-region", ref: wrapRef },
				h("button", { type: "button", className: "dterm-region-btn", onClick: (e) => { e.stopPropagation(); toggle(); } },
					h("span", { className: value ? "dterm-region-value" : "dterm-region-ph" }, value ? regionName(value) + " (" + value + ")" : t("regionPlaceholder")),
					h("span", { className: "dterm-region-ico" }, "▾")
				),
				open ? h("div", { className: "dterm-region-pop" },
					h("button", { type: "button", className: "dterm-region-item" + (value ? "" : " is-active"), onClick: (e) => { e.stopPropagation(); e.preventDefault(); pick(""); } }, t("regionAuto")),
					loading ? h("div", { className: "dterm-region-sec" }, t("regionLoading")) : null,
					!loading && suggested.length ? h("div", { className: "dterm-region-sec" }, t("regionSuggested")) : null,
					suggested.map((code) => h("button", { key: "rec-" + code, type: "button", className: "dterm-region-item" + (value === code ? " is-active" : ""), onClick: (e) => { e.stopPropagation(); e.preventDefault(); pick(code); } },
						h("img", Object.assign({ className: "dterm-flag-sm" }, flagImgProps(code))),
						h("span", null, regionName(code) + " (" + code + ")")
					)),
					h("div", { className: "dterm-region-sec" }, t("regionAll")),
					all.map(([code, label]) => h("button", { key: code, type: "button", className: "dterm-region-item" + (value === code ? " is-active" : ""), onClick: (e) => { e.stopPropagation(); e.preventDefault(); pick(code); } },
						h("img", Object.assign({ className: "dterm-flag-sm" }, flagImgProps(code))),
						h("span", null, label + " (" + code + ")")
					))
				) : null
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
						h("button", { key: "c", type: "button", className: "dterm-btn", onClick: onCancel }, t("cancel")),
						h("button", { key: "s", type: "button", className: "dterm-btn dterm-btn-primary", onClick: save }, t("save")),
					] },
				h(Field, { label: t("name") }, h("input", { className: "dterm-input", value: form.name, onChange: (e) => setField("name", e.target.value) })),
				h("div", { className: "dterm-field" },
					h("span", { className: "dterm-field-label" }, t("region")),
					h(RegionPicker, { t, value: form.region || "", host: form.host, name: form.name, onChange: (v) => setField("region", v) })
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
				form.mode === "ssh" ? h("div", { className: "dterm-billform" },
					h("div", { className: "dterm-billform-head" }, t("billingInfo")),
					h("div", { className: "dterm-row" },
						h(Field, { label: t("expireDate") }, h(DatePicker, { t, value: form.expireDate || "", onChange: (v) => setField("expireDate", v) }))
					),
					h("div", { className: "dterm-row" },
						h(Field, { label: t("amount") }, h("input", { className: "dterm-input", value: form.amount || "", inputMode: "decimal", placeholder: "0.00", onChange: (e) => setField("amount", e.target.value) })),
						h(Field, { label: t("currency") },
							h("select", { className: "dterm-select", value: form.currency || "CNY", onChange: (e) => setField("currency", e.target.value) },
								CURRENCIES.map((c) => h("option", { key: c.code, value: c.code }, c.symbol + " " + c.code))
							)
						),
						h(Field, { label: t("period") },
							h("select", { className: "dterm-select", value: form.period || "monthly", onChange: (e) => setField("period", e.target.value) },
								h("option", { value: "monthly" }, t("periodMonthly")),
								h("option", { value: "quarterly" }, t("periodQuarterly")),
								h("option", { value: "semiannual" }, t("periodSemiannual")),
								h("option", { value: "yearly" }, t("periodYearly")),
								h("option", { value: "custom" }, t("periodCustom"))
							)
						)
					),
					form.period === "custom" ? h("div", { className: "dterm-row" },
						h(Field, { label: t("periodDays") }, h("input", { className: "dterm-input", value: form.periodDays || "", inputMode: "numeric", placeholder: "30", onChange: (e) => setField("periodDays", e.target.value) }))
					) : null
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

		function TabView({ t, tabId, conn, keys, encoding, active, cmd, onStatus, lineNumbers, lineTime }) {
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
				const showNo = !!lineNumbers;
				const showTime = !!lineTime;
				if (scrollRef.current) {
					if (!showNo && !showTime) {
						scrollRef.current.textContent = term.scrollback.map((l) => (l && l.text !== undefined ? l.text : l)).join("\n");
					} else {
						const sb = [];
						for (let i = 0; i < term.scrollback.length; i++) {
							const l = term.scrollback[i];
							const text = l && l.text !== undefined ? l.text : l;
							const time = l && l.time ? l.time : 0;
							const g = (text.trim().length > 0 || time > 0) ? gutterHtml(i + 1, time, showNo, showTime) : "";
							sb.push('<div class="dterm-line">' + g + '<span class="dterm-sb-text">' + escapeHtml(text) + "</span></div>");
						}
						scrollRef.current.innerHTML = sb.join("");
					}
				}
				if (gridRef.current) {
					const parts = [];
					const sbLen = term.scrollback.length;
					for (let y = 0; y < term.rows; y++) {
						const used = lineHasContent(term.lines[y]) || term.lineTimes[y] > 0;
						const g = used ? gutterHtml(sbLen + y + 1, term.lineTimes[y], showNo, showTime) : "";
						parts.push('<div class="dterm-line">' + g + term.lineHtml(term.lines[y], y) + "</div>");
					}
					gridRef.current.innerHTML = parts.join("");
				}
				if (screenRef.current) screenRef.current.scrollTop = screenRef.current.scrollHeight;
			}

			useEffect(() => { renderTerm(); }, [lineNumbers, lineTime]);

			function focusInput() {
				if (!active || !inputRef.current) return;
				const sel = typeof window !== "undefined" && window.getSelection ? window.getSelection() : null;
				if (sel && sel.toString().length > 0) return;
				inputRef.current.focus();
			}

			function forceFocus() {
				if (active && inputRef.current) inputRef.current.focus();
			}

			function copySelection() {
				const sel = typeof window !== "undefined" && window.getSelection ? window.getSelection() : null;
				const text = sel ? sel.toString() : "";
				if (!text) { forceFocus(); return; }
				try {
					if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(forceFocus, forceFocus);
					else forceFocus();
				} catch (_e) { forceFocus(); }
			}

			function pasteClipboard() {
				try {
					if (navigator.clipboard && navigator.clipboard.readText) {
						navigator.clipboard.readText().then((t) => { if (t) sendInput(t); forceFocus(); }, forceFocus);
					} else {
						forceFocus();
					}
				} catch (_e) { forceFocus(); }
			}

			// Ctrl+Insert 复制选区、Shift+Insert 粘贴：即使焦点不在隐藏输入框也能用
			useEffect(() => {
				if (!active) return undefined;
				const onKey = (e) => {
					if (e.ctrlKey && e.key === "Insert") { e.preventDefault(); copySelection(); }
					else if (e.shiftKey && e.key === "Insert") { e.preventDefault(); pasteClipboard(); }
				};
				document.addEventListener("keydown", onKey, true);
				return () => document.removeEventListener("keydown", onKey, true);
			}, [active]);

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
				if (cmd.action === "disconnect") { disconnect(); focusInput(); }
				else if (cmd.action === "reconnect") { reconnect(); focusInput(); }
				else if (cmd.action === "focus") focusInput();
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
		 * 连接管理：服务器列表（ShellSFTP 风格）
		 * ------------------------------------------------------------------ */

		const SERVER_TAB_ID = "dsh-term-server-tab";

		/** 无论之前保存过什么，第一个标签页永远是固定的「服务器」。 */
		function seedTabs(raw) {
			const rest = Array.isArray(raw)
				? raw.filter((tab) => tab && tab.id && tab.id !== SERVER_TAB_ID && tab.kind !== "servers")
				: [];
			return [{ id: SERVER_TAB_ID, kind: "servers", connId: null, pinned: true, encoding: "utf-8" }].concat(rest);
		}

		function fmtPercent(v) {
			if (v == null || !isFinite(v)) return "—";
			return (Math.round(v * 10) / 10).toFixed(1) + "%";
		}

		function fmtRate(v) {
			if (v == null || !isFinite(v)) return "—";
			const units = ["B/s", "KB/s", "MB/s", "GB/s"];
			let n = Math.max(0, v);
			let i = 0;
			while (n >= 1024 && i < units.length - 1) { n /= 1024; i += 1; }
			return (i === 0 ? String(Math.round(n)) : n.toFixed(1)) + " " + units[i];
		}

		/** 容量：>=1TB 用 TB，>=1GB 用 GB，低于 1GB 用 MB，低于 1MB 用 KB。 */
		function fmtSize(bytes) {
			if (bytes == null || !isFinite(bytes) || bytes < 0) return "—";
			if (bytes === 0) return "0MB";
			if (bytes >= 1099511627776) {
				const tb = bytes / 1099511627776;
				const v = tb >= 100 ? Math.round(tb) : Math.round(tb * 10) / 10;
				return String(v) + "TB";
			}
			if (bytes >= 1073741824) {
				const gb = bytes / 1073741824;
				const v = gb >= 100 ? Math.round(gb) : Math.round(gb * 10) / 10;
				return String(v) + "GB";
			}
			const mb = bytes / 1048576;
			if (mb >= 1) return Math.round(mb) + "MB";
			return Math.round(bytes / 1024) + "KB";
		}

		/** uname -m 归一化：aarch64 → arm64，amd64 → x86_64。 */
		function archName(value) {
			const s = String(value || "").trim();
			if (!s) return "—";
			if (/^(aarch64|arm64)$/i.test(s)) return "arm64";
			if (/^(x86_64|amd64)$/i.test(s)) return "x86_64";
			if (/^armv[5-8]/i.test(s)) return "arm";
			return s;
		}

		function fmtUptime(seconds, t) {
			if (!seconds || !isFinite(seconds)) return "—";
			const total = Math.floor(seconds);
			const days = Math.floor(total / 86400);
			const hh = String(Math.floor((total % 86400) / 3600)).padStart(2, "0");
			const mm = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
			return (days > 0 ? days + t("daysUnit") + " " : "") + hh + ":" + mm;
		}

		function fmtLoad(v) {
			if (v == null || !isFinite(v)) return "—";
			return v.toFixed(2);
		}

		function fmtCount(v) {
			if (v == null || !isFinite(v)) return "—";
			return String(Math.round(v));
		}

		function ClockGlyph({ size }) {
			const edge = size || 14;
			return h(
				"svg",
				{ viewBox: "0 0 24 24", width: edge, height: edge, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", focusable: "false" },
				h("circle", { cx: 12, cy: 12, r: 9 }),
				h("path", { d: "M12 7.5 V12 L15 14" })
			);
		}

		function ServerGlyph({ size }) {
			const edge = size || 16;
			return h(
				"svg",
				{ viewBox: "0 0 24 24", width: edge, height: edge, fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", focusable: "false" },
				h("rect", { x: 3, y: 4, width: 18, height: 7, rx: 2 }),
				h("rect", { x: 3, y: 13, width: 18, height: 7, rx: 2 }),
				h("line", { x1: 6.5, y1: 7.5, x2: 8, y2: 7.5 }),
				h("line", { x1: 6.5, y1: 16.5, x2: 8, y2: 16.5 })
			);
		}

		function GearGlyph({ size }) {
			const edge = size || 18;
			return h(
				"svg",
				{ viewBox: "0 0 24 24", width: edge, height: edge, fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", focusable: "false" },
				h("circle", { cx: 12, cy: 12, r: 3 }),
				h("path", { d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" })
			);
		}

		/** 3/4 圆环仪表（深色卡片 + 主题色，参考 ShellSFTP 的资源环）。 */
		function Gauge({ label, value, sub }) {
			const R = 26;
			const C = 2 * Math.PI * R;
			const arc = C * 0.75;
			const pct = value == null || !isFinite(value) ? 0 : Math.max(0, Math.min(100, value));
			const on = (arc * pct) / 100;
			const danger = value != null && isFinite(value) && value >= 80;
			const valueClass = "dterm-gauge-value" + (danger ? " is-danger" : "");
			return h(
				"div",
				{ className: "dterm-gauge-block" },
				h(
					"div",
					{ className: "dterm-gauge" },
					h(
						"svg",
						{ viewBox: "0 0 72 72", "aria-hidden": "true" },
						h("circle", { cx: 36, cy: 36, r: R, className: "dterm-gauge-track", strokeDasharray: arc + " " + C, transform: "rotate(135 36 36)" }),
						h("circle", { cx: 36, cy: 36, r: R, className: valueClass, strokeDasharray: on + " " + C, transform: "rotate(135 36 36)" })
					),
					h("span", { className: "dterm-gauge-text" }, fmtPercent(value))
				),
				h("span", { className: "dterm-gauge-label" }, label),
				sub ? h("span", { className: "dterm-gauge-sub" }, sub) : null
			);
		}

		function ServerStat({ label, value }) {
			return h("div", { className: "dterm-srv-stat" }, h("span", { className: "dterm-srv-stat-label" }, label), h("b", null, value));
		}

		/** 卡片底部的到期 / 金额行；临近到期时「剩余 X 天」用醒目色。 */
		function BillingLine({ t, conn }) {
			if (!hasBilling(conn)) return null;
			const amount = conn.amount == null ? "" : String(conn.amount).trim();
			const days = conn.expireDate ? daysUntilDate(conn.expireDate) : null;
			const items = [];
			if (amount) {
				items.push(h("span", { key: "amt", className: "dterm-bill-amt" }, currencySymbol(conn.currency) + amount + " / " + periodText(conn, t)));
			}
			if (days != null) {
				let tag;
				if (days < 0) tag = h("span", { className: "dterm-bill-tag dterm-bill-danger" }, t("expiredPrefix") + (-days) + t("expiredSuffix"));
				else if (days === 0) tag = h("span", { className: "dterm-bill-tag dterm-bill-danger" }, t("expireToday"));
				else tag = h("span", { className: "dterm-bill-tag " + (days <= 7 ? "dterm-bill-warn" : "") }, t("daysLeftPrefix") + days + t("daysLeftSuffix"));
				items.push(h("span", { key: "exp", className: "dterm-bill-exp" }, t("expireLabel") + " " + conn.expireDate + " · ", tag));
			}
			return h("div", { className: "dterm-srv-billing" }, items);
		}

		function ServerCard({ t, conn, mon, onOpen, onMenu, onRetry, dragging, dragOver, onDragStart, onDragOver, onDrop, onDragEnd }) {
			const phase = mon ? mon.phase : "idle";
			const data = mon && mon.data;
			const live = phase === "ready" && !!data;
			const target = (conn.user ? conn.user + "@" : "") + (conn.host || "") + (conn.port && String(conn.port) !== "22" ? ":" + conn.port : "");
			const compact = conn.mode !== "ssh" || phase !== "ready" || !data;
			const statusLabel =
				phase === "error" ? t("monitorError")
					: phase === "connecting" ? t("statusConnecting")
						: phase === "reconnecting" ? t("reconnecting")
							: conn.mode === "shell" ? t("modeShell")
								: conn.mode === "command" ? t("modeCommand")
									: t("statusIdle");
			const subLine =
				phase === "error" ? (mon && mon.error ? mon.error : t("monitorError"))
					: conn.mode === "shell" ? (conn.shell || "bash -l")
						: conn.mode === "command" ? (conn.command || "")
							: target;
			const geo = mon && mon.geo;
			const manualRegion = String(conn.region || "").toUpperCase();
			const nameRegion = regionFromName(conn.name || "") || regionFromName(conn.host || "");
			const flagCode = manualRegion || nameRegion || ((geo && geo.countryCode) || "");
			const flagTitle = manualRegion || nameRegion
				? regionName(manualRegion || nameRegion)
				: geo ? String(geo.country || geo.countryCode || "") + (geo.ip ? " · " + geo.ip : "") : "";
			const cpuArch = live ? archName(data.arch) : "—";
			const memSub = live && data.memTotal ? fmtSize(data.memUsed) + "/" + fmtSize(data.memTotal) : "—";
			const diskSub = live && data.diskTotal ? fmtSize(data.diskUsed) + "/" + fmtSize(data.diskTotal) : "—";

			return h(
				"div",
				{
					className: "dterm-srv-card" + (compact ? " dterm-srv-card-compact" : "") + (dragging ? " dterm-srv-dragging" : "") + (dragOver ? " dterm-srv-drop" : ""),
					role: "button",
					tabIndex: 0,
					draggable: true,
					"aria-label": conn.name || conn.host || "server",
					onClick: () => onOpen(),
					onKeyDown: (e) => { if (e.target !== e.currentTarget) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } },
					onDragStart: (e) => { try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", conn.id); } catch (_e) { /* ignore */ } if (onDragStart) onDragStart(conn.id); },
					onDragOver: (e) => { if (onDragOver) onDragOver(e, conn.id); },
					onDrop: (e) => { e.preventDefault(); if (onDrop) onDrop(conn.id); },
					onDragEnd: () => { if (onDragEnd) onDragEnd(); },
				},
				h(
					"div",
					{ className: "dterm-srv-top" },
					flagCode && /^[A-Z]{2}$/.test(flagCode)
						? h("img", Object.assign({ className: "dterm-flag", title: flagTitle }, flagImgProps(flagCode)))
						: null,
					h("span", { className: "dterm-srv-name" }, conn.name || conn.host || "—"),
					h("span", { className: "dterm-srv-chev" }, "›"),
					compact
						? h("span", { className: "dterm-srv-state" }, statusLabel)
						: h("span", { className: "dterm-srv-uptime" }, h(ClockGlyph, { size: 14 }), live ? fmtUptime(data.uptime, t) : t("statusConnecting")),
					phase === "error" ? h("button", { type: "button", className: "dterm-srv-retry", onClick: (e) => { e.stopPropagation(); onRetry(); } }, t("monitorRetry")) : null
				),
				compact
					? h("div", { className: phase === "error" ? "dterm-srv-err" : "dterm-srv-sub" }, subLine)
					: h(
						"div",
						{ className: "dterm-srv-body" },
						h(Gauge, { label: t("cpu"), value: live ? data.cpu : null, sub: cpuArch }),
						h(Gauge, { label: t("mem"), value: live ? data.mem : null, sub: memSub }),
						h(Gauge, { label: t("disk"), value: live ? data.diskUse : null, sub: diskSub }),
						h(
							"div",
							{ className: "dterm-srv-stats" },
							h(ServerStat, { label: "↓", value: live ? fmtRate(data.netRx) : "—" }),
							h(ServerStat, { label: "↑", value: live ? fmtRate(data.netTx) : "—" }),
							h(ServerStat, { label: t("read"), value: live ? fmtRate(data.diskRead) : "—" }),
							h(ServerStat, { label: t("write"), value: live ? fmtRate(data.diskWrite) : "—" })
						)
					),
				!compact ? h("div", { className: "dterm-srv-foot" }, target + (live && data.osName ? " · " + data.osName : "")) : null,
				h(BillingLine, { t, conn }),
				h("button", { type: "button", className: "dterm-srv-more", title: t("more"), "aria-label": t("more"), onClick: (e) => { e.stopPropagation(); onMenu(e); } }, "⋯")
			);
		}

		const CARD_MIN_W = 400;
		const CARD_EXPAND_W = 500;
		const CARD_GAP = 14;

		function ServersView({ t, connections, monitors, onOpen, onNew, onMenu, onRetry, onDragStart, onDragOver, onDrop, onDragEnd, draggingId, dragOverId }) {
			const gridRef = useRef(null);
			const [cardLayout, setCardLayout] = useState({ cols: 1, cardW: 0 });
			useEffect(() => {
				const el = gridRef.current;
				if (!el) return undefined;
				const measure = () => {
					const w = el.clientWidth;
					if (!w) return;
					const cols = Math.max(1, Math.floor((w + CARD_GAP) / (CARD_MIN_W + CARD_GAP)));
					const cardW = (w - (cols - 1) * CARD_GAP) / cols;
					setCardLayout((prev) => (prev.cols === cols && Math.abs(prev.cardW - cardW) < 0.5 ? prev : { cols, cardW }));
				};
				measure();
				if (typeof ResizeObserver !== "undefined") {
					const ro = new ResizeObserver(measure);
					ro.observe(el);
					return () => ro.disconnect();
				}
				window.addEventListener("resize", measure);
				return () => window.removeEventListener("resize", measure);
			}, [connections.length]);
			const infoMode = cardLayout.cardW < CARD_MIN_W ? "below" : cardLayout.cardW < CARD_EXPAND_W ? "one" : "two";
			if (!connections.length) {
				return h(
					"div",
					{ className: "dterm-servers" },
					h(
						"div",
						{ className: "dterm-servers-empty" },
						h("span", { className: "dterm-servers-empty-icon" }, h(ServerGlyph, { size: 46 })),
						h("div", { className: "dterm-servers-empty-title" }, t("noConnections")),
						h("div", { className: "dterm-servers-empty-sub" }, t("serversHint")),
						h("button", { type: "button", className: "dterm-btn dterm-btn-primary", onClick: onNew }, t("newConn"))
					)
				);
			}
			return h(
				"div",
				{ className: "dterm-servers" },
				h(
					"div",
					{ className: "dterm-servers-scroll" },
					h("div", { className: "dterm-servers-hint" }, t("serversHint")),
					h(
						"div",
						{
							className: "dterm-servers-grid",
							ref: gridRef,
							"data-info": infoMode,
							style: { gridTemplateColumns: "repeat(" + cardLayout.cols + ", minmax(0, 1fr))" },
						},
						connections.map((conn) =>
							h(ServerCard, {
								key: conn.id,
								t,
								conn,
								mon: monitors[conn.id],
								onOpen: () => onOpen(conn.id),
								onMenu: (e) => onMenu(e, conn.id),
								onRetry: () => onRetry(conn.id),
								dragging: draggingId === conn.id,
								dragOver: dragOverId === conn.id,
								onDragStart,
								onDragOver,
								onDrop,
								onDragEnd,
							})
						)
					),
					h("div", { className: "dterm-servers-note" }, t("hint"))
				),
				h("button", { type: "button", className: "dterm-fab", title: t("newConn"), "aria-label": t("newConn"), onClick: onNew }, "+")
			);
		}

		/* ------------------------------------------------------------------ *
		 * 标签管理面板
		 * ------------------------------------------------------------------ */

		function TermPanel({ t }) {
			const [connections, setConnections] = useState(() => loadJSON(K_CONN, []));
			const [keys, setKeys] = useState(() => loadJSON(K_KEY, []));
			const [tabs, setTabs] = useState(() => seedTabs(loadJSON(K_TABS, [])));
			const [activeTabId, setActiveTabId] = useState(() => {
				const list = seedTabs(loadJSON(K_TABS, []));
				const saved = loadJSON(K_ACTIVE, "");
				return list.some((tab) => tab.id === saved) ? saved : SERVER_TAB_ID;
			});
			const [statusMap, setStatusMap] = useState({});
			const [monitors, setMonitors] = useState(() => Object.assign({}, SERVERS.data));
			const [theme, setTheme] = useState(readTheme);
			const [bg, setBg] = useState(readBg);
			const [draggingId, setDraggingId] = useState(null);
			const [dragOverId, setDragOverId] = useState(null);
			const dragIdRef = useRef(null);
			const suppressClickRef = useRef(false);
			const [connModal, setConnModal] = useState(false);
			const [editingId, setEditingId] = useState(null);
			const [keyModal, setKeyModal] = useState(false);
			const [tabMenu, setTabMenu] = useState(null);
			const [cardMenu, setCardMenu] = useState(null);
			const [settingsMenu, setSettingsMenu] = useState(null);
			const [tabCmd, setTabCmd] = useState(null);
			const [deleteTarget, setDeleteTarget] = useState(null);

			const keysRef = useRef(keys);
			keysRef.current = keys;

			// 持久化标签列表 + 当前标签（跨面板切换/重启恢复）
			useEffect(() => {
				saveJSON(K_TABS, tabs);
				saveJSON(K_ACTIVE, activeTabId);
			}, [tabs, activeTabId]);

			const groupNames = [...new Set(connections.map((c) => (c.group || "").trim()).filter(Boolean))].sort();

			/* ---- 服务器监控：每个 SSH 连接一条独立 WebSocket，断开自动退避重连 ---- */

			const keySig = keys.map((k) => k.id + ":" + (k.content || "").length).join(",");
			const connSig = (conn) =>
				[conn.mode, conn.host, conn.port, conn.user, conn.auth, conn.password, conn.keyId, conn.acceptHostKey ? 1 : 0, keySig].join("~");
			const monitorSig = connections.map((c) => c.id + ":" + connSig(c)).join("|");

			// 复用存活区里的监控；只重建新增/参数变化的那几条连接，
			// 并且组件卸载（切到别的面板）时不关闭监控，回来直接沿用。
			useEffect(() => {
				SERVERS.listener = (data) => setMonitors(data);
				setMonitors(Object.assign({}, SERVERS.data));
				const wanted = {};
				for (const conn of connections) if (conn.mode === "ssh") wanted[conn.id] = conn;
				for (const id of Object.keys(SERVERS.recs)) {
					const conn = wanted[id];
					if (!conn || SERVERS.sig[id] !== connSig(conn)) stopMonitor(id);
				}
				for (const id of Object.keys(wanted)) {
					const conn = wanted[id];
					const sig = connSig(conn);
					if (SERVERS.recs[id] && SERVERS.sig[id] === sig) continue;
					SERVERS.sig[id] = sig;
					startMonitor(conn);
				}
				for (const id of Object.keys(SERVERS.sig)) {
					if (!wanted[id]) delete SERVERS.sig[id];
				}
				return () => { SERVERS.listener = null; };
			}, [monitorSig]);

			function monitorSpec(conn) {
				const spec = { mode: "ssh", host: conn.host, port: conn.port, user: conn.user, acceptHostKey: !!conn.acceptHostKey };
				if (conn.auth === "password") spec.password = conn.password || "";
				else if (conn.auth === "key") {
					const key = keysRef.current.find((k) => k.id === conn.keyId);
					spec.privateKey = key ? key.content : "";
				}
				return spec;
			}

			function patchMonitor(connId, patch) {
				serverApply(connId, patch);
			}

			function stopMonitor(connId) {
				const rec = SERVERS.recs[connId];
				if (!rec) return;
				delete SERVERS.recs[connId];
				if (rec.timer) { clearTimeout(rec.timer); rec.timer = null; }
				if (rec.retryTimer) { clearTimeout(rec.retryTimer); rec.retryTimer = null; }
				const ws = rec.ws;
				rec.ws = null;
				if (ws) {
					ws.onopen = null;
					ws.onmessage = null;
					ws.onclose = null;
					ws.onerror = null;
					try { ws.close(); } catch (_e) { /* ignore */ }
				}
				serverApply(connId, { phase: "idle", error: "", code: "" });
			}

			function monitorMessage(msg) {
				if (msg.code === "unsupported") return t("monitorUnsupported");
				if (msg.code === "auth") return t("monitorAuthFailed");
				if (msg.code === "timeout") return t("monitorTimeout");
				return String(msg.message || t("monitorError"));
			}

			// 监控连接：从没连上过就失败 → 停在错误卡片等手动重试；
			// 成功连上过又断开 → 自动重连一次，重连成功后再武装一次，失败则停止。
			function startMonitor(conn) {
				if (!conn || conn.mode !== "ssh" || SERVERS.recs[conn.id]) return;
				const rec = { ws: null, timer: null, retryTimer: null, hadReady: false, retried: false };
				SERVERS.recs[conn.id] = rec;
				patchMonitor(conn.id, { phase: "connecting", error: "", code: "" });

				const disposeSocket = () => {
					if (rec.timer) { clearTimeout(rec.timer); rec.timer = null; }
					const ws = rec.ws;
					rec.ws = null;
					if (ws) {
						ws.onopen = null;
						ws.onmessage = null;
						ws.onclose = null;
						ws.onerror = null;
						try { ws.close(); } catch (_e) { /* ignore */ }
					}
				};

				const fail = (message, code) => {
					if (SERVERS.recs[conn.id] !== rec) return;
					disposeSocket();
					if (rec.hadReady && !rec.retried) {
						// 之前成功连上过：只自动重连一次
						rec.retried = true;
						rec.hadReady = false;
						patchMonitor(conn.id, { phase: "reconnecting", error: "", code: "" });
						if (rec.retryTimer) clearTimeout(rec.retryTimer);
						rec.retryTimer = setTimeout(() => {
							rec.retryTimer = null;
							if (SERVERS.recs[conn.id] !== rec) return;
							open();
						}, 1200);
						return;
					}
					patchMonitor(conn.id, { phase: "error", error: String(message || t("monitorError")), code: code || "" });
				};

				const open = () => {
					if (SERVERS.recs[conn.id] !== rec) return;
					const origin = (typeof window !== "undefined" && window.__DSH_TRANSPORT__ && window.__DSH_TRANSPORT__.streamBaseUrl) || location.origin;
					let ws;
					try {
						ws = new WebSocket(origin.replace(/^http/, "ws") + MONITOR_PATH);
					} catch (err) {
						fail(String((err && err.message) || err));
						return;
					}
					rec.ws = ws;
					// 第一帧监控数据迟迟不来就判超时，卡片不会一直停在“连接中”
					rec.timer = setTimeout(() => {
						if (SERVERS.recs[conn.id] !== rec) return;
						fail(t("monitorTimeout"), "timeout");
					}, 10000);
					ws.onopen = () => {
						if (SERVERS.recs[conn.id] !== rec) return;
						ws.send(JSON.stringify(Object.assign({ type: "connect", interval: 3000 }, monitorSpec(conn))));
					};
					ws.onmessage = (evt) => {
						if (SERVERS.recs[conn.id] !== rec || typeof evt.data !== "string") return;
						let msg;
						try { msg = JSON.parse(evt.data); } catch (_e) { return; }
						if (msg.type === "metrics") {
							// 连接成功一次，重新武装“断开后自动重连一次”
							rec.hadReady = true;
							rec.retried = false;
							if (rec.timer) { clearTimeout(rec.timer); rec.timer = null; }
							patchMonitor(conn.id, { phase: "ready", data: msg.data, error: "", code: "", at: Date.now() });
						} else if (msg.type === "error") {
							fail(monitorMessage(msg), msg.code);
						} else if (msg.type === "geo") {
							patchMonitor(conn.id, { geo: msg.data });
						} else if (msg.type === "ready" || msg.type === "connecting") {
							patchMonitor(conn.id, { phase: rec.retried ? "reconnecting" : "connecting" });
						}
					};
					ws.onclose = () => {
						if (SERVERS.recs[conn.id] !== rec) return;
						rec.ws = null;
						fail(t("disconnected"));
					};
					ws.onerror = () => { /* onclose 统一处理 */ };
				};

				open();
			}

			function restartMonitor(connId) {
				const conn = connections.find((c) => c.id === connId);
				if (!conn || conn.mode !== "ssh") return;
				stopMonitor(connId);
				startMonitor(conn);
			}

			function restartAllMonitors() {
				for (const id of Object.keys(SERVERS.recs)) stopMonitor(id);
				connections.filter((c) => c.mode === "ssh").forEach((conn) => startMonitor(conn));
			}

			/* ---- 标签页 ---- */

			function openTab(connId) {
				if (!connId) return;
				const existing = tabs.find((tab) => tab.connId === connId);
				if (existing) { setActiveTabId(existing.id); return; }
				const tab = { id: uid(), connId, encoding: "utf-8", kind: "terminal" };
				setTabs((prev) => prev.concat([tab]));
				setActiveTabId(tab.id);
			}

			/* ---- 卡片拖动排序 ---- */

			function moveConnection(fromId, toId) {
				const fromIdx = connections.findIndex((c) => c.id === fromId);
				const toIdx = connections.findIndex((c) => c.id === toId);
				if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return;
				const next = connections.slice();
				const [item] = next.splice(fromIdx, 1);
				next.splice(toIdx, 0, item);
				saveJSON(K_CONN, next);
				setConnections(next);
			}

			function cardDragStart(connId) { dragIdRef.current = connId; setDraggingId(connId); }
			function cardDragOver(e, connId) {
				e.preventDefault();
				if (dragIdRef.current && dragIdRef.current !== connId) setDragOverId(connId);
			}
			function cardDrop(connId) {
				const from = dragIdRef.current;
				dragIdRef.current = null;
				setDraggingId(null);
				setDragOverId(null);
				if (from && from !== connId) moveConnection(from, connId);
			}
			function cardDragEnd() {
				dragIdRef.current = null;
				setDraggingId(null);
				setDragOverId(null);
				suppressClickRef.current = true;
				setTimeout(() => { suppressClickRef.current = false; }, 150);
			}
			function openCard(connId) {
				if (suppressClickRef.current) return;
				openTab(connId);
			}

			function duplicateTab(connId, encoding) {
				if (!connId) return;
				const tab = { id: uid(), connId, encoding: encoding || "utf-8", kind: "terminal" };
				setTabs((prev) => prev.concat([tab]));
				setActiveTabId(tab.id);
			}

			function setTabEncoding(tabId, enc) {
				setTabs((prev) => prev.map((tab) => (tab.id === tabId ? Object.assign({}, tab, { encoding: enc }) : tab)));
			}

			function setTabOption(tabId, key, value) {
				setTabs((prev) => prev.map((tab) => (tab.id === tabId ? Object.assign({}, tab, { [key]: value }) : tab)));
			}

			function triggerTabCmd(tabId, action) {
				setTabCmd({ tabId, action, seq: Date.now() });
			}

			function closeTab(tabId) {
				const tab = tabs.find((item) => item.id === tabId);
				if (!tab || tab.kind === "servers") return; // 「服务器」固定标签不可关闭
				const live = LIVE[tabId];
				if (live) {
					const ws = live.ws;
					if (ws) { ws.onmessage = null; ws.onclose = null; ws.onerror = null; try { ws.close(); } catch (_e) { /* ignore */ } }
					delete LIVE[tabId];
				}
				const next = tabs.filter((item) => item.id !== tabId);
				setTabs(next);
				if (activeTabId === tabId) {
					const fallback = next.filter((item) => item.kind !== "servers");
					setActiveTabId(fallback.length ? fallback[fallback.length - 1].id : SERVER_TAB_ID);
				}
				setStatusMap((map) => { const copy = Object.assign({}, map); delete copy[tabId]; return copy; });
			}

			function closeTabsForConn(connId) {
				const ids = tabs.filter((tab) => tab.connId === connId).map((tab) => tab.id);
				if (!ids.length) return;
				ids.forEach((id) => {
					const live = LIVE[id];
					if (live) {
						const ws = live.ws;
						if (ws) { ws.onmessage = null; ws.onclose = null; ws.onerror = null; try { ws.close(); } catch (_e) { /* ignore */ } }
						delete LIVE[id];
					}
				});
				const next = tabs.filter((tab) => ids.indexOf(tab.id) === -1);
				setTabs(next);
				if (ids.indexOf(activeTabId) !== -1) {
					const fallback = next.filter((item) => item.kind !== "servers");
					setActiveTabId(fallback.length ? fallback[fallback.length - 1].id : SERVER_TAB_ID);
				}
				setStatusMap((map) => { const copy = Object.assign({}, map); ids.forEach((id) => delete copy[id]); return copy; });
			}

			/* ---- 连接 / 私钥管理 ---- */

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
				setConnModal(false);
				setEditingId(null);
			}

			function handleConfirmDelete() {
				if (!deleteTarget) return;
				const id = deleteTarget.id;
				const next = connections.filter((c) => c.id !== id);
				saveJSON(K_CONN, next);
				setConnections(next);
				closeTabsForConn(id);
				stopMonitor(id);
				serverForget(id);
				setDeleteTarget(null);
			}

			function handleAddKey(key) {
				const next = keys.concat([Object.assign({ id: uid() }, key)]);
				saveJSON(K_KEY, next);
				setKeys(next);
			}

			function handleDeleteKey(id) {
				const next = keys.filter((k) => k.id !== id);
				saveJSON(K_KEY, next);
				setKeys(next);
			}

			function tabDot(st) {
				return st === "connected" ? "dterm-status-on" : st === "error" ? "dterm-status-err" : st === "connecting" ? "dterm-status-wait" : "dterm-status-off";
			}

			/* ---- 弹层 ---- */

			function renderTabMenu() {
				const m = tabMenu;
				if (!m) return null;
				const tab = tabs.find((item) => item.id === m.tabId);
				const st = statusMap[m.tabId] || "idle";
				const busy = st === "connecting" || st === "connected";
				const enc = tab ? tab.encoding || "utf-8" : "utf-8";
				const closeMenu = (focus) => {
					setTabMenu(null);
					if (focus !== false) triggerTabCmd(activeTabId, "focus");
				};
				return h(
					"div",
					{ className: "dterm-menu-backdrop", onClick: () => closeMenu() },
					h(
						"div",
						{ className: "dterm-menu", style: { left: m.x, top: m.y }, onClick: (e) => e.stopPropagation() },
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { triggerTabCmd(m.tabId, busy ? "disconnect" : "reconnect"); closeMenu(false); } }, busy ? t("disconnect") : t("reconnect")),
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { duplicateTab(m.connId, enc); closeMenu(false); } }, t("duplicate")),
						h("div", { className: "dterm-menu-row" },
							h("span", { className: "dterm-menu-label" }, t("encoding")),
							h("select", { className: "dterm-select dterm-menu-select", value: enc, onChange: (e) => setTabEncoding(m.tabId, e.target.value) },
								ENCODINGS.map((pair) => h("option", { key: pair[0], value: pair[0] }, pair[1]))
							)
						),
						h("div", { className: "dterm-menu-sep" }),
						h("label", { className: "dterm-menu-check" },
							h("input", { type: "checkbox", checked: !!(tab && tab.lineNumbers), onChange: () => setTabOption(m.tabId, "lineNumbers", !(tab && tab.lineNumbers)) }),
							h("span", null, t("showLineNumbers"))
						),
						h("label", { className: "dterm-menu-check" },
							h("input", { type: "checkbox", checked: !!(tab && tab.lineTime), onChange: () => setTabOption(m.tabId, "lineTime", !(tab && tab.lineTime)) }),
							h("span", null, t("showLineTime"))
						)
					)
				);
			}

			function renderCardMenu() {
				const m = cardMenu;
				if (!m) return null;
				const conn = connections.find((c) => c.id === m.connId);
				if (!conn) return null;
				const stop = () => setCardMenu(null);
				return h(
					"div",
					{ className: "dterm-menu-backdrop", onClick: stop },
					h(
						"div",
						{ className: "dterm-menu", style: { left: m.x, top: m.y }, onClick: (e) => e.stopPropagation() },
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { stop(); openTab(conn.id); } }, t("openTerminal")),
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { stop(); setEditingId(conn.id); setConnModal(true); } }, t("editConn")),
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { stop(); setDeleteTarget(conn); } }, t("deleteConn"))
					)
				);
			}

			function renderSettingsMenu() {
				const m = settingsMenu;
				if (!m) return null;
				const stop = () => setSettingsMenu(null);
				return h(
					"div",
					{ className: "dterm-menu-backdrop", onClick: stop },
					h(
						"div",
						{ className: "dterm-menu", style: { left: m.x, top: m.y }, onClick: (e) => e.stopPropagation() },
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { stop(); setEditingId(null); setConnModal(true); } }, t("newConn")),
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { stop(); setKeyModal(true); } }, t("manageKeys")),
						h("button", { type: "button", className: "dterm-menu-item", onClick: () => { stop(); restartAllMonitors(); } }, t("reconnectAll")),
						h("div", { className: "dterm-menu-sep" }),
						h("div", { className: "dterm-menu-label", style: { padding: "2px 10px" } }, t("themeColor")),
						h("div", { className: "dterm-swatches" },
							THEMES.map((th) => h("button", {
								key: th.id,
								type: "button",
								"data-theme": th.id,
								className: "dterm-swatch" + (theme === th.id ? " dterm-swatch-active" : ""),
								title: t(th.labelKey),
								"aria-label": t(th.labelKey),
								style: { background: th.accent },
								onClick: () => { setTheme(th.id); saveJSON(K_THEME, th.id); },
							}))
						),
						h("div", { className: "dterm-menu-sep" }),
						h("div", { className: "dterm-menu-label", style: { padding: "2px 10px" } }, t("bgColor")),
						h("div", { className: "dterm-swatches" },
							BACKGROUNDS.map((b) => h("button", {
								key: b.id,
								type: "button",
								"data-bg": b.id,
								className: "dterm-swatch dterm-swatch-bg" + (bg === b.id ? " dterm-swatch-active" : ""),
								title: t(b.labelKey),
								"aria-label": t(b.labelKey),
								style: { background: "linear-gradient(135deg, " + b.panel + " 50%, " + b.card + " 50%)" },
								onClick: () => { setBg(b.id); saveJSON(K_BG, b.id); },
							}))
						)
					)
				);
			}

			function openCardMenu(event, connId) {
				const rect = event.currentTarget.getBoundingClientRect();
				setCardMenu({
					connId,
					x: Math.max(8, Math.min(rect.left, window.innerWidth - 200)),
					y: Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - 160)),
				});
			}

			/* ---- 渲染 ---- */

			// 同一连接多开时，标签名加 :序号 区分
			const connCounts = {};
			for (const tab of tabs) connCounts[tab.connId] = (connCounts[tab.connId] || 0) + 1;
			const tabSeen = {};

			const activeTab = tabs.find((tab) => tab.id === activeTabId) || tabs[0] || null;
			const showServers = !activeTab || activeTab.kind === "servers";
			const terminalTabs = tabs.filter((tab) => tab.kind !== "servers");

			return h(
				"section",
				{ className: "dterm-panel", "data-theme": theme, "data-bg": bg, "aria-label": t("title") },
				h(
					"header",
					{ className: "dterm-bar" },
					h(
						"div",
						{ className: "dterm-head" },
						h("span", { className: "dterm-mark" }, h(TerminalGlyph, { size: 18 })),
						h(
							"div",
							{ className: "dterm-headtext" },
							h("div", { className: "dterm-title" }, t("title")),
							h("div", { className: "dterm-sub" }, t("subtitle"))
						),
						h("span", { style: { flex: 1 } }),
						h(
							"button",
							{
								type: "button",
								className: "dterm-icon-btn",
								title: t("settings"),
								"aria-label": t("settings"),
								onClick: (e) => {
									const rect = e.currentTarget.getBoundingClientRect();
									setSettingsMenu((cur) =>
										cur ? null : { x: Math.max(8, Math.min(rect.right - 190, window.innerWidth - 200)), y: rect.bottom + 6 }
									);
								},
							},
							h(GearGlyph, { size: 18 })
						)
					)
				),
				h(
					"div",
					{ className: "dterm-tabs", role: "tablist" },
					tabs.map((tab) => {
						if (tab.kind === "servers") {
							return h(
								"div",
								{
									key: tab.id,
									className: "dterm-tab dterm-tab-pinned" + (tab.id === activeTabId ? " dterm-tab-active" : ""),
									role: "tab",
									"aria-selected": tab.id === activeTabId,
									title: t("servers"),
									onClick: () => setActiveTabId(tab.id),
								},
								h("span", { className: "dterm-tab-srvicon" }, h(ServerGlyph, { size: 14 })),
								h("span", { className: "dterm-tab-name" }, t("servers"))
							);
						}
						const conn = connections.find((c) => c.id === tab.connId);
						const st = statusMap[tab.id] || "idle";
						const total = connCounts[tab.connId] || 1;
						tabSeen[tab.connId] = (tabSeen[tab.connId] || 0) + 1;
						const base = conn ? conn.name : t("deletedConn");
						const title = total > 1 ? base + ":" + tabSeen[tab.connId] : base;
						return h(
							"div",
							{ key: tab.id, className: "dterm-tab" + (tab.id === activeTabId ? " dterm-tab-active" : ""), role: "tab", "aria-selected": tab.id === activeTabId, onClick: () => setActiveTabId(tab.id) },
							h("span", { className: "dterm-tab-dot " + tabDot(st) }),
							h("span", { className: "dterm-tab-name" }, title),
							h("button", { type: "button", className: "dterm-tab-icon", title: t("closeTab"), onClick: (e) => { e.stopPropagation(); closeTab(tab.id); } }, "×"),
							tab.id === activeTabId ? h("button", { type: "button", className: "dterm-tab-more", onClick: (e) => { e.stopPropagation(); const rect = e.currentTarget.getBoundingClientRect(); setTabMenu((cur) => (cur && cur.tabId === tab.id ? null : { tabId: tab.id, connId: tab.connId, x: Math.min(rect.left, window.innerWidth - 200), y: rect.bottom + 4 })); }, "aria-label": t("menu") }, "⋯") : null
						);
					})
				),
				showServers
					? h(ServersView, {
						t,
						connections,
						monitors,
						onOpen: openCard,
						onNew: () => { setEditingId(null); setConnModal(true); },
						onMenu: openCardMenu,
						onRetry: restartMonitor,
						onDragStart: cardDragStart,
						onDragOver: cardDragOver,
						onDrop: cardDrop,
						onDragEnd: cardDragEnd,
						draggingId,
						dragOverId,
					})
					: null,
				terminalTabs.map((tab) => {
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
						lineNumbers: tab.lineNumbers,
						lineTime: tab.lineTime,
						onStatus: (st) => setStatusMap((map) => (map[tab.id] === st ? map : Object.assign({}, map, { [tab.id]: st }))),
					});
				}),
				tabMenu ? renderTabMenu() : null,
				cardMenu ? renderCardMenu() : null,
				settingsMenu ? renderSettingsMenu() : null,
				connModal
					? h(ConnectionModal, {
						t,
						conn: editingId ? connections.find((c) => c.id === editingId) : null,
						keys,
						groups: groupNames,
						onSave: handleSaveConnection,
						onCancel: () => { setConnModal(false); setEditingId(null); },
					})
					: null,
				keyModal
					? h(KeyManagerModal, {
						t, keys, onAdd: handleAddKey, onDelete: handleDeleteKey, onClose: () => setKeyModal(false),
					})
					: null,
				deleteTarget
					? h(ConfirmModal, {
						t,
						message: t("deleteConfirm").replace("{name}", deleteTarget.name),
						onConfirm: handleConfirmDelete,
						onCancel: () => setDeleteTarget(null),
					})
					: null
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
.dterm-head { display: flex; align-items: center; gap: 12px; }
.dterm-mark { width: 30px; height: 30px; flex: none; display: grid; place-items: center; border-radius: var(--dsw-radius-md); background: color-mix(in srgb, #2b8a3e 15%, transparent); color: #40c057; }
.dterm-headtext { min-width: 0; }
.dterm-title { font-size: 15px; line-height: 20px; font-weight: 650; }
.dterm-sub { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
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
.dterm-gutter { user-select: none; -webkit-user-select: none; display: inline-block; white-space: pre; color: #5f6b7a; font-variant-numeric: tabular-nums; }
.dterm-sb-text { color: #6b7789; }
.dterm-menu-check { display: flex; align-items: center; gap: 8px; padding: 6px 10px; font-size: 12px; color: #e4f0e8; cursor: pointer; }
.dterm-menu-check input { accent-color: var(--dterm-accent); }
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

/* ================================================================== *
 * 连接管理：服务器列表（深色 + 橙色资源环，参考 ShellSFTP）
 * ================================================================== */
.dterm-panel { position: relative; background: var(--dterm-bg); color: #e4f0e8; width: 100%; flex: 1; }
.dterm-bar { border-bottom: none; padding: 16px 18px 6px; }
.dterm-mark { background: var(--dterm-card); color: var(--dterm-accent); width: 34px; height: 34px; border-radius: 11px; }
.dterm-headtext { min-width: 0; }
.dterm-title { font-size: 19px; letter-spacing: .2px; color: #f0f7f2; }
.dterm-sub { color: #8fa89a; font-size: 12px; }
.dterm-icon-btn { width: 36px; height: 36px; display: grid; place-items: center; border: none; border-radius: 12px; background: transparent; color: #b9d3c3; cursor: pointer; font: inherit; }
.dterm-icon-btn:hover { background: var(--dterm-menu-bg); color: #fff; }

.dterm-tabs { border-bottom: 1px solid var(--dterm-menu-bg); padding: 6px 12px 10px; gap: 6px; background: transparent; }
.dterm-tab { color: #a1907f; border-radius: 10px; height: 32px; }
.dterm-tab:hover { background: var(--dterm-menu-bg); }
.dterm-tab-active { background: var(--dterm-card); border-color: var(--dterm-divider); color: #f0f7f2; }
.dterm-tab-pinned .dterm-tab-name { font-weight: 600; }
.dterm-tab-srvicon { display: inline-flex; align-items: center; color: var(--dterm-accent); }
.dterm-tab-icon, .dterm-tab-more { color: #7f998a; }
.dterm-tab-icon:hover, .dterm-tab-more:hover { background: var(--dterm-divider); color: #fff; }

.dterm-servers { flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column; }
.dterm-servers-hint { font-size: 12px; color: #728a7c; padding: 2px 4px 0; }
.dterm-servers-note { font-size: 11px; line-height: 16px; color: #5b6f64; padding: 4px 4px 0; margin-top: 12px; }
.dterm-servers-scroll { flex: 1; min-height: 0; overflow: auto; padding: 6px 16px 100px; width: 100%; max-width: 1560px; margin: 0 auto; box-sizing: border-box; container-type: inline-size; }
.dterm-servers-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(440px, 100%), 1fr)); justify-content: start; align-content: start; align-items: start; gap: 14px; width: 100%; margin-top: 12px; }
.dterm-servers-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 40px 24px; color: #8fa89a; text-align: center; }
.dterm-servers-empty-icon { color: #4a5f52; }
.dterm-servers-empty-title { font-size: 15px; color: #dfeee5; }
.dterm-servers-empty-sub { font-size: 12px; line-height: 18px; max-width: 320px; }

.dterm-srv-card { position: relative; flex: none; min-width: 0; background: var(--dterm-card); border: 1px solid var(--dterm-border); border-radius: 20px; padding: 16px 16px 14px; cursor: pointer; transition: background .16s ease, border-color .16s ease; outline: none; container-type: inline-size; }
.dterm-srv-card:hover { background: var(--dterm-card-hover); border-color: var(--dterm-border-strong); }
.dterm-srv-dragging { opacity: .55; }
.dterm-srv-drop { border-color: var(--dterm-accent); box-shadow: inset 0 0 0 1px var(--dterm-accent); }
.dterm-srv-card:focus-visible { border-color: var(--dterm-accent); }
.dterm-srv-card-compact { padding: 14px 16px; }
.dterm-srv-top { display: flex; align-items: center; gap: 8px; padding-right: 30px; min-width: 0; }
.dterm-flag { width: 20px; height: 15px; object-fit: cover; border-radius: 2px; flex: none; vertical-align: middle; box-shadow: 0 0 0 1px rgba(0, 0, 0, .25); }
.dterm-srv-name { font-size: 16px; font-weight: 650; color: #f0f7f2; max-width: 52%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dterm-srv-chev { color: #7f998a; font-size: 18px; line-height: 1; transform: translateY(-1px); }
.dterm-srv-uptime { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #a8c0b0; white-space: nowrap; }
.dterm-srv-state { margin-left: auto; font-size: 12px; color: #8fa89a; white-space: nowrap; }
.dterm-srv-body { display: flex; align-items: center; gap: 18px; margin-top: 14px; flex-wrap: nowrap; }
.dterm-srv-foot { margin-top: 12px; font-size: 11px; color: #728a7c; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dterm-srv-sub { margin-top: 4px; font-size: 12px; color: #728a7c; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dterm-srv-err { margin-top: 6px; font-size: 12px; color: #ff8a8a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dterm-srv-more { position: absolute; top: 9px; right: 9px; width: 26px; height: 26px; border: none; background: transparent; color: #728a7c; border-radius: 8px; cursor: pointer; font-size: 15px; line-height: 1; display: grid; place-items: center; }
.dterm-srv-more:hover { background: var(--dterm-divider); color: #f0f7f2; }
.dterm-srv-retry { flex: none; height: 24px; padding: 0 10px; margin-left: 8px; border: 1px solid var(--dterm-border-strong); border-radius: 8px; background: transparent; color: var(--dterm-accent-soft); font-size: 12px; cursor: pointer; }
.dterm-srv-retry:hover { background: var(--dterm-divider); }

.dterm-gauge-block { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: none; width: 96px; }
.dterm-gauge { position: relative; width: 64px; height: 64px; }
.dterm-gauge svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.dterm-gauge-track { fill: none; stroke: var(--dterm-divider); stroke-width: 6; stroke-linecap: round; }
.dterm-gauge-value { fill: none; stroke: var(--dterm-accent); stroke-width: 6; stroke-linecap: round; transition: stroke-dasharray .45s ease, stroke .2s ease; }
.dterm-gauge-value.is-danger { stroke: #ff6b6b; }
.dterm-gauge-text { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; color: #f0f7f2; font-variant-numeric: tabular-nums; }
.dterm-gauge-label { font-size: 11px; color: #8fa89a; }
.dterm-gauge-sub { max-width: 100%; font-size: 10px; line-height: 1.25; color: #8fa89a; text-align: center; white-space: nowrap; font-variant-numeric: tabular-nums; }
.dterm-srv-stats { flex: 1 1 200px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 16px; font-size: 13px; padding-left: 18px; border-left: 1px solid var(--dterm-divider); }
.dterm-srv-stat { display: inline; align-items: center; gap: 0; color: #a8c0b0; white-space: nowrap; }
.dterm-srv-stat b { color: #f0f7f2; font-weight: 600; font-variant-numeric: tabular-nums; }
.dterm-srv-stat-label { display: inline-block; width: 1em; text-align: center; color: #7f998a; font-size: 12px; margin-right: 4px; min-width: 0; white-space: nowrap; }
.dterm-srv-billing { margin-top: 7px; display: flex; flex-wrap: wrap; align-items: center; gap: 3px 14px; font-size: 11.5px; line-height: 16px; color: #8fa89a; }
.dterm-bill-amt { color: #cfe3d7; font-variant-numeric: tabular-nums; }
.dterm-bill-exp { color: #7f998a; }
.dterm-bill-tag { font-weight: 650; }
.dterm-bill-warn { color: #ffb066; }
.dterm-bill-danger { color: #ff6b6b; }
.dterm-billform { display: flex; flex-direction: column; gap: 10px; padding-top: 8px; border-top: 1px dashed var(--dterm-divider); }
.dterm-billform-head { font-size: 11px; color: #8fa89a; }

/* 日期选择器（自绘日历，非本月日期浅灰） */
.dterm-date { position: relative; width: 100%; }
.dterm-date-btn { width: 100%; height: 32px; padding: 0 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font: inherit; font-size: 13px; color: #e4f0e8; background: var(--dterm-card); border: 1px solid var(--dterm-divider); border-radius: 8px; cursor: pointer; text-align: left; }
.dterm-date-btn:hover { border-color: var(--dterm-border-strong); }
.dterm-date-btn:focus-visible { outline: 2px solid var(--dterm-accent); outline-offset: 1px; }
.dterm-date-ico { color: #8fa89a; font-size: 11px; line-height: 1; }
.dterm-date-ph { color: #8fa89a; }
.dterm-date-value { font-variant-numeric: tabular-nums; }
.dterm-region { position: relative; }
.dterm-region-btn { width: 100%; height: 32px; padding: 0 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font: inherit; font-size: 13px; color: #e4f0e8; background: var(--dterm-card); border: 1px solid var(--dterm-divider); border-radius: 8px; cursor: pointer; text-align: left; }
.dterm-region-btn:hover { border-color: var(--dterm-border-strong); }
.dterm-region-ph { color: #8fa89a; }
.dterm-region-ico { color: #8fa89a; font-size: 11px; }
.dterm-region-pop { position: absolute; z-index: 60; left: 0; top: calc(100% + 6px); width: 100%; max-height: 230px; overflow: auto; padding: 4px; background: var(--dterm-menu-bg); border: 1px solid var(--dterm-border-strong); border-radius: 12px; box-shadow: 0 14px 40px rgba(0, 0, 0, .55); }
.dterm-region-sec { padding: 6px 10px 2px; font-size: 11px; color: #7f998a; }
.dterm-region-item { width: 100%; display: flex; align-items: center; gap: 8px; padding: 6px 10px; border: none; border-radius: 8px; background: transparent; color: #e4f0e8; font: inherit; font-size: 12.5px; text-align: left; cursor: pointer; }
.dterm-region-item:hover { background: var(--dterm-card); }
.dterm-region-item.is-active { background: var(--dterm-border); color: #ffb066; }
.dterm-flag-sm { width: 18px; height: 13px; object-fit: cover; border-radius: 2px; flex: none; }
.dterm-cal { position: fixed; z-index: 10001; width: 282px; max-width: calc(100vw - 24px); padding: 10px 10px 8px; background: var(--dterm-menu-bg); border: 1px solid var(--dterm-border-strong); border-radius: 12px; box-shadow: 0 14px 40px rgba(0, 0, 0, .55); }
.dterm-cal-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px; }
.dterm-cal-title { font-size: 13px; font-weight: 650; color: #e4f0e8; }
.dterm-cal-nav { width: 28px; height: 28px; border: none; border-radius: 8px; background: transparent; color: #a8c0b0; font-size: 16px; line-height: 1; cursor: pointer; }
.dterm-cal-nav:hover { background: var(--dterm-card); color: #f0f7f2; }
.dterm-cal-week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; margin-bottom: 2px; }
.dterm-cal-week span { text-align: center; font-size: 11px; color: #7f998a; }
.dterm-cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; }
.dterm-cal-day { height: 30px; border: none; border-radius: 7px; background: transparent; color: #e4f0e8; font: inherit; font-size: 12.5px; cursor: pointer; font-variant-numeric: tabular-nums; }
.dterm-cal-day:hover { background: var(--dterm-card); }
.dterm-cal-out { color: #7f998a; opacity: .42; }
.dterm-cal-out:hover { opacity: .7; }
.dterm-cal-today { box-shadow: inset 0 0 0 1px #4a5f52; }
.dterm-cal-sel { background: var(--dterm-accent); color: var(--dterm-accent-ink); font-weight: 650; opacity: 1; }
.dterm-cal-sel:hover { background: var(--dterm-accent-strong); }
.dterm-cal-foot { display: flex; justify-content: space-between; gap: 8px; margin-top: 8px; }
.dterm-cal-foot button { height: 26px; padding: 0 10px; border: 1px solid var(--dterm-divider); border-radius: 7px; background: transparent; color: #a8c0b0; font: inherit; font-size: 12px; cursor: pointer; }
.dterm-cal-foot button:hover { background: var(--dterm-card); color: #e4f0e8; }
@container (max-width: 560px) {
  .dterm-srv-card { padding: 14px 14px 12px; border-radius: 18px; }
  .dterm-srv-top { gap: 6px; padding-right: 28px; }
  .dterm-srv-name { font-size: 15px; max-width: 50%; }
  .dterm-srv-uptime { font-size: 12px; gap: 4px; }
  .dterm-srv-foot {
    margin-top: 9px;
    font-size: 10.5px;
    line-height: 1.4;
    white-space: normal;
    overflow-wrap: anywhere;
    text-overflow: clip;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .dterm-srv-billing { margin-top: 5px; gap: 2px 10px; font-size: 11px; line-height: 15px; }
  .dterm-srv-more { top: 6px; right: 6px; }
}
.dterm-servers-grid[data-info="below"] .dterm-srv-body { flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 10px 12px; margin-top: 12px; }
.dterm-servers-grid[data-info="below"] .dterm-gauge-block { width: 96px; }
.dterm-servers-grid[data-info="below"] .dterm-gauge { width: 60px; height: 60px; }
.dterm-servers-grid[data-info="below"] .dterm-gauge-text { font-size: 12px; }
.dterm-servers-grid[data-info="below"] .dterm-gauge-label { font-size: 10px; }
.dterm-servers-grid[data-info="below"] .dterm-gauge-sub { font-size: 8.5px; }
.dterm-servers-grid[data-info="below"] .dterm-srv-stats { flex: 1 1 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 12px; padding: 10px 0 0; border-left: 0; border-top: 1px solid var(--dterm-divider); font-size: 12.5px; }
.dterm-servers-grid[data-info="below"] .dterm-srv-stat { gap: 4px; }
.dterm-servers-grid[data-info="below"] .dterm-srv-stat-label { font-size: 11px; }
.dterm-servers-grid[data-info="one"] .dterm-srv-body { flex-wrap: nowrap; justify-content: flex-start; align-items: center; gap: 8px; margin-top: 12px; }
.dterm-servers-grid[data-info="one"] .dterm-gauge-block { width: 76px; }
.dterm-servers-grid[data-info="one"] .dterm-gauge { width: 50px; height: 50px; }
.dterm-servers-grid[data-info="one"] .dterm-gauge-text { font-size: 11px; }
.dterm-servers-grid[data-info="one"] .dterm-gauge-label { font-size: 9.5px; }
.dterm-servers-grid[data-info="one"] .dterm-gauge-sub { font-size: 8px; }
.dterm-servers-grid[data-info="one"] .dterm-srv-stats { flex: 0 0 auto; width: auto; min-width: 110px; margin-left: auto; display: flex; flex-direction: column; justify-content: center; gap: 4px; padding: 0 0 0 8px; border-left: 1px solid var(--dterm-divider); border-top: 0; font-size: 10px; }
.dterm-servers-grid[data-info="one"] .dterm-srv-stat { width: auto; font-size: 10px; gap: 4px; justify-content: flex-start; }
.dterm-servers-grid[data-info="one"] .dterm-srv-stat-label { font-size: 9.5px; }
.dterm-servers-grid[data-info="two"] .dterm-srv-body { flex-wrap: nowrap; justify-content: flex-start; align-items: center; gap: 8px; margin-top: 12px; }
.dterm-servers-grid[data-info="two"] .dterm-gauge-block { width: 80px; }
.dterm-servers-grid[data-info="two"] .dterm-gauge { width: 56px; height: 56px; }
.dterm-servers-grid[data-info="two"] .dterm-gauge-text { font-size: 11px; }
.dterm-servers-grid[data-info="two"] .dterm-gauge-label { font-size: 10px; }
.dterm-servers-grid[data-info="two"] .dterm-gauge-sub { font-size: 8.5px; }
.dterm-servers-grid[data-info="two"] .dterm-srv-stats { flex: 0 0 auto; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px 12px; min-width: 200px; padding: 0 0 0 10px; border-left: 1px solid var(--dterm-divider); border-top: 0; }
.dterm-servers-grid[data-info="two"] .dterm-srv-stat { width: auto; justify-content: flex-start; }
.dterm-servers-grid[data-info="two"] .dterm-srv-stat-label { font-size: 9.5px; }
@container (max-width: 360px) {
  .dterm-servers-grid[data-info="below"] .dterm-gauge-block { width: 82px; }
  .dterm-servers-grid[data-info="below"] .dterm-gauge { width: 54px; height: 54px; }
  .dterm-servers-grid[data-info="below"] .dterm-gauge-text { font-size: 11px; }
  .dterm-servers-grid[data-info="below"] .dterm-gauge-sub { font-size: 8px; }
}

.dterm-fab { position: absolute; right: 20px; bottom: 22px; width: 58px; height: 58px; border-radius: 19px; border: none; background: linear-gradient(180deg, var(--dterm-accent-deep2), var(--dterm-accent-deep)); color: var(--dterm-accent-soft); font-size: 30px; line-height: 1; display: grid; place-items: center; cursor: pointer; box-shadow: 0 10px 26px rgba(0, 0, 0, .5); }
.dterm-fab:hover { filter: brightness(1.12); }

.dterm-menu { background: var(--dterm-menu-bg); border: 1px solid var(--dterm-divider); box-shadow: 0 16px 40px rgba(0, 0, 0, .55); max-height: calc(100vh - 24px); overflow-y: auto; }
.dterm-menu-item { color: #e4f0e8; }
.dterm-menu-item:hover { background: var(--dterm-border); }
.dterm-menu-label { color: #8fa89a; }
.dterm-menu .dterm-select { background: var(--dterm-card); color: #e4f0e8; border-color: var(--dterm-divider); }

/* ================================================================== *
 * 弹窗、表单与按钮：统一为插件的深棕 + 橙色风格（覆盖主题变量版本）
 * ================================================================== */
.dterm-overlay { background: rgba(0, 0, 0, .62); }
.dterm-modal { background: var(--dterm-menu-bg); border: 1px solid var(--dterm-divider); border-radius: 18px; box-shadow: 0 24px 70px rgba(0, 0, 0, .6); color-scheme: dark; }
.dterm-modal-head { border-bottom: 1px solid var(--dterm-divider); }
.dterm-modal-title { font-size: 16px; color: #f0f7f2; }
.dterm-modal-body { color: #e4f0e8; }
.dterm-modal-foot { border-top: 1px solid var(--dterm-divider); }
.dterm-close { color: #8fa89a; }
.dterm-close:hover { background: var(--dterm-border); color: #f0f7f2; }
.dterm-field-label { color: #8fa89a; }
.dterm-input, .dterm-select, .dterm-textarea { color: #e4f0e8; background: var(--dterm-card); border: 1px solid var(--dterm-divider); }
.dterm-input::placeholder, .dterm-textarea::placeholder { color: #5b6f64; }
.dterm-input:focus, .dterm-select:focus, .dterm-textarea:focus { outline: 2px solid var(--dterm-accent); outline-offset: 1px; }
.dterm-select { color-scheme: dark; }
.dterm-select option { background: var(--dterm-card); color: #e4f0e8; }
.dterm-check { color: #a8c0b0; }
.dterm-check input { accent-color: var(--dterm-accent); }
.dterm-btn { background: var(--dterm-border); color: #e4f0e8; border: 1px solid var(--dterm-divider); }
.dterm-btn:hover:not(:disabled) { background: var(--dterm-divider); }
.dterm-btn-primary { background: linear-gradient(180deg, var(--dterm-accent-deep2), var(--dterm-accent-deep)); color: var(--dterm-accent-soft); border-color: transparent; }
.dterm-btn-primary:hover:not(:disabled) { filter: brightness(1.12); }
.dterm-btn-danger { background: transparent; color: #ff8a8a; border-color: var(--dterm-border-strong); }
.dterm-btn-danger:hover:not(:disabled) { background: var(--dterm-border); }
.dterm-error { color: #ff8a8a; }
.dterm-confirm-text { color: #e4f0e8; }
.dterm-keyrow { border: 1px solid var(--dterm-divider); background: var(--dterm-card); }
.dterm-keyname { color: #e4f0e8; }
.dterm-status-label { color: #8fa89a; }
.dterm-status-text { color: #728a7c; }
.dterm-muted { color: #728a7c; }
.dterm-empty { color: #728a7c; }

/* ---- 主题色：默认橙色，data-theme 切换主色调 ---- */
.dterm-panel { --dterm-bg: #0f1712; --dterm-card: #1b2820; --dterm-card-hover: #213329; --dterm-border: #2a3a2f; --dterm-border-strong: #3a5244; --dterm-divider: #2b3a31; --dterm-menu-bg: #18241d; --dterm-accent: #ff8a1f; --dterm-accent-soft: #ffb066; --dterm-accent-strong: #ff9a3a; --dterm-accent-deep: #6f3a0f; --dterm-accent-deep2: #8a4b16; --dterm-accent-ink: #1b140e; }
.dterm-panel[data-bg="brown"] { --dterm-bg: #14110f; --dterm-card: #2a2018; --dterm-card-hover: #31251b; --dterm-border: #33261c; --dterm-border-strong: #4a3726; --dterm-divider: #3a2c20; --dterm-menu-bg: #241b15; }
.dterm-panel[data-bg="black"] { --dterm-bg: #0b0b0b; --dterm-card: #171717; --dterm-card-hover: #222222; --dterm-border: #2a2a2a; --dterm-border-strong: #3a3a3a; --dterm-divider: #262626; --dterm-menu-bg: #141414; }
.dterm-panel[data-bg="navy"] { --dterm-bg: #0d1117; --dterm-card: #161b22; --dterm-card-hover: #1f2630; --dterm-border: #30363d; --dterm-border-strong: #3d444d; --dterm-divider: #21262d; --dterm-menu-bg: #10151b; }
.dterm-panel[data-bg="gray"] { --dterm-bg: #101112; --dterm-card: #1c1d1f; --dterm-card-hover: #26282b; --dterm-border: #2e3033; --dterm-border-strong: #3d4045; --dterm-divider: #26282b; --dterm-menu-bg: #161719; }

.dterm-panel[data-theme="blue"] { --dterm-accent: #4da3ff; --dterm-accent-soft: #8fc7ff; --dterm-accent-strong: #6fb4ff; --dterm-accent-deep: #163a66; --dterm-accent-deep2: #1f4f8a; --dterm-accent-ink: #0b1622; }
.dterm-panel[data-theme="green"] { --dterm-accent: #6fcf97; --dterm-accent-soft: #a7f3c0; --dterm-accent-strong: #8ee0b0; --dterm-accent-deep: #2f6f4d; --dterm-accent-deep2: #3f8f63; --dterm-accent-ink: #08150d; }
.dterm-panel[data-theme="purple"] { --dterm-accent: #b678ff; --dterm-accent-soft: #d0aaff; --dterm-accent-strong: #c08fff; --dterm-accent-deep: #452366; --dterm-accent-deep2: #5a2f8a; --dterm-accent-ink: #120a1c; }
.dterm-panel[data-theme="red"] { --dterm-accent: #ff6b7a; --dterm-accent-soft: #ff9aa5; --dterm-accent-strong: #ff8290; --dterm-accent-deep: #66232d; --dterm-accent-deep2: #8a2f3c; --dterm-accent-ink: #1c0a0d; }
.dterm-panel[data-theme="teal"] { --dterm-accent: #2ec6c6; --dterm-accent-soft: #7de0e0; --dterm-accent-strong: #4fd3d3; --dterm-accent-deep: #145858; --dterm-accent-deep2: #1a7a7a; --dterm-accent-ink: #061616; }
.dterm-menu-sep { height: 1px; background: var(--dterm-divider); margin: 5px 8px; }
.dterm-swatches { display: flex; gap: 6px; padding: 2px 8px 8px; }
.dterm-swatch { width: 20px; height: 20px; border-radius: 50%; border: 2px solid transparent; padding: 0; cursor: pointer; box-shadow: 0 0 0 1px rgba(0, 0, 0, .4); transition: transform .12s ease; }
.dterm-swatch:hover { transform: scale(1.12); }
.dterm-swatch-bg { border-radius: 6px; }
.dterm-swatch-active { border-color: #f0f7f2; }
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
