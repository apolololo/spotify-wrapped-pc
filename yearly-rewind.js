// NAME: Yearly Rewind - Wrapped for PC
// DESCRIPTION: Listening stats and an animated year-in-review for Spotify. Not affiliated with Spotify.
// VERSION: 1.1.3
// AUTHOR: justttapo (https://x.com/justttapo)
// SOURCE: https://github.com/apolololo/spotify-wrapped-pc
// Copyright (c) 2026 justttapo (apolololo). All rights reserved. See LICENSE.

(function yearlyRewind() {
	"use strict";
	const S = window.Spicetify;
	if (!S?.Player?.addEventListener || !document.body) {
		setTimeout(yearlyRewind, 300);
		return;
	}
	const VERSION = "1.1.3";
	if (window.YearlyRewind) {
		const first = window.YearlyRewind;
		window.yearlyRewindConflict = { versions: [String(first.version || ""), VERSION] };
		try {
			const last = Number(localStorage.getItem("yearly-rewind:n:dup") || 0);
			if (Date.now() - last > 3 * 86400000) {
				localStorage.setItem("yearly-rewind:n:dup", String(Date.now()));
				S.showNotification?.("Yearly Rewind is installed twice. Open Yearly Rewind to fix it.", true);
			}
		} catch {}
		if (first.aware) {
			if (String(first.version || "") !== VERSION) first.suspend?.();
			return;
		}
		window.yearlyRewindTakeover = true;
	}
	const LOG = [];
	const logLine = (level, args) => {
		try {
			const text = args.map((a) => {
				if (a instanceof Error) return `${a.name}: ${a.message}${a.stack ? " @ " + String(a.stack).split("\n")[1]?.trim() : ""}`;
				if (typeof a === "string") return a;
				try { return JSON.stringify(a); } catch { return String(a); }
			}).join(" ").slice(0, 260);
			LOG.push(`${new Date().toISOString().slice(11, 19)} ${level} ${text}`);
			if (LOG.length > 40) LOG.shift();
		} catch {}
	};
	const log = { error: (...a) => { logLine("ERROR", a); console.error(...a); }, warn: (...a) => { logLine("WARN", a); console.warn(...a); } };
	if (!window.yearlyRewindListen) {
		window.yearlyRewindListen = true;
		const onFail = (e) => {
			const m = String(e.error?.stack || e.reason?.stack || e.filename || "");
			if (/yearly|rewind|openDashboard|launch|playScroll/i.test(m)) logLine("UNCAUGHT", [e.error || e.reason || e.message]);
		};
		window.addEventListener("error", onFail);
		window.addEventListener("unhandledrejection", onFail);
	}

	const AUTHOR = "@justttapo";
	const AUTHOR_URL = "https://x.com/justttapo";
	const REPO_URL = "https://github.com/apolololo/spotify-wrapped-pc";
	const RAW_URL = "https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/";
	const RELEASE = {
		version: VERSION,
		changelog: {
			en: ["The What's new window is redone: centered in the extension, a single scroll and the close button in the top right corner", "If two copies with different versions are installed (Marketplace and manual), the extension now switches itself off completely: no tracking, no update checks, no stories. It only shows the steps to fix it, and nothing runs in the background", "If both copies have the same version, everything keeps working. A discreet note and a button in Settings explain it and give the commands to turn off or delete the manual copy", "The manual install button in Settings only appears when a manual copy exists: neutral and optional when alone, amber and recommended when installed twice. It is hidden for Marketplace-only installs", "Fewer notifications: at most one popup at launch, the update popup comes back at most every 2 days (3 times per version), and the double install warning at most every 3 days", "The bug report adds useful details (tracking state, window size, duplicate install state, language), and its close button is now at the top right"],
			fr: ["La fenêtre Nouveautés est refaite : centrée dans l'extension, un seul défilement et le bouton fermer en haut à droite", "Si deux copies de versions différentes sont installées (Marketplace et manuelle), l'extension s'éteint complètement : plus de suivi, plus de recherche de mise à jour, plus de stories. Elle affiche seulement les étapes pour réparer et rien ne tourne en arrière-plan", "Si les deux copies ont la même version, tout continue de fonctionner. Une note discrète et un bouton dans les Réglages l'expliquent et donnent les commandes pour désactiver ou supprimer la copie manuelle", "Le bouton d'installation manuelle des Réglages apparaît seulement s'il existe une copie manuelle : neutre et optionnel quand elle est seule, orange et conseillé en cas de double installation. Il est masqué pour une installation Marketplace seule", "Moins de notifications : au plus une fenêtre au lancement, la fenêtre de mise à jour revient au plus tous les 2 jours (3 fois par version) et l'avertissement de double installation au plus tous les 3 jours", "Le signalement de bug ajoute des détails utiles (suivi, taille de fenêtre, état de la double installation, langue) et son bouton fermer est maintenant en haut à droite"],
		},
		fixes: { en: [], fr: [] },
	};

	const APP_KEY = "yearly-rewind:app";
	const releaseUrl = () => RAW_URL + "yearly-rewind.js";
	const mirrorUrl = () => "https://cdn.jsdelivr.net/gh/apolololo/spotify-wrapped-pc@main/yearly-rewind.js";
	const hasVersion = (code, v) => new RegExp(`^// VERSION: ${String(v).replace(/\./g, "\\.")}\\s*$`, "m").test(code);

	let accepted = null;
	try { accepted = JSON.parse(localStorage.getItem(APP_KEY)); } catch {}
	if (accepted?.version && !isNewer(VERSION, accepted.version) && (accepted.code || isNewer(accepted.version, VERSION)) && window.yearlyRewindSkip !== accepted.version) {
		window.yearlyRewindSkip = accepted.version;
		if (accepted.code) {
			try { return void new Function(accepted.code)(); }
			catch (e) {
				if (!(e instanceof EvalError)) log.warn("[Rewind] saved update ignored", e);
				else return loadRelease(accepted.version);
			}
		} else return loadRelease(accepted.version);
	}

	function loadRelease(v) {
		const script = document.createElement("script");
		script.src = mirrorUrl();
		script.onerror = () => { script.remove(); yearlyRewind(); };
		document.head.append(script);
	}

	const hashText = (text) => {
		let a = 5381, b = 52711;
		for (let i = 0; i < text.length; i++) {
			const c = text.charCodeAt(i);
			a = ((a * 33) ^ c) >>> 0;
			b = ((b * 31) + c) >>> 0;
		}
		return `${text.length}-${a.toString(36)}${b.toString(36)}`;
	};
	const remoteCode = () => fetchText(releaseUrl()).catch(() => fetchText(mirrorUrl()));

	async function installRelease(v) {
		if (!/^\d+\.\d+\.\d+$/.test(v)) throw new Error("Invalid version");
		const code = await remoteCode();
		if (!hasVersion(code, v)) throw new Error("Unexpected file");
		try { localStorage.setItem(APP_KEY, JSON.stringify({ version: v, code })); }
		catch { localStorage.setItem(APP_KEY, JSON.stringify({ version: v })); }
	}

	function defaultLanguage() {
		const locale = (S.Locale?.getLocale?.() || navigator.language || "en").toLowerCase();
		return locale.startsWith("fr") ? "fr" : "en";
	}
	let lang = (() => { try { return localStorage.getItem("yearly-rewind:lang"); } catch { return null; } })() || defaultLanguage();
	const isFr = () => lang === "fr";
	const dateLocale = () => (isFr() ? "fr-FR" : "en-US");
	const t = (fr, en) => (isFr() ? fr : en);
	const num = (n) => new Intl.NumberFormat(dateLocale()).format(Math.round(n));
	const minutes = (ms) => num(ms / 60000);
	const monthName = (m, style = "long") => new Date(2020, m, 1).toLocaleDateString(dateLocale(), { month: style });

	const store = {
		get(k) { try { return localStorage.getItem("yearly-rewind:" + k); } catch { return null; } },
		set(k, v) { try { localStorage.setItem("yearly-rewind:" + k, v); } catch (e) { log.warn("[Rewind]", e); } },
		del(k) { try { localStorage.removeItem("yearly-rewind:" + k); } catch {} },
	};

	const SCHEMA = 2;
	const migrate = (record) => record;
	let dbPromise;
	function db() {
		dbPromise ||= new Promise((resolve, reject) => {
			const open = (version) => {
				const req = version ? indexedDB.open("yearly-rewind", version) : indexedDB.open("yearly-rewind");
				req.onupgradeneeded = () => {
					const names = req.result.objectStoreNames;
					if (!names.contains("plays")) req.result.createObjectStore("plays", { keyPath: "id" });
					if (!names.contains("cache")) req.result.createObjectStore("cache");
				};
				req.onsuccess = () => {
					req.result.onversionchange = () => { req.result.close(); dbPromise = null; };
					resolve(req.result);
				};
				req.onerror = (e) => {
					if (version && req.error?.name === "VersionError") { e.preventDefault(); return open(); }
					dbPromise = null;
					reject(req.error);
				};
			};
			open(1);
		});
		return dbPromise;
	}
	async function tx(name, mode, fn) {
		const d = await db();
		return new Promise((resolve, reject) => {
			const trx = d.transaction(name, mode);
			const req = fn(trx.objectStore(name));
			trx.oncomplete = () => resolve(req?.result);
			trx.onerror = trx.onabort = () => reject(trx.error);
		});
	}
	const allPlays = () => tx("plays", "readonly", (s) => s.getAll());
	const putPlays = (list) => tx("plays", "readwrite", (s) => { list.forEach((p) => s.put(p)); });
	const clearPlays = () => tx("plays", "readwrite", (s) => s.clear());
	const cacheGet = (k) => tx("cache", "readonly", (s) => s.get(k)).catch(() => undefined);
	const cacheSet = (k, v) => tx("cache", "readwrite", (s) => s.put(v, k)).catch(() => {});

	const MIN_STORE = 1000;
	const MIN_PLAY = 1000;
	const TICK = 1000;
	const IDLE_TICK = 2000;
	const PENDING_EVERY = 2000;
	const BACKUP_EVERY = 10000;
	const SHORT_GAP = 10000;
	const MAX_GAP = 70000;
	let session = null;
	let lastTick = Date.now();
	let wasPlaying = false;
	let lastProgress = 0;
	let lastSave = 0;
	let lastBackup = 0;
	let backupTimer = 0;
	let stopEngine = null;

	function imageUrl(v) {
		if (!v) return "";
		if (v.startsWith("spotify:image:")) return "https://i.scdn.co/image/" + v.slice(14);
		return v.startsWith("https://") ? v : "";
	}

	const isMusic = (p) => !p.kind || p.kind === "music";
	function mediaKind(item, m) {
		if (/^spotify:track:|^spotify:local:/.test(item.uri)) return "music";
		if (!/^spotify:(episode|chapter):/.test(item.uri)) return "";
		const hint = JSON.stringify([item.type, item.mediaType, item.show?.type, item.show?.mediaType, Object.keys(m), m["media.type"], m.show_media_type]);
		return item.uri.startsWith("spotify:chapter:") || /audiobook|chapter/i.test(hint) ? "audiobook" : "podcast";
	}
	function currentTrack() {
		const item = S.Player.data?.item || S.Player.data?.track;
		if (!item?.uri || !/^spotify:(track|local|episode|chapter):/.test(item.uri)) return null;
		const m = item.metadata || {};
		if (m.is_advertisement === "true") return null;
		const kind = mediaKind(item, m);
		if (kind === "music") {
			return {
				uri: item.uri,
				title: item.name || m.title || "?",
				artist: item.artists?.[0]?.name || m.artist_name || "?",
				artistUri: item.artists?.[0]?.uri || m.artist_uri || "",
				album: item.album?.name || m.album_title || "",
				albumUri: item.album?.uri || m.album_uri || "",
				img: imageUrl(m.image_xlarge_url || m.image_url || item.album?.images?.[0]?.url || item.images?.[0]?.url),
				dur: Number(item.duration?.milliseconds ?? m.duration ?? 0),
			};
		}
		return {
			kind,
			uri: item.uri,
			title: item.name || m.title || "?",
			artist: item.show?.name || m.show_title || m.album_title || m.artist_name || m.publisher || "?",
			artistUri: item.show?.uri || m.show_uri || m.album_uri || "",
			album: "",
			albumUri: "",
			img: imageUrl(m.image_xlarge_url || m.image_url || item.show?.images?.[0]?.url || item.images?.[0]?.url),
			dur: Number(item.duration?.milliseconds ?? m.duration ?? 0),
		};
	}

	const toRecord = (x) => ({ ...x.track, id: `${x.start}|${x.track.uri}`, ts: x.last, ms: Math.round(x.ms), src: "live" });

	function journal() {
		try { const list = JSON.parse(store.get("journal") || "[]"); return Array.isArray(list) ? list : []; } catch { return []; }
	}
	const setJournal = (list) => (list.length ? store.set("journal", JSON.stringify(list)) : store.del("journal"));
	let flushing = null;
	function flush() {
		flushing ||= (async () => {
			const list = journal();
			if (!list.length) return;
			await putPlays(list);
			const done = new Set(list.map((p) => p.id + "|" + p.ms));
			setJournal(journal().filter((p) => !done.has(p.id + "|" + p.ms)));
			markDirty(list);
		})().catch((e) => log.error("[Rewind] save failed, will retry", e)).finally(() => (flushing = null));
		return flushing;
	}

	function finalize() {
		if (session && session.ms >= MIN_STORE) {
			const rec = toRecord(session);
			setJournal([...journal().filter((p) => p.id !== rec.id), rec]);
			store.del("pending");
			putPlays([rec]).then(() => markDirty([rec]))
				.catch((e) => log.error("[Rewind] save failed, will retry", e)).finally(flush);
		}
		session = null;
	}

	function savePending() {
		if (session && session.ms >= MIN_STORE) store.set("pending", JSON.stringify(toRecord(session)));
	}

	function listened(gap, track, progress) {
		if (gap <= SHORT_GAP) return gap;
		const dur = session.track.dur;
		const remaining = dur > 0 ? Math.max(0, dur - lastProgress) : MAX_GAP;
		if (!track || track.uri !== session.track.uri) return Math.min(gap, remaining);
		const moved = progress - lastProgress;
		return Math.min(gap, moved >= 0 ? moved : remaining);
	}

	const trackingOn = () => !!store.get("setup") && store.get("tracking") !== "off" && !window.yearlyRewindTakeover && !hardConflict();

	async function closeDb() {
		const open = dbPromise;
		dbPromise = null;
		if (open) (await open.catch(() => null))?.close();
	}

	async function setTracking(on) {
		if (on) {
			store.set("tracking", "on");
			startEngine();
			return;
		}
		tick();
		finalize();
		store.del("pending");
		store.set("tracking", "off");
		stopEngine?.();
		wasPlaying = false;
		await flush();
		await autoBackup();
		dirty.clear();
	}

	function tick() {
		const now = Date.now();
		const gap = Math.max(0, now - lastTick);
		lastTick = now;
		if (!trackingOn()) return;
		let track = null, progress = 0, playing = false;
		try {
			track = currentTrack();
			progress = S.Player.getProgress?.() || 0;
			playing = !!S.Player.isPlaying?.() && !S.Player.data?.isBuffering;
		} catch (e) { log.warn("[Rewind] player not ready", e); }

		if (session && wasPlaying) {
			const add = listened(gap, track, progress);
			session.ms += add;
			if (add > 0) session.last = now;
		}

		const restarted = session && track && session.track.uri === track.uri && track.dur > 0 &&
			progress < 5000 && progress < lastProgress &&
			(lastProgress > track.dur - 5000 || session.ms >= track.dur);

		const changed = session && (!track || session.track.uri !== track.uri || restarted);
		if (changed) finalize();
		if (!session && track) session = { track, start: now, last: now, ms: 0 };

		if (session && !session.saved && session.ms >= MIN_STORE) {
			session.saved = true;
			savePending();
			backupSoon();
		}

		const stateChanged = wasPlaying !== playing;
		lastProgress = progress;
		wasPlaying = playing;
		if (stateChanged || (playing && now - lastSave >= PENDING_EVERY)) {
			lastSave = now;
			savePending();
		}
		if (stateChanged && !playing) backupSoon();
		else if (playing && now - lastBackup >= BACKUP_EVERY) {
			flush();
			backupSoon();
		}
	}

	function recoverPending() {
		const raw = store.get("pending");
		if (!raw) return flush();
		try {
			const rec = JSON.parse(raw);
			if (rec?.id) setJournal([...journal().filter((p) => p.id !== rec.id), rec]);
		} catch (e) { log.warn("[Rewind] unreadable pending entry", e); }
		store.del("pending");
		return flush();
	}

	async function snapshot() {
		const byId = new Map((await allPlays()).map((p) => [p.id, p]));
		journal().forEach((p) => byId.set(p.id, p));
		if (session && session.ms >= MIN_STORE) byId.set(toRecord(session).id, toRecord(session));
		return [...byId.values()];
	}

	const norm = (s) => String(s || "").trim().toLowerCase();
	const songKey = (p) => norm(p.artist) + "\u0001" + norm(p.title);

	function parseImport(json) {
		const rows = Array.isArray(json) ? json : json?.plays;
		if (!Array.isArray(rows)) return [];
		const out = [];
		for (const r of rows) {
			if (!r || typeof r !== "object") continue;
			let p = null;
			if ("ms_played" in r && !r.master_metadata_track_name && (r.episode_name || r.audiobook_title)) {
				const book = !!r.audiobook_title;
				p = {
					kind: book ? "audiobook" : "podcast",
					ts: Date.parse(r.ts), ms: Number(r.ms_played),
					uri: (book ? r.audiobook_chapter_uri || r.audiobook_uri : r.spotify_episode_uri) || "",
					title: (book ? r.audiobook_chapter_title : r.episode_name) || "?",
					artist: (book ? r.audiobook_title : r.episode_show_name) || "?", album: "",
				};
			} else if ("ms_played" in r) {
				if (!r.master_metadata_track_name) continue;
				p = {
					ts: Date.parse(r.ts), ms: Number(r.ms_played),
					uri: r.spotify_track_uri || "", title: r.master_metadata_track_name,
					artist: r.master_metadata_album_artist_name || "?", album: r.master_metadata_album_album_name || "",
				};
			} else if ("msPlayed" in r) {
				if (!r.trackName) continue;
				p = {
					ts: Date.parse(String(r.endTime).replace(" ", "T") + "Z"), ms: Number(r.msPlayed),
					uri: "", title: r.trackName, artist: r.artistName || "?", album: "",
				};
			} else if (r.title && r.artist) {
				p = migrate({ ...r, ts: Number(r.ts), ms: Number(r.ms) }, json?.schema || 1);
			}
			if (!p || !Number.isFinite(p.ts) || !(p.ms >= MIN_STORE)) continue;
			out.push({
				artistUri: "", albumUri: "", img: "", dur: 0, src: "import", ...p,
				id: p.id || `i${p.ts}|${p.uri || songKey(p)}`,
			});
		}
		return out;
	}

	function combine(a, b) {
		const [long, short] = b.ms > a.ms ? [b, a] : [a, b];
		const out = { ...short, ...long };
		for (const k of Object.keys(short)) if (!out[k] && short[k]) out[k] = short[k];
		return out;
	}
	const differs = (a, b) => Object.keys(b).some((k) => b[k] !== a[k] && typeof b[k] !== "object");

	const startOf = (p) => Number(String(p.id).split("|")[0]);
	function sameListen(a, b) {
		if (a.src === "live" && b.src === "live") return startOf(a) < b.ts && startOf(b) < a.ts;
		if (a.src !== "live" && b.src !== "live") return Math.abs(a.ts - b.ts) < 61000;
		if (Math.abs(a.ts - b.ts) < 120000) return true;
		const [live, other] = a.src === "live" ? [a, b] : [b, a];
		const start = startOf(live);
		return start > 0 && other.ts >= start - 30000 && other.ts - other.ms <= live.ts + 30000;
	}

	function dedupe(incoming, existing) {
		const keys = (p) => (p.uri ? [songKey(p), p.uri] : [songKey(p)]);
		const byId = new Map(existing.map((p) => [p.id, p]));
		const seen = new Map();
		for (const p of existing) {
			for (const k of keys(p)) {
				if (!seen.has(k)) seen.set(k, []);
				seen.get(k).push(p);
			}
		}
		const out = new Map();
		for (const p of incoming) {
			const current = byId.get(p.id);
			if (current) {
				const merged = combine(current, p);
				if (differs(current, merged)) { byId.set(p.id, merged); out.set(p.id, merged); }
			} else if (!keys(p).some((k) => seen.get(k)?.some((q) => sameListen(p, q)))) {
				byId.set(p.id, p);
				out.set(p.id, p);
			}
		}
		return [...out.values()];
	}

	async function importFiles(files) {
		let added = 0;
		let failed = 0;
		for (const file of files) {
			try {
				const fresh = dedupe(parseImport(JSON.parse(await file.text())), await allPlays());
				await putPlays(fresh);
				added += fresh.length;
			} catch (e) {
				log.error("[Rewind] import", file.name, e);
				failed++;
			}
		}
		if (added) autoBackup(true).catch(log.warn);
		return { added, failed };
	}

	function download(name, blob) {
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = name;
		document.body.append(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(a.href), 5000);
	}

	const BACKUP_FILE = /^(yearly-rewind.*|\d{4}-\d{2})\.json$/i;
	const dirty = new Map();
	const markDirty = (records) => {
		records.forEach((p) => dirty.set(p.id, p));
		backupSoon();
	};
	const folderSupported = () => typeof window.showDirectoryPicker === "function";
	const folderHandle = () => cacheGet("backup-folder");
	const folderAllowed = async (h) => !h.queryPermission || (await h.queryPermission({ mode: "readwrite" })) === "granted";
	const monthKey = (p) => dayKey(new Date(p.ts)).slice(0, 7);
	const fileContent = (plays) => JSON.stringify({ app: "yearly-rewind", schema: SCHEMA, plays });

	async function dataFolder(root) {
		if (root.name === "data") return root;
		const base = root.name === "YearlyRewind" ? root : await root.getDirectoryHandle("YearlyRewind", { create: true });
		return base.getDirectoryHandle("data", { create: true });
	}

	async function readBackup(dir, name) {
		let file;
		try { file = await (await dir.getFileHandle(name)).getFile(); }
		catch (e) { if (e.name === "NotFoundError") return { schema: SCHEMA, plays: [] }; throw e; }
		const text = await file.text();
		if (!text) return { schema: SCHEMA, plays: [] };
		const json = JSON.parse(text);
		return { schema: json.schema || 1, plays: parseImport(json) };
	}

	async function runBackup(force) {
		const dir = await folderHandle();
		if (!dir) {
			dirty.clear();
			return "off";
		}
		if (!(await folderAllowed(dir))) return "permission";
		const pending = [...dirty.values()];
		const batch = force ? await snapshot() : [...pending];
		if (!force && session && session.ms >= MIN_STORE) batch.push(toRecord(session));
		if (!batch.length) return "idle";
		const months = new Map();
		for (const p of batch) {
			if (!months.has(monthKey(p))) months.set(monthKey(p), []);
			months.get(monthKey(p)).push(p);
		}
		const target = await dataFolder(dir);
		let status = "ok";
		for (const [month, records] of months) {
			const name = month + ".json";
			const file = await readBackup(target, name);
			if (file.schema > SCHEMA) { status = "newer"; continue; }
			const merged = new Map(file.plays.map((p) => [p.id, p]));
			records.forEach((p) => merged.set(p.id, merged.has(p.id) ? combine(merged.get(p.id), p) : p));
			const writable = await (await target.getFileHandle(name, { create: true })).createWritable();
			await writable.write(fileContent([...merged.values()]));
			await writable.close();
		}
		if (status === "ok") {
			pending.forEach((p) => { if (dirty.get(p.id) === p) dirty.delete(p.id); });
			store.set("backup-at", String(Date.now()));
		}
		return status;
	}

	let backupChain = Promise.resolve();
	function autoBackup(force = false) {
		backupChain = backupChain.then(() => runBackup(force)).catch((e) => {
			log.error("[Rewind] automatic backup", e);
			return "error";
		});
		return backupChain;
	}

	function backupSoon() {
		if (backupTimer || !trackingOn()) return;
		backupTimer = setTimeout(async () => {
			backupTimer = 0;
			lastBackup = Date.now();
			const status = await autoBackup();
			if ((status === "permission" || status === "error") && store.get("setup")) await ensureAccess().catch(log.warn);
		}, 250);
	}

	async function restoreFile(dir, name, strict) {
		try {
			if (strict && !/^yearly-rewind/i.test(name)) {
				const json = JSON.parse(await (await (await dir.getFileHandle(name)).getFile()).text());
				if (json?.app !== "yearly-rewind") return null;
			}
			const fresh = dedupe((await readBackup(dir, name)).plays, await allPlays());
			await putPlays(fresh);
			return fresh.length;
		} catch (e) {
			log.warn("[Rewind] skipped", name, e);
			return null;
		}
	}

	async function restoreFolder(dir, depth = 0) {
		let added = 0;
		for await (const [name, handle] of dir.entries()) {
			if (handle.kind === "directory") {
				if (depth < 2 && (name === "YearlyRewind" || name === "data")) added += await restoreFolder(handle, depth + 1);
				continue;
			}
			if (BACKUP_FILE.test(name)) added += (await restoreFile(dir, name)) || 0;
		}
		return added;
	}

	const SEARCH_DEPTH = 8;
	const SEARCH_LIMIT = 30000;
	const SEARCH_SKIP = /^[.$]|^(node_modules|appdata|windows|program files.*)$/i;

	async function searchBackups(root) {
		const queue = [[root, 0]];
		let seen = 0, added = 0, files = 0;
		for (let i = 0; i < queue.length && seen < SEARCH_LIMIT; i++) {
			const [dir, depth] = queue[i];
			queue[i] = null;
			try {
				for await (const [name, handle] of dir.entries()) {
					if (++seen > SEARCH_LIMIT) break;
					if (handle.kind === "directory") {
						if (depth < SEARCH_DEPTH && !SEARCH_SKIP.test(name)) queue.push([handle, depth + 1]);
						continue;
					}
					if (!BACKUP_FILE.test(name)) continue;
					const count = await restoreFile(dir, name, depth > 0);
					if (count === null) continue;
					files++;
					added += count;
				}
			} catch (e) { log.warn("[Rewind] unreadable folder", e); }
		}
		return { added, files, partial: seen >= SEARCH_LIMIT };
	}

	const pickFolder = (mode = "read", startIn = "documents") => window.showDirectoryPicker({ mode, startIn });

	const OS = (() => {
		const p = String(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || "");
		return /mac|darwin/i.test(p) ? "mac" : /win/i.test(p) ? "win" : "linux";
	})();
	const DEFAULT_PATH = () => {
		const me = t("<ton nom>", "<your name>");
		return OS === "win" ? `C:\\Users\\${me}\\Documents\\YearlyRewind\\data` : OS === "mac" ? `/Users/${me}/Documents/YearlyRewind/data` : `/home/${me}/Documents/YearlyRewind/data`;
	};
	function folderPath(dir) {
		if (!dir) return DEFAULT_PATH();
		const tail = dir.name === "data" ? "" : dir.name === "YearlyRewind" ? "\\data" : "\\YearlyRewind\\data";
		return dir.name ? `…\\${dir.name}${tail}` : `…${tail}`;
	}

	async function connectFolder(dir) {
		previousFolder = null;
		const old = await folderHandle();
		let added = 0;
		if (old && !(await sameFolder(old, dir).catch(() => false))) {
			try { if (await folderAllowed(old)) { added += (await searchBackups(old)).added; previousFolder = old; } } catch (e) { log.warn("[Rewind] old folder", e); }
		}
		added += await restoreFolder(dir);
		await tx("cache", "readwrite", (x) => x.put(dir, "backup-folder"));
		await tx("cache", "readwrite", (x) => x.delete("pending-folder"));
		store.set("layout", "2");
		const status = await autoBackup(true);
		if (status !== "ok" && status !== "idle") throw new Error("backup " + status);
		return added;
	}

	async function mergeFolder() {
		const result = await searchBackups(await pickFolder());
		if (result.added) await autoBackup(true);
		return result;
	}

	async function syncFolder() {
		const dir = await folderHandle();
		if (!dir || !(await folderAllowed(dir))) return dir ? "permission" : "off";
		if (store.get("layout") !== "2") {
			await restoreFolder(dir);
			store.set("layout", "2");
		}
		return autoBackup(true);
	}

	async function checkAccess() {
		if (!folderSupported()) return "unsupported";
		const dir = await folderHandle();
		if (!dir) return "off";
		try {
			if (!(await folderAllowed(dir))) return "permission";
			const target = await dataFolder(dir);
			const name = "yr-access-test.txt";
			const writable = await (await target.getFileHandle(name, { create: true })).createWritable();
			await writable.write("ok");
			await writable.close();
			await target.removeEntry(name);
			return "ok";
		} catch (e) {
			log.warn("[Rewind] access test", e);
			return e.name === "NotAllowedError" ? "permission" : "error";
		}
	}

	const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

	function mediaStats(all, year) {
		const out = { music: { ms: 0 }, podcast: { ms: 0, shows: [], episodes: 0 }, audiobook: { ms: 0, shows: [], episodes: 0 } };
		const groups = { podcast: new Map(), audiobook: new Map() };
		for (const p of all) {
			if (new Date(p.ts).getFullYear() !== year) continue;
			const kind = isMusic(p) ? "music" : p.kind;
			if (!out[kind]) continue;
			out[kind].ms += p.ms;
			if (kind === "music") continue;
			const key = norm(p.artist);
			let e = groups[kind].get(key);
			if (!e) groups[kind].set(key, (e = { name: p.artist, ms: 0, ids: new Set(), img: "" }));
			e.ms += p.ms;
			e.ids.add(p.uri);
			e.img ||= p.img;
		}
		for (const kind of ["podcast", "audiobook"]) {
			out[kind].shows = [...groups[kind].values()].map((e) => ({ name: e.name, ms: e.ms, episodes: e.ids.size, img: e.img })).sort((a, b) => b.ms - a.ms);
			out[kind].episodes = out[kind].shows.reduce((a, e) => a + e.episodes, 0);
		}
		return out;
	}

	function compute(all, year) {
		const media = mediaStats(all, year);
		const plays = all.filter(isMusic);
		const list = plays.filter((p) => new Date(p.ts).getFullYear() === year).sort((a, b) => a.ts - b.ts);
		const artists = new Map(), tracks = new Map(), albums = new Map(), days = new Map();
		const months = Array(12).fill(0), hours = Array(24).fill(0), weekdays = Array(7).fill(0);
		let totalMs = 0, count = 0;

		function bump(map, key, p, extra) {
			let e = map.get(key);
			if (!e) map.set(key, (e = { ...extra, ms: 0, plays: 0, uri: "", artistUri: "", img: "", firstTs: p.ts }));
			e.ms += p.ms;
			if (p.ms >= MIN_PLAY) e.plays++;
			e.uri ||= p.uri;
			e.artistUri ||= p.artistUri;
			e.img ||= p.img;
			(e.dayset ||= new Set()).add(dayKey(new Date(p.ts)));
			(e.songset ||= new Set()).add(songKey(p));
		}

		for (const p of list) {
			const d = new Date(p.ts);
			totalMs += p.ms;
			if (p.ms >= MIN_PLAY) count++;
			months[d.getMonth()] += p.ms;
			hours[d.getHours()] += p.ms;
			weekdays[(d.getDay() + 6) % 7] += p.ms;
			const dk = dayKey(d);
			days.set(dk, (days.get(dk) || 0) + p.ms);
			bump(artists, norm(p.artist), p, { name: p.artist });
			bump(tracks, songKey(p), p, { name: p.title, artist: p.artist });
			if (p.album) bump(albums, norm(p.artist) + "\u0001" + norm(p.album), p, { name: p.album, artist: p.artist });
		}

		const listened = (map) => [...map.values()].filter((e) => e.plays);
		let streak = 0, run = 0, prev = null;
		for (const k of [...days.keys()].sort()) {
			const [y, m, d] = k.split("-").map(Number);
			const n = Date.UTC(y, m - 1, d) / 86400000;
			run = prev !== null && n - prev === 1 ? run + 1 : 1;
			streak = Math.max(streak, run);
			prev = n;
		}

		const before = new Set(plays.filter((p) => new Date(p.ts).getFullYear() < year).map((p) => norm(p.artist)));
		const byMs = (a, b) => b.ms - a.ms;
		const ranked = listened(tracks).sort((a, b) => b.plays - a.plays || b.ms - a.ms);
		const best = listened(artists).sort(byMs)[0];
		const perDay = new Map();
		let repeat = null;
		for (const p of list) {
			if (p.ms < MIN_PLAY) continue;
			const k = dayKey(new Date(p.ts)) + "\u0001" + songKey(p);
			const n = (perDay.get(k) || 0) + 1;
			perDay.set(k, n);
			if (!repeat || n > repeat.n) repeat = { n, name: p.title, artist: p.artist, day: dayKey(new Date(p.ts)) };
		}
		const earlier = plays.filter((p) => new Date(p.ts).getFullYear() === year - 1);
		const earlierArtists = new Set(earlier.filter((p) => p.ms >= MIN_PLAY).map((p) => norm(p.artist)));
		const previous = earlierArtists.size
			? { totalMs: earlier.reduce((a, p) => a + p.ms, 0), artistCount: earlierArtists.size }
			: null;
		return {
			media, previous, albumCount: listened(albums).length,
			year, totalMs, count, months, hours, weekdays, days, repeat, streak,
			artistTopTrack: best ? ranked.find((x) => norm(x.artist) === norm(best.name)) : null,
			activeDays: days.size,
			topDay: [...days].sort((a, b) => b[1] - a[1])[0] || null,
			topHour: hours.indexOf(Math.max(...hours)),
			first: list[0] || null,
			firstTs: list[0]?.ts || null,
			discoveries: before.size ? listened(artists).filter((a) => !before.has(norm(a.name))).length : null,
			artistCount: listened(artists).length,
			trackCount: ranked.length,
			artists: listened(artists).sort(byMs),
			tracks: ranked,
			albums: listened(albums).sort(byMs),
		};
	}

	function idToHex(id) {
		const chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
		let n = 0n;
		for (const c of id) n = n * 62n + BigInt(chars.indexOf(c));
		return n.toString(16).padStart(32, "0");
	}
	const timeout = (promise, ms = 6000) =>
		Promise.race([promise, new Promise((_, r) => setTimeout(() => r(new Error("timeout")), ms))]);
	const metadata = (type, hex) =>
		timeout(S.CosmosAsync.get(`https://spclient.wg.spotify.com/metadata/4/${type}/${hex}?market=from_token`));
	const fileUrl = (images) => {
		const best = [...(images || [])].sort((a, b) => (b.width || 0) - (a.width || 0))[0];
		return best?.file_id ? "https://i.scdn.co/image/" + best.file_id : "";
	};

	async function trackInfo(uri) {
		if (!uri?.startsWith("spotify:track:")) return null;
		const cached = await cacheGet("track2:" + uri);
		if (cached) return cached;
		try {
			const m = await metadata("track", idToHex(uri.split(":")[2]));
			const info = {
				img: fileUrl(m.album?.cover_group?.image),
				artistGid: m.artist?.[0]?.gid || "",
				year: Number(m.album?.date?.year) || 0,
			};
			if (info.img || info.artistGid) await cacheSet("track2:" + uri, info);
			return info;
		} catch { return null; }
	}

	async function artistImage(artist) {
		const key = "artist:" + norm(artist.name);
		const cached = await cacheGet(key);
		if (cached) return cached;
		let url = "";
		if (artist.artistUri && S.GraphQL?.Definitions?.queryArtistOverview) {
			try {
				const res = await timeout(S.GraphQL.Request(S.GraphQL.Definitions.queryArtistOverview, {
					uri: artist.artistUri, locale: S.Locale?.getLocale?.() || "en", includePrerelease: false,
				}));
				url = res?.data?.artistUnion?.visuals?.avatarImage?.sources?.[0]?.url || "";
			} catch {}
		}
		if (!url) {
			try {
				const gid = artist.artistUri
					? idToHex(artist.artistUri.split(":")[2])
					: (await trackInfo(artist.uri))?.artistGid;
				if (gid) {
					const m = await metadata("artist", gid);
					url = fileUrl(m.portrait_group?.image || m.portrait);
				}
			} catch {}
		}
		if (url) await cacheSet(key, url);
		return url;
	}

	const NOT_GENRE = /^(seen live|favou?rites?|american|british|french|français|english|german|canadian|swedish|usa|uk|male|female|vocalists?|male vocalists?|female vocalists?|singer|rapper|producer|composer|band|group|\d{2,4}s?|death by .*|special purpose.*)$/i;
	let lastMb = 0;

	async function artistGenres(name) {
		const key = "genres:" + norm(name);
		const cached = await cacheGet(key);
		if (cached) return cached;
		const wait = lastMb + 1100 - Date.now();
		lastMb = Math.max(Date.now(), lastMb + 1100);
		if (wait > 0) await new Promise((r) => setTimeout(r, wait));
		try {
			const q = encodeURIComponent(`artist:"${name.replace(/["\\]/g, " ")}"`);
			const res = await timeout(fetch(`https://musicbrainz.org/ws/2/artist?query=${q}&fmt=json&limit=5`));
			if (!res.ok) return null;
			const data = await res.json();
			const match = data.artists?.find((a) => norm(a.name) === norm(name) && a.tags?.length);
			const tags = (match?.tags || [])
				.filter((x) => x.count > 0 && !NOT_GENRE.test(x.name))
				.sort((a, b) => b.count - a.count).slice(0, 3).map((x) => x.name.toLowerCase());
			await cacheSet(key, tags);
			return tags;
		} catch { return null; }
	}

	async function topGenres(stats, onProgress, stopped) {
		const scores = new Map();
		const subset = stats.artists.slice(0, 30);
		let errors = 0;
		for (let i = 0; i < subset.length && errors < 3 && !stopped?.(); i++) {
			const tags = await artistGenres(subset[i].name);
			if (!tags) { errors++; continue; }
			tags.forEach((g, rank) => scores.set(g, (scores.get(g) || 0) + subset[i].ms / (rank + 1)));
			onProgress?.(i + 1, subset.length);
		}
		const total = [...scores.values()].reduce((a, b) => a + b, 0);
		return [...scores].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, v]) => ({ name, share: v / total }));
	}

	async function colorsFrom(src) {
		const img = await loadImage(src);
		if (!img) return null;
		const g = el("canvas", { width: "32", height: "32" }).getContext("2d", { willReadFrequently: true });
		g.drawImage(img, 0, 0, 32, 32);
		const data = g.getImageData(0, 0, 32, 32).data;
		const bins = Array.from({ length: 12 }, () => ({ w: 0, s: 0 }));
		for (let i = 0; i < data.length; i += 4) {
			const r = data[i] / 255, gr = data[i + 1] / 255, b = data[i + 2] / 255;
			const max = Math.max(r, gr, b), min = Math.min(r, gr, b), d = max - min;
			if (max < 0.15 || d < 0.08) continue;
			const sat = d / max;
			let h = max === r ? ((gr - b) / d) % 6 : max === gr ? (b - r) / d + 2 : (r - gr) / d + 4;
			h = (h * 60 + 360) % 360;
			const bin = bins[Math.floor(h / 30) % 12];
			bin.w += sat * max;
			bin.s += sat * sat * max;
		}
		const ranked = bins.map((b, i) => ({ i, ...b })).sort((x, y) => y.w - x.w);
		if (ranked[0].w < 0.5) return ["#3a3b46", "#0d0d12", "#9a9bab"];
		const hue = ranked[0].i * 30 + 15;
		const other = ranked.find((b) => b.w > ranked[0].w * 0.25 && Math.min(Math.abs(b.i - ranked[0].i), 12 - Math.abs(b.i - ranked[0].i)) >= 2);
		const second = other ? other.i * 30 + 15 : (hue + 40) % 360;
		return [`hsl(${hue} 62% 30%)`, `hsl(${second} 55% 9%)`, `hsl(${hue} 80% 62%)`];
	}

	async function decorate(stats) {
		const items = [...stats.tracks.slice(0, 5), ...stats.albums.slice(0, 5)];
		await Promise.all(items.map(async (it) => { it.img ||= (await trackInfo(it.uri))?.img || ""; }));
		await Promise.all(stats.artists.slice(0, 5).map(async (a) => {
			a.photo = (await artistImage(a)) || a.img || (await trackInfo(a.uri))?.img || "";
		}));
		const tinted = [...stats.artists.slice(0, 5).map((x) => [x, x.photo]), ...stats.tracks.slice(0, 5).map((x) => [x, x.img]), ...stats.albums.slice(0, 5).map((x) => [x, x.img])];
		await Promise.all(tinted.map(async ([item, src]) => { item.theme = await colorsFrom(src).catch(() => null); }));
		const years = [];
		await Promise.all(stats.tracks.slice(0, 40).map(async (x) => {
			const y = (await trackInfo(x.uri))?.year;
			if (y) years.push({ year: y, weight: Math.max(1, x.plays) });
		}));
		years.sort((a, b) => a.year - b.year);
		let half = years.reduce((a, y) => a + y.weight, 0) / 2;
		const middle = years.find((y) => (half -= y.weight) <= 0);
		stats.era = middle ? { year: middle.year, oldest: years[0].year, newest: years[years.length - 1].year } : null;
		return stats;
	}

	function el(tag, attrs = {}, ...children) {
		const node = document.createElement(tag);
		for (const [k, v] of Object.entries(attrs)) {
			if (k === "style") node.style.cssText = v;
			else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
			else node.setAttribute(k, v);
		}
		node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
		return node;
	}
	const div = (cls, ...c) => el("div", { class: cls }, ...c);
	const anim = (node, i) => { node.classList.add("yr-in"); node.style.animationDelay = `${i * 0.18}s`; return node; };
	const picture = (src, cls) => (src ? el("img", { class: cls, src, alt: "" }) : div(cls + " yr-noimg", "♪"));

	const CSS = `
.yr-overlay{position:fixed;inset:0;z-index:99999;background:rgba(5,4,12,.55);backdrop-filter:blur(28px) saturate(1.5);display:flex;align-items:center;justify-content:center;color:#fff;color-scheme:dark;font-family:-apple-system,"SF Pro Display","Segoe UI Variable Display",var(--font-family,system-ui),sans-serif}
.yr-overlay *{box-sizing:border-box}
.yr-panel{position:relative;width:min(780px,94vw);height:min(660px,90vh);display:flex;flex-direction:column;overflow:hidden;border-radius:32px;padding:28px;background:radial-gradient(120% 90% at 0% 0%,rgba(130,80,255,.34),transparent 55%),radial-gradient(100% 90% at 100% 100%,rgba(255,80,160,.24),transparent 55%),radial-gradient(80% 60% at 100% 0%,rgba(40,200,220,.18),transparent 60%),rgba(28,28,38,.66);border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(255,255,255,.06),0 40px 100px rgba(0,0,0,.55);backdrop-filter:blur(40px) saturate(1.8);animation:yr-up .4s cubic-bezier(.2,.8,.2,1) both}
.yr-panel h1{font-size:30px;font-weight:800;letter-spacing:-.025em;margin:0;color:#fff}
.yr-muted{color:rgba(235,235,245,.62);font-size:13px;line-height:1.5}
.yr-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;align-items:center}
.yr-btn{border:1px solid rgba(255,255,255,.16);border-radius:999px;background:rgba(255,255,255,.1);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.2);font:600 14px inherit;font-family:inherit;transition:background .2s,transform .2s}
.yr-btn{padding:10px 18px;cursor:pointer}
.yr-btn:hover{background:rgba(255,255,255,.18)}
.yr-btn:active{transform:scale(.96)}
.yr-primary,.yr-primary:hover{background:linear-gradient(180deg,#4cf08a,#1ed760);color:#04210f;border-color:rgba(255,255,255,.4)}
.yr-primary:hover{filter:brightness(1.08)}
.yr-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:16px}
.yr-card,.yr-box{background:linear-gradient(160deg,rgba(255,255,255,.13),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 8px 24px rgba(0,0,0,.18);border-radius:20px;min-width:0}
.yr-card{padding:14px 16px}
.yr-card b{display:block;font-size:26px;font-weight:800;letter-spacing:-.02em}
.yr-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:10px}
.yr-head{display:flex;justify-content:space-between;align-items:center;gap:12px}
.yr-tabs{display:inline-flex;gap:4px;margin-top:16px;padding:4px;border-radius:999px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}
.yr-tab{background:none;border:0;border-radius:999px;color:rgba(235,235,245,.65);font-weight:600;font-size:13px;padding:8px 16px;cursor:pointer}
.yr-tab[aria-selected=true]{color:#fff;background:rgba(255,255,255,.18);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 2px 10px rgba(0,0,0,.25)}
.yr-head,.yr-tabs{flex:none}
.yr-tabs{display:grid!important;grid-template-columns:repeat(3,1fr);width:100%}
.yr-body{flex:1;min-height:0;overflow-y:auto;scrollbar-gutter:stable;margin-top:4px;padding-right:4px}
.yr-body .yr-actions .yr-btn{min-width:118px}
.yr-dialog{width:min(480px,92vw);max-height:90vh;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;padding:30px;border-radius:30px;background:radial-gradient(120% 90% at 0% 0%,rgba(130,80,255,.34),transparent 60%),rgba(30,30,42,.88);border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 40px 100px rgba(0,0,0,.55);animation:yr-up .35s ease both}
.yr-dialog{position:relative}
.yr-dx{position:absolute;top:12px;right:12px;width:32px;height:32px;padding:6px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2}
.yr-dx:hover{background:rgba(255,255,255,.2)}
.yr-dx svg{width:100%;height:100%}
.yr-dialog h2{margin:0;font-size:22px;font-weight:800;color:#fff}
.yr-icon{font-size:40px;line-height:1}
.yr-setup{height:min(520px,92vh);justify-content:safe center}
.yr-steps{display:flex;gap:6px;margin-top:6px}
.yr-steps i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.25)}
.yr-steps i.on{background:#4cf08a}
.yr-actions.center{justify-content:center}
.yr-selected,.yr-selected:hover{background:rgba(76,240,138,.22);border-color:#4cf08a}
.yr-warning{font-size:13px;line-height:1.5;padding:10px 14px;border-radius:14px;background:rgba(255,69,58,.14);border:1px solid rgba(255,105,97,.45);color:#ffd2cf}
.yr-danger,.yr-danger:hover{background:linear-gradient(180deg,#ff5b50,#e0352b);border-color:rgba(255,255,255,.35);color:#fff}
.yr-danger:hover{filter:brightness(1.1)}
.yr-btn:disabled{opacity:.4;cursor:not-allowed;filter:none}
.yr-confirm{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(8,6,14,.72);backdrop-filter:blur(10px);border-radius:inherit}
.yr-confirm .yr-dialog{max-width:92%;max-height:94%}
.yr-changes{align-self:stretch;padding:12px 14px;text-align:left;font-size:13px;line-height:1.6;border-radius:16px;background:rgba(255,255,255,.08);max-height:34vh;overflow:auto;flex:none}
.yr-changes h3{margin:0;font-size:13px;color:#4cf08a}
.yr-changes ul{margin:4px 0 8px;padding-left:18px}
.yr-foot{flex:none;display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;min-height:34px}
.yr-version{background:none;border:0;padding:0;color:rgba(235,235,245,.55);font:600 12px inherit;font-family:inherit;cursor:pointer}
.yr-version:hover{color:#fff;text-decoration:underline}
.yr-update{padding:7px 14px!important;font-size:13px!important}
.yr-update[hidden]{display:none}
.yr-notes{z-index:6}
a.yr-btn{text-decoration:none;display:inline-block}
a.yr-primary,a.yr-primary:hover{color:#04210f}
.yr-check{display:flex;gap:8px;align-items:center;font-size:14px;cursor:pointer}
.yr-spinner{width:44px;height:44px;border-radius:50%;border:4px solid rgba(255,255,255,.18);border-top-color:#4cf08a;animation:yr-spin .9s linear infinite}
.yr-progress{width:100%;height:8px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}
.yr-progress i{display:block;height:100%;width:0;border-radius:99px;background:#4cf08a;transition:width .4s}
@keyframes yr-spin{to{transform:rotate(360deg)}}
.yr-box{padding:16px}
.yr-box h3{margin:0 0 8px;font-size:15px;color:#fff}
.yr-line{display:flex;gap:8px;align-items:center;height:42px;padding:0;font-size:13px}
.yr-box>h3{height:22px;line-height:22px;margin-bottom:8px}
.yr-veiled{position:relative;cursor:pointer}
.yr-veiled:focus-visible{outline:2px solid #b6ff3b;outline-offset:2px}
.yr-blur{filter:blur(7px);user-select:none;pointer-events:none}
.yr-hide{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);margin-top:-6px;padding:7px 14px;border-radius:999px;background:rgba(7,5,13,.82);border:1px solid rgba(255,255,255,.28);font-size:12px;font-weight:800;white-space:nowrap}
.yr-card.yr-veiled{position:relative;min-height:84px}
.yr-card.yr-veiled .yr-hide{top:42%}
.yr-pos{width:14px;color:#4cf08a;font-weight:800;flex:none}
.yr-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yr-line .yr-muted{white-space:nowrap}
.yr-entry{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-top:10px}
.yr-entry h3{margin-bottom:2px}
.yr-actions{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.yr-about{margin-top:16px}
.yr-link{color:#4cf08a;font-weight:600;font-size:13px;text-decoration:none}
.yr-link:hover{text-decoration:underline}
.yr-stage{position:relative;width:min(460px,96vw,calc(94vh * 9 / 16));aspect-ratio:9/16;border-radius:20px;overflow:hidden;cursor:pointer;user-select:none;container-type:size;background:#0b0814;box-shadow:0 30px 90px rgba(0,0,0,.6)}
.yr-slide{position:absolute;inset:0;overflow:hidden;background:linear-gradient(165deg,var(--a),var(--b) 75%)}
.yr-blob{position:absolute;width:90cqw;height:90cqw;border-radius:50%;filter:blur(16cqw);opacity:.55;background:var(--c);animation:yr-drift 9s ease-in-out infinite alternate}
.yr-blob.b1{top:-30cqw;right:-35cqw}
.yr-blob.b2{bottom:-35cqw;left:-40cqw;animation-delay:-4s;opacity:.35}
.yr-bg{position:absolute;inset:-12%;width:124%;height:124%;object-fit:cover;filter:blur(9cqw) brightness(.38) saturate(1.4)}
.yr-content{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2cqh;padding:10cqh 7cqw 5cqh;text-align:center}
.yr-bars{position:absolute;top:12px;left:12px;right:12px;display:flex;gap:4px;z-index:2}
.yr-bar{flex:1;height:3px;background:rgba(255,255,255,.3);border-radius:2px;overflow:hidden}
.yr-bar i{display:block;height:100%;width:0;background:#fff}
.yr-close{position:absolute;top:22px;right:12px;z-index:3;background:rgba(0,0,0,.35);border:0;color:#fff;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:18px}
.yr-kicker{font-size:3.4cqw;font-weight:800;letter-spacing:.18em;text-transform:uppercase;opacity:.75}
.yr-title{font-size:8.6cqw;font-weight:900;line-height:1.12;padding-bottom:.06em;letter-spacing:-.02em;overflow-wrap:anywhere;max-width:100%;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;flex:none}
.yr-huge{font-size:22cqw;font-weight:900;line-height:.95;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.yr-sub{font-size:4.2cqw;font-weight:600;opacity:.88;line-height:1.35}
.yr-hero{width:min(64cqw,36cqh);height:min(64cqw,36cqh);object-fit:cover;border-radius:4cqw;box-shadow:0 3cqh 7cqh rgba(0,0,0,.5);flex:none}
.yr-round{border-radius:50%}
.yr-noimg{display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.12);flex:none}
.yr-stats{display:grid;grid-template-columns:1fr 1fr;gap:1.4cqh;width:100%}
.yr-stat{background:linear-gradient(160deg,rgba(255,255,255,.18),rgba(255,255,255,.07));border:1px solid rgba(255,255,255,.18);box-shadow:inset 0 1px 0 rgba(255,255,255,.22);backdrop-filter:blur(14px);border-radius:3.5cqw;padding:1.4cqh 3cqw;min-width:0}
.yr-stat b{display:block;font-size:6cqw;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yr-stat span{font-size:3cqw;opacity:.75}
.yr-stat.wide{grid-column:1/-1}
.yr-list{width:100%;display:flex;flex-direction:column;gap:1.2cqh;text-align:left}
.yr-item{position:relative;display:flex;align-items:center;gap:3cqw;min-width:0;padding:1cqh 3cqw;border-radius:3.5cqw;background:rgba(255,255,255,.09);overflow:hidden}
.yr-item.first{background:rgba(255,255,255,.2);padding-top:1.8cqh;padding-bottom:1.8cqh}
.yr-fill{position:absolute;left:0;bottom:0;height:3px;background:#fff;opacity:.7;transform-origin:left;animation:yr-wide 1.1s .5s ease both}
.yr-rank{font-size:5cqw;font-weight:900;width:6cqw;flex:none;text-align:center}
.yr-thumb{width:min(12cqw,6.4cqh);height:min(12cqw,6.4cqh);border-radius:2cqw;object-fit:cover;flex:none}
.yr-text{min-width:0;flex:1}
.yr-text div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:3.2cqw;opacity:.75}
.yr-text div:first-child{font-weight:800;font-size:4.3cqw;opacity:1}
.yr-grid{display:grid;grid-template-columns:1fr 1fr;gap:2cqw;width:min(80cqw,46cqh)}
.yr-tile{position:relative;aspect-ratio:1;border-radius:3cqw;overflow:hidden}
.yr-tile.big{grid-column:1/-1;aspect-ratio:2/1.15}
.yr-tile>img,.yr-tile>.yr-noimg{width:100%;height:100%;object-fit:cover}
.yr-tile p b,.yr-tile p span{display:block;overflow:hidden;text-overflow:ellipsis}
.yr-tile p span{font-size:2.5cqw;font-weight:600;opacity:.75}
.yr-tile p{position:absolute;left:0;right:0;bottom:0;margin:0;padding:3cqw 2.5cqw 1.5cqw;text-align:left;font-size:3cqw;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:linear-gradient(transparent,rgba(0,0,0,.85))}
.yr-chart{display:flex;align-items:flex-end;gap:1.2cqw;height:20cqh;width:100%;flex:none}
.yr-col{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;height:100%;font-size:2.6cqw;gap:.5cqh}
.yr-col i{display:block;background:#fff;border-radius:1cqw 1cqw 0 0;transform-origin:bottom;animation:yr-grow .9s ease both}
.yr-heat{display:grid;grid-template-columns:repeat(4,1fr);gap:2cqw;width:100%}
.yr-month{font-size:2.8cqw;font-weight:700;text-align:left}
.yr-days{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:3px}
.yr-days i{aspect-ratio:1;border-radius:2px;background:#fff}
.yr-in{animation:yr-up .7s cubic-bezier(.2,.8,.2,1) both}
.yr-pop{animation:yr-pop .9s cubic-bezier(.2,1.3,.4,1) both}
@keyframes yr-up{from{opacity:0;transform:translateY(4cqh)}to{opacity:1;transform:none}}
@keyframes yr-pop{from{opacity:0;transform:scale(.6) rotate(-6deg)}to{opacity:1;transform:none}}
@keyframes yr-grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes yr-wide{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes yr-drift{from{transform:translate(0,0) scale(1)}to{transform:translate(-12cqw,10cqh) scale(1.25)}}
.yr-lead{width:min(40cqw,21cqh);height:min(40cqw,21cqh);object-fit:cover;border-radius:4cqw;box-shadow:0 2cqh 5cqh rgba(0,0,0,.5);flex:none}
.yr-lead.yr-round{border-radius:50%}
.yr-total{font-size:17cqw;font-weight:900;line-height:1;letter-spacing:-.04em}
.yr-sum3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.8cqw;width:100%}
.yr-sum3 .yr-stat{padding:.9cqh 2cqw}
.yr-sum3 .yr-stat b{font-size:4.4cqw}
.yr-sumcols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.8cqw;width:100%;text-align:left}
.yr-mini{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:3.5cqw;padding:1.2cqh 3cqw;min-width:0}
.yr-mini h4{margin:0 0 .5cqh;font-size:2.8cqw;letter-spacing:.12em;text-transform:uppercase;opacity:.7;color:#fff}
.yr-mini div{margin-top:.6cqh}
.yr-mini b,.yr-mini span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yr-mini b{font-size:3.4cqw}
.yr-mini span{font-size:2.8cqw;opacity:.7}
.yr-snack{font-family:-apple-system,"SF Pro Display","Segoe UI Variable Display",var(--font-family,system-ui),sans-serif;position:fixed;left:50%;bottom:32px;transform:translateX(-50%);z-index:100001;max-width:min(520px,92vw);padding:12px 20px;border-radius:999px;font-size:14px;font-weight:600;text-align:center;color:#04210f;background:#4cf08a;box-shadow:0 12px 40px rgba(0,0,0,.5);animation:yr-fade .25s ease both}
.yr-snack.error{background:#ff6961;color:#2b0503}
.yr-chip{display:flex;align-items:center;gap:7px;margin-left:auto;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:rgba(235,235,245,.75);font:600 12px inherit;font-family:inherit;cursor:pointer}
.yr-chipbox{display:flex;flex-direction:column;align-items:flex-start;line-height:1.25;text-align:left}
.yr-chipbox small{font-size:11px;font-weight:500;opacity:.7;white-space:nowrap}
.yr-adv summary{cursor:pointer;font-weight:600;font-size:13px;opacity:.75;list-style:none}
.yr-adv[open] summary{opacity:1}
.yr-adv summary::-webkit-details-marker{display:none}
.yr-adv[open] summary{margin-bottom:8px}
.yr-cmd{margin-top:12px}
.yr-cmdrow{display:flex;gap:8px;align-items:stretch;margin-top:6px}
.yr-cmdrow code{flex:1;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;padding:9px 10px;border-radius:8px;background:rgba(0,0,0,.35);font-size:12px;user-select:all}
.yr-chip:hover{background:rgba(255,255,255,.14)}
.yr-dot.warn{background:#ffb347}
.yr-new{color:#4cf08a!important;font-weight:700}
.yr-ok{color:#4cf08a!important}
.yr-bad{color:#ffb347!important}
.yr-assist{display:flex;flex-direction:column;align-items:center;gap:12px;align-self:stretch}
.yr-textlink{background:none;border:0;padding:0;color:#4cf08a;font:600 12.5px inherit;font-family:inherit;text-decoration:underline;cursor:pointer}
.yr-textlink[hidden]{display:none}
.yr-repair{align-self:stretch;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,179,71,.4);font-size:13px}
.yr-repair h3{margin:0;font-size:14px;color:#fff}
.yr-repair ol{margin:0;padding-left:20px;text-align:left;line-height:1.6}
.yr-repair code{display:block;align-self:stretch;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.45);color:#fff;font-size:11.5px;text-align:left;word-break:break-all;user-select:all}
.yr-switch{flex:none;width:50px;height:29px;border-radius:99px;border:0;padding:3px;background:rgba(255,255,255,.2);cursor:pointer;transition:background .2s}
.yr-switch i{display:block;width:23px;height:23px;border-radius:50%;background:#fff;transition:transform .2s}
.yr-switch[aria-checked="true"]{background:#1ed760}
.yr-switch[aria-checked="true"] i{transform:translateX(21px)}
.yr-switch:focus-visible,.yr-textlink:focus-visible{outline:2px solid #4cf08a;outline-offset:2px}
.yr-help{border-color:rgba(255,179,71,.7)!important;color:#ffb347!important}
.yr-confirm .yr-repair{flex:none}
.yr-tip{padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.08)}
.yr-name small{display:block;font-size:11px;opacity:.6;overflow:hidden;text-overflow:ellipsis}
.yr-btn:focus-visible,.yr-tab:focus-visible,.yr-chip:focus-visible,.yr-version:focus-visible,.yr-menu button:focus-visible{outline:2px solid #4cf08a;outline-offset:2px}
.yr-dropdown{position:relative;flex:none}
.yr-drop{display:inline-flex;align-items:center;justify-content:space-between;gap:14px;min-width:112px}
.yr-drop i{width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg);transition:transform .2s}
.yr-drop[aria-expanded=true] i{transform:translateY(2px) rotate(225deg)}
.yr-menu{position:absolute;top:calc(100% + 6px);left:0;min-width:100%;max-height:216px;overflow-y:auto;z-index:20;padding:6px;border-radius:18px;background:#26253a;border:1px solid rgba(255,255,255,.18);box-shadow:0 18px 40px rgba(0,0,0,.55)}
.yr-menu[hidden]{display:none}
.yr-menu button{display:flex;justify-content:space-between;align-items:center;gap:14px;width:100%;padding:9px 12px;border:0;border-radius:12px;background:none;color:#fff;font:600 14px inherit;font-family:inherit;text-align:left;white-space:nowrap;cursor:pointer}
.yr-menu button:hover{background:rgba(255,255,255,.12)}
.yr-menu button[aria-selected=true]{background:rgba(76,240,138,.18)}
.yr-menu button[aria-selected=true]::after{content:"✓";color:#4cf08a}
.yr-toolbar,.yr-over{position:relative;z-index:10}
.yr-over .yr-menu{left:auto;right:0}
.yr-path{align-self:stretch;flex-basis:100%;display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.34);border:1px solid rgba(255,255,255,.1);text-align:left;min-width:0}
.yr-path small{font-size:11px;font-weight:700;opacity:.6}
.yr-path code{font-size:12px;color:#fff;background:none;padding:0;overflow-wrap:anywhere}
.yr-track{display:flex;gap:8px;justify-content:center;font-size:12px;font-weight:700}
.yr-track span{padding:5px 12px;border-radius:99px;background:rgba(255,255,255,.07);color:rgba(255,255,255,.5)}
.yr-track span.on{background:rgba(76,240,138,.22);color:#fff;box-shadow:inset 0 0 0 1px #4cf08a}
.yr-track span.done{color:#4cf08a}
.yr-box.yr-off{opacity:.38;filter:grayscale(1)}
.yr-off .yr-btn{cursor:not-allowed}
.yr-stopped{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;margin-top:18px;padding:34px 24px}
.yr-slide{animation:yr-fade .45s ease both}
@keyframes yr-fade{from{opacity:0}to{opacity:1}}
.yr-paused{position:absolute;top:28px;left:14px;z-index:3;padding:5px 12px;border-radius:99px;background:rgba(0,0,0,.45);font-size:12px;font-weight:700;opacity:0;transition:opacity .2s;pointer-events:none}
.yr-paused.on{opacity:1}
.yr-hint{position:absolute;left:6cqw;right:6cqw;bottom:2cqh;z-index:3;text-align:center;font-size:2.8cqw;opacity:.6;pointer-events:none}
.yr-hint[hidden]{display:none}
.yr-legend{font-size:2.9cqw;opacity:.65}
.yr-unit{margin-top:-1.6cqh;font-size:5.4cqw;font-weight:800}
.yr-end{display:flex;gap:2cqw;justify-content:center;flex-wrap:wrap}
.yr-toast{position:fixed;right:24px;bottom:110px;z-index:99998;width:320px;padding:20px;border-radius:16px;color:#fff;background:linear-gradient(135deg,rgba(91,43,224,.82),rgba(224,51,138,.78));backdrop-filter:blur(24px) saturate(1.6);border:1px solid rgba(255,255,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 12px 40px rgba(0,0,0,.5)}
.yr-status{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:12px;color:#aaa;min-width:0}
.yr-status span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.yr-dot{width:8px;height:8px;border-radius:50%;background:#777;flex:none}
.yr-dot.on{background:#1ed760}
.yr-content>*{max-width:100%;min-width:0}
.yr-sub{overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.yr-headbtns{display:flex;align-items:center;gap:8px}
.yr-bugbtn{display:inline-flex;align-items:center;justify-content:center;padding:0;width:36px;height:36px;border-radius:50%}
.yr-bugbtn svg{width:18px;height:18px}
.yr-rbox>label.yr-rcheck{font-weight:500;display:flex;align-items:center;gap:7px;font-size:12px;font-weight:500;opacity:.85;cursor:pointer}
.yr-rcheck input{accent-color:#4cf08a}
.yr-rfield:disabled{opacity:.45}
.yr-rform{align-items:stretch;text-align:left;gap:10px;width:min(560px,94vw)}
.yr-rform h2{text-align:center}
.yr-rform>.yr-muted{text-align:center}
.yr-rbox{display:flex;flex-direction:column;gap:5px;min-width:0}
.yr-rbox>label{font-size:12px;font-weight:700;opacity:.8}
.yr-rfield{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.35);color:#fff;font:13px/1.4 inherit;outline:none}
.yr-rfield:focus{border-color:#4cf08a}
.yr-rarea{resize:vertical;min-height:90px}
.yr-rlog{font:12px/1.4 ui-monospace,Consolas,monospace;min-height:70px;white-space:pre}
.yr-rpreview{font:11px/1.45 Consolas,monospace;opacity:.85;min-height:150px}
.yr-rcount{align-self:flex-end;opacity:.6;font-size:11px}
.yr-rpills{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px;scrollbar-width:thin}
.yr-rpill{flex:none;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap}
.yr-rpill:hover{background:rgba(255,255,255,.12)}
.yr-rpill.on{background:rgba(76,240,138,.22);border-color:#4cf08a}
.yr-rtwin{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.yr-rnote{font-size:11px;opacity:.7}
.yr-rprev summary{cursor:pointer;font-size:12px;font-weight:600;opacity:.8;margin-bottom:6px}
.yr-rform .yr-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center}
.yr-confirm{z-index:60}
.yr-big{width:min(54cqw,30cqh);height:min(54cqw,30cqh)}
.yr-mid{font-size:15cqw}
.yr-suspense{position:relative;width:34cqw;height:34cqw;display:flex;align-items:center;justify-content:center;margin:2cqh 0}
.yr-beat{font-size:24cqw;font-weight:900;animation:yr-throb 1s ease-in-out infinite}
.yr-ring{position:absolute;inset:0;border:.7cqw solid rgba(255,255,255,.6);border-radius:50%;animation:yr-ring 1.8s ease-out infinite}
.yr-ring.r2{animation-delay:.9s}
.yr-wait::after{content:"";display:inline-block;width:3em;text-align:left;animation:yr-dots 1.4s steps(4) infinite}
.yr-verdict{min-height:7cqh;font-size:7.4cqw;font-weight:800;opacity:0;letter-spacing:-.01em}
.yr-verdict.on{animation:yr-pop .7s cubic-bezier(.2,1.3,.4,1) both;opacity:1}
.yr-huge.yr-done{animation:yr-flash .9s ease both}
.yr-late{opacity:0;transform:translateY(3cqh);transition:opacity .8s,transform .8s}
.yr-late.show{opacity:1;transform:none}
.yr-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;gap:1.2cqh 2cqw}
.yr-fact{display:flex;flex-direction:column;align-items:center;min-width:0}
.yr-fact b{font-size:5cqw;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.yr-fact span{font-size:2.7cqw;opacity:.65;white-space:nowrap}
.yr-flat{text-align:left;min-width:0;border-top:1px solid rgba(255,255,255,.22);padding-top:1cqh}
.yr-flat h4{margin:0 0 .6cqh;font-size:2.6cqw;letter-spacing:.1em;text-transform:uppercase;opacity:.65;color:#fff}
.yr-flatline{margin-top:.5cqh;min-width:0}
.yr-flatline b,.yr-flatline span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yr-flatline b{font-size:3.4cqw}
.yr-flatline span{font-size:2.7cqw;opacity:.65}
.yr-oneline{font-size:2.9cqw;opacity:.8;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes yr-throb{0%,100%{transform:scale(1);opacity:.85}50%{transform:scale(1.12);opacity:1}}
@keyframes yr-ring{from{transform:scale(.55);opacity:.9}to{transform:scale(1.6);opacity:0}}
@keyframes yr-dots{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
@keyframes yr-flash{0%{transform:scale(1)}40%{transform:scale(1.14);text-shadow:0 0 6cqw rgba(255,255,255,.7)}100%{transform:scale(1)}}
.yr-logo{width:46px;height:46px;color:#4cf08a;flex:none}
.yr-logo svg{width:100%;height:100%}
.yr-icon.yr-warn{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:rgba(255,69,58,.18);color:#ff6961;font-size:26px;font-weight:800}
.yr-path-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
.yr-path-tools{display:flex;gap:2px}
.yr-mini-btn{background:none;border:0;padding:3px 7px;border-radius:7px;color:rgba(235,235,245,.6);font:600 11px inherit;font-family:inherit;cursor:pointer}
.yr-mini-btn:hover{background:rgba(255,255,255,.12);color:#fff}
.yr-input{width:100%;margin:6px 0;padding:8px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff;font:12px Consolas,monospace}
.yr-path .yr-muted{font-size:12px}
.yr-path .yr-actions{margin-top:4px}
.yr-panel{border-radius:20px;padding:24px;background:rgba(27,28,34,.84);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 70px rgba(0,0,0,.5);backdrop-filter:blur(30px) saturate(1.3)}
.yr-dialog{border-radius:18px;background:rgba(31,32,39,.95);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 70px rgba(0,0,0,.55)}
.yr-btn{border-radius:10px;background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.12);box-shadow:none}
.yr-btn:hover{background:rgba(255,255,255,.15)}
.yr-primary,.yr-primary:hover{background:#1ed760;color:#08150c;border-color:transparent}
.yr-primary:hover{filter:brightness(1.1)}
.yr-danger,.yr-danger:hover{background:#e5493f;border-color:transparent}
.yr-tabs{background:none;border:0;border-bottom:1px solid rgba(255,255,255,.1);border-radius:0;padding:0;gap:0;margin-top:14px}
.yr-tab{border-radius:0;padding:10px 4px;background:none;border-bottom:2px solid transparent;margin-bottom:-1px}
.yr-tab[aria-selected=true]{background:none;box-shadow:none;border-bottom-color:#1ed760;color:#fff}
.yr-card,.yr-box{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);box-shadow:none;border-radius:14px}
.yr-chip{border-radius:10px}
.yr-menu{border-radius:12px}
.yr-menu button{border-radius:8px}
.yr-stat,.yr-mini{background:rgba(255,255,255,.08);border:0;box-shadow:none;backdrop-filter:none;border-radius:12px}
.yr-item{border-radius:12px}
.yr-slide{background:linear-gradient(170deg,var(--a),var(--b))}
.yr-blob{opacity:.4}
.yr-kicker{letter-spacing:.12em;font-weight:700}
.yr-frozen *{animation-play-state:paused!important}
.yr-fire{position:relative;display:inline-block;--fa:#fff;--fb:transparent}
.yr-fire .yr-huge{position:relative;z-index:1;transition:color .4s}
.yr-fire.l1{--fa:#ffe08a;--fb:#ffb020}
.yr-fire.l2{--fa:#ffc83d;--fb:#ff8a00}
.yr-fire.l3{--fa:#ff9a3d;--fb:#ff4d00}
.yr-fire.l4{--fa:#ff7676;--fb:#ff1f6b}
.yr-fire.l5{--fa:#fff;--fb:#6fd6ff}
.yr-fire:not(.l0) .yr-huge{color:var(--fa);text-shadow:0 -.6cqw 1.6cqw var(--fb),0 -1.6cqw 3.4cqw var(--fb),0 -3cqw 6cqw var(--fb);animation:yr-flick .25s steps(2) infinite alternate}
.yr-fire.burst .yr-huge{animation:yr-flick .25s steps(2) infinite alternate,yr-burst .8s cubic-bezier(.2,1.4,.4,1)}
.yr-sparks{position:absolute;left:0;right:0;top:10%;bottom:30%;pointer-events:none;display:none}
.yr-fire:not(.l0) .yr-sparks{display:block}
.yr-sparks i{position:absolute;top:30%;width:1.1cqw;height:1.1cqw;border-radius:50%;background:var(--fb);box-shadow:0 0 1.4cqw var(--fb);opacity:0;animation:yr-spark 1.6s ease-out infinite}
.yr-fire.l4 .yr-sparks i,.yr-fire.l5 .yr-sparks i{width:1.5cqw;height:1.5cqw}
@keyframes yr-flick{from{transform:translateY(0);filter:brightness(1)}to{transform:translateY(-.5cqw);filter:brightness(1.12)}}
@keyframes yr-burst{0%{transform:scale(.7)}60%{transform:scale(1.18)}100%{transform:scale(1)}}
@keyframes yr-spark{0%{opacity:0;transform:translateY(0) scale(1)}15%{opacity:.95}100%{opacity:0;transform:translateY(-15cqw) scale(.3)}}
.yr-topbar{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:none!important;position:relative!important;overflow:hidden!important;width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;padding:0!important;margin:0 8px!important;border-radius:10px!important;border:1px solid rgba(255,255,255,.18)!important;cursor:pointer;box-sizing:border-box!important;color:#fff!important;background:radial-gradient(90% 90% at 10% 0,#8b5cff,transparent 62%),radial-gradient(80% 80% at 100% 100%,#2ee6ff,transparent 62%),radial-gradient(60% 60% at 100% 0,#ff5e7a,transparent 70%),#0c0916!important}
.yr-topbar{position:relative!important;align-self:center!important}
.yr-topbar::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.42;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.5 0 0 0 -.5'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.yr-topbar:hover{filter:brightness(1.18)}
.yr-top{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;width:100%;height:100%;line-height:0}
.yr-top svg{width:20px;height:20px;stroke-width:2.2}
.yr-top b{font-weight:800;letter-spacing:-.01em;white-space:nowrap}
.yr-picks{align-self:stretch;display:flex;flex-direction:column;gap:8px;text-align:left}
.yr-pick{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);cursor:pointer}
.yr-pick input{margin-top:3px;accent-color:#e5493f}
.yr-pick b{display:block;font-size:14px}
.yr-pick small{font-size:12px;opacity:.65}
.yr-rwstage{--disp:Bahnschrift,"Arial Narrow","Segoe UI Variable Display","Segoe UI",system-ui,sans-serif;--serif:Georgia,"Iowan Old Style","Palatino Linotype",serif;position:relative;width:100%;height:100%;border-radius:22px;overflow:hidden;container-type:size;background:#0b0814;box-shadow:0 30px 80px rgba(0,0,0,.6)}
.yr-scroll{position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;scroll-behavior:smooth;overscroll-behavior-x:contain;overflow-y:hidden}
.yr-scroll::-webkit-scrollbar{display:none}
.yr-sec{--ink:#f6f1ff;--mark:rgba(255,210,63,.42);height:100%;scroll-snap-align:start;scroll-snap-stop:always;position:relative;overflow:hidden;color:#fff;background:#07050d;font-family:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif}
.yr-sec::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:2;opacity:.46;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.5 0 0 0 -.5'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");-webkit-mask-image:radial-gradient(52% 34% at var(--gx,12%) var(--gy,8%),#000,transparent),radial-gradient(46% 30% at var(--hx,90%) var(--hy,94%),#000,transparent);mask-image:radial-gradient(52% 34% at var(--gx,12%) var(--gy,8%),#000,transparent),radial-gradient(46% 30% at var(--hx,90%) var(--hy,94%),#000,transparent)}
.yr-scene{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 80% at 50% 120%,rgba(0,0,0,.55),transparent 60%),radial-gradient(90% 60% at 50% -10%,rgba(0,0,0,.45),transparent 70%);overflow:hidden}
.yr-rib{position:absolute;left:-10%;top:-6%;width:120%;height:112%;filter:blur(2.6cqw);opacity:.95}
.yr-sec.on .yr-rib{will-change:transform}
.yr-sec{contain:layout paint style}
.yr-sec.far{visibility:hidden}
.yr-glow{position:absolute;width:120cqw;height:120cqw;border-radius:50%;background:radial-gradient(circle,var(--c) 0,transparent 62%);opacity:.34}
.yr-art{position:absolute;inset:0}
.yr-scene::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,3,12,.4),rgba(5,3,12,.18) 45%,rgba(5,3,12,.5))}
.yr-tear{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 .6cqw 1.2cqw rgba(0,0,0,.7))}
.yr-glow.g1{top:-50cqw;right:-60cqw}
.yr-glow.g2{bottom:-60cqw;left:-70cqw;background:radial-gradient(circle,var(--a) 0,transparent 62%);opacity:.4}
.yr-sec.on .yr-rib{animation:yr-flow 18s ease-in-out infinite alternate}
@keyframes yr-flow{from{transform:translate3d(0,0,0) scale(1)}to{transform:translate3d(-3cqw,2cqh,0) scale(1.06) rotate(-1.5deg)}}
.yr-bd{text-shadow:0 1px 2px rgba(5,3,12,.75),0 0 16px rgba(5,3,12,.7);position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.4cqh;padding:11cqh 7cqw 10cqh;text-align:center}
.yr-lay-left .yr-bd{align-items:flex-start;text-align:left}
.yr-lay-top .yr-bd{justify-content:flex-start;padding-top:13cqh}
.yr-lay-bottom .yr-bd{justify-content:flex-end;padding-bottom:12cqh}
.yr-lay-left .yr-note,.yr-lay-left .yr-small{margin-left:0}
.yr-bd>*{max-width:100%;min-width:0}
.yr-kick{font:700 3.5cqw var(--disp);letter-spacing:.2em;text-transform:uppercase;padding-bottom:1.1cqw;background:linear-gradient(var(--mark),var(--mark)) bottom/100% .9cqw no-repeat;opacity:.95}
.yr-hd{font-family:var(--disp);font-weight:800;line-height:1;letter-spacing:-.005em;text-transform:uppercase;font-variation-settings:"wdth" 75;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.yr-hd span{background:linear-gradient(transparent 66%,var(--mark) 66% 92%,transparent 92%);box-decoration-break:clone;-webkit-box-decoration-break:clone}
.yr-note{font:italic 4.1cqw/1.35 var(--serif);max-width:82cqw;opacity:.92;overflow-wrap:anywhere}
.yr-small{font-size:3.5cqw;opacity:.88;max-width:82cqw}
.yr-year,.yr-bignum{text-shadow:none;filter:drop-shadow(0 2px 10px rgba(5,3,12,.65));font-family:var(--disp);font-weight:900;line-height:.86;letter-spacing:-.03em;font-variation-settings:"wdth" 80}
.yr-year{font-size:30cqw;background:linear-gradient(180deg,#fff 35%,#ffe7b0);-webkit-background-clip:text;background-clip:text;color:transparent}
.yr-bignum{font-size:34cqw;background:linear-gradient(180deg,#fff 35%,#ffe7b0);-webkit-background-clip:text;background-clip:text;color:transparent}
.yr-bignum.ink{background:none;color:#fff;-webkit-text-fill-color:#fff;text-shadow:0 2px 14px rgba(5,3,12,.7);filter:none}
.yr-bignum.count{font-size:20cqw}
.yr-pair,.yr-trio{display:flex;gap:4cqw;justify-content:center;width:100%}
.yr-ft{display:flex;flex-direction:column;align-items:center;min-width:0;flex:1}
.yr-ft b{font:800 6cqw var(--disp);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;text-transform:uppercase}
.yr-ft span{font-size:3.4cqw;opacity:.88}
.yr-ft.wide{flex-basis:100%}
.yr-lay-left .yr-ft{align-items:flex-start}
.yr-rwstage .yr-ft{background:none;padding:0}
.yr-sec .yr-huge{font:900 24cqw/1 var(--disp);font-variation-settings:"wdth" 80;letter-spacing:-.02em}
.yr-sec .yr-unit{font:700 4.4cqw var(--disp);letter-spacing:.3em;text-transform:uppercase;opacity:.8;margin-top:-1cqh}
.yr-sec .yr-verdict{font:italic 800 6.4cqw/1.1 var(--serif);min-height:8cqh}
.yr-r{opacity:1}
.yr-sec:not(.on) .yr-r{opacity:0}
.yr-sec.on .yr-r{animation:yr-rise .8s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * .13s)}
.yr-sec.on .yr-r.pop{animation-name:yr-popin}
.yr-sec.on .yr-r.slide{animation-name:yr-slidein}
.yr-sec.on .yr-r.tilt{animation-name:yr-tilt}
@keyframes yr-rise{from{opacity:0;transform:translateY(4cqh)}to{opacity:1;transform:none}}
@keyframes yr-popin{0%{opacity:0;transform:scale(.7)}65%{transform:scale(1.06)}100%{opacity:1;transform:none}}
@keyframes yr-slidein{from{opacity:0;transform:translateX(-8cqw)}to{opacity:1;transform:none}}
@keyframes yr-tilt{from{opacity:0;transform:rotate(-12deg) translateY(6cqh)}to{opacity:1;transform:rotate(-3deg)}}
@keyframes yr-slide{from{background-position:0 0}to{background-position:62cqw 30cqw}}
.yr-wait::after{content:"";display:inline-block;width:3em;text-align:left;animation:yr-dots 1.4s steps(4) infinite}
.yr-polaroid{background:#f8f3e8;padding:3cqw 3cqw 0;width:56cqw;box-shadow:0 2cqh 5cqh rgba(0,0,0,.45);transform:rotate(-3deg);color:#222}
.yr-polimg{width:100%;aspect-ratio:1;object-fit:cover;display:block}
.yr-polcap{font:italic 3.4cqw var(--serif);padding:2.2cqw 0 3cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yr-bigcover{width:min(52cqw,32cqh);aspect-ratio:1;object-fit:cover;border-radius:1.2cqw;box-shadow:0 2.4cqh 5cqh rgba(0,0,0,.5);outline:.7cqw solid rgba(255,255,255,.9);outline-offset:-.1cqw}
.yr-hd.yr-left{text-align:inherit}
.yr-ranked{display:flex;flex-direction:column;gap:2.4cqh;width:100%;margin-top:2cqh}
.yr-rankrow{display:flex;align-items:baseline;gap:3cqw;border-bottom:1px solid rgba(255,255,255,.3);padding-bottom:1.4cqh}
.yr-rankrow i{font:700 4cqw var(--disp);font-style:normal;opacity:.7;width:5cqw}
.yr-rankrow b{font:800 8cqw/1 var(--disp);font-variation-settings:"wdth" 75;text-transform:uppercase;flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.yr-rankrow span{font:italic 3.6cqw var(--serif);opacity:.85}
.yr-collage{position:relative;width:78cqw;height:50cqw;flex:none}
.yr-bub{position:absolute;border-radius:50%;overflow:hidden;border:.8cqw solid rgba(255,255,255,.85);box-shadow:0 1.4cqh 3cqh rgba(0,0,0,.4)}
.yr-bub img,.yr-bub .yr-noimg{width:100%;height:100%;object-fit:cover}
.yr-bub.b0{width:30cqw;height:30cqw;left:2cqw;top:6cqw}
.yr-bub.b1{width:22cqw;height:22cqw;left:36cqw;top:0}
.yr-bub.b2{width:26cqw;height:26cqw;right:0;top:12cqw}
.yr-bub.b3{width:18cqw;height:18cqw;left:30cqw;top:30cqw}
.yr-bub.b4{width:15cqw;height:15cqw;left:56cqw;top:35cqw}
.yr-songs{display:flex;flex-direction:column;gap:1.4cqh;width:100%}
.yr-song{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:3cqw;padding:1.6cqw 2.4cqw;border-radius:2.4cqw;background:rgba(0,0,0,.28);cursor:pointer;width:100%;text-align:left;border:1px solid rgba(255,255,255,.1);transition:background .2s,transform .2s}
.yr-song:hover{background:rgba(0,0,0,.42);transform:translateX(.6cqw)}
.yr-song i{font:700 4cqw var(--disp);font-style:normal;width:4cqw;opacity:.8}
.yr-songimg{width:11cqw;height:11cqw;object-fit:cover;border-radius:1cqw;flex:none}
.yr-songtext{min-width:0;flex:1;display:flex;flex-direction:column}
.yr-songtext b{font-size:3.7cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yr-songtext span{font-size:3.4cqw;opacity:.88;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yr-eq{display:inline-flex;gap:.5cqw;align-items:flex-end;height:3cqw;width:3.6cqw;opacity:.5}
.yr-eq u{flex:1;background:currentColor;height:30%;border-radius:1px}
.yr-eq.on u{animation:yr-bar .9s ease-in-out infinite alternate}
.yr-eq.on u:nth-child(2){animation-delay:.2s}
.yr-eq.on u:nth-child(3){animation-delay:.4s}
@keyframes yr-bar{from{height:25%}to{height:100%}}
.yr-stack{position:relative;width:62cqw;height:50cqw;flex:none;margin:2cqh 0}
.yr-sleeve{position:absolute;width:34cqw;height:34cqw;object-fit:cover;box-shadow:.8cqw 1.2cqw 0 rgba(0,0,0,.18),0 1.4cqh 3cqh rgba(0,0,0,.3);border:1.2cqw solid #fbf7ee}
.yr-sleeve.s0{left:0;top:6cqw;transform:rotate(-7deg);z-index:1}
.yr-sleeve.s1{left:20cqw;top:0;transform:rotate(5deg);z-index:2}
.yr-sleeve.s2{left:6cqw;top:16cqw;transform:rotate(3deg);z-index:3;width:30cqw;height:30cqw}
.yr-sleeve.s3{right:0;top:15cqw;transform:rotate(-4deg);z-index:4;width:28cqw;height:28cqw}
.yr-simple{display:flex;flex-direction:column;gap:1cqh;width:100%}
.yr-ln{display:flex;align-items:baseline;gap:2.5cqw;border-bottom:1px solid rgba(255,255,255,.22);padding-bottom:.8cqh;text-align:left}
.yr-ln i{font:700 3.4cqw var(--disp);font-style:normal;width:4cqw}
.yr-ln b{font:800 4.4cqw var(--disp);text-transform:uppercase;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yr-ln span{font:italic 3.5cqw var(--serif);opacity:.9;white-space:nowrap;max-width:30cqw;overflow:hidden;text-overflow:ellipsis}
.yr-choices{display:flex;flex-direction:column;gap:1.8cqh;width:100%;margin-top:1cqh}
.yr-choice{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:3cqw;padding:3.2cqw 4cqw;border:.5cqw solid var(--ink);border-radius:2.6cqw;font:800 5cqw var(--disp);text-transform:uppercase;cursor:pointer;background:rgba(10,8,20,.55);text-align:left;transition:transform .15s,background .2s;width:100%}
.yr-choice:hover{transform:translateY(-.4cqw);border-color:var(--c);box-shadow:0 0 4cqw -1cqw var(--c)}
.yr-choice i{font-style:normal;width:7cqw;height:7cqw;border-radius:50%;background:var(--ink);color:#0b0814;display:flex;align-items:center;justify-content:center;font-size:3.6cqw;flex:none}
.yr-choice.right{background:#2f9e5b;color:#fff;border-color:#1c6b3b}
.yr-choice.wrong{background:rgba(180,40,30,.2);border-color:#b4281e;animation:yr-shake .4s}
.yr-choice.gone{opacity:.35;pointer-events:none;text-decoration:line-through}
.yr-feedback{min-height:7cqh;opacity:0;transition:opacity .4s}
.yr-sec.on .yr-feedback.show{opacity:1;animation:none}
@keyframes yr-shake{25%{transform:translateX(-1.4cqw)}75%{transform:translateX(1.4cqw)}}
.yr-car{position:relative;cursor:grab;touch-action:pan-x pan-y;display:flex;gap:4cqw;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;width:100cqw;padding:0 14cqw;margin:0 -7cqw;flex:none;scroll-behavior:smooth;overscroll-behavior-x:contain;overflow-y:hidden}
.yr-car::-webkit-scrollbar{display:none}
.yr-car img{-webkit-user-drag:none;user-select:none}
.yr-car.drag{scroll-snap-type:none;scroll-behavior:auto;cursor:grabbing}
.yr-car.drag *{user-select:none}
.yr-cardwrap{flex:none;width:72cqw;scroll-snap-align:center;perspective:160cqw}
.yr-flip{cursor:pointer;height:min(104cqw,56cqh)}
.yr-flipin{position:relative;width:100%;height:100%;transition:transform .7s cubic-bezier(.3,.8,.3,1);transform-style:preserve-3d}
.yr-flip.flipped .yr-flipin{transform:rotateY(180deg)}
.yr-cardface{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:4cqw;background:#14121c;color:#fff;padding:5cqw 12cqw 5cqw 5cqw;display:flex;flex-direction:column;gap:2cqw;overflow:hidden;box-shadow:0 2cqh 5cqh rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.15);text-align:left}
.yr-cardface.back{transform:rotateY(180deg)}
.yr-holo{position:absolute;top:0;right:0;bottom:0;width:9cqw;background:linear-gradient(180deg,#ff8a5c,#ffd23f 35%,#4cf08a 65%,#5ad6ff);display:flex;align-items:center;justify-content:center}
.yr-holo span{transform:rotate(90deg);white-space:nowrap;font:800 3cqw var(--disp);letter-spacing:.18em;color:#14121c}
.yr-cardrank{font:900 7cqw var(--disp);color:#ffd23f}
.yr-cardphoto{flex:1 1 0;min-height:0;aspect-ratio:1;object-fit:cover;border-radius:50%;align-self:center;max-width:100%}
.yr-cardname{flex:none;font:900 9cqw/1.02 var(--disp);font-variation-settings:"wdth" 70;text-transform:uppercase;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.yr-cardname.small{margin-top:3cqw}
.yr-cardfoot{display:flex;gap:6cqw;margin-top:auto}
.yr-cardfoot .yr-ft,.yr-cardgrid .yr-ft{align-items:flex-start}
.yr-cardfoot .yr-ft b{font-size:6cqw}
.yr-cardgrid{display:grid;grid-template-columns:1fr 1fr;gap:3.4cqw 3cqw;margin-top:2cqw}
.yr-cardgrid .yr-ft b{font-size:4.6cqw}
.yr-cardfav{display:flex;gap:3cqw;align-items:center;margin-top:auto;padding-top:2cqw;border-top:1px solid rgba(255,255,255,.2)}
.yr-cardfav small{display:block;font-size:3cqw;opacity:.85}
.yr-cardfav b{font-size:3.6cqw}
.yr-favimg{width:11cqw;height:11cqw;object-fit:cover;border-radius:1cqw}
.yr-carctl{display:flex;align-items:center;gap:4cqw;justify-content:center}
.yr-arrow{all:unset;cursor:pointer;width:9.6cqw;height:9.6cqw;border-radius:50%;border:.4cqw solid rgba(255,255,255,.85);background:rgba(8,6,16,.6);display:grid;place-items:center;box-sizing:border-box;color:#fff}
.yr-arrow:hover{background:rgba(255,255,255,.15)}
.yr-cardots{display:flex;gap:2cqw}
.yr-cardots i{width:2cqw;height:2cqw;border-radius:50%;background:currentColor;opacity:.3}
.yr-cardots i.on{opacity:1}
.yr-heat{display:grid;grid-template-columns:repeat(4,1fr);gap:2.4cqw;width:100%}
.yr-heat .yr-month{font:700 3.3cqw var(--disp);text-transform:uppercase;text-align:left}
.yr-heat .yr-days{display:grid;grid-template-columns:repeat(7,1fr);gap:.5cqw;margin-top:.6cqw}
.yr-heat .yr-days i{aspect-ratio:1;border-radius:.5cqw;background:var(--ink)}
.yr-hours{display:flex;align-items:flex-end;gap:.8cqw;height:22cqh;width:100%;margin-top:1cqh}
.yr-hours i{flex:1;background:currentColor;opacity:.45;min-height:1%;border-radius:.6cqw .6cqw 0 0}
.yr-hours i.top{opacity:1;background:var(--mark);background:#ffd23f}
.yr-hourlabels{display:flex;justify-content:space-between;width:100%;font-size:3.3cqw;opacity:.88;margin-top:-1cqh}
.yr-glyph{position:relative;width:34cqw;height:34cqw;flex:none}
.yr-glyph i{position:absolute;border:.9cqw solid #fff;border-radius:50%}
.yr-glyph i:nth-child(1){inset:0}
.yr-glyph i:nth-child(2){inset:7cqw;border-color:var(--c)}
.yr-glyph i:nth-child(3){inset:14cqw;background:#ffd23f;border-color:#ffd23f}
.yr-glyph.g-night i:nth-child(3){inset:6cqw 14cqw 14cqw 6cqw;box-shadow:3cqw 2cqw 0 0 var(--b);background:#ffd23f}
.yr-glyph.g-early i:nth-child(1){border-radius:50% 50% 0 0;inset:6cqw 0 6cqw}
.yr-glyph.g-loyal i:nth-child(1){border-radius:50% 0 50% 50%;transform:rotate(45deg);inset:5cqw}
.yr-glyph.g-explorer i:nth-child(1){border-radius:0;transform:rotate(45deg);inset:5cqw}
.yr-glyph.g-loop i:nth-child(2){border-style:dashed}
.yr-sumcard{width:100%;height:min(112cqw,58cqh);background:#14121c;color:#fff;border-radius:4cqw;padding:5cqw;display:flex;flex-direction:column;gap:3cqw;text-align:left;border:1px solid rgba(255,255,255,.15);box-shadow:0 2cqh 5cqh rgba(0,0,0,.45);overflow:hidden;background-image:linear-gradient(160deg,rgba(255,138,92,.25),transparent 40%,rgba(90,214,255,.18))}
.yr-sumcard h4{margin:0;font:800 4.6cqw var(--disp);text-transform:uppercase;letter-spacing:.14em;color:#ffd23f}
.yr-sumtotal{font:900 14cqw/1 var(--disp);font-variation-settings:"wdth" 75;display:flex;align-items:baseline;gap:2cqw}
.yr-sumtotal small{font:700 3cqw var(--disp);letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.yr-sumcols{display:grid;grid-template-columns:1fr 1fr;gap:3cqw}
.yr-sumcols h5{margin:0 0 1cqw;font-size:3cqw;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
.yr-sumline{display:flex;gap:1.4cqw;align-items:baseline;font-size:3.5cqw;margin-top:.6cqh;min-width:0}
.yr-sumline i{font-style:normal;opacity:.85;width:3cqw;flex:none}
.yr-sumline b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:27cqw}
.yr-sumline span{display:none}
.yr-sumfoot{margin-top:auto;display:flex;flex-direction:column;gap:.4cqh;font:italic 3.5cqw var(--serif);opacity:.85}
.yr-favs{display:flex;flex-direction:column;gap:3cqw}
.yr-fav{display:flex;gap:3.4cqw;align-items:center}
.yr-fav small{display:block;font-size:3cqw;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
.yr-fav b{font:800 5cqw var(--disp);text-transform:uppercase}
.yr-favpic{width:17cqw;height:17cqw;object-fit:cover;border-radius:2cqw;flex:none}
.yr-me{display:flex;flex-wrap:wrap;gap:4cqw}
.yr-me .yr-ft b{font-size:6.4cqw;white-space:normal}
.yr-fin{display:flex;gap:2cqw;justify-content:center}
.yr-rwtop{position:absolute;top:2.4cqh;left:3cqw;right:3cqw;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:2cqw;pointer-events:none}
.yr-rwtop>*{pointer-events:auto}
.yr-x,.yr-sound{all:unset;pointer-events:auto;cursor:pointer;background:rgba(8,6,16,.7);color:#fff;border-radius:99px;font:700 3.2cqw var(--disp);height:8.6cqw;min-width:8.6cqw;display:flex;align-items:center;justify-content:center;padding:0 3.2cqw;backdrop-filter:blur(8px);letter-spacing:.08em;text-transform:uppercase;box-sizing:border-box;text-shadow:none}
.yr-x{padding:0}
.yr-x svg,.yr-arrow svg,.yr-next svg{display:block;width:55%;height:55%}
.yr-x:hover,.yr-sound:hover,.yr-next:hover{background:rgba(40,30,70,.85)}
.yr-sound.off{opacity:.55;text-decoration:line-through}
.yr-nowplaying{display:flex;align-items:center;gap:1.6cqw;min-width:0;flex:1;justify-content:center;background:rgba(0,0,0,.4);border-radius:99px;padding:1.2cqw 3cqw;font-size:3.3cqw;color:#fff;backdrop-filter:blur(8px)}
.yr-nowplaying[hidden]{display:none}
.yr-nowplaying span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yr-dots{position:absolute;right:1.8cqw;top:50%;transform:translateY(-50%);z-index:5;display:flex;flex-direction:column;gap:1.6cqw;opacity:0;transition:opacity .5s;pointer-events:none}
.yr-dots.show{opacity:1;pointer-events:auto}
.yr-dots button{all:unset;cursor:pointer;width:1.4cqw;height:1.4cqw;border-radius:50%;background:#fff;opacity:.3;mix-blend-mode:difference}
.yr-dots button.on{opacity:1;height:4cqw;border-radius:99px}
.yr-next{all:unset;cursor:pointer;position:absolute;left:50%;bottom:2.4cqh;transform:translateX(-50%);z-index:5;width:10cqw;height:10cqw;border-radius:50%;background:rgba(8,6,16,.7);color:#fff;display:grid;place-items:center;animation:yr-nudge 1.8s ease-in-out infinite;backdrop-filter:blur(8px);box-sizing:border-box}
.yr-next[hidden]{display:none}
@keyframes yr-nudge{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,1cqh)}}
.yr-stamp{position:absolute;left:3cqw;bottom:2.4cqh;width:14cqw;height:14cqw;z-index:4;pointer-events:none;opacity:.9;color:#fff}
.yr-stamp svg:first-child{position:absolute;inset:0;width:100%;height:100%;animation:yr-spin 40s linear infinite}

.yr-stamp text{font:700 8.4px var(--disp);letter-spacing:.7px;fill:currentColor}
.yr-stamp::before{content:"";position:absolute;inset:-10%;border-radius:50%;background:radial-gradient(circle,rgba(5,3,12,.65),transparent 70%);z-index:-1}
.yr-stamp .yr-logo{position:absolute;inset:27%;width:46%;height:46%;color:currentColor}
@keyframes yr-spin{to{transform:rotate(360deg)}}
.yr-sec .yr-trio.yr-late{opacity:0;transform:translateY(2cqh);transition:opacity .7s,transform .7s}
.yr-sec .yr-trio.yr-late.show{opacity:1;transform:none}
.yr-sec .yr-sparks{top:18%;bottom:30%}
.yr-overlay{--grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.5 0 0 0 -.5'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.yr-panel,.yr-dialog{background:radial-gradient(70% 50% at 0% 0%,rgba(139,92,255,.30),transparent 70%),radial-gradient(60% 45% at 100% 100%,rgba(46,230,255,.16),transparent 70%),radial-gradient(40% 30% at 85% 0%,rgba(255,94,122,.14),transparent 70%),#0a0812;border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 90px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:none}
.yr-panel{border-radius:22px}
.yr-dialog{position:relative;border-radius:20px}
.yr-panel::after,.yr-dialog::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;opacity:.2;background-image:var(--grain);z-index:0;-webkit-mask-image:radial-gradient(70% 45% at 0 0,#000,transparent),radial-gradient(55% 40% at 100% 100%,#000,transparent);mask-image:radial-gradient(70% 45% at 0 0,#000,transparent),radial-gradient(55% 40% at 100% 100%,#000,transparent)}
.yr-panel>*,.yr-dialog>*{position:relative;z-index:1}
.yr-primary,.yr-primary:hover{background:linear-gradient(100deg,#b6ff3b,#4cf0a8 55%,#2ee6ff);color:#05140c;border-color:transparent;font-weight:700}
.yr-tab[aria-selected=true]{border-image:linear-gradient(90deg,#8b5cff,#2ee6ff,#b6ff3b) 1;border-bottom-width:2px}
.yr-card,.yr-box,.yr-stat,.yr-mini{background:rgba(14,11,26,.78);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(12px)}
.yr-btn{background:rgba(24,19,42,.88);backdrop-filter:blur(10px);border-color:rgba(255,255,255,.16);color:#fff}
.yr-btn:hover{background:rgba(52,42,92,.92)}
.yr-muted,.yr-sub{color:rgba(242,240,252,.82)}
.yr-chip{background:rgba(20,16,36,.9);backdrop-filter:blur(10px);color:rgba(245,243,255,.92)}
.yr-primary,.yr-primary:hover{background:linear-gradient(100deg,#b6ff3b,#4cf0a8 55%,#2ee6ff);color:#05140c;border-color:transparent}
.yr-cardface,.yr-sumcard{background-image:linear-gradient(135deg,rgba(139,92,255,.38),transparent 42%,rgba(46,230,255,.18) 75%,rgba(255,94,122,.22));background-color:#090611}
.yr-flip.flipped .yr-cardface.back{background-image:linear-gradient(135deg,rgba(182,255,59,.2),transparent 42%,rgba(139,92,255,.34) 85%)}
.yr-cardface::before{content:"";position:absolute;inset:0;pointer-events:none;background:conic-gradient(from 210deg at 20% 0%,rgba(255,138,92,.2),rgba(255,210,63,.16),rgba(76,240,138,.18),rgba(90,214,255,.2),rgba(192,75,255,.2),rgba(255,138,92,.2));mix-blend-mode:color-dodge;opacity:.22}
.yr-cardface::after,.yr-sumcard::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;opacity:.22;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.5 0 0 0 -.5'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");-webkit-mask-image:radial-gradient(70% 40% at 0 0,#000,transparent),radial-gradient(60% 35% at 100% 100%,#000,transparent);mask-image:radial-gradient(70% 40% at 0 0,#000,transparent),radial-gradient(60% 35% at 100% 100%,#000,transparent)}
.yr-sumcard{position:relative}
.yr-rwstage{--grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.5 0 0 0 -.5'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
@property --ba{syntax:"<color>";inherits:true;initial-value:#07050d}
@property --bb{syntax:"<color>";inherits:true;initial-value:#07050d}
@property --bc{syntax:"<color>";inherits:true;initial-value:#07050d}
.yr-overlay.yr-ambient{backdrop-filter:none;background:radial-gradient(75% 65% at 12% 8%,color-mix(in srgb,var(--ba) 75%,transparent),transparent 72%),radial-gradient(65% 60% at 92% 92%,color-mix(in srgb,var(--bc) 70%,transparent),transparent 72%),radial-gradient(55% 55% at 85% 8%,color-mix(in srgb,var(--bb) 55%,transparent),transparent 72%),rgba(5,4,12,.9);transition:--ba .6s,--bb .6s,--bc .6s}
.yr-rwstage .yr-stat,.yr-rwstage .yr-card,.yr-rwstage .yr-box,.yr-rwstage .yr-mini,.yr-rwstage .yr-btn,.yr-rwstage .yr-chip,.yr-rwframe .yr-nowplaying{backdrop-filter:none}
.yr-rwframe{position:relative;width:min(470px,calc(100vw - 150px),calc(94vh * 9 / 16));aspect-ratio:9/16}
.yr-rwframe>.yr-x{position:absolute;top:0;right:-58px;width:42px;height:42px;min-width:42px;padding:0;border:1px solid rgba(255,255,255,.25);background:rgba(10,8,20,.8);z-index:6;border-radius:50%}
.yr-rwframe>.yr-x svg{width:46%;height:46%}
.yr-rwframe>.yr-dots{right:-30px;gap:9px}
.yr-rwframe>.yr-dots button{width:7px;height:7px;mix-blend-mode:normal;background:#fff;opacity:.45}
.yr-rwframe>.yr-dots button.on{opacity:1;height:24px}
.yr-rwtop{justify-content:center}
.yr-nowplaying{flex:none;max-width:84%;font-weight:700;font-size:3.7cqw;padding:1.6cqw 4cqw;background:rgba(8,6,16,.78)}
.yr-nowplaying:empty{display:none}
.yr-stamp{pointer-events:auto;cursor:pointer;transition:transform .2s}
.yr-stamp:hover{transform:scale(1.12)}
.yr-vis{display:flex;gap:.8cqw;align-items:flex-end;height:7cqw;width:8cqw;opacity:0;transition:opacity .3s;flex:none}
.yr-vis u{flex:1;background:var(--c);border-radius:.5cqw;height:25%;box-shadow:0 0 2cqw -.4cqw var(--c)}
.yr-song.playing{background:rgba(0,0,0,.55);border-color:rgba(255,255,255,.35)}
.yr-song.playing .yr-vis{opacity:1}
.yr-song.playing .yr-vis u{animation:yr-bar .7s ease-in-out infinite alternate}
.yr-vis u:nth-child(2){animation-delay:.12s!important}
.yr-vis u:nth-child(3){animation-delay:.3s!important}
.yr-vis u:nth-child(4){animation-delay:.06s!important}
.yr-vis u:nth-child(5){animation-delay:.22s!important}
.yr-sec{font-weight:600}
.yr-small{font-size:3.9cqw;font-weight:700;opacity:.92}
.yr-ft span{font-size:3.8cqw;font-weight:700;opacity:.92}
.yr-note{font-size:4.7cqw;font-weight:600}
.yr-kick{font-size:3.9cqw;font-weight:800}
.yr-songtext b{font-size:4.3cqw;font-weight:800}
.yr-songtext span{font-size:3.8cqw;font-weight:600;opacity:.92}
.yr-ln span{font-size:3.9cqw;font-weight:600;opacity:.92}
.yr-ln b{font-size:4.7cqw}
.yr-sumline{font-size:3.9cqw;font-weight:700}
.yr-sumcols h5{font-size:3.3cqw;font-weight:800;opacity:.92}
.yr-sumfoot{font-size:3.9cqw;font-weight:600;opacity:.92}
.yr-fav small,.yr-cardfav small{font-size:3.3cqw;font-weight:800;opacity:.92}
.yr-heat .yr-month{font-size:3.7cqw;font-weight:800}
.yr-hourlabels{font-size:3.7cqw;font-weight:700;opacity:.92}
.yr-cardgrid .yr-ft b{font-size:4.8cqw}
.yr-cardfav b{font-size:4cqw;font-weight:800}
.yr-fav>div,.yr-cardfav>div{min-width:0;flex:1}
.yr-fav b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;line-height:1.08;font-size:4.6cqw}
.yr-cardfav b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;line-height:1.1}
.yr-sumcard{overflow:hidden}
.yr-sumcard>*{min-width:0}
.yr-muted,.yr-sub{font-weight:500}
.yr-cardwrap{position:relative}
.yr-car{padding-top:7cqw;padding-bottom:7cqw;margin-top:-7cqw;margin-bottom:-7cqw}
.yr-deco{position:absolute;z-index:4;width:7cqw;height:7cqw;pointer-events:none;overflow:visible;filter:drop-shadow(0 .6cqw 1.2cqw rgba(0,0,0,.45))}
.yr-deco.tl{top:2.6cqw;left:2.6cqw}
.yr-deco.tr{top:2.6cqw;right:2.6cqw}
.yr-deco.bl{bottom:2.6cqw;left:2.6cqw}
.yr-deco.br{bottom:2.6cqw;right:2.6cqw}
.yr-deco.sm{width:4.6cqw;height:4.6cqw}
.yr-sumcard.c1,.yr-sumcard.c2{justify-content:space-between}
.yr-traits{display:flex;flex-direction:column;flex:1;min-height:0}
.yr-trait{flex:1;display:flex;align-items:center;gap:4cqw;min-width:0;border-top:1px solid rgba(255,255,255,.16)}
.yr-trait:first-child{border-top:0}
.yr-traitico{flex:none;width:9cqw;height:9cqw;display:grid;place-items:center}
.yr-traitico svg{width:100%;height:100%;overflow:visible}
.yr-traittext{display:flex;flex-direction:column;justify-content:center;gap:1cqw;min-width:0;flex:1}
.yr-traittext small{font:800 3cqw/1 var(--disp);letter-spacing:.12em;text-transform:uppercase;opacity:.85}
.yr-traittext b{font:800 5.2cqw/1.08 var(--disp);text-transform:uppercase;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.yr-trait.big .yr-traittext b{font-size:8.4cqw;-webkit-line-clamp:1}
.yr-cardwrap .yr-sumcard.c3{height:min(112cqw,58cqh)}
.yr-install{display:inline-block;margin:8px 0 4px;padding:6px 12px;border-radius:999px;background:rgba(46,230,255,.16);border:1px solid rgba(46,230,255,.5);font-weight:700;font-size:13px}
.yr-install.warn{background:rgba(255,94,122,.18);border-color:rgba(255,94,122,.7)}
.yr-ractions{display:flex;flex-direction:column;gap:12px;width:100%;margin-top:4px}
.yr-rmain{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.yr-rmain .yr-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;width:100%;text-align:center;box-sizing:border-box}
.yr-rsub{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.1)}
.yr-rhelp{font-size:12px;opacity:.85;text-align:left}
.yr-overlay{backdrop-filter:none!important;background:rgba(5,4,12,.8)}
.yr-confirm{backdrop-filter:none!important;background:rgba(8,6,14,.82)}
.yr-card,.yr-box,.yr-stat,.yr-mini,.yr-btn,.yr-chip{backdrop-filter:none!important}
.yr-sec::after{opacity:.12}
.yr-rib{opacity:.68;filter:blur(5cqw) saturate(.62)}
.yr-tear{opacity:.18;filter:none}
.yr-glow{opacity:.24}
.yr-glow.g2{opacity:.26}
.yr-scene::after{background:linear-gradient(180deg,rgba(6,4,12,.52),rgba(6,4,12,.4) 45%,rgba(6,4,12,.64))}
.yr-bg{filter:blur(11cqw) brightness(.28) saturate(.75)}
.yr-deco{opacity:.5}
.yr-rselect{appearance:auto;cursor:pointer}
.yr-rselect option{background:#14101f;color:#fff}
.yr-rbox>label em{font-style:normal;font-weight:500;opacity:.65}
.yr-rfield:disabled{opacity:.7;cursor:not-allowed}
.yr-mxlist{display:flex;flex-direction:column;gap:2.4cqh;width:100%;max-width:80cqw}
.yr-mxrow{display:grid;grid-template-columns:1fr;gap:.8cqh;text-align:left}
.yr-mxrow b{font:800 4.2cqw var(--disp);text-transform:capitalize}
.yr-mxtrack{height:2.4cqw;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}
.yr-mxtrack i{display:block;height:100%;border-radius:99px;background:var(--ink)}
.yr-mxrow span{font:600 3.4cqw var(--disp);opacity:.85}
.yr-yearnote{font-size:12px;margin:-2px 0 10px}
.yr-ft small{display:block;font-size:3.4cqw;font-weight:700;opacity:.8;white-space:nowrap}
.yr-ft span{white-space:nowrap}
.yr-hrs{display:flex;flex-direction:column;align-items:center;gap:1cqh;font:700 4.2cqw var(--disp);text-align:center}
.yr-hrs span{white-space:nowrap}
.yr-sec.no-tear .yr-tear{display:none}
.yr-conflict{display:flex;flex-direction:column;gap:12px;text-align:left}
.yr-calert{padding:14px 16px;border-radius:14px;background:#b3122f;color:#fff;border:2px solid #ff5e7a;font-size:14px;line-height:1.45}
.yr-calert strong{display:block;font-size:17px;margin-bottom:4px}
.yr-cpick{display:flex;flex-wrap:wrap;gap:8px}
.yr-cpick .yr-btn.on{background:#fff;color:#12101c}
.yr-cchoice{display:flex;flex-direction:column;gap:8px;padding:2px 0 0 12px;border-left:3px solid #ff5e7a}
.yr-cchoice h3{margin:0;font-size:15px}
.yr-cchoice ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:1.45;color:rgba(255,255,255,.85)}
.yr-cdont{color:#ff9db0}
.yr-locked .yr-tabs{box-shadow:inset 0 -3px 0 #ff5e7a}
.yr-dialog>.yr-dx{position:absolute!important;top:14px!important;right:14px!important;left:auto!important;margin:0!important;align-self:auto!important}
.yr-notesdlg{align-items:stretch;text-align:left;width:min(540px,92vw);padding:28px 26px 26px;gap:12px}
.yr-notesdlg h2{padding-right:44px;font-size:20px;line-height:1.25}
.yr-notesdlg .yr-changes{max-height:none;overflow:visible;background:none;padding:0;font-size:14px;line-height:1.55}
.yr-notesdlg .yr-changes h3{margin:6px 0 4px;font-size:12px;letter-spacing:.12em;text-transform:uppercase}
.yr-notesdlg .yr-changes ul{margin:0 0 6px;padding-left:20px;display:flex;flex-direction:column;gap:8px}
.yr-notesdlg .yr-changes li::marker{color:#4cf08a}
.yr-dupnote{align-self:stretch;text-align:left;background:none;border:0;border-left:3px solid #ffb020;padding:4px 10px;color:#ffcf6e;font:600 12px inherit;font-family:inherit;cursor:pointer}
.yr-dupnote:hover{text-decoration:underline}
.yr-adv.urgent{border:1px solid #ffb020;background:rgba(255,176,32,.1)}
.yr-adv.urgent summary{color:#ffcf6e;font-weight:800}
.yr-adv.urgent summary::before{content:"! "}
.yr-adv.opt summary{color:rgba(235,235,245,.75)}
@media (prefers-reduced-motion:reduce){.yr-sec.on .yr-rib{animation:none}}
@media (prefers-reduced-motion:reduce){.yr-in,.yr-pop,.yr-col i,.yr-blob,.yr-fill{animation:none}}
`;
	document.head.append(el("style", { id: "yearly-rewind-style" }, CSS));

	let closeCurrent = null;

	function notify(message, isError) {
		document.querySelector(".yr-snack")?.remove();
		const snack = div("yr-snack" + (isError ? " error" : ""), message);
		snack.setAttribute("role", "status");
		document.body.append(snack);
		setTimeout(() => snack.remove(), isError ? 6000 : 3500);
	}

	async function busy(button, label, action) {
		const previous = button.textContent;
		button.disabled = true;
		button.textContent = label;
		try { return await action(); }
		finally {
			button.disabled = false;
			button.textContent = previous;
		}
	}
	const LOGO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/><path d="M9 14.5v-2M12 15.5v-6M15 15.5v-4" stroke-width="2.2"/></svg>';
	const logo = () => Object.assign(div("yr-logo"), { innerHTML: LOGO });
	const SUPPORT_URL = "https://buymeacoffee.com/justttapo";

	function dropdown(label, options, value, onPick) {
		const current = options.find(([v]) => v === value)?.[1] ?? String(value);
		const list = div("yr-menu");
		list.setAttribute("role", "listbox");
		list.hidden = true;
		const trigger = el("button", { type: "button", class: "yr-btn yr-drop", "aria-haspopup": "listbox", "aria-expanded": "false", "aria-label": `${label} : ${current}` },
			el("span", {}, current), el("i", {}));
		const wrap = div("yr-dropdown", trigger, list);
		const toggle = (open) => {
			list.hidden = !open;
			trigger.setAttribute("aria-expanded", String(open));
		};
		wrap.close = () => { toggle(false); trigger.focus(); };
		trigger.addEventListener("click", () => {
			toggle(list.hidden);
			if (!list.hidden) list.querySelector("[aria-selected=true]")?.focus();
		});
		list.append(...options.map(([v, text]) => el("button", { type: "button", role: "option", "aria-selected": String(v === value),
			onclick: () => { toggle(false); if (v !== value) onPick(v); } }, text)));
		wrap.addEventListener("focusout", (e) => { if (!wrap.contains(e.relatedTarget)) toggle(false); });
		return wrap;
	}

	function openOverlay(content, onKey, onClose, { locked = false } = {}) {
		closeCurrent?.();
		const overlay = div("yr-overlay", content);
		overlay.setAttribute("role", "dialog");
		overlay.setAttribute("aria-modal", "true");
		const key = (e) => {
			if (/^(INPUT|TEXTAREA)$/.test(e.target?.tagName) && e.key !== "Escape") return;
			e.stopPropagation();
			const layer = overlay.querySelector(".yr-confirm");
			if (e.key === "Escape") {
				const menu = overlay.querySelector(".yr-menu:not([hidden])");
				if (menu) menu.parentNode.close();
				else if (layer) layer.remove();
				else if (!locked) close();
			}
			else onKey?.(e);
		};
		const keyUp = (e) => { if (e.key === " " || e.code === "Space") { e.stopPropagation(); e.preventDefault(); } };
		function close() {
			window.removeEventListener("keydown", key, true);
			window.removeEventListener("keyup", keyUp, true);
			overlay.remove();
			closeCurrent = null;
			onClose?.();
		}
		window.addEventListener("keydown", key, true);
		document.body.append(overlay);
		closeCurrent = close;
		return close;
	}

	const THEMES = [["#3b1a9e", "#0d0524", "#ff4fa0"], ["#b4206f", "#22062f", "#ffb347"], ["#08654d", "#031a1c", "#3df5a7"],
		["#c4491a", "#2b0713", "#ffd23f"], ["#1748ad", "#060d2b", "#37d6ff"], ["#8a0f6c", "#16031f", "#9b5cff"]];

	const dateFr = (value) => new Date(value).toLocaleDateString(dateLocale(), { day: "numeric", month: "long" })
		.replace(isFr() ? /^1 / : /^$/, "1er ");
	const weekdayName = (i) => new Date(2024, 0, 1 + i).toLocaleDateString(dateLocale(), { weekday: "long" });

	function countUp(node, value, suffix = "", wait = 800) {
		const start = performance.now() + wait;
		const step = (now) => {
			const k = Math.max(0, Math.min(1, (now - start) / 1800));
			node.textContent = num(value * (1 - Math.pow(1 - k, 4))) + suffix;
			if (k < 1 && node.isConnected) requestAnimationFrame(step);
		};
		node.textContent = "0" + suffix;
		requestAnimationFrame(step);
	}

	const hourLabel = (h) => (lang === "en" ? `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}` : `${h} h`);

	function personality(s) {
		const sum = (a, b) => s.hours.slice(a, b).reduce((x, y) => x + y, 0) / (s.totalMs || 1);
		if (sum(0, 5) + sum(22, 24) > 0.35) return ["", t("Oiseau de nuit", "Night owl"), t("Ta musique vit quand les autres dorment.", "Your music comes alive after dark.")];
		if (sum(5, 11) > 0.4) return ["", t("Lève-tôt", "Early bird"), t("Tes matins ont une bande-son.", "Your mornings have a soundtrack.")];
		if (s.artists[0] && s.artists[0].ms / s.totalMs > 0.25) return ["", t("Fan fidèle", "Loyal fan"), t("Quand tu aimes, tu ne comptes pas.", "When you love, you really love.")];
		if (s.artistCount > 200) return ["", t("Explorateur", "Explorer"), t("Toujours en quête du prochain son.", "Always chasing the next sound.")];
		return ["", t("Mélomane équilibré", "All-rounder"), t("Un peu de tout, à toute heure.", "A bit of everything, any time.")];
	}

	const MILESTONES = [
		[10, "Un premier pas", "A first step"], [60, "Une heure de musique", "An hour of music"], [250, "Ça prend forme", "It's taking shape"],
		[500, "500 minutes, bravo !", "500 minutes, well done!"], [1000, "Cap des 1 000 !", "Past 1,000!"], [2500, "Sérieux mélomane", "Serious music lover"],
		[5000, "5 000 minutes, impressionnant", "5,000 minutes, impressive"], [10000, "10 000 ! Incroyable", "10,000! Incredible"],
		[20000, "Ta vie a une bande-son", "Your life has a soundtrack"], [35000, "Splendide", "Magnificent"], [50000, "50 000 minutes, hors norme", "50,000 minutes, off the charts"],
		[75000, "Plus de 50 jours de musique !", "Over 50 days of music!"], [100000, "100 000 : légendaire", "100,000: legendary"],
		[150000, "Plus de 100 jours de musique !", "Over 100 days of music!"], [250000, "Tu dors parfois ?", "Do you ever sleep?"],
		[500000, "Tu habites dans la musique", "You live inside the music"], [1000000, "Un million. Respect éternel.", "One million. Eternal respect."],
	];
	const fireLevel = (index) => Math.min(5, Math.floor(index / 3));
	let storyFrozen = false;

	const PREVIEWS = new Map();

	function previewFor(track) {
		const key = track.uri || norm(track.artist) + "|" + norm(track.name);
		if (PREVIEWS.has(key)) return PREVIEWS.get(key);
		const found = (async () => {
			const get = async (url) => {
				try { return await timeout(S.CosmosAsync.get(url), 7000); } catch {}
				try { return await (await timeout(fetch(url), 7000)).json(); } catch { return null; }
			};
			const same = (name) => norm(name || "").includes(norm(track.artist).slice(0, 5));
			if (track.uri?.startsWith("spotify:track:")) {
				const data = await get("https://api.spotify.com/v1/tracks/" + track.uri.split(":")[2]);
				if (data?.preview_url) return data.preview_url;
			}
			for (const query of [`artist:"${track.artist}" track:"${track.name}"`, `${track.artist} ${track.name}`]) {
				const list = (await get(`https://api.deezer.com/search?limit=6&q=${encodeURIComponent(query)}`))?.data || [];
				const hit = list.find((r) => r.preview && same(r.artist?.name)) || (query.includes("artist:") ? null : list.find((r) => r.preview));
				if (hit) return hit.preview;
			}
			const list = (await get(`https://itunes.apple.com/search?media=music&entity=song&limit=6&term=${encodeURIComponent(track.artist + " " + track.name)}`))?.results || [];
			return (list.find((r) => r.previewUrl && same(r.artistName)) || list.find((r) => r.previewUrl))?.previewUrl || "";
		})();
		PREVIEWS.set(key, found);
		return found;
	}

	function soundDeck(onChange) {
		const P = S.Player;
		const audio = new Audio();
		audio.preload = "auto";
		audio.volume = 0.7;
		const wasPlaying = !!P.isPlaying?.();
		if (wasPlaying) { try { P.pause?.(); } catch {} }
		let playing = null, token = 0;
		const finished = () => { if (playing) { playing = null; onChange(null); } };
		audio.addEventListener("ended", finished);
		audio.addEventListener("error", finished);
		function stop() {
			token++;
			audio.pause();
			finished();
		}
		async function play(track) {
			if (!track) return stop();
			if (playing === track) return;
			const mine = ++token;
			audio.pause();
			finished();
			const url = await previewFor(track);
			if (mine !== token || !url) return;
			const start = async () => {
				audio.src = url;
				audio.currentTime = 0;
				await audio.play();
			};
			try {
				await start();
			} catch {
				try {
					const blob = await (await timeout(fetch(url), 8000)).blob();
					audio.src = URL.createObjectURL(blob);
					await audio.play();
				} catch (e) { log.warn("[Rewind] preview", e); return; }
			}
			if (mine !== token) return audio.pause();
			playing = track;
			onChange(track);
		}
		function release() {
			token++;
			audio.pause();
			audio.removeAttribute("src");
			if (wasPlaying) { try { P.play?.(); } catch {} }
		}
		return { play, stop, release, current: () => playing };
	}

	const ARCHETYPES = () => [
		["night", t("Oiseau de nuit", "Night owl"), t("Ta musique prend vie quand les autres dorment.", "Your music comes alive while everyone sleeps.")],
		["early", t("Lève-tôt", "Early bird"), t("Tes matins ont toujours eu une bande-son.", "Your mornings always had a soundtrack.")],
		["loyal", t("Fan fidèle", "Loyal fan"), t("Quand tu aimes, tu ne comptes pas.", "When you love, you really love.")],
		["explorer", t("Explorateur", "Explorer"), t("Toujours à la recherche du prochain son.", "Always chasing the next sound.")],
		["loop", t("Roi de la boucle", "Repeat king"), t("Un bon titre mérite d'être écouté dix fois.", "A great song deserves ten listens.")],
		["balanced", t("Mélomane équilibré", "All-rounder"), t("Un peu de tout, à toute heure.", "A bit of everything, at any hour.")],
	];

	function archetype(s) {
		const sum = (a, b) => s.hours.slice(a, b).reduce((x, y) => x + y, 0) / (s.totalMs || 1);
		const list = ARCHETYPES();
		const pick = (key) => list.find((x) => x[0] === key);
		if (sum(0, 5) + sum(22, 24) > 0.35) return pick("night");
		if (sum(5, 11) > 0.4) return pick("early");
		if (s.artists[0] && s.artists[0].ms / s.totalMs > 0.25) return pick("loyal");
		if (s.tracks[0] && s.tracks[0].plays > 4 * Math.max(1, s.count / Math.max(1, s.trackCount))) return pick("loop");
		if (s.artistCount > 150) return pick("explorer");
		return pick("balanced");
	}

	function musicPlace(hour) {
		if (hour < 5) return [t("Métro de minuit", "Midnight metro"), t("Des écoutes de nuit, casque sur les oreilles, personne autour.", "Late-night listening, headphones on, nobody around.")];
		if (hour < 9) return [t("Premier café", "First coffee"), t("Tu démarres la journée avec une bande-son.", "You start the day with a soundtrack.")];
		if (hour < 13) return [t("Bureau du matin", "Morning desk"), t("La musique t'accompagne pendant que tu avances.", "Music keeps you company while you get things done.")];
		if (hour < 18) return [t("Route d'été", "Country road"), t("Des écoutes au long cours, vitres baissées.", "Long listens with the windows down.")];
		if (hour < 22) return [t("Salon du soir", "Evening lounge"), t("Le soir, c'est toi qui choisis l'ambiance.", "In the evening, you set the mood.")];
		return [t("Toit étoilé", "Starry rooftop"), t("Tard le soir, tes meilleures écoutes.", "Late evening is where your best listening happens.")];
	}

	function heartStats(s, genres) {
		const sets = {
			love: /\b(love|loved|lover|lovers|heart|hearts|kiss|kisses|forever|together|darling|baby|honey|amour|coeur|ensemble|toujours|bisou|aimer|jtm|mon cheri|ma cherie)\b/,
			sad: /\b(miss|missing|ex|goodbye|bye|lonely|alone|cry|crying|tears|sad|hurt|broken|broke|pain|without|lost|leave|left|gone|manque|seul|seule|larmes|pleurer|triste|adieu|partie|parti|mal)\b/,
			free: /\b(free|freedom|myself|solo|single|independent|fly|wild|run|dance|party|night|tonight|club|libre|liberte|fete|nuit|danser|moi)\b/,
		};
		const acc = { love: 0, sad: 0, free: 0 };
		let total = 0;
		for (const x of s.tracks) {
			const title = norm(x.name);
			total += x.plays;
			for (const key of Object.keys(sets)) if (sets[key].test(title)) acc[key] += x.plays;
		}
		for (const g of genres) {
			const weight = g.share || 0;
			const name = norm(g.name);
			if (/sad|emo|blues|ballad|soul|r&b|rnb|indie|folk/.test(name)) acc.sad += weight * total * 0.25;
			if (/dance|party|club|hip hop|rap|trap|edm|house|techno|rock/.test(name)) acc.free += weight * total * 0.25;
			if (/pop|romantic|latin|love|reggae|r&b|rnb/.test(name)) acc.love += weight * total * 0.2;
		}
		const sum = acc.love + acc.sad + acc.free;
		if (!total || sum < total * 0.01) return null;
		const pct = (v) => Math.round((v / sum) * 100);
		const parts = [[t("Amour", "Love"), pct(acc.love)], [t("Cœur brisé", "Heartbreak"), pct(acc.sad)], [t("Liberté", "Freedom"), pct(acc.free)]];
		let name, text;
		if (acc.love >= acc.sad && acc.love >= acc.free) [name, text] = [t("Plutôt en couple", "Probably in love"), t("Beaucoup de titres tendres : ton cœur a l'air bien accompagné.", "Lots of tender songs: your heart seems in good company.")];
		else if (acc.sad > acc.free) [name, text] = [t("Cœur en reconstruction", "Healing heart"), t("Des titres pour les moments difficiles : tu fais le tri de tes émotions.", "Songs for hard moments: you are sorting through your feelings.")];
		else [name, text] = [t("Célibataire épanoui", "Happily single"), t("Tu écoutes la liberté, la fête et toi-même.", "You listen to freedom, parties and yourself.")];
		return { name, text, parts };
	}

	function listeningAge(s) {
		if (!s.era) return null;
		const age = Math.max(13, Math.min(80, 17 + (s.year - s.era.year)));
		return { age, year: s.era.year };
	}

	const rise = (node, i = 0, kind = "") => {
		node.classList.add("yr-r");
		if (kind) node.classList.add(kind);
		node.style.setProperty("--i", String(i));
		return node;
	};
	const fit = (node, text, max, min = 5) => {
		node.style.fontSize = Math.max(min, Math.min(max, (max * 12) / Math.max(12, String(text).length))) + "cqw";
		return node;
	};
	const shuffled = (list, seed) => list.map((x, i) => [x, Math.sin(seed * 999 + i * 77.7)]).sort((a, b) => a[1] - b[1]).map(([x]) => x);

	const ui = (node) => { node.dataset.ui = "1"; return node; };
	const kick = (x, i = 0) => rise(div("yr-kick", x), i);
	const head = (x, i = 1, max = 11) => fit(rise(div("yr-hd", el("span", {}, x)), i), x, max, 5.5);
	const note = (x, i = 3) => rise(div("yr-note", x), i);
	const stat = (value, label) => div("yr-ft", el("b", {}, value), el("span", {}, label));
	const finish = (text, i = 9) => rise(div("yr-small", text), i);

	const CHEVRON = (dir) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dir < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
	const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
	const DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
	const withIcon = (node, html) => { node.innerHTML = html; return node; };
	const NEON = ["#8b5cff", "#2ee6ff", "#b6ff3b", "#ff5e7a", "#ffd23f", "#ff8a5c", "#c04bff"];
	const AURORA_FALLBACK = [["#6a3df0", "#12304f", "#2ee6ff"], ["#d6336c", "#3a0f3f", "#ffd23f"], ["#0f8a6a", "#10243a", "#b6ff3b"], ["#3b5bdb", "#24104a", "#ff5e7a"], ["#e8590c", "#3a0d24", "#8b5cff"]];
	function tearEdge(x0, y0, x1, y1, amp, r) {
		let pts = [[x0, y0], [x1, y1]];
		const nx = -(y1 - y0), ny = x1 - x0, len = Math.hypot(nx, ny) || 1, ux = nx / len, uy = ny / len;
		let a = amp;
		for (let level = 0; level < 6; level++) {
			const next = [];
			for (let i = 0; i < pts.length - 1; i++) {
				const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
				const off = (r() - 0.5) * 2 * a;
				next.push([ax, ay], [(ax + bx) / 2 + ux * off, (ay + by) / 2 + uy * off]);
			}
			next.push(pts[pts.length - 1]);
			pts = next;
			a *= 0.58;
		}
		return pts;
	}
	function tearParts(line, out, scale, r) {
		const cream = line.map(([x, y]) => {
			const th = scale * (0.5 + r() * 1.7 + (r() < 0.12 ? r() * 3.2 : 0));
			return [x + out[0] * th, y + out[1] * th];
		});
		const hairs = [];
		for (let k = 0; k < 40; k++) {
			const [x, y] = cream[Math.floor(r() * cream.length)];
			const ang = Math.atan2(out[1], out[0]) + (r() - 0.5) * 1.6, l = scale * (0.8 + r() * 2.6);
			hairs.push([x, y, x + Math.cos(ang) * l, y + Math.sin(ang) * l]);
		}
		return { cream, hairs };
	}

	function aurora(index, [a, b, c]) {
		let x = index * 7919 + 17;
		const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
		const defs = [], paths = [];
		for (let k = 0; k < 3; k++) {
			const y = [0, 1, 2, 3].map(() => (r() * 150 - 10).toFixed(1));
			const w = (16 + r() * 22).toFixed(1);
			const stops = [k ? NEON[(index + k) % 7] : a, c, NEON[(index * 2 + k * 3 + 2) % 7], k === 2 ? NEON[(index + 5) % 7] : b];
			const angle = r() * 100;
			defs.push(`<linearGradient id="g${index}-${k}" gradientUnits="userSpaceOnUse" x1="0" y1="${angle.toFixed(0)}" x2="100" y2="${(150 - angle).toFixed(0)}">${stops.map((col, n) => `<stop offset="${n / 3}" stop-color="${col}"/>`).join("")}</linearGradient>`);
			paths.push(`<path d="M-20 ${y[0]} C 25 ${y[1]}, 62 ${y[2]}, 120 ${y[3]}" fill="none" stroke="url(#g${index}-${k})" stroke-width="${w}" stroke-linecap="round" opacity="${(0.55 + r() * 0.35).toFixed(2)}" style="mix-blend-mode:screen"/>`);
		}
		const tears = [];
		const count = r() < 0.15 ? 0 : r() < 0.65 ? 1 : 2;
		const flips = ["", 'transform="translate(100 0) scale(-1 1)"', 'transform="translate(0 177) scale(1 -1)"', 'transform="translate(100 177) scale(-1 -1)"'];
		const fmt = (pts) => pts.map(([px, py]) => `${px.toFixed(2)} ${py.toFixed(2)}`).join(" L");
		for (let k = 0; k < count; k++) {
			const flip = flips[Math.floor(r() * 4)];
			let line, out, close;
			if (r() < 0.62) {
				const w = 12 + r() * 24, h = w * (1.1 + r() * 0.9);
				line = tearEdge(w, 0, 0, h, 3.4, r);
				const n = Math.hypot(h, w);
				out = [h / n, w / n];
				close = [[0, 0]];
			} else {
				const w = 4 + r() * 8;
				line = tearEdge(w, -4, w + (r() - 0.5) * 10, 181, 3, r);
				out = [1, 0];
				close = [[0, 181], [0, -4]];
			}
			const { cream, hairs } = tearParts(line, out, 0.45, r);
			const poly = (pts) => `M${fmt(pts)} L${fmt(close)} Z`;
			tears.push(`<g ${flip}><path d="${poly(cream)}" fill="#efe6d4"/><path d="${hairs.map(([x1, y1, x2, y2]) => `M${x1.toFixed(2)} ${y1.toFixed(2)} L${x2.toFixed(2)} ${y2.toFixed(2)}`).join(" ")}" stroke="#efe6d4" stroke-width=".14" opacity=".7" fill="none"/><path d="${poly(line)}" fill="#07050d"/></g>`);
		}
		const holder = document.createElement("div");
		holder.className = "yr-art";
		holder.innerHTML = `<svg class="yr-rib" viewBox="0 0 100 177" preserveAspectRatio="none" aria-hidden="true"><defs>${defs.join("")}</defs>${paths.join("")}</svg><svg class="yr-tear" viewBox="0 0 100 177" preserveAspectRatio="none" aria-hidden="true">${tears.join("")}</svg>`;
		return holder;
	}

	let cur = null;
	const share = (ms) => Math.max(1, Math.round((ms / cur.totalMs) * 100));
	const bestIndex = (a) => a.indexOf(Math.max(...a));
	const themeOf = (item, fallback) => item?.theme || THEMES[fallback % THEMES.length];
	const songOfArtist = (a) => cur.tracks.find((x) => norm(x.artist) === norm(a.name)) || null;

	function buildSections(s, genres, api) {
		const sections = [];
		const add = (section) => sections.push(section);
		cur = s;
		const topA = s.artists[0], topT = s.tracks[0];

		add({ kind: "aurora", theme: themeOf(topA, 0), song: topT, nodes: [
			kick("Yearly Rewind"),
			rise(div("yr-year", String(s.year)), 1, "pop"),
			head(t("Ton année en musique", "Your year in music"), 3, 9),
			note(s.year === new Date().getFullYear() ? t(`Du ${dateFr(s.firstTs)} à aujourd'hui`, `From ${dateFr(s.firstTs)} until now`) : t(`Depuis le ${dateFr(s.firstTs)}`, `Since ${dateFr(s.firstTs)}`), 4),
			finish(t("Fais défiler pour commencer", "Scroll to begin"), 6)] });

		if (s.first) add({ kind: "contour", theme: themeOf(null, 4), song: { name: s.first.title, artist: s.first.artist, uri: s.first.uri }, nodes: [
			kick(t(`Ton premier titre de ${s.year}`, `Your first song of ${s.year}`)),
			rise(div("yr-polaroid", picture(s.first.img, "yr-polimg"), div("yr-polcap", s.first.title)), 1, "tilt"),
			note(`${dateFr(s.first.ts)} · ${new Date(s.first.ts).toLocaleTimeString(dateLocale(), { hour: "numeric", minute: "2-digit" })}`, 3),
			head(s.first.title, 4, 8),
			note(s.first.artist, 5)] });

		add({ kind: "rings", theme: themeOf(null, 5), auto: 3200, nodes: [
			head(t("L'année a été riche en écoutes", "It was a busy year for your ears"), 1, 8),
			rise(div("yr-note yr-wait", t("Nous avons fait le calcul", "We did the maths")), 3)] });

		add(minutesSection(s));

		const age = listeningAge(s);
		if (age) add({ kind: "halftone", light: true, theme: ["#f1e7d3", "#e3d3b3", "#d94f2b"], nodes: [
			kick(t("Ton âge d'écoute", "Your listening age")),
			rise(div("yr-bignum ink", String(age.age)), 1, "pop"),
			note(t(`Ton oreille a l'âge de ${age.age} ans : c'est la musique de ${age.year} qui t'accompagne le plus.`, `Your ears are ${age.age}: the music of ${age.year} keeps you company the most.`), 3),
			finish(t("Estimation amusante, calculée sur les années de sortie de tes titres favoris.", "A fun estimate based on the release years of your favourite songs."), 5),
			s.era.oldest !== s.era.newest ? div("yr-pair", rise(stat(String(s.era.oldest), t("le plus ancien", "oldest")), 4), rise(stat(String(s.era.newest), t("le plus récent", "newest")), 5)) : null] });

		if (genres.length) add({ kind: "stripes", theme: themeOf(null, 2), song: songOfArtist(topA) || topT, nodes: [
			kick(t("Tes genres préférés", "Your favourite genres")),
			div("yr-ranked", genres.map((g, i) => rise(div("yr-rankrow", el("i", {}, String(i + 1)), el("b", {}, g.name), el("span", {}, Math.round(g.share * 100) + " %")), i + 1, "slide")))] });

		add({ kind: "aurora", theme: themeOf(s.artists[1], 3), song: songOfArtist(topA) || topT, nodes: [
			rise(div("yr-collage", s.artists.slice(0, 5).map((a, i) => el("span", { class: "yr-bub b" + i }, picture(a.photo, "yr-bubimg")))), 0),
			head(t(`Tu as écouté ${num(s.artistCount)} artistes`, `You listened to ${num(s.artistCount)} artists`), 1, 8.5),
			note(s.discoveries ? t(`Dont ${num(s.discoveries)} nouveaux cette année. Tes cinq préférés se cachent juste en dessous.`, `${num(s.discoveries)} of them are new this year. Your top five are hiding just below.`) : t("Tes cinq préférés se cachent juste en dessous.", "Your top five are hiding just below."), 3)] });

		const artistChoices = s.artists.slice(0, 4);
		if (artistChoices.length === 4) add(quizSection(t("Devine : qui est ton artiste n°1 ?", "Guess: who is your #1 artist?"), shuffled(artistChoices, s.year), topA, (a) => a.name, themeOf(null, 1), api, t(`C'est bien ${topA.name}, avec ${minutes(topA.ms)} minutes.`, `It's ${topA.name}, with ${minutes(topA.ms)} minutes.`)));

		add(artistCards(s, themeOf, songOfArtist, api));

		const trackChoices = s.tracks.slice(0, 4);
		if (trackChoices.length === 4) add(quizSection(t("Devine : quel est ton titre n°1 ?", "Guess: what is your #1 song?"), shuffled(trackChoices, s.year + 1), topT, (x) => x.name, themeOf(null, 4), api, t(`Oui : ${topT.name}, écouté ${num(topT.plays)} fois.`, `Yes: ${topT.name}, played ${num(topT.plays)} times.`)));

		add({ kind: "halftone", theme: themeOf(topT, 1), song: topT, nodes: [
			kick(t("Ton titre n°1", "Your #1 song")),
			rise(picture(topT.img, "yr-bigcover"), 1, "pop"),
			fit(rise(div("yr-hd yr-left", el("span", {}, topT.name)), 3), topT.name, 8.5, 5),
			note(topT.artist, 4),
			rise(div("yr-bignum count", "0"), 5),
			note(t(`écoutes · ${minutes(topT.ms)} min · depuis le ${dateFr(topT.firstTs)}`, `plays · ${minutes(topT.ms)} min · since ${dateFr(topT.firstTs)}`), 6)],
			enter: (root) => countUp(root.querySelector(".count"), topT.plays, "", 900) });

		add({ kind: "aurora", cls: "no-tear", theme: themeOf(s.tracks[1], 0), song: topT, nodes: [
			kick(t("Ton top titres", "Your top songs")),
			ui(note(t("Touche un titre pour l'écouter", "Tap a song to listen"), 1)),
			div("yr-songs", s.tracks.slice(0, 5).map((x, i) => rise(el("button", { type: "button", class: "yr-song", onclick: () => api.play(x), "data-key": x.name + "|" + x.artist },
				el("i", {}, String(i + 1)), picture(x.img, "yr-songimg"), div("yr-songtext", el("b", {}, x.name), el("span", {}, `${x.artist} · ${num(x.plays)} ×`)), div("yr-vis", el("u"), el("u"), el("u"), el("u"), el("u"))), i + 2, "slide")))] });

		if (s.albums.length) add({ kind: "paper", light: true, theme: ["#efe4cf", "#e0cfae", "#2b59c3"], song: s.tracks.find((x) => norm(x.artist) === norm(s.albums[0].artist)) || topT, nodes: [
			kick(t("Tes albums", "Your albums")),
			div("yr-stack", s.albums.slice(0, 4).map((a, i) => rise(picture(a.img, "yr-sleeve s" + i), i + 1, "pop"))),
			div("yr-simple", s.albums.slice(0, 4).map((a, i) => rise(div("yr-ln", el("i", {}, String(i + 1)), el("b", {}, a.name), el("span", {}, a.artist)), i + 3)))] });

		if (s.repeat && s.repeat.n >= 3) add({ kind: "stripes", theme: themeOf(null, 3), nodes: [
			kick(t("Boucle infinie", "On repeat")),
			rise(div("yr-bignum", `${s.repeat.n}×`), 1, "pop"),
			note(t(`Le ${dateFr(s.repeat.day + "T12:00")}, tu as écouté ${s.repeat.name} de ${s.repeat.artist} ${s.repeat.n} fois dans la même journée.`, `On ${dateFr(s.repeat.day + "T12:00")}, you played ${s.repeat.name} by ${s.repeat.artist} ${s.repeat.n} times in a single day.`), 3)] });

		add(calendarSection(s, themeOf));

		const [placeName, placeText] = musicPlace(s.topHour);
		add({ kind: "aurora", theme: themeOf(null, 1), song: topT, nodes: [
			kick(t("Ton espace musical", "Your music space")),
			head(placeName, 1, 8),
			note(placeText, 3),
			rise(div("yr-hours", s.hours.map((v, i) => el("i", { class: i === s.topHour ? "top" : "", style: `height:${(v / Math.max(...s.hours, 1)) * 100}%` }))), 4),
			div("yr-hourlabels", [0, 6, 12, 18].map((h) => el("span", {}, hourLabel(h)))),
			div("yr-hrs", rise(el("span", {}, t(`Heure favorite : ${hourLabel(s.topHour)}`, `Favourite hour: ${hourLabel(s.topHour)}`)), 6), rise(el("span", {}, t(`Jour favori : ${weekdayName(bestIndex(s.weekdays))}`, `Favourite day: ${weekdayName(bestIndex(s.weekdays))}`)), 7))] });

		const [archeKey, archeName, archeText] = archetype(s);
		add({ kind: "contour", theme: themeOf(topA, 5), song: topT, nodes: [
			kick(t("Ton statut musical", "Your music status")),
			rise(div("yr-glyph g-" + archeKey, el("i"), el("i"), el("i")), 1, "pop"),
			head(archeName, 3, 11),
			note(archeText, 4),
			div("yr-pair", rise(stat(Math.round((s.artistCount / Math.max(1, s.trackCount)) * 100) + " %", t("variété", "variety")), 5), rise(stat(Math.round((s.artists[0].ms / s.totalMs) * 100) + " %", t("fidélité", "loyalty")), 6))] });

		if (s.previous) {
			const change = Math.round((s.totalMs / s.previous.totalMs - 1) * 100);
			add({ kind: "rings", theme: themeOf(null, 2), nodes: [
				kick(t("Machine à remonter le temps", "Time machine")),
				note(`${s.year - 1} → ${s.year}`, 1),
				rise(div("yr-bignum", `${change > 0 ? "+" : ""}${num(change)} %`), 2, "pop"),
				note(t("de temps d'écoute", "listening time"), 3),
				div("yr-pair", rise(stat(`${minutes(s.previous.totalMs)} min`, String(s.year - 1)), 4), rise(stat(`${minutes(s.totalMs)} min`, String(s.year)), 5)),
				finish(t(`Selon les données enregistrées pour ${s.year - 1}.`, `Based on the data recorded for ${s.year - 1}.`), 6)] });
		}

		const heart = heartStats(s, genres);
		if (heart) add({ kind: "aurora", theme: themeOf(null, 2), nodes: [
			kick(t("Ton cœur en musique", "Your heart in music")),
			head(heart.name, 1, 8),
			note(heart.text, 3),
			div("yr-mxlist", heart.parts.map(([name, pct], i) => rise(div("yr-mxrow", el("b", {}, name), div("yr-mxtrack", el("i", { style: `width:${Math.max(4, pct)}%` })), el("span", {}, `${pct} %`)), i + 4))),
			finish(t("Pour rire : basé sur les titres et les genres, pas sur les paroles.", "Just for fun: based on titles and genres, not lyrics."), 8)] });

		const spoken = s.media.podcast.ms + s.media.audiobook.ms;
		const MEDIA_MIN = 10 * 60000;
		const parts = [["music", t("musique", "music"), s.media.music.ms], ["podcast", "podcasts", s.media.podcast.ms], ["audiobook", t("livres audio", "audiobooks"), s.media.audiobook.ms]];
		const all = Math.max(1, parts.reduce((a, x) => a + x[2], 0));
		add({ kind: "rings", theme: themeOf(null, 3), nodes: [
			kick(t("Musique, podcasts et livres audio", "Music, podcasts and audiobooks")),
			head(spoken >= MEDIA_MIN ? t("Ton année ne s'écoute pas qu'en musique", "Your year was not only music") : t("Ton année : de la musique, rien que de la musique", "Your year: music, only music"), 1, 8),
			div("yr-mxlist", parts.map(([key, name, ms], i) => rise(div("yr-mxrow", el("b", {}, name), div("yr-mxtrack", el("i", { style: `width:${ms ? Math.max(4, Math.round((ms / all) * 100)) : 0}%` })), el("span", {}, ms ? `${minutes(ms)} min · ${Math.round((ms / all) * 100)} %` : t("0 min", "0 min"))), i + 2))),
			finish(spoken >= MEDIA_MIN ? t("Seule la musique compte dans le reste de ton Rewind.", "Only music counts in the rest of your Rewind.") : t("Les podcasts et livres audio n'ont pas eu ta visite cette année.", "Podcasts and audiobooks did not get a visit from you this year."), 6)] });
		const none = {
			podcast: [t("Pas de podcast cette année", "No podcasts this year"), [t("Pas ton truc ? Aucun souci, la musique parle déjà assez.", "Not your thing? No worries, the music talks enough."), t("Les voix, tu les gardes pour les refrains.", "You keep voices for the choruses."), t("Silence côté bavardages, volume côté playlists.", "Quiet on the chatter, loud on the playlists.")], ["#efe4cf", "#e0cfae", "#2b59c3"]],
			audiobook: [t("Pas de livre audio cette année", "No audiobooks this year"), [t("Les livres peuvent attendre, les morceaux eux non.", "Books can wait, songs cannot."), t("Pas de chapitre, que des refrains.", "No chapters, only choruses."), t("Peut-être l'an prochain ? Ou pas, c'est très bien aussi.", "Maybe next year? Or not, that is fine too.")], ["#f1e7d3", "#e3d3b3", "#d94f2b"]]
		};
		for (const [key, label, many] of [["podcast", t("Tes podcasts", "Your podcasts"), t("podcasts", "podcasts")], ["audiobook", t("Tes livres audio", "Your audiobooks"), t("livres audio", "audiobooks")]]) {
			const data = s.media[key];
			if (data.ms < MEDIA_MIN || !data.shows.length) {
				const [title, lines, theme] = none[key];
				const small = data.ms > 0 ? t(`Seulement ${minutes(data.ms)} min cette année.`, `Only ${minutes(data.ms)} min this year.`) : null;
				add({ kind: "paper", light: true, theme, nodes: [
					kick(label),
					head(title, 1, 8),
					note(lines[(s.year + (key === "podcast" ? 0 : 1)) % lines.length], 3),
					small ? note(small, 4) : null,
					finish(t("Aucune pression, tu écoutes comme tu veux.", "No pressure, listen the way you like."), 6)] });
				continue;
			}
			const top = data.shows[0];
			add({ kind: "paper", light: true, theme: none[key][2], nodes: [
				kick(label),
				rise(picture(top.img, "yr-bigcover"), 1, "pop"),
				fit(rise(div("yr-hd yr-left", el("span", {}, top.name)), 2), top.name, 8.5, 5),
				note(t(`${minutes(top.ms)} minutes sur ${many === "podcasts" ? "ton podcast" : "ton livre"} n°1`, `${minutes(top.ms)} minutes on your #1 ${key === "podcast" ? "podcast" : "audiobook"}`), 3),
				data.shows.length > 1 ? div("yr-simple", data.shows.slice(0, 4).map((x, i) => rise(div("yr-ln", el("i", {}, String(i + 1)), el("b", {}, x.name), el("span", {}, `${minutes(x.ms)} min`)), i + 4))) : null,
				finish(t(`${minutes(data.ms)} minutes au total`, `${minutes(data.ms)} minutes in total`), 8)] });
		}

		add(finalSection(s, genres, api, themeOf, age, archeName, placeName));
		return sections;
	}

	function quizSection(question, options, answer, label, theme, api, success) {
		const feedback = rise(div("yr-note yr-feedback", ""), 6);
		const buttons = options.map((o, i) => rise(el("button", { type: "button", class: "yr-choice", onclick: (e) => {
			const button = e.currentTarget;
			if (button.classList.contains("gone") || feedback.dataset.done) return;
			if (o === answer) {
				feedback.dataset.done = "1";
				button.classList.add("right");
				feedback.textContent = success;
				feedback.classList.add("show");
				{ const from = api.index(); setTimeout(() => { if (api.index() === from) api.next(); }, 2400); }
			} else {
				button.classList.add("wrong", "gone");
			}
		} }, el("i", {}, String.fromCharCode(65 + i)), label(o)), i + 2, "slide"));
		return { kind: "paper", light: true, theme: ["#f2e8d5", "#e6d6b6", theme[2]], nodes: [
			kick(t("Un petit jeu", "A quick game")),
			head(question, 1, 8.5),
			div("yr-choices", buttons), feedback],
			enter: () => { feedback.dataset.done = ""; feedback.textContent = ""; feedback.classList.remove("show"); buttons.forEach((b) => b.classList.remove("right", "wrong", "gone")); } };
	}

	const SHAPES = {
		sparkle: '<path fill="currentColor" d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z"/>',
		star: '<path fill="currentColor" d="M12 1.5l3 6.9 7.5.7-5.7 5 1.7 7.4L12 17.5 5.5 21.5l1.7-7.4-5.7-5 7.5-.7z"/>',
		ring: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="3.4"/>',
		plus: '<path fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" d="M12 3v18M3 12h18"/>',
		bug: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2 1.9 1.9M14.1 3.9 16 2"/><path d="M9 7.1v-1a3 3 0 1 1 6 0v1"/><path d="M12 20c-3.300 0-6-2.700-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.300-2.700 6-6 6Z"/><path d="M12 20v-9M6.500 9C4.600 8.800 3 7.100 3 5M6 13H2M3 21c0-2.100 1.700-3.900 3.800-4M21 5c0 2.100-1.600 3.800-3.500 4M22 13h-4M17.200 17c2.100.1 3.800 1.900 3.800 4"/></g>',
		squiggle: '<path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M2 14c3-8 5-8 8 0s5 8 8 0 3-5 4-5"/>',
		age: '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12.5" r="8.5"/><path d="M12 7.5v5l3.4 2"/></g>',
		status: '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12c0-5 4-8.5 9-8.5s9 3.5 9 8.5-4 8.5-9 8.5S3 17 3 12Z"/><path d="M8 13.5c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4"/><path d="M8.6 9.6v.1M15.4 9.6v.1"/></g>',
		space: '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21.5s7-6.1 7-11.8A7 7 0 0 0 5 9.7c0 5.700 7 11.800 7 11.800Z"/><circle cx="12" cy="9.7" r="2.6"/></g>',
		streak: '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 2.5c.6 3.600 4.900 5.500 4.900 10.500A5.400 5.400 0 0 1 12 18.500a5.400 5.400 0 0 1-5.400-5.500c0-2.300 1.100-3.700 2-4.700.4 1.500 1.100 2.200 1.900 2.500C10.200 8 11.200 5 12.500 2.500Z"/><path d="M9.500 21.500h5"/></g>',
	};
	function icon(kind, color, cls = "") {
		const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		node.setAttribute("viewBox", "0 0 24 24");
		node.setAttribute("aria-hidden", "true");
		node.setAttribute("class", cls);
		node.style.color = color;
		node.innerHTML = SHAPES[kind];
		return node;
	}
	function deco(kind, spot, color, small) {
		return icon(kind, color, `yr-deco ${spot}${small ? " sm" : ""}`);
	}
	function carousel(cards, onActive) {
		const car = div("yr-car", cards);
		const dots = div("yr-cardots", cards.map(() => el("i")));
		let active = -1;
		const setActive = (i) => {
			if (i === active) return;
			active = i;
			[...dots.children].forEach((d, j) => d.classList.toggle("on", j === i));
			onActive?.(i);
		};
		const target = (i) => cards[i].offsetLeft - (car.clientWidth - cards[i].clientWidth) / 2;
		const nearest = () => {
			const center = car.scrollLeft + car.clientWidth / 2;
			let best = 0, gap = Infinity;
			cards.forEach((c, i) => { const g = Math.abs(c.offsetLeft + c.clientWidth / 2 - center); if (g < gap) { gap = g; best = i; } });
			return best;
		};
		const move = (d) => car.scrollTo({ left: target(Math.max(0, Math.min(cards.length - 1, Math.max(active, 0) + d))), behavior: "smooth" });
		car.addEventListener("scroll", () => setActive(nearest()), { passive: true });
		let down = false, x0 = 0, left0 = 0, moved = 0, dragged = false;
		car.addEventListener("pointerdown", (e) => {
			if (e.pointerType !== "mouse" || e.button !== 0) return;
			down = true; x0 = e.clientX; left0 = car.scrollLeft; moved = 0; dragged = false;
		});
		car.addEventListener("pointermove", (e) => {
			if (!down) return;
			const dx = e.clientX - x0;
			moved = Math.max(moved, Math.abs(dx));
			if (moved > 6) {
				if (!dragged) { dragged = true; car.classList.add("drag"); try { car.setPointerCapture(e.pointerId); } catch {} }
				car.scrollLeft = left0 - dx;
			}
		});
		const release = () => {
			if (!down) return;
			down = false;
			if (dragged) {
				car.classList.remove("drag");
				car.scrollTo({ left: target(nearest()), behavior: "smooth" });
				setTimeout(() => { dragged = false; }, 60);
			}
		};
		car.addEventListener("dragstart", (e) => e.preventDefault());
		car.addEventListener("pointerup", release);
		car.addEventListener("pointercancel", release);
		car.addEventListener("lostpointercapture", release);
		car.addEventListener("click", (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); } }, true);
		car.addEventListener("wheel", (e) => {
			if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { e.preventDefault(); e.stopPropagation(); car.scrollLeft += e.deltaX || e.deltaY; }
		}, { passive: false });
		const arrow = (dir, label) => withIcon(el("button", { type: "button", class: "yr-arrow", "aria-label": label, onclick: () => move(dir) }), CHEVRON(dir));
		const controls = div("yr-carctl", arrow(-1, t("Précédent", "Previous")), dots, arrow(1, t("Suivant", "Next")));
		return { car, controls, move, reset: () => requestAnimationFrame(() => { car.scrollLeft = target(0); active = -1; setActive(0); }) };
	}

	function artistCards(s, themeOf, songOfArtist, api) {
		const top = s.artists.slice(0, 5);
		const order = [...top].reverse();
		const cards = order.map((a) => {
			const rank = top.indexOf(a) + 1;
			const fav = songOfArtist(a);
			const front = div("yr-cardface front",
				div("yr-holo", el("span", {}, t(`TON ARTISTE N°${rank}`, `YOUR ARTIST #${rank}`))),
				div("yr-cardrank", `N°${rank}`),
				picture(a.photo, "yr-cardphoto"),
				fit(div("yr-cardname", a.name), a.name, 9, 4.8),
				div("yr-cardfoot", stat(`${minutes(a.ms)}`, "min"), stat(`${share(a.ms)} %`, t("de ton temps", "of your time"))));
			const back = div("yr-cardface back",
				div("yr-holo", el("span", {}, "YEARLY REWIND " + s.year)),
				fit(div("yr-cardname small", a.name), a.name, 8, 4.8),
				div("yr-cardgrid",
					stat(new Date(a.firstTs).toLocaleDateString(dateLocale(), { day: "numeric", month: "short" }), t("première écoute", "first listen")),
					stat(num(a.songset?.size || 1), t("titres écoutés", "songs played")),
					stat(num(a.dayset?.size || 1), t("jours d'écoute", "listening days")),
					stat(num(a.plays), t("écoutes", "plays"))),
				fav ? div("yr-cardfav", picture(fav.img, "yr-favimg"), div("", el("small", {}, t("Titre préféré", "Favourite song")), el("b", {}, fav.name))) : null);
			const card = div("yr-flip", div("yr-flipin", front, back));
			card.addEventListener("click", () => card.classList.toggle("flipped"));
			const wrap = div("yr-cardwrap", card);
			wrap.dataset.song = String(top.indexOf(a));
			const place = top.indexOf(a);
			if (place === 0) wrap.append(deco("sparkle", "tr", "#ffd23f"), deco("plus", "bl", "#2ee6ff", true));
			return wrap;
		});
		const deckView = carousel(cards, (i) => api.play(songOfArtist(order[i])));
		return { kind: "contour", theme: themeOf(s.artists[0], 5), horizontal: deckView.move, nodes: [
			kick(t("Ton top artistes", "Your top artists")),
			rise(deckView.car, 1),
			ui(rise(deckView.controls, 2)),
			ui(note(t("Touche une carte pour la retourner", "Tap a card to flip it"), 3))],
			enter: () => deckView.reset(),
			song: null };
	}

	function calendarSection(s, themeOf) {
		const max = s.topDay[1];
		const month = s.months.indexOf(Math.max(...s.months));
		const grid = div("yr-heat", Array.from({ length: 12 }, (_, m) => {
			const cells = Array.from({ length: (new Date(s.year, m, 1).getDay() + 6) % 7 }, () => el("i", { style: "opacity:0" }));
			for (let d = 1; d <= new Date(s.year, m + 1, 0).getDate(); d++) {
				const v = s.days.get(dayKey(new Date(s.year, m, d))) || 0;
				cells.push(el("i", { style: `opacity:${v ? 0.3 + 0.7 * Math.sqrt(v / max) : 0.08}` }));
			}
			return rise(div("yr-month", monthName(m, "short"), div("yr-days", cells)), m * 0.3 + 1);
		}));
		const fact = (value, label, detail) => div("yr-ft", el("b", {}, value), el("span", {}, label), detail ? el("small", {}, detail) : null);
		return { kind: "paper", light: true, theme: ["#efe5d0", "#dccdaa", "#c2410c"], nodes: [
			kick(t("Ton calendrier musical", "Your music calendar")), grid,
			rise(div("yr-small", t("Plus la case est foncée, plus tu as écouté", "The darker the square, the more you listened")), 6),
			div("yr-trio",
				rise(fact(num(s.streak), t("jours de suite", "days in a row"), t("sans pause", "non-stop")), 7),
				rise(fact(new Date(s.topDay[0] + "T12:00").toLocaleDateString(dateLocale(), { day: "numeric", month: "short" }), t("meilleur jour", "best day"), `${minutes(max)} min`), 8),
				rise(fact(monthName(month, "short"), t("meilleur mois", "best month"), `${minutes(s.months[month])} min`), 9))] };
	}

	function minutesSection(s) {
		const total = Math.round(s.totalMs / 60000);
		const text = num(total);
		const big = div("yr-huge", "0");
		big.style.fontSize = text.length <= 5 ? "" : text.length <= 7 ? "19cqw" : "14cqw";
		const sparks = div("yr-sparks", Array.from({ length: 10 }, (_, i) => el("i", { style: `left:${6 + i * 9.5}%;animation-delay:${(i * 0.37) % 1.6}s` })));
		const fire = div("yr-fire l0", big, sparks);
		const verdict = div("yr-verdict", "");
		const facts = div("yr-trio yr-late",
			div("yr-ft", el("b", {}, num(s.totalMs / 3600000) + " h"), el("span", {}, t("en heures", "in hours"))),
			div("yr-ft", el("b", {}, (s.totalMs / 86400000).toLocaleString(dateLocale(), { maximumFractionDigits: 1 })), el("span", {}, t("jours entiers", "full days"))),
			div("yr-ft", el("b", {}, num(s.totalMs / 60000 / Math.max(1, s.activeDays)) + " min"), el("span", {}, t("par jour d'écoute", "per listening day"))));
		const crossed = MILESTONES.filter((m) => m[0] <= total);
		const stops = crossed.slice(-5);
		const plan = [];
		let from = 0;
		for (const stop of stops) {
			plan.push({ up: [from, stop[0]], ms: 1300 }, { hold: t(stop[1], stop[2]), level: fireLevel(MILESTONES.indexOf(stop)), ms: 1500 });
			from = stop[0];
		}
		plan.push({ up: [from, total], ms: 2400, last: true });
		const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
		let token = 0;
		const enter = () => {
			const mine = ++token;
			big.textContent = "0";
			fire.className = "yr-fire l0";
			verdict.className = "yr-verdict";
			verdict.textContent = "";
			facts.classList.remove("show");
			plan.forEach((p) => (p.shown = false));
			let k = 0, clock = -600, segStart = 0, last = performance.now();
			const frame = (now) => {
				if (mine !== token || !big.isConnected) return;
				clock += Math.min(now - last, 100);
				last = now;
				const seg = plan[k];
				const p = Math.max(0, Math.min(1, (clock - segStart) / seg.ms));
				if (seg.up) {
					big.textContent = num(Math.round(seg.up[0] + (seg.up[1] - seg.up[0]) * (seg.last ? 1 - Math.pow(1 - p, 4) : ease(p))));
					if (p >= 1 && seg.last) {
						verdict.textContent = crossed.length ? t(`Voilà ton ${s.year}.`, `That was your ${s.year}.`) : t("Tout début : la suite arrive !", "Just the beginning: more to come!");
						verdict.className = "yr-verdict on";
						facts.classList.add("show");
						return;
					}
				} else if (!seg.shown) {
					seg.shown = true;
					fire.className = `yr-fire l${seg.level} burst`;
					verdict.textContent = seg.hold;
					verdict.className = "yr-verdict";
					void verdict.offsetWidth;
					verdict.className = "yr-verdict on";
				}
				if (p >= 1) {
					k++;
					segStart = clock;
					verdict.className = "yr-verdict";
					fire.classList.remove("burst");
				}
				requestAnimationFrame(frame);
			};
			requestAnimationFrame(frame);
		};
		return { kind: "aurora", theme: ["#3a1670", "#0e0720", "#ff8a3d"], enter, leave: () => { token++; }, nodes: [
			kick(t("Ton temps d'écoute", "Your listening time")), rise(fire, 1), rise(div("yr-unit", "minutes"), 1), verdict, facts] };
	}

	function finalSection(s, genres, api, themeOf, age, archeName, placeName) {
		const topA = s.artists[0], topT = s.tracks[0];
		const list = (items, detail) => div("yr-sumlist", items.slice(0, 5).map((x, i) => div("yr-sumline", el("i", {}, String(i + 1)), el("b", {}, x.name), el("span", {}, detail(x)))));
		const cardOne = div("yr-sumcard c1",
			el("h4", {}, t(`Ton année ${s.year}`, `Your ${s.year}`)),
			div("yr-sumtotal", minutes(s.totalMs), el("small", {}, t("minutes", "minutes"))),
			div("yr-sumcols", div("", el("h5", {}, t("Artistes", "Artists")), list(s.artists, (a) => `${minutes(a.ms)} min`)), div("", el("h5", {}, t("Titres", "Songs")), list(s.tracks, (x) => x.artist))),
			div("yr-sumfoot", genres[0] ? el("span", {}, `${t("Genre", "Genre")} · ${genres[0].name}`) : null, s.albums[0] ? el("span", {}, `${t("Album", "Album")} · ${s.albums[0].name}`) : null));
		const cardTwo = div("yr-sumcard c2",
			el("h4", {}, t("Tes favoris", "Your favourites")),
			div("yr-favs", [[t("Artiste", "Artist"), topA.name, topA.photo], [t("Titre", "Song"), topT.name, topT.img], s.albums[0] ? [t("Album", "Album"), s.albums[0].name, s.albums[0].img] : null].filter(Boolean)
				.map(([label, name, img]) => div("yr-fav", picture(img, "yr-favpic"), div("", el("small", {}, label), el("b", {}, name))))),
			div("yr-trio", div("yr-ft", el("b", {}, num(s.trackCount)), el("span", {}, t("titres", "songs"))), div("yr-ft", el("b", {}, num(s.artistCount)), el("span", {}, t("artistes", "artists"))), div("yr-ft", el("b", {}, num(s.activeDays)), el("span", {}, t("jours", "days")))));
		const fact = (kind, color, label, value, cls = "") => div("yr-trait " + cls, div("yr-traitico", icon(kind, color)), div("yr-traittext", el("small", {}, label), el("b", {}, value)));
		const cardThree = div("yr-sumcard c3",
			el("h4", {}, t("Toi, musicalement", "You, musically")),
			div("yr-traits",
				age ? fact("age", "#ffd23f", t("âge d'écoute", "listening age"), t(`${age.age} ans`, `${age.age} years`), "big") : null,
				fact("status", "#2ee6ff", t("statut musical", "music status"), archeName),
				fact("space", "#ff5e7a", t("espace musical", "music space"), placeName),
				fact("streak", "#b6ff3b", t("record de jours de suite", "best streak"), t(`${num(s.streak)} jour${s.streak > 1 ? "s" : ""}`, `${num(s.streak)} day${s.streak > 1 ? "s" : ""}`))));
		const wraps = [
			[cardOne, [["sparkle", "tr", "#ffd23f"]]],
			[cardTwo, [["squiggle", "br", "#2ee6ff"]]],
			[cardThree, [["star", "tr", "#c04bff"]]],
		].map(([card, marks]) => div("yr-cardwrap", card, marks.map(([kind, spot, color]) => deco(kind, spot, color))));
		const deckView = carousel(wraps);
		deckView.car.classList.add("small");
		const actions = div("yr-fin",
			el("button", { type: "button", class: "yr-btn", "data-replay": "", onclick: () => api.go(0) }, t("Revoir", "Replay")),
			el("button", { type: "button", class: "yr-btn yr-primary", onclick: (e) => busy(e.currentTarget, t("Création de l'image…", "Creating the image…"), () => saveCard(s, genres)) }, t("Télécharger mon image", "Download my image")));
		return { kind: "aurora", theme: themeOf(topA, 0), song: topT, horizontal: deckView.move, enter: () => deckView.reset(), nodes: [
			kick(t("Ton résumé", "Your summary")), rise(deckView.car, 1), ui(rise(deckView.controls, 2)), ui(rise(actions, 3))] };
	}

	async function snapStory(node, stamp) {
		const rect = node.getBoundingClientRect();
		const W = Math.round(rect.width), H = Math.round(rect.height);
		const root = node.cloneNode(true);
		const stampClone = stamp.cloneNode(true);
		const pairs = [];
		const collect = (o, c) => {
			pairs.push([o, c]);
			for (let i = 0; i < o.children.length; i++) collect(o.children[i], c.children[i]);
		};
		collect(node, root);
		collect(stamp, stampClone);
		const styleOf = (cs) => { let css = ""; for (const prop of cs) css += `${prop}:${cs.getPropertyValue(prop)};`; return css; };
		const pseudos = [];
		for (const [o, c] of pairs) {
			c.setAttribute("style", styleOf(getComputedStyle(o)) + "animation:none;transition:none;");
			if (o instanceof HTMLElement) {
				for (const pseudo of ["::before", "::after"]) {
					const ps = getComputedStyle(o, pseudo);
					if (ps.content && ps.content !== "none" && ps.content !== "normal") {
						const span = document.createElement("span");
						span.setAttribute("style", styleOf(ps));
						pseudos.push([c, span, pseudo === "::before"]);
					}
				}
				if (o.scrollLeft > 0 && c.firstElementChild) c.firstElementChild.style.marginLeft = `${(parseFloat(getComputedStyle(c.firstElementChild).marginLeft) || 0) - o.scrollLeft}px`;
			}
		}
		for (const [o, c] of pairs) {
			if (!(o instanceof HTMLElement) || !o.classList.contains("yr-car")) continue;
			const mid = o.scrollLeft + o.clientWidth / 2;
			let best = 0, gap = Infinity;
			[...o.children].forEach((k, i) => { const d = Math.abs(k.offsetLeft + k.clientWidth / 2 - mid); if (d < gap) { gap = d; best = i; } });
			[...c.children].forEach((k, i) => { if (i !== best) k.remove(); });
			c.style.cssText += ";padding-left:0;padding-right:0;margin-left:0;margin-right:0;justify-content:center;width:100%;overflow:visible;scroll-snap-type:none";
			if (c.firstElementChild) c.firstElementChild.style.marginLeft = "0px";
		}
		for (const [c, span, first] of pseudos) { if (first) c.prepend(span); else c.append(span); }
		await Promise.all(pairs.filter(([o]) => o.tagName === "IMG").map(async ([o, c]) => {
			const src = o.currentSrc || o.src;
			if (!src || src.startsWith("data:")) return;
			const loaded = await loadImage(src);
			if (!loaded) return c.removeAttribute("src");
			try {
				const cv = document.createElement("canvas");
				cv.width = loaded.naturalWidth;
				cv.height = loaded.naturalHeight;
				cv.getContext("2d").drawImage(loaded, 0, 0);
				c.setAttribute("src", cv.toDataURL("image/jpeg", 0.92));
			} catch { c.removeAttribute("src"); }
		}));
		root.querySelectorAll("[data-ui]").forEach((n) => n.remove());
		const wrap = document.createElement("div");
		wrap.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
		wrap.setAttribute("style", `position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#07050d`);
		root.style.position = "absolute";
		root.style.left = "0px";
		root.style.top = "0px";
		root.style.margin = "0px";
		const mark = document.createElement("div");
		mark.textContent = "by " + AUTHOR;
		mark.setAttribute("style", `position:absolute;right:${Math.round(W * 0.045)}px;bottom:${Math.round(H * 0.034)}px;font:800 ${Math.round(W * 0.036)}px "Segoe UI Variable Display","Segoe UI",Arial,sans-serif;color:#fff;letter-spacing:.04em;text-shadow:0 2px 12px rgba(5,3,12,.85)`);
		wrap.append(root, stampClone, mark);
		const xml = new XMLSerializer().serializeToString(wrap);
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${xml}</foreignObject></svg>`;
		const image = new Image();
		image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
		await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error("render")); });
		const scale = 1080 / W;
		const canvas = el("canvas", { width: "1080", height: String(Math.round(H * scale)) });
		canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
		return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
	}

	function playScroll(stats, genres) {
		let sections = [];
		let index = 0;
		const eq = div("yr-nowplaying");
		eq.hidden = true;
		const deck = soundDeck((track) => {
			eq.hidden = !track;
			eq.replaceChildren(...(track ? [div("yr-eq on", el("u"), el("u"), el("u")), el("span", {}, `${track.name} · ${track.artist}`)] : []));
			const key = track ? track.name + "|" + track.artist : "";
			scroller.querySelectorAll(".yr-song").forEach((row) => row.classList.toggle("playing", !!key && row.dataset.key === key));
		});
		const api = {
			play: (track) => deck.play(track),
			next: () => go(index + 1),
			go: (i) => go(i),
			index: () => index,
		};
		sections = buildSections(stats, genres, api);
		const scroller = div("yr-scroll");
		const ambient = [];
		const nodes = sections.map((sec, i) => {
			const [a, b, c] = sec.light ? AURORA_FALLBACK[i % AURORA_FALLBACK.length] : sec.theme || THEMES[i % THEMES.length];
			ambient.push([a, NEON[(i + 1) % 7], c]);
			const z = (n) => Math.round(Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 100);
			const node = el("section", { class: `yr-sec k-${sec.kind}${sec.cls ? " " + sec.cls : ""}`, style: `--a:${a};--b:${b};--c:${c};--gx:${z(1)}%;--gy:${z(2) % 40}%;--hx:${z(3)}%;--hy:${60 + (z(4) % 40)}%` },
				div("yr-scene", aurora(i, [a, b, c]), div("yr-glow g1"), div("yr-glow g2")),
				div("yr-bd", sec.nodes));
			return node;
		});
		scroller.append(...nodes);
		const dots = div("yr-dots", nodes.map((_, i) => el("button", { type: "button", "aria-label": String(i + 1), onclick: () => go(i) })));
		const nextButton = withIcon(el("button", { type: "button", class: "yr-next", "aria-label": t("Suivant", "Next"), onclick: () => go(index + 1) }), DOWN);
		const closeButton = withIcon(el("button", { type: "button", class: "yr-x", "aria-label": t("Fermer", "Close"), onclick: () => close() }), CROSS);
		const stamp = stampNode(stats.year);
		stamp.title = t("Télécharger cette story", "Download this story");
		stamp.setAttribute("role", "button");
		stamp.addEventListener("click", async () => {
			if (stamp.dataset.busy) return;
			stamp.dataset.busy = "1";
			try {
				const blob = await snapStory(nodes[index], stamp);
				if (!blob) throw new Error("empty image");
				download(`rewind-${stats.year}-story-${index + 1}.png`, blob);
				notify(t("Story enregistrée dans tes téléchargements ✔", "Story saved to your downloads ✔"));
			} catch (e) {
				log.error("[Rewind] story image", e);
				notify(t("L'image n'a pas pu être créée, réessaie dans un instant.", "The image could not be created, please try again in a moment."), true);
			}
			delete stamp.dataset.busy;
		});
		const stage = div("yr-rwstage", scroller, div("yr-rwtop", eq), nextButton, stamp);
		const frame = div("yr-rwframe", stage, closeButton, dots);
		let manual = false;
		const touched = () => { manual = true; clearTimeout(timer); };
		let wheelAt = 0, wheelSum = 0;
		frame.addEventListener("wheel", (e) => {
			touched();
			if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) return;
			e.preventDefault();
			const now = Date.now();
			if (now - wheelAt < 650) return;
			wheelSum = now - wheelAt > 900 ? e.deltaY : wheelSum + e.deltaY;
			if (Math.abs(wheelSum) < 30) return;
			wheelAt = now;
			go(index + (wheelSum > 0 ? 1 : -1));
			wheelSum = 0;
		}, { passive: false });
		scroller.addEventListener("touchstart", touched, { passive: true });
		scroller.addEventListener("pointerdown", touched);
		let dotsTimer = 0;
		const showDots = () => { if (!dots.classList.contains("show")) dots.classList.add("show"); clearTimeout(dotsTimer); dotsTimer = setTimeout(() => dots.classList.remove("show"), 2200); };
		scroller.addEventListener("scroll", showDots, { passive: true });
		dots.addEventListener("pointerenter", showDots);
		let timer = 0, observer = null;

		function activate(i) {
			if (i === index && nodes[i].classList.contains("on")) return;
			clearTimeout(timer);
			sections[index]?.leave?.();
			nodes[index]?.classList.remove("on");
			index = i;
			const sec = sections[i];
			nodes.forEach((n, j) => n.classList.toggle("far", Math.abs(j - i) > 1));
			nodes[i].classList.add("on");
			[...dots.children].forEach((d, j) => d.classList.toggle("on", j === i));
			nextButton.hidden = i === sections.length - 1;
			if (sec.song !== null) deck.play(sec.song || deck.current());
			sec.enter?.(nodes[i]);
			if (sec.auto && !manual) timer = setTimeout(() => { if (index === i && !manual) go(i + 1); }, sec.auto);
			const overlay = frame.closest(".yr-overlay");
			if (overlay) {
				overlay.classList.add("yr-ambient");
				const [ca, cb, cc] = ambient[i];
				overlay.style.setProperty("--ba", ca);
				overlay.style.setProperty("--bb", cb);
				overlay.style.setProperty("--bc", cc);
			}
		}

		function go(i) {
			i = Math.max(0, Math.min(sections.length - 1, i));
			nodes[i].scrollIntoView({ behavior: "smooth", block: "start" });
		}

		const close = openOverlay(frame, (e) => {
			const key = e.key;
			touched();
			if (key === "ArrowDown" || key === "PageDown" || key === " " || e.code === "Space") { e.preventDefault(); go(index + 1); }
			else if (key === "ArrowUp" || key === "PageUp") { e.preventDefault(); go(index - 1); }
			else if (key === "ArrowRight" || key === "ArrowLeft") {
				e.preventDefault();
				const sec = sections[index];
				if (sec.horizontal) sec.horizontal(key === "ArrowRight" ? 1 : -1);
				else go(index + (key === "ArrowRight" ? 1 : -1));
			}
			else if (key === "Home") go(0);
			else if (key === "End") go(sections.length - 1);
		}, () => {
			clearTimeout(timer);
			clearTimeout(dotsTimer);
			observer?.disconnect();
			sections.forEach((sec) => sec.leave?.());
			deck.release();
		}, { locked: true });

		nodes.forEach((n, j) => n.classList.toggle("far", j > 1));
		observer = new IntersectionObserver((entries) => {
			for (const entry of entries) if (entry.isIntersecting) activate(nodes.indexOf(entry.target));
		}, { root: scroller, threshold: 0.6 });
		nodes.forEach((n) => observer.observe(n));
		return { go, count: sections.length };
	}

	const stampNode = (year) => {
		const wrap = div("yr-stamp");
		wrap.innerHTML = `<svg viewBox="0 0 100 100"><defs><path id="yrc" d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0"/></defs><text><textPath href="#yrc">YEARLY REWIND · ${year} · BY @JUSTTTAPO · </textPath></text></svg>${LOGO}`;
		return wrap;
	};

	const loadImage = (src) => new Promise((resolve) => {
		if (!src) return resolve(null);
		const img = new Image();
		img.crossOrigin = "anonymous";
		const done = (v) => { clearTimeout(timer); resolve(v); };
		const timer = setTimeout(() => done(null), 6000);
		img.onload = () => done(img);
		img.onerror = () => done(null);
		img.src = src;
	});

	async function drawCard(s, genres) {
		const W = 1080, H = 1920;
		const c = el("canvas", { width: String(W), height: String(H) });
		const g = c.getContext("2d");
		const albumImg = await loadImage(s.albums[0]?.img);
		const [hero, ...thumbs] = await Promise.all([
			loadImage(s.artists[0]?.photo),
			...s.artists.slice(0, 5).map((a) => loadImage(a.photo || a.img)),
			...s.tracks.slice(0, 5).map((x) => loadImage(x.img)),
		]);
		const artistThumbs = thumbs.slice(0, Math.min(5, s.artists.length));
		const trackThumbs = thumbs.slice(artistThumbs.length);

		const box = (x, y, w, h, r) => {
			g.beginPath();
			g.moveTo(x + r, y);
			g.arcTo(x + w, y, x + w, y + h, r);
			g.arcTo(x + w, y + h, x, y + h, r);
			g.arcTo(x, y + h, x, y, r);
			g.arcTo(x, y, x + w, y, r);
			g.closePath();
		};
		const fill = (x, y, w, h, r, color) => { box(x, y, w, h, r); g.fillStyle = color; g.fill(); };
		const text = (value, x, y, size, { weight = 700, max = 920, color = "#fff", align = "left" } = {}) => {
			g.font = `${Math.max(weight, 700) === 700 && weight < 800 ? 800 : weight} ${size}px CircularSp, system-ui, sans-serif`;
			g.fillStyle = color;
			g.textAlign = align;
			let v = String(value);
			if (g.measureText(v).width > max) {
				while (v.length > 1 && g.measureText(v + "…").width > max) v = v.slice(0, -1);
				v = v.trimEnd() + "…";
			}
			g.fillText(v, x, y);
		};
		const cover = (img, x, y, size, r) => {
			g.save();
			box(x, y, size, size, r);
			g.clip();
			if (img) {
				const side = Math.min(img.width, img.height);
				g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, x, y, size, size);
			} else {
				g.fillStyle = "rgba(255,255,255,.12)";
				g.fillRect(x, y, size, size);
				text("♪", x + size / 2, y + size * 0.66, size * 0.45, { align: "center" });
			}
			g.restore();
		};
		const glow = (x, y, r, color) => {
			const grad = g.createRadialGradient(x, y, 0, x, y, r);
			grad.addColorStop(0, color);
			grad.addColorStop(1, "rgba(0,0,0,0)");
			g.fillStyle = grad;
			g.fillRect(0, 0, W, H);
		};

		const neon = [[139, 92, 255], [46, 230, 255], [182, 255, 59], [255, 94, 122], [255, 210, 63], [255, 138, 92]];
		const toRgb = (hex) => {
			const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
			if (!m) return null;
			const n = parseInt(m[1], 16);
			return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
		};
		const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
		const mix = (c, d, k) => c.map((v, i) => Math.round(v + (d[i] - v) * k));
		const lum = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
		const sources = [s.artists[0], s.tracks[0], s.albums[0], s.artists[1], s.tracks[1], s.tracks[2]];
		const accents = sources.map((x, i) => toRgb(x?.theme?.[2]) || toRgb(x?.theme?.[1]) || neon[i % 6]);
		const accent = accents[0];
		const spaced = (value, x, y, size, color, align = "left") => {
			g.save();
			g.letterSpacing = `${Math.round(size * 0.16)}px`;
			text(String(value).toUpperCase(), x, y, size, { weight: 800, color, align, max: 900 });
			g.restore();
		};

		const bg = [8, 7, 13];
		g.fillStyle = "#08070d";
		g.fillRect(0, 0, W, H);
		const topBase = toRgb(s.artists[0]?.theme?.[0]) || [30, 24, 60];
		const topDark = mix(topBase, [0, 0, 0], lum(topBase) > 0.3 ? 0.7 : 0.4);
		const heroImg = hero || albumImg;
		const HERO_H = 640;
		if (heroImg) {
			const side = Math.min(heroImg.width, heroImg.height);
			const sw = heroImg.width, sh = Math.min(heroImg.height, sw * (HERO_H / W));
			g.drawImage(heroImg, 0, Math.max(0, (heroImg.height - sh) * 0.22), sw, sh, 0, 0, W, HERO_H);
			g.fillStyle = rgba(topDark, 0.5);
			g.fillRect(0, 0, W, HERO_H);
		} else {
			g.fillStyle = rgba(topDark, 1);
			g.fillRect(0, 0, W, HERO_H);
		}
		const fade = g.createLinearGradient(0, 120, 0, HERO_H);
		fade.addColorStop(0, "rgba(8,7,13,0)");
		fade.addColorStop(1, "rgba(8,7,13,1)");
		g.fillStyle = fade;
		g.fillRect(0, 120, W, HERO_H - 120);
		const shade = g.createLinearGradient(0, 0, 0, 260);
		shade.addColorStop(0, "rgba(8,7,13,.7)");
		shade.addColorStop(1, "rgba(8,7,13,0)");
		g.fillStyle = shade;
		g.fillRect(0, 0, W, 260);
		accents.concat(accents.slice(0, 2)).forEach((col, i, all) => {
			const x = ((i + 0.5) / all.length) * W;
			const y = H - 40 - (i % 2) * 260 - (i % 3) * 70;
			const grad = g.createRadialGradient(x, y, 0, x, y, 560);
			grad.addColorStop(0, rgba(mix(col, bg, 0.45), 0.34));
			grad.addColorStop(1, rgba(col, 0));
			g.fillStyle = grad;
			g.fillRect(0, 0, W, H);
		});
		box(24, 24, W - 48, H - 48, 36);
		g.strokeStyle = "rgba(255,255,255,.14)";
		g.lineWidth = 2;
		g.stroke();

		const rule = (x1, x2, y, alpha = 0.12) => {
			g.fillStyle = `rgba(255,255,255,${alpha})`;
			g.fillRect(x1, y, x2 - x1, 2);
		};
		const soft = "rgba(255,255,255,.72)";
		const ink = "#0b0914";
		const light = (c, k = 0.2) => rgba(mix(c, [255, 255, 255], k), 1);
		const persona = archetype(s)[1];
		const ageText = listeningAge(s) ? t(`âge d'écoute ${listeningAge(s).age} ans`, `listening age ${listeningAge(s).age}`) : "";
		const bestMonth = s.months.indexOf(Math.max(...s.months));
		const weekday = s.weekdays.indexOf(Math.max(...s.weekdays));

		spaced("Yearly Rewind", 64, 88, 24, "#fff");
		text(String(s.year), 58, 214, 150, { weight: 900 });
		text(persona, 1016, 168, 40, { weight: 900, align: "right", max: 520 });
		if (ageText) text(ageText, 1016, 212, 28, { color: soft, align: "right", max: 520 });
		fill(64, 470, 90, 8, 4, light(accents[0], 0.1));
		spaced(t("Artiste n°1", "#1 artist"), 64, 524, 24, light(accents[0], 0.35));
		text(s.artists[0]?.name || "-", 60, 596, 76, { weight: 900, max: 950 });

		const BAND_Y = 660, BAND_H = 190;
		fill(50, BAND_Y, 980, BAND_H, 22, light(accents[1], 0.12));
		spaced(t("Écoute totale de l'année", "Total listening this year"), 84, BAND_Y + 48, 20, ink);
		text(minutes(s.totalMs), 80, BAND_Y + 148, 112, { weight: 900, color: ink, max: 560 });
		g.save();
		g.font = "900 112px CircularSp, system-ui, sans-serif";
		const numW = Math.min(560, g.measureText(minutes(s.totalMs)).width);
		g.restore();
		text(t("minutes", "minutes"), 100 + numW, BAND_Y + 148, 40, { weight: 900, color: ink, max: 300 });
		text(t(`${num(s.totalMs / 3600000)} h au total`, `${num(s.totalMs / 3600000)} h in total`), 1000, BAND_Y + 102, 30, { weight: 900, color: ink, align: "right", max: 340 });
		text(t(`${num(s.totalMs / 60000 / s.activeDays)} min par jour d'écoute`, `${num(s.totalMs / 60000 / s.activeDays)} min per listening day`), 1000, BAND_Y + 142, 22, { weight: 700, color: "rgba(11,9,20,.75)", align: "right", max: 340 });

		const stats = [[t("Record en 1 jour", "Best day"), `${minutes(s.topDay[1])} min`], [t("Titres", "Songs"), num(s.trackCount)], [t("Artistes", "Artists"), num(s.artistCount)],
			["Albums", num(s.albumCount)], [t("Jours avec musique", "Days with music"), num(s.activeDays)], [t("Jours de suite (record)", "Days in a row (record)"), num(s.streak)],
			[t("Heure favorite", "Favourite hour"), hourLabel(s.topHour)], [t("Jour favori", "Favourite day"), weekdayName(weekday)], [t("Meilleur mois", "Best month"), monthName(bestMonth)]];
		stats.forEach(([label, value], i) => {
			const col = i % 3, row = Math.floor(i / 3);
			const x = 64 + col * 326, y = 884 + row * 88;
			if (col) fill(x - 18, y + 4, 2, 62, 1, "rgba(255,255,255,.14)");
			if (!col) rule(64, 1016, y - 12, 0.14);
			text(value, x, y + 38, 38, { weight: 900, max: 290 });
			spaced(label, x, y + 66, 14, light(accents[(i + 2) % accents.length], 0.3));
		});
		rule(64, 1016, 884 + 3 * 88 - 12, 0.14);

		const COL_Y = 1176;
		const column = (x, heading, items, images, round, tone) => {
			const w = 470;
			fill(x, COL_Y, w, 44, 10, light(tone, 0.12));
			spaced(heading, x + 18, COL_Y + 30, 18, ink);
			items.slice(0, 5).forEach((item, i) => {
				const y = COL_Y + 64 + i * 76;
				if (i) rule(x, x + w, y - 6, 0.08);
				text(String(i + 1), x + 2, y + 44, 30, { weight: 900, color: light(accents[(i + 1) % accents.length], 0.2), max: 34 });
				cover(images[i], x + 44, y, 62, round ? 31 : 10);
				const right = round ? `${minutes(item.ms)} min` : `${num(item.plays)}×`;
				g.font = "800 24px CircularSp, system-ui, sans-serif";
				const rw = Math.ceil(g.measureText(right).width);
				text(right, x + w, y + (round ? 40 : 40), 24, { weight: 800, align: "right", color: round ? soft : light(tone, 0.25), max: 160 });
				const nameMax = w - 126 - rw - 14;
				text(item.name, x + 124, round ? y + 40 : y + 28, 24, { weight: 800, max: nameMax });
				if (!round) text(item.artist, x + 124, y + 56, 19, { weight: 500, max: nameMax, color: soft });
			});
		};
		column(50, t("Top artistes", "Top artists"), s.artists, artistThumbs, true, accents[0]);
		column(560, t("Top titres", "Top songs"), s.tracks, trackThumbs, false, accents[2]);

		const ROW_Y = 1630;
		rule(64, 1016, ROW_Y - 14, 0.14);
		cover(albumImg, 64, ROW_Y + 4, 96, 12);
		spaced(t("Album n°1", "#1 album"), 180, ROW_Y + 28, 16, light(accents[2], 0.3));
		text(s.albums[0]?.name || "-", 180, ROW_Y + 66, 28, { weight: 900, max: 330 });
		text(s.albums[0]?.artist || "", 180, ROW_Y + 94, 20, { color: soft, max: 330 });
		fill(540, ROW_Y + 6, 2, 90, 1, "rgba(255,255,255,.14)");
		spaced("Top genres", 570, ROW_Y + 28, 16, light(accents[3], 0.3));
		if (genres.length) genres.slice(0, 3).forEach((x, i) => text(`${i + 1}. ${x.name}`, 570, ROW_Y + 58 + i * 28, 24, { weight: 800, max: 440 }));
		else text("-", 570, ROW_Y + 70, 36);

		const max = Math.max(...s.months, 1);
		const baseY = 1812;
		s.months.forEach((v, i) => {
			const x = 64 + i * 79.5, h = Math.max(6, (v / max) * 54);
			fill(x, baseY - h, 56, h, Math.min(8, h / 2), i === bestMonth ? light(accents[0], 0.3) : "rgba(255,255,255,.26)");
			text(monthName(i, "narrow"), x + 28, baseY + 24, 18, { color: soft, align: "center", max: 40 });
		});

		spaced("Yearly Rewind", 64, 1868, 18, soft);
		text(`${t("par", "by")} ${AUTHOR}`, 1016, 1868, 22, { color: soft, align: "right", max: 400 });
		return c;
	}

	async function saveCard(s, genres) {
		try {
			const canvas = await drawCard(s, genres);
			const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
			if (!blob) throw new Error("empty image");
			download(`rewind-${s.year}.png`, blob);
			notify(t("Image enregistrée dans tes téléchargements ✔", "Image saved to your downloads ✔"));
		} catch (e) {
			log.error("[Rewind] image", e);
			notify(t("L'image n'a pas pu être créée, réessaie dans un instant.", "The image could not be created, please try again in a moment."), true);
		}
	}

	let preparing = false;
	function installInfo() {
		let manual = false, market = false, marketVersion = "";
		try { manual = [...document.scripts].some((x) => /extensions\/yearly-rewind\.js/.test(x.src || "")) || performance.getEntriesByType("resource").some((x) => /extensions\/yearly-rewind\.js/.test(x.name)); } catch {}
		try {
			for (const k of Object.keys(localStorage)) {
				if (!/^marketplace:installed:/.test(k) || !/spotify-wrapped-pc|yearly-rewind/i.test(k)) continue;
				market = true;
				try { const v = JSON.parse(localStorage.getItem(k) || "{}"); marketVersion = String(v?.version || v?.manifest?.version || marketVersion || ""); } catch {}
			}
		} catch {}
		return { manual, market, marketVersion };
	}

	function hardConflict() {
		const run = window.yearlyRewindConflict;
		if (!run) return false;
		return run.versions.some((v) => !v) || new Set(run.versions).size > 1;
	}

	function conflictState() {
		const { manual, market, marketVersion } = installInfo();
		const run = window.yearlyRewindConflict;
		const loaded = !!run;
		if (!loaded && !(manual && market)) return null;
		if (!loaded && window.yearlyRewindIgnore) return null;
		const found = [...new Set([...(run?.versions || []), VERSION, marketVersion].filter(Boolean))];
		found.sort((a, b) => (isNewer(a, b) ? -1 : isNewer(b, a) ? 1 : 0));
		return { loaded, hard: hardConflict(), manual, market, versions: found, unknownOther: !found.length || (found.length === 1 && !marketVersion && !(run?.versions || []).filter(Boolean).length) };
	}

	function noDataDialog(year) {
		const close = openOverlay(div("yr-dialog",
			el("h2", {}, t(`Pas encore d'écoutes pour ${year}`, `No listening yet for ${year}`)),
			div("yr-muted", t("Yearly Rewind compte tes écoutes à partir du moment où il est installé sur ton Spotify de bureau. Écoute quelques titres puis reviens, ou importe ton historique Spotify pour retrouver tes années passées.", "Yearly Rewind counts what you play from the moment it is installed on your desktop Spotify. Play a few songs and come back, or import your Spotify history to bring back past years.")),
			div("yr-muted", t("Il n'existe pas de version mobile : Spicetify ne fonctionne que sur ordinateur.", "There is no mobile version: Spicetify only works on computers.")),
			div("yr-ractions", div("yr-rmain",
				el("button", { type: "button", class: "yr-btn yr-primary", onclick: () => { close(); openDashboard(year, "data"); } }, t("Importer mon historique", "Import my history")),
				el("button", { type: "button", class: "yr-btn", onclick: () => close() }, t("Fermer", "Close"))))));
	}

	function errorDialog(year) {
		const text = LOG.length ? LOG.slice(-12).join("\n") : t("(aucune erreur enregistrée)", "(no error recorded)");
		const area = el("textarea", { class: "yr-rfield yr-rarea", readonly: "", rows: 8 });
		area.value = text;
		const close = openOverlay(div("yr-dialog",
			el("h2", {}, t("Ton Rewind n'a pas pu démarrer", "Your Rewind could not start")),
			div("yr-muted", t("Voici ce qui s'est passé. Rien n'est envoyé tout seul : copie le texte ou ouvre le signalement, il sera déjà rempli.", "Here is what happened. Nothing is sent by itself: copy the text or open the report, it will already be filled in.")),
			area,
			div("yr-ractions", div("yr-rmain",
				el("button", { type: "button", class: "yr-btn yr-primary", onclick: () => { close(); openDashboard(year, "home", { report: "bug" }); } }, t("Signaler ce problème", "Report this problem")),
				el("button", { type: "button", class: "yr-btn", onclick: () => copyText(text, t("Journal copié ✔", "Log copied ✔")) }, t("Copier", "Copy")),
				el("button", { type: "button", class: "yr-btn", onclick: () => close() }, t("Fermer", "Close"))))));
	}

	async function launch(year) {
		if (hardConflict()) return openDashboard(year, "home");
		if (preparing) return;
		preparing = true;
		let cancelled = false;
		const label = div("yr-muted", t("Lecture de tes écoutes…", "Reading your history…"));
		const fill = el("i");
		const progress = (value, message) => {
			fill.style.width = value + "%";
			if (message) label.textContent = message;
		};
		const close = openOverlay(div("yr-dialog yr-loading",
			div("yr-spinner"),
			el("h2", {}, t("Préparation de ton Rewind", "Preparing your Rewind")),
			label,
			div("yr-progress", fill),
			div("yr-muted", t("Jusqu'à une minute la première fois", "Up to a minute the first time")),
			el("button", { type: "button", class: "yr-btn", onclick: () => { cancelled = true; preparing = false; closeCurrent?.(); } }, t("Annuler", "Cancel"))),
			null, null, { locked: true });
		try {
			progress(5);
			tick();
			const stats = compute(await snapshot(), year);
			if (cancelled) return;
			if (!stats.count) {
				close();
				return noDataDialog(year);
			}
			progress(20, t("Chargement des pochettes et des artistes…", "Loading covers and artists…"));
			await decorate(stats).catch((e) => log.warn("[Rewind] images", e));
			if (cancelled) return;
			progress(55, t("Analyse de tes genres…", "Analysing your genres…"));
			const genres = await topGenres(stats, (i, n) => {
				if (!cancelled) progress(55 + (i / n) * 45, t(`Analyse de tes genres… ${i}/${n}`, `Analysing your genres… ${i}/${n}`));
			}, () => cancelled).catch(() => []);
			if (cancelled) return;
			return playScroll(stats, genres);
		} catch (e) {
			log.error("[Rewind] launch", e);
			if (!cancelled) {
				close();
				errorDialog(year);
			}
		} finally {
			if (!cancelled) preparing = false;
		}
	}

	const dialogX = (layer) => withIcon(el("button", { type: "button", class: "yr-dx", "aria-label": t("Fermer", "Close"), title: t("Fermer", "Close"), onclick: () => layer.remove() }), CROSS);
	const dialogButton = (label, onclick, cls = "") => el("button", { type: "button", class: "yr-btn " + cls, onclick }, label);

	function folderProblem(status) {
		if (status === "off") return t("Aucun dossier de sauvegarde n'est choisi : tes données ne sont que dans Spotify.", "No backup folder yet: your data only lives inside Spotify.");
		if (status === "permission") return t("Spotify n'a plus l'autorisation d'écrire dans ton dossier de sauvegarde.", "Spotify is no longer allowed to write to your backup folder.");
		return t("Le dossier de sauvegarde n'est pas accessible (déplacé, renommé ou protégé).", "The backup folder is not reachable (moved, renamed or protected).");
	}

	const REPAIR_COMMAND = OS === "win" ? "irm https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/reset-folder-access.ps1 | iex" : "curl -fsSL https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/reset-folder-access.sh | bash";
	const accessFailures = () => Number(store.get("access-failures") || 0);

	async function copyText(text, done) {
		try { await navigator.clipboard.writeText(text); }
		catch {
			const area = el("textarea", {});
			area.value = text;
			document.body.append(area);
			area.select();
			const copied = document.execCommand("copy");
			area.remove();
			if (!copied) return notify(t("Copie impossible : sélectionne la commande à la main.", "Could not copy: select the command by hand."), true);
		}
		notify(done || t("Commande copiée ✔", "Command copied ✔"));
	}

	function repairBox() {
		return div("yr-repair",
			el("h3", {}, t("La fenêtre « Allow » ne s'affiche plus ?", "The “Allow” window no longer shows?")),
			div("yr-muted", t("Spotify la bloque parfois après plusieurs refus ou fermetures. Pour la réinitialiser :", "Spotify may block it after several refusals or dismissals. To reset it:")),
			el("ol", {},
				el("li", {}, t("Copie la commande ci-dessous", "Copy the command below")),
				el("li", {}, OS === "win" ? t("Appuie sur la touche Windows, tape PowerShell et ouvre-le", "Press the Windows key, type PowerShell and open it") : t("Ouvre un terminal", "Open a terminal")),
				el("li", {}, t("Colle avec Ctrl+V puis Entrée", "Paste with Ctrl+V, then press Enter"))),
			el("code", {}, REPAIR_COMMAND),
			dialogButton(t("Copier la commande", "Copy the command"), () => copyText(REPAIR_COMMAND)),
			div("yr-muted", t("Spotify se ferme et se rouvre tout seul. Ton historique n'est pas touché.", "Spotify closes and reopens by itself. Your history is not touched.")));
	}

	function openRepair(host) {
		const layer = div("yr-confirm");
		layer.append(div("yr-dialog", dialogX(layer), repairBox()));
		host.append(layer);
	}

	async function openFolder(dir) {
		let start = dir;
		try { if (await folderAllowed(dir)) start = await dataFolder(dir); } catch {}
		try { await window.showDirectoryPicker({ mode: "read", startIn: start }); }
		catch (e) { if (e.name !== "AbortError") notify(t("Impossible d'ouvrir le dossier.", "Could not open the folder."), true); }
	}

	function pathBox(label, dir, canOpen = false) {
		const open = canOpen && dir && el("button", { type: "button", class: "yr-mini-btn", title: t("Ouvre l'Explorateur dans ce dossier (ferme-le avec Annuler)", "Opens File Explorer in this folder (close it with Cancel)"), onclick: () => openFolder(dir) }, t("Ouvrir", "Open"));
		return div("yr-path", div("yr-path-head", el("small", {}, label), open), el("code", {}, folderPath(dir)));
	}

	async function findData(dir) {
		if (dir.name === "data") return dir;
		try {
			const base = dir.name === "YearlyRewind" ? dir : await dir.getDirectoryHandle("YearlyRewind");
			return await base.getDirectoryHandle("data");
		} catch { return null; }
	}

	const sameFolder = async (a, b) => (a?.isSameEntry ? a.isSameEntry(b) : a?.name === b?.name);

	async function removeBackups(dir) {
		if (!(await folderAllowed(dir)) && (await dir.requestPermission({ mode: "readwrite" })) !== "granted") throw Object.assign(new Error("permission"), { name: "NotAllowedError" });
		const data = await findData(dir);
		if (!data) return 0;
		const names = [];
		for await (const [name, handle] of data.entries()) if (handle.kind === "file" && BACKUP_FILE.test(name)) names.push(name);
		for (const name of names) await data.removeEntry(name);
		if (dir.name !== "data") {
			try {
				const base = dir.name === "YearlyRewind" ? dir : await dir.getDirectoryHandle("YearlyRewind");
				await base.removeEntry("data");
				if (base !== dir) await dir.removeEntry("YearlyRewind");
			} catch {}
		}
		return names.length;
	}

	let previousFolder = null;

	function folderAssistant({ status, handle, chosen = null, onDone, buttons = [] }) {
		const node = div("yr-assist");
		let target = chosen || (status === "permission" ? handle : null);
		let message = "", blocked = false, working = false;

		async function guard(action) {
			if (working) return;
			working = true;
			try { await action(); }
			catch (e) {
				if (e.name !== "AbortError") {
					log.error("[Rewind] access", e);
					store.set("access-failures", String(accessFailures() + 1));
					message = t("Impossible d'utiliser ce dossier. Réessaie ou choisis-en un autre.", "Could not use this folder. Try again or pick another one.");
				}
			} finally {
				working = false;
				render();
			}
		}

		function refused(silent) {
			blocked = silent;
			store.set("access-failures", String(accessFailures() + 1));
			message = silent
				? t("La fenêtre d'autorisation ne s'est pas affichée. Choisis à nouveau ton dossier.", "The permission window did not show. Choose your folder again.")
				: t("Aucune autorisation reçue (fenêtre fermée, clic à côté ou refus). Tu peux recommencer.", "No permission received (window closed, clicked elsewhere or refused). You can try again.");
		}

		async function connect() {
			const added = await connectFolder(target);
			if ((await checkAccess()) !== "ok") return refused(false);
			store.del("access-failures");
			await onDone(added);
		}

		const choose = () => guard(async () => {
			target = await pickFolder("read", target || "documents");
			message = "";
			blocked = false;
			await cacheSet("pending-folder", target);
			if (await folderAllowed(target)) await connect();
		});

		const allow = () => guard(async () => {
			if (!(await folderAllowed(target))) {
				const started = Date.now();
				if ((await target.requestPermission({ mode: "readwrite" })) !== "granted") return refused(Date.now() - started < 400);
			}
			await connect();
		});

		const chooseAndAllow = () => guard(async () => {
			target = await pickFolder("readwrite", target);
			await connect();
		});

		function render() {
			const step = target ? 2 : 1;
			const action = (label, onclick, cls) => dialogButton(label, onclick, cls);
			const help = blocked || accessFailures() >= 2;
			node.replaceChildren(...[
				div("yr-track", [t("1 · Dossier", "1 · Folder"), t("2 · Autorisation", "2 · Permission")]
					.map((label, i) => el("span", { class: i + 1 === step ? "on" : i + 1 < step ? "done" : "" }, label))),
				pathBox(target ? t("Tes données iront ici", "Your data will go here") : t("Dossier par défaut", "Default folder"), target),
				message && div("yr-warning", message),
				div("yr-muted yr-tip", target
					? t("Clique « Autoriser », puis « Allow on every visit » (ou « Allow ») dans la petite fenêtre. Ne clique pas ailleurs tant qu'elle est affichée.",
						"Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open.")
					: t("L'explorateur s'ouvre sur Documents. Garde Documents ou choisis le dossier que tu veux : un dossier YearlyRewind y sera créé.",
						"File Explorer opens on Documents. Keep Documents or pick any folder you like: a YearlyRewind folder is created inside.")),
				div("yr-actions center",
					!target ? action(t("Choisir le dossier", "Choose the folder"), choose, "yr-primary")
						: blocked ? [action(t("Choisir à nouveau mon dossier", "Choose my folder again"), chooseAndAllow, "yr-primary"), action(t("Réessayer", "Try again"), allow)]
							: [action(t("Autoriser", "Allow access"), allow, "yr-primary"), action(t("Changer de dossier", "Change folder"), choose)],
					buttons),
				el("button", { type: "button", class: help ? "yr-btn yr-help" : "yr-textlink", onclick: () => openRepair(node.closest(".yr-overlay")) },
					help ? t("La fenêtre ne s'affiche plus ? Réparer", "Window not showing? Repair") : t("Un problème avec l'autorisation ?", "Trouble with the permission?")),
			].filter(Boolean));
		}

		render();
		if (chosen) {
			cacheSet("pending-folder", chosen);
			guard(async () => { if (await folderAllowed(chosen)) await connect(); });
		} else if (!target && status !== "change") {
			cacheGet("pending-folder").then((saved) => {
				if (saved && !target && !working) {
					target = saved;
					render();
				}
			});
		}
		return node;
	}

	async function askOldFolder(old) {
		const fresh = await folderHandle();
		if (!fresh) return;
		const [oldData, newData] = [await findData(old), await findData(fresh)];
		if (!oldData || !newData || (await sameFolder(oldData, newData).catch(() => true))) return;
		let copied = 0;
		for await (const [name, handle] of newData.entries()) if (handle.kind === "file" && BACKUP_FILE.test(name)) copied++;
		if (!copied) return;
		const remove = dialogButton(t("Supprimer l'ancien dossier", "Delete the old folder"), (e) => busy(e.currentTarget, t("Suppression…", "Deleting…"), async () => {
			try {
				const n = await removeBackups(old);
				closeCurrent?.();
				notify(t(`${n} fichier(s) supprimé(s) de l'ancien dossier`, `${n} file(s) deleted from the old folder`));
			} catch (error) {
				log.warn("[Rewind] delete old", error);
				notify(t("Suppression impossible : autorisation refusée.", "Could not delete: permission refused."), true);
			}
		}), "yr-danger");
		openOverlay(div("yr-dialog",
			logo(),
			el("h2", {}, t("Ancien dossier de sauvegarde", "Previous backup folder")),
			div("yr-muted", t("Tout a été copié dans le nouveau dossier. Que faire des fichiers de l'ancien ?", "Everything was copied to the new folder. What should happen to the files in the old one?")),
			pathBox(t("Ancien dossier", "Old folder"), old),
			div("yr-actions center", dialogButton(t("Les garder (copie)", "Keep them (copy)"), () => closeCurrent?.(), "yr-primary"), remove)), null, null, { locked: true });
	}

	function showAccess(status, handle, onDone, chosen) {
		const change = status === "change";
		openOverlay(div("yr-dialog",
			logo(),
			el("h2", {}, change ? t("Dossier de sauvegarde", "Backup folder") : t("Autorisation nécessaire", "Permission needed")),
			!change && div("yr-muted", folderProblem(status)),
			folderAssistant({
				status, handle, chosen,
				buttons: [dialogButton(change ? t("Annuler", "Cancel") : t("Plus tard", "Later"), async () => {
					if (!change) store.set("later-until", String(Date.now() + 3 * 86400000));
					await tx("cache", "readwrite", (x) => x.delete("pending-folder")).catch(() => {});
					closeCurrent?.();
					onDone?.(null);
				})],
				onDone: async (added) => {
					closeCurrent?.();
					await onDone?.(added);
					notify(t("Sauvegarde automatique active ✔", "Automatic backup is on ✔") + (added ? t(` · ${added} écoutes récupérées`, ` · ${added} plays recovered`) : ""));
					const old = previousFolder;
					previousFolder = null;
					if (old) await askOldFolder(old).catch(log.warn);
				},
			})), null, null, { locked: true });
	}

	let promptedThisSession = false;
	async function ensureAccess(force = false) {
		const status = await checkAccess();
		if (status === "ok") { await syncFolder(); return status; }
		if (status === "unsupported") return status;
		if (!force) {
			if (status === "off" || promptedThisSession || closeCurrent || Date.now() < Number(store.get("later-until") || 0)) return status;
			promptedThisSession = true;
			store.set("later-until", String(Date.now() + 86400000));
			notify(t("Sauvegarde en pause : ouvre Yearly Rewind, « Mes données », puis « Autoriser ».", "Backup paused: open Yearly Rewind, “My data”, then “Allow access”."), true);
			return status;
		}
		showAccess(status, await folderHandle());
		return status;
	}

	async function allowNow() {
		const dir = await folderHandle();
		if (!dir) return showAccess("off", null);
		try {
			if ((await dir.requestPermission({ mode: "readwrite" })) === "granted") {
				await syncFolder();
				if ((await checkAccess()) === "ok") {
					store.del("access-failures");
					notify(t("Sauvegarde automatique active ✔", "Automatic backup is on ✔"));
					return "ok";
				}
			}
		} catch (e) { log.warn("[Rewind] allow", e); }
		showAccess("permission", dir);
		return "permission";
	}

	async function openSetup(step = 0) {
		let access = await checkAccess();
		let handle = await folderHandle();
		let assistant = null;
		const body = div("yr-dialog yr-setup");
		const dots = () => div("yr-steps", [0, 1, 2].map((i) => el("i", { class: i === step ? "on" : "" })));

		function render() {
			let content;
			if (step === 0) {
				const choice = (code, label) => {
					const b = dialogButton(label, () => { lang = code; store.set("lang", code); render(); }, lang === code ? "yr-selected" : "");
					b.setAttribute("aria-pressed", String(lang === code));
					return b;
				};
				content = [logo(), el("h2", {}, t("Bienvenue dans Yearly Rewind", "Welcome to Yearly Rewind")),
					div("yr-muted", t("Choisis ta langue", "Choose your language")),
					div("yr-actions center", choice("fr", "Français"), choice("en", "English")),
					div("yr-actions center", dialogButton(t("Continuer", "Continue"), () => { store.set("lang", lang); step = 1; render(); }, "yr-primary"))];
			} else if (step === 1) {
				const next = () => { step = 2; render(); };
				let inner;
				if (access === "unsupported" || access === "ok") {
					inner = [div("yr-muted", access === "ok" ? t("La sauvegarde automatique fonctionne.", "Automatic backup is working.")
						: t("Cette version de Spotify ne permet pas d'écrire dans un dossier. Pense à utiliser la sauvegarde manuelle.", "This Spotify version cannot write to a folder. Remember to use manual backup.")),
						access === "ok" && handle && pathBox(t("Tes données sont ici", "Your data is here"), handle),
						div("yr-actions center", dialogButton(t("Continuer", "Continue"), next, "yr-primary"))];
				} else {
					inner = [div("yr-muted", t("Tes écoutes sont sauvegardées en continu dans un dossier de ton PC.", "Your listening is continuously saved to a folder on your PC.")),
						assistant ||= folderAssistant({ status: access, handle, buttons: [dialogButton(t("Plus tard", "Later"), next)], onDone: async () => { handle = await folderHandle(); access = "ok"; next(); } })];
				}
				content = [logo(), el("h2", {}, t("Sauvegarde de tes données", "Back up your data")), ...inner];
			} else {
				content = [logo(), el("h2", {}, t("C'est prêt", "You're all set")),
					div("yr-muted", t("Tes écoutes sont suivies. Ouvre le menu avec l'icône à barres en haut de Spotify.", "Your listening is being tracked. Open the menu with the bar icon at the top of Spotify.")),
					access !== "ok" && access !== "unsupported" && div("yr-warning", t("La sauvegarde automatique n'est pas encore active.", "Automatic backup is not on yet.")),
					div("yr-actions center", dialogButton(t("Terminer", "Finish"), () => { store.set("setup", "1"); store.set("version", VERSION); promptedThisSession = true; closeCurrent?.(); startEngine(); }, "yr-primary"))];
			}
			body.replaceChildren(...[...content, dots()].filter(Boolean));
		}
		render();
		openOverlay(body, null, null, { locked: true });
	}

	function isNewer(a, b) {
		const [x, y] = [a, b].map((v) => String(v).split(".").map(Number));
		for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
		return false;
	}

	async function fetchText(url) {
		const res = await timeout(fetch(`${url}?time=${Date.now()}`, { cache: "no-store" }));
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		return res.text();
	}

	const releaseInfo = async () => JSON.parse(await fetchText(RAW_URL + "version.json"));
	function releaseNotes(info) {
		const section = (title, entries) => {
			const lines = entries?.[lang] || entries?.en || [];
			return lines.length ? [el("h3", {}, title), el("ul", {}, lines.map((line) => el("li", {}, String(line))))] : [];
		};
		return div("yr-changes", section(t("Nouveautés", "What's new"), info.changelog), section(t("Corrections", "Bug fixes"), info.fixes));
	}

	const ownBuild = () => hashText(String(yearlyRewind).replace(/\r\n/g, "\n"));
	const bodyOf = (code) => {
		const start = code.indexOf("function yearlyRewind()");
		const end = code.lastIndexOf("})();");
		return start < 0 || end < start ? code : code.slice(start, end + 1);
	};

	function knownRelease() {
		try {
			const info = JSON.parse(store.get("available"));
			if (info?.version && (isNewer(info.version, VERSION) || (info.build && info.build !== ownBuild()))) return info;
		} catch {}
		return null;
	}
	let latestRelease = knownRelease();

	async function findUpdate() {
		const code = await remoteCode();
		const version = code.match(/^\/\/ VERSION: (\d+\.\d+\.\d+)\s*$/m)?.[1];
		if (!version) throw new Error("Unexpected file");
		const build = hashText(bodyOf(code).replace(/\r\n/g, "\n"));
		if (!isNewer(version, VERSION) && build === ownBuild()) {
			store.del("available");
			return null;
		}
		const info = await releaseInfo().catch(() => null);
		const notes = (isNewer(version, VERSION) ? (info?.version === version ? info : null) : info?.pending) || {};
		const found = { version, build, changelog: notes.changelog, fixes: notes.fixes };
		store.set("available", JSON.stringify(found));
		return found;
	}

	async function lookForUpdate() {
		try {
			const info = await findUpdate();
			latestRelease = info || knownRelease();
			return latestRelease ? "available" : "latest";
		} catch (e) {
			log.warn("[Rewind] update check", e);
			return "error";
		} finally {
			document.dispatchEvent(new Event("yearly-rewind:update"));
		}
	}

	async function applyUpdate() {
		try { await installRelease(latestRelease.version); }
		catch (e) {
			log.warn("[Rewind] update", e);
			notify(t("La mise à jour a échoué, la version actuelle est conservée.", "The update failed, your current version is kept."), true);
			return;
		}
		store.del("available");
		tick();
		savePending();
		await flush();
		await autoBackup();
		window.location.reload();
	}

	let postponed = false;
	function showUpdate() {
		const info = latestRelease;
		openOverlay(div("yr-dialog",
			logo(),
			el("h2", {}, t("Nouvelle mise à jour disponible", "A new update is available")),
			div("yr-muted", isNewer(info.version, VERSION) ? `Version ${VERSION} → ${info.version}` : t(`Version ${VERSION} : mise à jour du code`, `Version ${VERSION}: code update`)),
			(info.changelog || info.fixes) ? releaseNotes(info) : div("yr-muted", t("Petites améliorations et corrections.", "Small improvements and fixes.")),
			div("yr-muted", t("Rien n'est installé sans ton accord.", "Nothing is installed without your consent.")),
			div("yr-actions center",
				dialogButton(t("Mettre à jour", "Update"), (e) => busy(e.currentTarget, t("Installation…", "Installing…"), applyUpdate), "yr-primary"),
				dialogButton(t("Plus tard", "Later"), () => { postponed = true; closeCurrent?.(); }))),
			null, null, { locked: true });
	}

	const quiet = (key, ms, max = Infinity) => {
		const last = Number(store.get("n:" + key) || 0), seen = Number(store.get("n:" + key + ":count") || 0);
		if (Date.now() - last < ms || seen >= max) return false;
		store.set("n:" + key, String(Date.now()));
		store.set("n:" + key + ":count", String(seen + 1));
		return true;
	};

	async function checkForUpdate() {
		const status = await lookForUpdate();
		if (status !== "available") return status;
		if (postponed || closeCurrent || hardConflict()) return "waiting";
		if (!quiet("update:" + latestRelease.version, 2 * 86400000, 3)) return "snoozed";
		showUpdate();
		return "shown";
	}

	let shownNotes = false;
	async function showWhatsNew() {
		const previous = store.get("version");
		if (previous === VERSION) return;
		if (!store.get("setup")) return store.set("version", VERSION);
		if (previous && !isNewer(VERSION, previous)) return store.set("version", VERSION);
		if (closeCurrent) return;
		store.set("version", VERSION);
		shownNotes = true;
		openOverlay(div("yr-dialog",
			logo(),
			el("h2", {}, t(`Mis à jour en version ${VERSION}`, `Updated to version ${VERSION}`)),
			releaseNotes(RELEASE),
			div("yr-actions center", dialogButton("OK", () => closeCurrent?.(), "yr-primary"))));
	}

	function startEngine() {
		if (stopEngine || !trackingOn()) return;
		let timer = 0;
		const fastUntil = Date.now() + 180000;
		const loop = () => {
			clearTimeout(timer);
			tick();
			timer = setTimeout(loop, wasPlaying ? TICK : Date.now() < fastUntil ? 500 : IDLE_TICK);
		};
		const onPlayPause = () => {
			clearTimeout(timer);
			timer = setTimeout(loop, 50);
		};
		const persist = () => { tick(); savePending(); };
		const timers = [
			setTimeout(() => maybeInvite().catch(log.warn), 8000),
			setTimeout(() => maybeRemindBackup().catch(log.warn), 20000),
			setInterval(() => maybeInvite().catch(log.warn), 6 * 3600000),
			setInterval(() => store.get("setup") && checkForUpdate(), 3 * 3600000),
		];
		lastTick = Date.now();
		wasPlaying = false;
		lastBackup = 0;
		recoverPending();
		loop();
		S.Player.addEventListener("songchange", loop);
		S.Player.addEventListener("onplaypause", onPlayPause);
		window.addEventListener("beforeunload", persist);
		window.addEventListener("pagehide", persist);
		document.addEventListener("visibilitychange", loop);
		window.addEventListener("focus", loop);
		stopEngine = () => {
			clearTimeout(timer);
			clearTimeout(backupTimer);
			backupTimer = 0;
			timers.forEach(clearTimeout);
			S.Player.removeEventListener("songchange", loop);
			S.Player.removeEventListener("onplaypause", onPlayPause);
			window.removeEventListener("beforeunload", persist);
			window.removeEventListener("pagehide", persist);
			document.removeEventListener("visibilitychange", loop);
			document.querySelector(".yr-toast")?.remove();
			stopEngine = null;
		};
	}

	async function startupCheck() {
		if (!store.get("setup")) return openSetup();
		return ensureAccess();
	}

	async function saveManual() {
		download(`yearly-rewind-backup-${dayKey(new Date())}.json`, new Blob([fileContent(await snapshot())], { type: "application/json" }));
		store.set("manual-at", String(Date.now()));
	}

	async function maybeRemindBackup() {
		const day = 86400000;
		if (Date.now() - Number(store.get("manual-at") || 0) < 30 * day || Date.now() - Number(store.get("reminded-at") || 0) < 30 * day) return;
		if (await folderHandle()) return;
		const plays = await allPlays();
		if (!plays.length || Date.now() - plays.reduce((a, p) => Math.min(a, p.ts), Date.now()) < 7 * day) return;
		store.set("reminded-at", String(Date.now()));
		notify(t("Yearly Rewind : pense à sauvegarder tes données (Mes données).", "Yearly Rewind: remember to back up your data (My data)."));
	}

	async function openDashboard(selected, tab = "home", opts = {}) {
		if (!store.get("setup")) return openSetup();
		const active = trackingOn();
		tick();
		const plays = active ? await snapshot() : [];
		const access = active ? await checkAccess() : "off";
		const folder = active ? await folderHandle() : null;
		const now = new Date().getFullYear();
		const years = [...new Set([now, ...plays.map((p) => new Date(p.ts).getFullYear())])].sort((a, b) => b - a);
		const year = selected || now;

		const button = (label, onclick, primary) => el("button", { type: "button", class: "yr-btn" + (primary ? " yr-primary" : ""), onclick }, label);
		const link = (label, href) => el("a", { class: "yr-link", href, target: "_blank", rel: "noopener noreferrer" }, label);
		const body = div("yr-body");
		const listeners = [];

		const dot = div("yr-dot");
		const statusText = el("span", {});
		const statusLine = div("yr-status", dot, statusText);
		const clock = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
		const last = plays.reduce((a, p) => Math.max(a, p.ts), 0);
		function refreshStatus() {
			dot.classList.toggle("on", !!session && wasPlaying);
			statusText.textContent = session
				? `${wasPlaying ? t("Suivi en cours", "Tracking") : t("En pause", "Paused")} · ${session.track.title} (${session.track.artist}) · ${clock(session.ms)}${session.ms >= MIN_PLAY ? t(" · comptée ✓", " · counted ✓") : ""}`
				: t("En attente d'un titre", "Waiting for a song") + (last ? ` · ${t("dernière écoute", "last listen")} : ${new Date(last).toLocaleString(dateLocale())}` : "");
		}
		refreshStatus();
		const backupDot = div("yr-dot");
		const backupText = el("span", { class: "yr-chiptext" });
		const backupWhen = el("small", {});
		const backupChip = el("button", { type: "button", class: "yr-chip", onclick: () => (folder && access !== "ok" ? allowNow().then(() => openDashboard(year, "data")) : show("data")) }, backupDot, el("span", { class: "yr-chipbox" }, backupText, backupWhen));
		function ago(ms) {
			const sec = Math.max(0, Math.round((Date.now() - ms) / 1000));
			if (sec < 60) return t(`il y a ${sec} s`, `${sec} s ago`);
			if (sec < 3600) return t(`il y a ${Math.floor(sec / 60)} min`, `${Math.floor(sec / 60)} min ago`);
			return new Date(ms).toLocaleString(dateLocale());
		}
		function refreshBackup() {
			const at = Number(store.get("backup-at") || 0);
			const on = !!folder && access === "ok";
			backupDot.classList.toggle("on", on);
			backupDot.classList.toggle("warn", !on && !!folder);
			backupText.textContent = on ? t("Sauvegarde active", "Backup on")
				: folder ? t("Sauvegarde en pause : cliquer pour régler", "Backup paused: click to fix")
					: t("Sauvegarde désactivée", "Backup off");
			if (!on) { backupWhen.textContent = ""; return; }
			const stamp = at ? new Date(at).toLocaleString(dateLocale(), { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" }) : "";
			let next = "";
			if (!trackingOn()) next = "";
			else if (wasPlaying) {
				const left = Math.max(0, Math.ceil((Math.max(lastBackup, at) + BACKUP_EVERY - Date.now()) / 1000));
				next = left ? t(`prochaine dans ${left} s`, `next in ${left} s`) : t("en cours…", "saving…");
			} else next = t("prochaine à la prochaine écoute", "next one at your next listen");
			backupWhen.textContent = [stamp ? t("Dernière : ", "Last: ") + stamp : t("Pas encore de sauvegarde", "No backup yet"), next].filter(Boolean).join(" · ");
		}
		refreshBackup();
		const refresher = active && setInterval(() => { refreshStatus(); refreshBackup(); }, 1000);

		function folderEntry(entry) {
			if (!active) return entry(t("Sauvegarde automatique", "Automatic backup"), t("À l'arrêt tant que l'extension est désactivée", "Stopped while the extension is turned off"),
				button(t("Changer", "Change"), null));
			if (!folderSupported()) return entry(t("Sauvegarde automatique", "Automatic backup"),
				t("Non disponible sur cette version de Spotify : utilise la sauvegarde manuelle", "Not available in this Spotify version: use manual backup"));
			const change = async () => {
				try {
					const dir = await pickFolder();
					showAccess("change", folder, () => openDashboard(year, "data"), dir);
				} catch (e) {
					if (e.name === "AbortError") return;
					log.error("[Rewind] folder", e);
					notify(t("Impossible d'ouvrir ce dossier. Essaie-en un autre.", "Could not open this folder. Try another one."), true);
				}
			};
			const merge = (e) => {
				const control = e.currentTarget;
				return busy(control, t("Recherche…", "Searching…"), async () => {
					try {
						const { added, files, partial } = await mergeFolder();
						await openDashboard(year, "data");
						if (!files) notify(partial
							? t("Aucune sauvegarde trouvée : ce dossier est très grand, choisis-en un plus précis.", "No backup found: this folder is very large, pick a more precise one.")
							: t("Aucune sauvegarde trouvée dans ce dossier ni ses sous-dossiers.", "No backup found in this folder or its subfolders."), true);
						else notify(t(`${files} fichier(s) trouvé(s) · ${added} écoutes ajoutées ou complétées`, `${files} file(s) found · ${added} plays added or completed`));
					} catch (error) {
						if (error.name === "AbortError") return;
						log.error("[Rewind] merge", error);
						notify(t("Impossible de lire ce dossier.", "Could not read this folder."), true);
					}
				});
			};
			const at = Number(store.get("backup-at") || 0);
			const saved = entry(t("Sauvegarde automatique (en continu)", "Automatic backup (continuous)"),
				folder ? t("Dernière écriture : ", "Last write: ") + (at ? new Date(at).toLocaleString(dateLocale()) : "-")
					: t("Par défaut dans Documents, ou le dossier de ton choix", "In Documents by default, or any folder you like"),
				access !== "ok" && folder && button(t("Autoriser", "Allow access"), () => allowNow().then(() => openDashboard(year, "data")), true),
				button(folder ? t("Changer", "Change") : t("Activer", "Turn on"), change, !folder));
			saved.append(pathBox(folder ? t("Emplacement", "Location") : t("Dossier par défaut", "Default folder"), folder, true));
			return [saved,
				entry(t("Problème d'autorisation ?", "Permission trouble?"), t("Si la fenêtre « Allow » ne s'affiche plus", "If the “Allow” window no longer shows"),
					button(t("Réparer", "Repair"), () => openRepair(panel.closest(".yr-overlay")))),
				entry(t("Fusionner un autre dossier", "Merge another folder"), t("Cherche aussi dans les sous-dossiers, sans rien remplacer", "Also searches subfolders, nothing is replaced"),
					button(t("Choisir", "Choose"), merge))];
		}

		function onUpdateState(render) {
			const listener = () => render();
			document.addEventListener("yearly-rewind:update", listener);
			listeners.push(listener);
			render();
		}

		function updateButton() {
			const b = button("", showUpdate, true);
			b.classList.add("yr-update");
			onUpdateState(() => {
				b.hidden = !latestRelease;
				if (latestRelease) b.textContent = isNewer(latestRelease.version, VERSION) ? t(`Mettre à jour (${latestRelease.version})`, `Update (${latestRelease.version})`) : t("Mettre à jour", "Update");
			});
			return b;
		}

		function footer() {
			const notes = el("button", { type: "button", class: "yr-version", onclick: () => {
				const layer = div("yr-confirm yr-notes");
				layer.append(div("yr-dialog yr-notesdlg", dialogX(layer), el("h2", {}, t(`Nouveautés de la version ${VERSION}`, `What's new in version ${VERSION}`)), releaseNotes(RELEASE)));
				layer.addEventListener("click", (e) => { if (e.target === layer) layer.remove(); });
				(panel.closest(".yr-overlay") || panel).append(layer);
			} }, `v${VERSION} · ${t("Voir les nouveautés", "See what's new")}`);
			return div("yr-foot", notes, updateButton());
		}

		function updateRow() {
			const state = div("yr-muted");
			let checked = null;
			const render = () => {
				state.className = "yr-muted" + (latestRelease ? " yr-new" : checked === "latest" ? " yr-ok" : checked === "error" ? " yr-bad" : "");
				state.textContent = latestRelease ? (isNewer(latestRelease.version, VERSION) ? t(`Nouvelle version ${latestRelease.version} disponible`, `New version ${latestRelease.version} available`) : t("Mise à jour disponible", "Update available"))
					: checked === "latest" ? t(`✓ Tu es à jour (version ${VERSION})`, `✓ You're up to date (version ${VERSION})`)
						: checked === "error" ? t("Vérification impossible pour le moment, réessaie plus tard", "Could not check right now, please try again later")
							: `Version ${VERSION}`;
			};
			onUpdateState(render);
			const check = button(t("Vérifier", "Check"), () => busy(check, t("Vérification…", "Checking…"), async () => {
				checked = await lookForUpdate();
				render();
			}));
			return div("yr-box yr-entry", div("", el("h3", {}, t("Mises à jour", "Updates")), state), div("yr-actions", updateButton(), check));
		}

		function trackingEntry(entry) {
			const on = trackingOn();
			const toggle = el("button", { type: "button", class: "yr-switch", role: "switch", "aria-checked": String(on), "aria-label": t("Suivi des écoutes", "Listening tracking"),
				onclick: async () => {
					toggle.disabled = true;
					await setTracking(!on);
					await openDashboard(year, "data");
					notify(on ? t("Yearly Rewind désactivé", "Yearly Rewind turned off") : t("Yearly Rewind réactivé ✔", "Yearly Rewind turned on ✔"));
				} }, el("i", {}));
			return entry(t("Suivi des écoutes", "Listening tracking"),
				on ? t("Activé : tes écoutes sont comptées", "On: your listening is counted") : t("Désactivé : l'extension est à l'arrêt, rien n'est compté", "Off: the extension is stopped, nothing is counted"), toggle);
		}

		async function confirmErase() {
			const total = active ? plays.length : await tx("plays", "readonly", (x) => x.count());
			const current = await folderHandle();
			const picks = { history: false, files: false, settings: false };
			const warn = div("yr-warning", "");
			warn.hidden = true;
			const understood = el("input", { type: "checkbox" });
			const erase = button(t("Effacer la sélection", "Erase selection"), async () => {
				try {
					if (picks.files && current) {
						const n = await removeBackups(current);
						notify(t(`${n} fichier(s) de sauvegarde supprimé(s)`, `${n} backup file(s) deleted`));
					}
				} catch (e) {
					log.warn("[Rewind] erase files", e);
					return notify(t("Suppression des fichiers impossible : autorisation refusée.", "Could not delete the files: permission refused."), true);
				}
				if (picks.history) {
					session = null;
					store.del("pending");
					store.del("journal");
					dirty.clear();
					await clearPlays();
				}
				if (picks.settings) {
					stopEngine?.();
					session = null;
					await tx("cache", "readwrite", (x) => x.clear());
					dirty.clear();
					try {
						Object.keys(localStorage).filter((k) => k.startsWith("yearly-rewind:") && k !== "yearly-rewind:app").forEach((k) => localStorage.removeItem(k));
					} catch {}
					closeCurrent?.();
					notify(t("Réglages et cache effacés", "Settings and cache erased"));
					return openSetup();
				}
				notify(t("Sélection effacée", "Selection erased"));
				openDashboard(undefined, "data");
			});
			erase.classList.add("yr-danger");
			erase.disabled = true;
			const refresh = () => {
				const lines = [];
				if (picks.history) lines.push(t(`L'historique de ${num(total)} écoutes sera supprimé de Spotify.`, `The history of ${num(total)} plays will be removed from Spotify.`));
				if (picks.files) lines.push(t("Les fichiers de sauvegarde du dossier choisi seront supprimés.", "The backup files in the chosen folder will be deleted."));
				if (picks.settings) lines.push(t("Les réglages et le cache seront remis à zéro (langue, dossier lié, assistant de démarrage).", "Settings and cache will be reset (language, linked folder, setup)."));
				warn.hidden = !lines.length;
				warn.textContent = lines.join(" ") + (lines.length ? t(" Action irréversible.", " This cannot be undone.") : "");
				erase.disabled = !lines.length || !understood.checked;
			};
			const pick = (key, label, hint) => {
				const input = el("input", { type: "checkbox" });
				input.addEventListener("change", () => { picks[key] = input.checked; refresh(); });
				return el("label", { class: "yr-pick" }, input, div("", el("b", {}, label), el("small", {}, hint)));
			};
			understood.addEventListener("change", refresh);
			const layer = div("yr-confirm", div("yr-dialog",
				div("yr-icon yr-warn", "!"),
				el("h2", {}, t("Que veux-tu effacer ?", "What do you want to erase?")),
				div("yr-picks",
					pick("history", t("Historique d'écoute", "Listening history"), t("Les écoutes enregistrées dans Spotify", "The plays stored inside Spotify")),
					current && pick("files", t("Fichiers de sauvegarde", "Backup files"), t("Les fichiers du dossier de sauvegarde actuel", "The files in the current backup folder")),
					pick("settings", t("Réglages et cache", "Settings and cache"), t("Langue, dossier lié, choix du suivi, images en cache", "Language, linked folder, tracking choice, cached images"))),
				warn,
				el("label", { class: "yr-check" }, understood, t("J'ai compris", "I understand")),
				div("yr-actions center",
					button(t("Sauvegarder d'abord", "Back up first"), saveManual),
					button(t("Annuler", "Cancel"), () => layer.remove(), true),
					erase)));
			panel.append(layer);
		}

		function greyed(node) {
			if (active) return node;
			node.classList.add("yr-off");
			node.querySelectorAll("button").forEach((b) => (b.disabled = true));
			return node;
		}

		function home() {
			if (!active) return [div("yr-box yr-stopped",
				logo(),
				el("h3", {}, t("Yearly Rewind est désactivé", "Yearly Rewind is turned off")),
				div("yr-muted", t("Aucun suivi, aucune sauvegarde, aucune tâche en arrière-plan. Tes données sont conservées.", "No tracking, no backup, no background task. Your data is kept.")),
				button(t("Réactiver", "Turn back on"), async () => {
					await setTracking(true);
					await openDashboard(year, "home");
				}, true))];
			let stats = null;
			const figures = () => (stats ||= compute(plays, year));
			const shown = new Set();
			const ask = (key, redraw) => {
				const layer = div("yr-confirm", div("yr-dialog",
					div("yr-icon yr-warn", "?"),
					el("h2", {}, t("Afficher ce chiffre ?", "Show this number?")),
					div("yr-muted", t("Tu risques de découvrir une partie de ton Rewind avant de le regarder. Tu es sûr de vouloir le voir maintenant ?", "You may spoil part of your Rewind before watching it. Are you sure you want to see it now?")),
					div("yr-actions center",
						button(t("Garder caché", "Keep hidden"), () => layer.remove(), true),
						button(t("Afficher", "Show"), () => { shown.add(key); layer.remove(); redraw(); }))));
				panel.append(layer);
			};
			const veil = (key, node, build) => {
				const draw = () => {
					node.replaceChildren(...build(shown.has(key)).filter(Boolean));
					node.classList.toggle("yr-veiled", !shown.has(key));
					if (shown.has(key)) { node.removeAttribute("role"); node.removeAttribute("tabindex"); node.title = ""; }
					else {
						node.setAttribute("role", "button");
						node.tabIndex = 0;
						node.title = t("Cliquer pour afficher", "Click to show");
					}
				};
				const open = () => { if (!shown.has(key)) ask(key, draw); };
				node.addEventListener("click", open);
				node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
				draw();
				return node;
			};
			const hiddenTag = () => el("span", { class: "yr-hide" }, t("Cliquer pour afficher", "Click to show"));
			const card = (key, label, value) => veil(key, div("yr-card"), (on) => [
				on ? el("b", {}, value()) : el("b", { class: "yr-blur" }, "0000"),
				div("yr-muted", label),
				on ? null : hiddenTag()]);
			const ranking = (key, heading, items, sub) => veil(key, div("yr-box"), (on) => [
				el("h3", {}, heading),
				on ? (items().length ? items().slice(0, 5).map((x, i) => div("yr-line",
					el("span", { class: "yr-pos" }, String(i + 1)),
					el("span", { class: "yr-name", title: x.artist ? `${x.name} · ${x.artist}` : x.name }, x.name, x.artist && el("small", {}, x.artist)),
					el("span", { class: "yr-muted" }, sub(x)))) : div("yr-muted", t("Rien pour l'instant", "Nothing yet")))
					: [1, 2, 3, 4, 5].map((n) => div("yr-line",
						el("span", { class: "yr-pos" }, String(n)),
						el("span", { class: "yr-name yr-blur" }, "Hidden name here"),
						el("span", { class: "yr-muted yr-blur" }, "000 min"))),
				on ? null : hiddenTag()].flat());
			const select = dropdown(t("Année", "Year"), years.map((y) => [y, String(y)]), year, openDashboard);
			return [
				div("yr-row yr-toolbar", select,
					button(t("▶ Voir mon Rewind", "▶ Play my Rewind"), () => launch(year), true), backupChip),
				statusLine,
				div("yr-muted yr-yearnote", year === now ? t(`${year} est en cours : tu peux déjà voir ton Rewind quand tu veux. La version finale sera prête le 1er janvier ${year + 1}.`, `${year} is in progress: you can already watch your Rewind whenever you like. The final version will be ready on January 1, ${year + 1}.`) : year < now ? t(`${year} est terminée : ton Rewind est complet.`, `${year} is over: your Rewind is complete.`) : ""),
				div("yr-cards",
					card("minutes", t("minutes écoutées", "minutes listened"), () => minutes(figures().totalMs)),
					card("artists", t("artistes", "artists"), () => num(figures().artistCount)),
					card("songs", t("titres", "songs"), () => num(figures().trackCount))),
				div("yr-cols",
					ranking("topArtists", t("Top artistes", "Top artists"), () => figures().artists, (x) => `${minutes(x.ms)} min`),
					ranking("topSongs", t("Top titres", "Top songs"), () => figures().tracks, (x) => `${num(x.plays)} ×`),
					ranking("topAlbums", "Top albums", () => figures().albums, (x) => `${minutes(x.ms)} min`)),
			];
		}

		function data() {
			const file = el("input", { type: "file", accept: ".json,application/json", multiple: "", style: "display:none" });
			file.addEventListener("change", async () => {
				notify(t("Import en cours…", "Importing…"));
				const { added, failed } = await importFiles([...file.files]);
				await openDashboard(year, "data");
				notify(t(`${added} écoutes importées`, `${added} plays imported`) + (failed ? t(`, ${failed} fichier(s) illisible(s)`, `, ${failed} unreadable file(s)`) : ""), failed > 0);
			});
			const entry = (title, hint, ...actions) => div("yr-box yr-entry", div("", el("h3", {}, title), div("yr-muted", hint)), div("yr-actions", actions));
			return [file,
				trackingEntry(entry),
				...[folderEntry(entry)].flat().filter(Boolean).map(greyed),
				greyed(entry(t("Importer mon historique", "Import my history"), t("Fichiers JSON envoyés par Spotify", "JSON files sent by Spotify"),
					link(t("Demander mes données", "Request my data"), "https://www.spotify.com/account/privacy/"),
					button(t("Importer", "Import"), () => file.click(), true))),
				greyed(entry(t("Sauvegarde manuelle", "Manual backup"), t("Un fichier à restaurer avec « Importer »", "A file you can restore with Import"),
					button(t("Sauvegarder", "Back up"), async () => {
						await saveManual();
						notify(t("Fichier enregistré dans tes téléchargements ✔", "File saved to your downloads ✔"));
					}))),
				entry(t("Effacer des données", "Erase data"), t("Tu choisis ce qui est supprimé", "You choose what is removed"),
					Object.assign(button(t("Effacer…", "Erase…"), confirmErase), { className: "yr-btn yr-danger" })),
			];
		}

		function command(label, text) {
			return div("yr-cmd", div("yr-muted", label), div("yr-cmdrow", el("code", {}, text), button(t("Copier", "Copy"), () => copyText(text))));
		}
		function reportDialog(kind) {
			const bug = kind === "bug";
			const LIMIT = { title: 100, msg: 3000, url: 7000 };
			const osList = [["win11", "Windows 11"], ["win10", "Windows 10"], ["win", t("Windows (autre)", "Windows (other)")], ["mac", "macOS"], ["ubuntu", "Ubuntu"], ["debian", "Debian"], ["fedora", "Fedora"], ["arch", "Arch Linux"], ["mint", "Linux Mint"], ["manjaro", "Manjaro"], ["opensuse", "openSUSE"], ["pop", "Pop!_OS"], ["nixos", "NixOS"], ["linux", t("Linux (autre)", "Linux (other)")]];
			const where = [["menu", t("Menu", "Menu")], ["stories", "Stories"], ["home", t("Mon année", "My year")], ["data", t("Mes données", "My data")], ["settings", t("Réglages", "Settings")], ["backup", t("Sauvegarde", "Backup")], ["update", t("Mise à jour", "Update")], ["other", t("Autre", "Other")]];
			const freq = [["always", t("À chaque fois", "Every time")], ["sometimes", t("Parfois", "Sometimes")], ["once", t("Une seule fois", "Only once")]];
			const installs = [["market", "Marketplace"], ["manual", t("Manuelle", "Manual")], ["unknown", t("Je ne sais pas", "Not sure")]];
			const { manual, market } = installInfo();
			const found = {
				os: OS === "win" ? "win" : OS === "mac" ? "mac" : "linux",
				install: market ? "market" : manual ? "manual" : "unknown",
				spotify: String(window.Spicetify?.Platform?.version || "").trim(),
				spicetify: String(window.Spicetify?.Config?.version || "").trim(),
			};
			const s = { title: "", msg: "", log: bug ? LOG.slice(-15).join("\n") : "", where: "", freq: "", os: "auto", install: "auto", spotify: found.spotify, spicetify: found.spicetify };
			const labelOf = (list, v) => Object.fromEntries(list)[v] || "";
			const clean = (x) => String(x || "").replace(/\r/g, "").trim();
			const osValue = () => (s.os === "auto" ? found.os : s.os);
			const installValue = () => (s.install === "auto" ? found.install : s.install);
			const message = () => {
				const rows = [["Extension", VERSION]];
				if (clean(s.spotify)) rows.push(["Spotify", clean(s.spotify)]);
				if (clean(s.spicetify)) rows.push(["Spicetify", clean(s.spicetify)]);
				rows.push(["System", labelOf(osList, osValue())], ["Install", { market: "Marketplace", manual: "Manual", unknown: "Not sure" }[installValue()]], ["Language", lang === "fr" ? "Français" : "English"]);
				if (bug) {
					const dup = conflictState();
					rows.push(["Tracking", trackingOn() ? "on" : "off"], ["Window", `${window.innerWidth}x${window.innerHeight}`], ["Duplicate install", dup ? (dup.hard ? "different versions: " + dup.versions.join(", ") : "same version") : "none"]);
					const loc = String(window.Spicetify?.Locale?.getLocale?.() || navigator.language || "").trim();
					if (loc) rows.push(["Locale", loc]);
				}
				if (bug && s.where) rows.push(["Where", labelOf(where, s.where)]);
				if (bug && s.freq) rows.push(["Happens", labelOf(freq, s.freq)]);
				const consoleText = bug && clean(s.log) ? ["", "## Console", "```", clean(s.log).slice(-1500), "```"] : [];
				return [bug ? "## What happened" : "## Idea", clean(s.msg) || "_(no message)_", ...consoleText, "", "## Details", "| | |", "|---|---|", ...rows.map(([k, v]) => `| ${k} | ${v} |`), "", "_Sent from Yearly Rewind_"].join("\n");
			};
			const issue = () => {
				const title = (bug ? "Bug: " : "Idea: ") + clean(s.title);
				const base = `${REPO_URL}/issues/new?labels=${bug ? "bug" : "enhancement"}&title=${encodeURIComponent(title)}`;
				const full = `${base}&body=${encodeURIComponent(message())}`;
				return full.length <= LIMIT.url ? { url: full, whole: true } : { url: `${base}&body=${encodeURIComponent("Paste the message copied from Yearly Rewind here.")}`, whole: false };
			};
			const layer = div("yr-confirm");
			const preview = el("textarea", { class: "yr-rfield yr-rarea yr-rpreview", readonly: "", rows: 8 });
			const counter = el("small", { class: "yr-rcount" });
			const send = el("a", { class: "yr-btn yr-primary", target: "_blank", rel: "noopener noreferrer", onclick: () => {
				if (!clean(s.msg)) return notify(t("Écris d'abord ton message.", "Write your message first."), true);
				if (!issue().whole) copyText(message(), t("Message copié : colle-le dans la page GitHub ✔", "Message copied: paste it into the GitHub page ✔"));
			} }, t("Ouvrir sur GitHub", "Open on GitHub"));
			const sync = () => {
				counter.textContent = `${s.msg.length} / ${LIMIT.msg}`;
				preview.value = message();
				send.href = issue().url;
			};
			const pick = (key, options, first) => {
				const node = el("select", { class: "yr-rfield yr-rselect", onchange: (e) => { s[key] = e.target.value; sync(); } },
					el("option", { value: first[0] }, first[1]), ...options.map(([v, text]) => el("option", { value: v }, text)));
				node.value = s[key];
				return node;
			};
			const text = (key, max, ph) => el("input", { type: "text", class: "yr-rfield", maxlength: max, placeholder: ph, oninput: (e) => { s[key] = e.target.value; sync(); } });
			const versionField = (label, key, ph) => {
				const input = text(key, 40, ph);
				const locked = !!found[key];
				input.value = s[key];
				input.disabled = locked;
				return div("yr-rbox", el("label", {}, label, locked ? el("em", {}, t(" · détectée", " · detected")) : el("em", {}, t(" · optionnel", " · optional"))), input);
			};
			const area = el("textarea", { class: "yr-rfield yr-rarea", maxlength: LIMIT.msg, rows: 5, placeholder: bug ? t("Ce que tu as fait, ce que tu as vu, ce que tu attendais.", "What you did, what you saw, what you expected.") : t("Ce que tu aimerais voir, et pourquoi.", "What you would like to see, and why."), oninput: (e) => { s.msg = e.target.value; sync(); } });
			const osSelect = pick("os", osList, ["auto", t("Détecté : ", "Detected: ") + labelOf(osList, found.os)]);
			const installSelect = pick("install", installs, ["auto", t("Détecté : ", "Detected: ") + labelOf(installs, found.install)]);
			const titleInput = text("title", LIMIT.title, bug ? t("Ex : les stories ne se lancent pas", "E.g. stories do not start") : t("Ex : une story sur mes artistes du soir", "E.g. a story about my evening artists"));
			try {
				navigator.userAgentData?.getHighEntropyValues(["platformVersion"]).then((h) => {
					if (OS !== "win") return;
					found.os = parseInt(h.platformVersion, 10) >= 13 ? "win11" : "win10";
					osSelect.firstChild.textContent = t("Détecté : ", "Detected: ") + labelOf(osList, found.os);
					sync();
				}).catch(() => {});
			} catch {}
			const box = div("yr-dialog yr-rform",
				el("h2", {}, bug ? t("Signaler un bug", "Report a bug") : t("Proposer une idée", "Suggest an idea")),
				div("yr-muted", bug ? t("Remplis, puis ouvre GitHub : tout est déjà rangé pour toi.", "Fill it in, then open GitHub: everything is already organised for you.") : t("Décris ton idée, le reste est préparé pour toi.", "Describe your idea, the rest is prepared for you.")),
				div("yr-rbox", el("label", {}, t("Titre court", "Short title")), titleInput),
				div("yr-rbox", el("label", {}, t("Ton message", "Your message")), area, counter),
				bug ? div("yr-rtwin", div("yr-rbox", el("label", {}, t("Où ça arrive ?", "Where does it happen?")), pick("where", where, ["", t("Non précisé", "Not specified")])), div("yr-rbox", el("label", {}, t("Fréquence", "How often")), pick("freq", freq, ["", t("Non précisée", "Not specified")]))) : null,
				div("yr-rtwin", div("yr-rbox", el("label", {}, t("Ton système", "Your system")), osSelect), div("yr-rbox", el("label", {}, t("Installation de l'extension", "Extension install")), installSelect)),
				div("yr-rtwin", versionField("Spotify", "spotify", t("Ex : 1.2.60", "E.g. 1.2.60")), versionField("Spicetify", "spicetify", t("Ex : 2.40.0", "E.g. 2.40.0"))),
				bug ? div("yr-rbox", el("label", {}, t("Console / erreurs", "Console / errors"), el("em", {}, t(" · rempli automatiquement, modifiable", " · filled automatically, editable"))), el("textarea", { class: "yr-rfield yr-rarea yr-rlog", maxlength: 1500, rows: 4, spellcheck: "false", placeholder: t("Colle ici le texte de la console si tu l'as.", "Paste the console text here if you have it."), oninput: (e) => { s.log = e.target.value; sync(); } }), el("details", { class: "yr-rprev" }, el("summary", {}, t("Comment copier la console de Spotify", "How to copy Spotify's console")), div("yr-muted yr-rnote", t(`1. Dans un terminal, lance : spicetify enable-devtools. 2. Dans Spotify, appuie sur ${OS === "mac" ? "Cmd+Option+I" : "Ctrl+Maj+I"}. 3. Onglet Console, refais l'action qui bloque, sélectionne les lignes rouges, copie, puis colle-les ci-dessus. Rien n'est enregistré en continu : seules les 40 dernières erreurs de l'extension sont gardées en mémoire.`, `1. In a terminal, run: spicetify enable-devtools. 2. In Spotify, press ${OS === "mac" ? "Cmd+Option+I" : "Ctrl+Shift+I"}. 3. Open the Console tab, redo the action that fails, select the red lines, copy, and paste them above. Nothing is recorded continuously: only the last 40 extension errors are kept in memory.`)))) : null,
				div("yr-muted yr-rnote", t(`Extension ${VERSION}. Les infos détectées sont verrouillées. Si une version n'a pas pu être lue, tu peux la saisir si tu la connais, sinon laisse vide.`, `Extension ${VERSION}. Detected info is locked. If a version could not be read, type it if you know it, otherwise leave it empty.`)),
				el("details", { class: "yr-rprev" }, el("summary", {}, t("Voir le message qui sera envoyé", "See the message that will be sent")), preview),
				div("yr-muted yr-rnote", t("Un compte GitHub gratuit est nécessaire. Sur la page GitHub, colle une capture d'écran avec Ctrl+V.", "A free GitHub account is needed. On the GitHub page, paste a screenshot with Ctrl+V.")),
				div("yr-ractions",
					div("yr-rmain", send, dialogButton(t("Copier le message", "Copy the message"), () => { if (!clean(s.msg)) return notify(t("Écris d'abord ton message.", "Write your message first."), true); copyText(message(), t("Message copié ✔", "Message copied ✔")); })),
					div("yr-rsub", div("yr-rhelp", t("Pas de compte GitHub ? ", "No GitHub account? "), link(t("Écris-moi sur X", "Message me on X"), AUTHOR_URL)))));
			const logArea = box.querySelector(".yr-rlog");
			if (logArea) logArea.value = s.log;
			box.prepend(dialogX(layer));
			layer.append(box);
			sync();
			panel.closest(".yr-overlay").append(layer);
			return layer;
		}

		function dupNote() {
			return el("button", { type: "button", class: "yr-dupnote", onclick: () => { tab = "about"; show("about"); body.querySelector(".yr-adv")?.setAttribute("open", ""); } }, t("Installée en double (même version). Corriger dans Réglages", "Installed twice (same version). Fix in Settings"));
		}

		function conflictView(state) {
			const win = OS === "win", join = win ? " ; " : " && ";
			const file = "yearly-rewind.js";
			const wipe = ["spicetify config extensions " + file + "-", win ? `Remove-Item "$(spicetify path userdata)\\Extensions\\${file}" -ErrorAction SilentlyContinue` : `rm -f "$(spicetify path userdata)/Extensions/${file}"`, "spicetify apply"].join(join);
			const installCmd = win ? "irm https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.ps1 | iex" : "curl -fsSL https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.sh | bash";
			const terminal = win ? t("Ouvre PowerShell : touche Windows, tape PowerShell, Entrée. Colle avec Ctrl+V, puis Entrée.", "Open PowerShell: Windows key, type PowerShell, Enter. Paste with Ctrl+V, then Enter.")
				: OS === "mac" ? t("Ouvre Terminal : Cmd+Espace, tape Terminal, Entrée. Colle avec Cmd+V, puis Entrée.", "Open Terminal: Cmd+Space, type Terminal, Enter. Paste with Cmd+V, then Enter.")
					: t("Ouvre un terminal (souvent Ctrl+Alt+T). Colle avec Ctrl+Maj+V, puis Entrée.", "Open a terminal (often Ctrl+Alt+T). Paste with Ctrl+Shift+V, then Enter.");
			const [top, ...rest] = state.versions;
			const low = state.versions[state.versions.length - 1];
			let versionLine;
			if (state.versions.length > 1) versionLine = t(`Deux versions différentes sont installées : v${top} (la plus récente) et v${low} (en retard). Les mélanger fausse les statistiques et la sauvegarde.`, `Two different versions are installed: v${top} (the newest) and v${low} (behind). Mixing them corrupts stats and backups.`);
			else if (state.versions.length === 1 && state.loaded) versionLine = t(`Les deux copies sont en v${top} : même version, mais une seule doit rester.`, `Both copies are v${top}: same version, but only one should stay.`);
			else versionLine = t(`La copie qui tourne est en v${VERSION}. La version de l'autre copie n'a pas pu être lue.`, `The running copy is v${VERSION}. The other copy's version could not be read.`);
			const choices = {
				market: div("yr-cchoice",
					el("h3", {}, t("Garder le Marketplace (conseillé)", "Keep Marketplace (recommended)")),
					div("yr-muted", t("Les mises à jour arrivent seules. On supprime juste la copie manuelle.", "Updates arrive by themselves. We only delete the manual copy.")),
					el("ol", {}, el("li", {}, terminal), el("li", {}, t("Colle cette commande :", "Paste this command:")), el("li", {}, t("Attends que Spotify se ferme et se rouvre tout seul.", "Wait for Spotify to close and reopen by itself."))),
					command(t("Supprimer la copie manuelle", "Delete the manual copy"), wipe),
					div("yr-muted yr-cdont", t("À ne pas faire : désinstaller depuis le Marketplace, sinon tu n'auras plus rien.", "Do not: uninstall from Marketplace, or you will have nothing left."))),
				manual: div("yr-cchoice",
					el("h3", {}, t("Garder la copie manuelle", "Keep the manual copy")),
					div("yr-muted", t("Tu gères les mises à jour toi-même. On retire la version du Marketplace puis on remet la dernière version du fichier.", "You manage updates yourself. We remove the Marketplace version, then put the latest file back.")),
					el("ol", {}, el("li", {}, t("Ouvre le Marketplace, onglet Extensions installées, puis la corbeille sur Yearly Rewind.", "Open Marketplace, Installed extensions, then the bin on Yearly Rewind.")), el("li", {}, terminal), el("li", {}, t("Colle cette commande : elle remplace l'ancien fichier par la dernière version.", "Paste this command: it replaces the old file with the latest version.")), el("li", {}, t("Attends que Spotify se ferme et se rouvre tout seul.", "Wait for Spotify to close and reopen by itself."))),
					command(t("Installer la dernière version manuelle", "Install the latest manual version"), installCmd),
					div("yr-muted yr-cdont", t("À ne pas faire : garder les deux, ou ne retirer que le Marketplace sans remettre le fichier à jour.", "Do not: keep both, or remove Marketplace without updating the file.")))
			};
			const holder = div("yr-cwrap");
			const pickBtns = {};
			const choose = (k) => {
				Object.entries(pickBtns).forEach(([n, b]) => b.classList.toggle("on", n === k));
				holder.replaceChildren(choices[k]);
			};
			pickBtns.market = el("button", { type: "button", class: "yr-btn", onclick: () => choose("market") }, t("Je garde le Marketplace", "Keep Marketplace"));
			pickBtns.manual = el("button", { type: "button", class: "yr-btn", onclick: () => choose("manual") }, t("Je garde la copie manuelle", "Keep the manual copy"));
			const root = div("yr-conflict",
				div("yr-calert", el("strong", {}, t("Yearly Rewind est installé en double", "Yearly Rewind is installed twice")), div("", t("Choisis quelle copie garder avant d'utiliser l'extension, sinon elle ne fonctionnera pas correctement.", "Choose which copy to keep before using the extension, or it will not work properly."))),
				div("yr-muted", versionLine),
				div("yr-muted", t("Dans le doute, garde le Marketplace.", "If unsure, keep Marketplace.")),
				div("yr-cpick", pickBtns.market, pickBtns.manual),
				holder,
				div("yr-muted", t("Ton historique n'est jamais touché. Redémarre Spotify une fois la commande terminée : cet écran disparaît tout seul.", "Your history is never touched. Restart Spotify once the command is done: this screen disappears by itself.")),
				null);
			return root;
		}
		function advanced() {
			const file = "yearly-rewind.js";
			const win = OS === "win", join = win ? " ; " : " && ", shell = win ? "PowerShell" : t("un terminal", "a terminal");
			const off = ["spicetify config extensions " + file + "-", "spicetify apply"].join(join);
			const on = ["spicetify config extensions " + file, "spicetify apply"].join(join);
			const wipe = ["spicetify config extensions " + file + "-", win ? `Remove-Item "$(spicetify path userdata)\\Extensions\\${file}" -ErrorAction SilentlyContinue` : `rm -f "$(spicetify path userdata)/Extensions/${file}"`, "spicetify apply"].join(join);
			const { manual } = installInfo();
			const dup = conflictState();
			const both = !!dup;
			if (!manual && !both) return null;
			const terminal = OS === "win" ? t("Ouvrir PowerShell : appuie sur la touche Windows, tape PowerShell, puis Entrée. Colle la commande avec Ctrl+V (ou clic droit), puis appuie sur Entrée.", "Open PowerShell: press the Windows key, type PowerShell, then Enter. Paste the command with Ctrl+V (or right-click), then press Enter.")
				: OS === "mac" ? t("Ouvrir Terminal : appuie sur Cmd+Espace, tape Terminal, puis Entrée. Colle la commande avec Cmd+V, puis appuie sur Entrée.", "Open Terminal: press Cmd+Space, type Terminal, then Enter. Paste the command with Cmd+V, then press Enter.")
					: t("Ouvrir un terminal : souvent Ctrl+Alt+T. Colle la commande avec Ctrl+Maj+V, puis appuie sur Entrée.", "Open a terminal: often Ctrl+Alt+T. Paste the command with Ctrl+Shift+V, then press Enter.");
			const after = t("Spotify se ferme puis se rouvre tout seul à la fin d'une commande. C'est normal.", "Spotify closes and reopens by itself at the end of a command. This is normal.");
			const box = el("details", { class: "yr-box yr-adv " + (both ? "urgent" : "opt") },
				el("summary", {}, both ? t("Installée en double : à corriger", "Installed twice: fix recommended") : t("Copie manuelle : désinstallation (optionnel)", "Manual copy: uninstall (optional)")),
				both ? div("yr-muted", t("L'extension est installée depuis le Marketplace ET en fichier manuel, dans la même version. Elle fonctionne, mais une copie est inutile. Conseillé : désactive ou supprime la copie manuelle (le Marketplace garde l'extension à jour). Ton historique n'est pas touché.", "The extension is installed from the Marketplace AND as a manual file, in the same version. It works, but one copy is useless. Recommended: turn off or delete the manual copy (the Marketplace keeps the extension up to date). Your history is not touched."))
					: div("yr-muted", t("Optionnel : ces commandes servent seulement si tu veux désactiver ou retirer l'extension. Tu n'as rien à faire pour qu'elle fonctionne.", "Optional: these commands are only for turning off or removing the extension. You do not need to do anything for it to work.")),
				div("yr-muted", terminal),
				command(both ? t("Désactiver la copie manuelle (le fichier reste)", "Turn off the manual copy (the file stays)") : t("Désactiver (le fichier reste, tu pourras réactiver)", "Turn off (the file stays, you can turn it back on)"), off),
				both ? null : command(t("Réactiver (après une désactivation)", "Turn back on (after turning it off)"), on),
				command(both ? t("Supprimer la copie manuelle pour de bon", "Delete the manual copy for good") : t("Supprimer pour de bon (le fichier est effacé)", "Remove for good (the file is deleted)"), wipe),
				div("yr-muted", after),
				div("yr-muted", t(`Le fichier de l'extension est dans ${OS === "win" ? "%appdata%\\spicetify\\Extensions" : "~/.config/spicetify/Extensions"}.`, `The extension file is in ${OS === "win" ? "%appdata%\\spicetify\\Extensions" : "~/.config/spicetify/Extensions"}.`)));
			return box;
		}
		function about() {
			const language = dropdown(t("Langue", "Language"), [["fr", "Français"], ["en", "English"]], lang, (code) => {
				lang = code;
				store.set("lang", code);
				openDashboard(year, "about");
			});
			return [div("yr-box yr-entry yr-over", div("", el("h3", {}, t("Langue", "Language"))), language),
				greyed(div("yr-box yr-entry", div("", el("h3", {}, t("Configuration", "Setup")), div("yr-muted", t("Relancer l'assistant de démarrage", "Run the welcome steps again"))),
					button(t("Relancer", "Run again"), () => openSetup()))),
				updateRow(),
				div("yr-box yr-entry", div("", el("h3", {}, t("Soutenir le projet", "Support the project")), div("yr-muted", t("Gratuit et sans pub. Si l'extension te plaît, un petit café fait plaisir.", "Free and ad-free. If you enjoy it, a small coffee is appreciated."))),
					link(t("Offrir un café", "Buy me a coffee"), SUPPORT_URL)),
				div("yr-box yr-about",
				el("h3", {}, "Yearly Rewind"),
				div("yr-muted", t("Développé par ", "Developed by "), link(`${AUTHOR} (x.com)`, AUTHOR_URL)),
				div("yr-row", link("GitHub", REPO_URL), link("X / Twitter", AUTHOR_URL)),
				div("yr-row", button(t("Signaler un bug", "Report a bug"), () => reportDialog("bug")), button(t("Proposer une idée", "Suggest an idea"), () => reportDialog("idea"))),
				div("yr-muted yr-rnote", t("Un formulaire prépare un message rangé avec tes versions et ton système, à envoyer sur GitHub.", "A form prepares a tidy message with your versions and system, to send on GitHub."))),
				advanced()].filter(Boolean);
		}

		const pages = { home, data, about };
		const tabs = [["home", t("Mon année", "My year")], ["data", t("Mes données", "My data")], ["about", t("Réglages", "Settings")]]
			.map(([id, label]) => el("button", { type: "button", class: "yr-tab", "data-tab": id, onclick: () => show(id) }, label));
		function show(id) {
			tab = id;
			tabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === id)));
			const state = hardConflict() ? conflictState() : null;
			panel?.classList.toggle("yr-locked", !!state);
			const soft = !state && conflictState();
			body.replaceChildren(...(state ? [conflictView(state)] : [...(soft ? [dupNote()] : []), ...pages[id]()]));
		}

		const panel = div("yr-panel",
			div("yr-head", el("h1", {}, "Yearly Rewind"), div("yr-headbtns", el("button", { type: "button", class: "yr-btn yr-bugbtn", title: t("Signaler un bug", "Report a bug"), "aria-label": t("Signaler un bug", "Report a bug"), onclick: () => reportDialog("bug") }, icon("bug", "currentColor")), button(t("Fermer", "Close"), () => closeCurrent?.()))),
			...(hardConflict() ? [body] : [div("yr-tabs", tabs), body, footer()]));
		show(tab);
		openOverlay(panel, null, () => {
			clearInterval(refresher);
			listeners.forEach((l) => document.removeEventListener("yearly-rewind:update", l));
			if (!trackingOn()) closeDb();
		});
		if (active) lookForUpdate();
		if (opts.report) reportDialog(opts.report);
	}

	async function maybeInvite(now = new Date()) {
		if (now.getMonth() > 2) return false;
		const year = now.getFullYear() - 1;
		if (store.get("seen:" + year) || document.querySelector(".yr-toast") || !store.get("setup")) return false;
		if (Number(store.get("snooze") || 0) > now.getTime()) return false;
		const stats = compute(await snapshot(), year);
		if (stats.totalMs < 30 * 60000) return false;
		const toast = div("yr-toast",
			el("h2", { style: "margin:0 0 6px;color:#fff" }, t(`Ton Rewind ${year} est prêt 🎉`, `Your ${year} Rewind is ready 🎉`)),
			div("", t(`${year} est terminée : découvre ton année en musique.`, `${year} is over: see your year in music.`)),
			div("yr-row",
				el("button", { class: "yr-btn yr-primary", onclick: () => { store.set("seen:" + year, "1"); toast.remove(); launch(year); } }, t("Voir", "Watch")),
				el("button", { class: "yr-btn", onclick: () => { store.set("snooze", String(Date.now() + 86400000)); toast.remove(); } }, t("Plus tard", "Later"))));
		document.body.append(toast);
		return true;
	}

	startEngine();
	if (trackingOn()) navigator.storage?.persist?.().catch(() => {});

	(function addButton() {
		if (!S.Topbar?.Button || !S.showNotification) return setTimeout(addButton, 500);
		const top = new S.Topbar.Button("Yearly Rewind",
			'<span class="yr-top">' + LOGO + '</span>',
			() => openDashboard().catch((e) => { log.error(e); notify("Yearly Rewind: " + e.message, true); }), false);
		top.element?.classList.add("yr-topbar");
		const align = () => {
			const me = top.element;
			if (!me?.isConnected) return;
			const sib = [me.previousElementSibling, me.nextElementSibling].find((x) => x && x.getBoundingClientRect().height > 8);
			if (!sib) return;
			me.style.top = "0px";
			const a = me.getBoundingClientRect(), b = sib.getBoundingClientRect();
			const delta = Math.round(b.top + b.height / 2 - (a.top + a.height / 2));
			if (delta) me.style.top = delta + "px";
		};
		[300, 1200, 3500].forEach((ms) => setTimeout(align, ms));
		window.addEventListener("resize", align);
		setTimeout(async () => {
			if (hardConflict()) return;
			if (store.get("setup") && !trackingOn()) return;
			await startupCheck().catch((e) => log.warn("[Rewind] startup check", e));
			const next = async () => {
				if (closeCurrent) return setTimeout(next, 3000);
				await showWhatsNew().catch((e) => log.warn("[Rewind] release notes", e));
				if (closeCurrent) return setTimeout(next, 3000);
				if (shownNotes) return;
				await checkForUpdate();
			};
			next();
		}, 2500);
	})();

	window.YearlyRewind = { version: VERSION, open: openDashboard, aware: true, suspend: () => { stopEngine?.(); } };
})();
