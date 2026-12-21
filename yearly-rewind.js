// NAME: Yearly Rewind - Wrapped for PC
// DESCRIPTION: Listening stats and an animated year-in-review for Spotify. Not affiliated with Spotify.
// VERSION: 1.3.16
// AUTHOR: justttapo (https://x.com/justttapo)
// SOURCE: https://github.com/apolololo/spotify-wrapped-pc
// Copyright (c) 2026 justttapo (apolololo). All rights reserved. See LICENSE.

(function yearlyRewind() {
	"use strict";
	if (yearlyRewind.src === undefined) yearlyRewind.src = (document.currentScript && document.currentScript.src) || "";
	const S = window.Spicetify;
	if (!S?.Player?.addEventListener || !document.body) {
		setTimeout(yearlyRewind, 300);
		return;
	}
	const VERSION = "1.3.16";
	const BUILD = 5;
	const isNewerVersion = (a, b) => {
		const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
		for (let k = 0; k < 3; k++) { if ((x[k] || 0) !== (y[k] || 0)) return (x[k] || 0) > (y[k] || 0); }
		return false;
	};
	let suspended = false;
	let stopEngine = null;
	let ownTop = null, ownApi = null, watching = 0, mountGen = 0;
	const BOOT_KEY_EARLY = "yearly-rewind:boot";
	const rivalVisible = () => [...document.querySelectorAll(".yr-topbar")].some((x) => { if (x === ownTop?.element) return false; const r = x.getBoundingClientRect(), cs = getComputedStyle(x); return r.width > 8 && r.height > 8 && cs.display !== "none" && cs.visibility !== "hidden"; });
	const rivalAlive = () => (window.yearlyRewindBeat && Date.now() - window.yearlyRewindBeat < 20000) || rivalVisible();
	let uiNodes = null;
	function uiFind(selector) { return uiNodes?.box.querySelector(selector) || null; }
	function uiFindAll(selector) { return uiNodes ? [...uiNodes.box.querySelectorAll(selector)] : []; }
	const SOURCE = /\/extensions\/yearly-rewind\.js/i.test(yearlyRewind.src || (document.currentScript && document.currentScript.src) || "") ? "manual" : "marketplace";
	const myCopy = { version: VERSION, build: BUILD, source: SOURCE };
	window.yearlyRewindCopies = [...(window.yearlyRewindCopies || []), myCopy];
	if (window.YearlyRewind) {
		window.yearlyRewindOther = true;
		const first = window.YearlyRewind;
		const rank = (source) => (source === "manual" ? 0 : 1);
		const sameVersion = String(first.version || "") === VERSION;
		const firstBuild = Number(first.build || 0);
		const firstIsNewer = (first.version && isNewerVersion(String(first.version), VERSION)) || (sameVersion && firstBuild > BUILD);
		const sameBuild = sameVersion && firstBuild === BUILD;
		if (!window.yearlyRewindForce && (firstIsNewer || (sameBuild && rank(first.source) >= rank(SOURCE)))) {
			setTimeout(() => { if (!rivalAlive() && !window.yearlyRewindForce) { window.yearlyRewindForce = true; yearlyRewind(); } }, 20000);
			return;
		}
		first.suspend?.();
		window.yearlyRewindTakeover = "owner";
	}
	const rankOf = (source) => (source === "manual" ? 0 : 1);
	const claim = { version: VERSION, build: BUILD, source: SOURCE, denied: false, replaced: false };
	document.dispatchEvent(new CustomEvent("yearly-rewind:claim", { detail: claim }));
	if (claim.denied && !window.yearlyRewindForce) return;
	if (claim.replaced) window.yearlyRewindTakeover = "owner";
	const onClaim = (e) => {
		const d = e.detail;
		if (!d || suspended || d === claim) return;
		const same = String(d.version) === VERSION, theirs = Number(d.build || 0);
		const mineWins = isNewerVersion(VERSION, String(d.version)) || (same && (BUILD > theirs || (BUILD === theirs && rankOf(SOURCE) >= rankOf(d.source))));
		if (mineWins) { d.denied = true; return; }
		d.replaced = true;
		suspendSelf();
	};
	document.addEventListener("yearly-rewind:claim", onClaim);
	const handOff = (run) => {
		document.removeEventListener("yearly-rewind:claim", onClaim);
		window.yearlyRewindCopies = (window.yearlyRewindCopies || []).filter((c) => c !== myCopy);
		try { run(); return true; }
		catch (e) {
			document.addEventListener("yearly-rewind:claim", onClaim);
			window.yearlyRewindCopies = [...(window.yearlyRewindCopies || []), myCopy];
			throw e;
		}
	};
	function suspendSelf() {
		if (suspended) return;
		suspended = true;
		try { window.yearlyRewindMenu?.deregister?.(); window.yearlyRewindMenu = null; } catch {}
		stopEngine?.();
		try { if (ownTop) { ownTop.deleteButton?.(); ownTop.element?.remove(); } } catch {}
		uiFindAll(".yr-overlay, .yr-hit").forEach((o) => o.remove());
		if (!watching) watching = setInterval(() => {
			if (!suspended || !ownApi || rivalAlive()) return;
			clearInterval(watching); watching = 0;
			suspended = false;
			window.YearlyRewind = ownApi;
			window.yearlyRewindBeat = Date.now();
			startEngine();
			addButton();
		}, 10000);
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
	const REDDIT_URL = "https://www.reddit.com/r/spicetify/s/reLvVUvcmz";
	const REPO_URL = "https://github.com/apolololo/spotify-wrapped-pc";
	const RAW_URL = "https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/";
	const RELEASE = {
		version: VERSION,
		changelog: {
			en: ["New Soft menu style, a section about my other extensions, and clearer backup reminders"],
			fr: ["Nouveau style de menu Doux, une section sur mes autres extensions et des rappels de sauvegarde plus clairs"],
		},
	};

	const APP_KEY = "yearly-rewind:app";
	const releaseUrl = () => RAW_URL + "yearly-rewind.js";
	const mirrorUrl = () => "https://cdn.jsdelivr.net/gh/apolololo/spotify-wrapped-pc@main/yearly-rewind.js";
	const hasVersion = (code, v) => new RegExp(`^// VERSION: ${String(v).replace(/\./g, "\\.")}\\s*$`, "m").test(code);

	const STATUS_KEY = "yearly-rewind:status", BOOT_KEY = "yearly-rewind:boot", BAD_KEY = "yearly-rewind:bad", SWITCH_KEY = "yearly-rewind:switch";
	const NOTICE_CODES = ["update", "fixed", "stay", "rollback", "maintenance"];
	const okVersion = (v) => /^\d+\.\d+\.\d+$/.test(String(v || ""));
	const tagUrl = (v) => `https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/v${v}/yearly-rewind.js`;
	const tagMirror = (v) => `https://cdn.jsdelivr.net/gh/apolololo/spotify-wrapped-pc@v${v}/yearly-rewind.js`;
	const readJson = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
	function cleanStatus(raw) {
		if (!raw || typeof raw !== "object") return null;
		const stable = okVersion(raw.stable) ? raw.stable : "";
		const blocked = Array.isArray(raw.blocked) ? raw.blocked.filter(okVersion).slice(0, 30) : [];
		const n = raw.notice && typeof raw.notice === "object" ? raw.notice : null;
		const notice = n && NOTICE_CODES.includes(n.code) && Number.isFinite(Number(n.id)) ? {
			id: Number(n.id),
			code: n.code,
			version: okVersion(n.version) ? n.version : "",
			bad: okVersion(n.bad) ? n.bad : "",
			show: ["banner", "toast"].includes(n.show) ? n.show : "both",
			sticky: n.sticky === true,
			until: /^\d{4}-\d{2}-\d{2}$/.test(String(n.until || "")) ? n.until : "",
			below: okVersion(n.below) ? n.below : "",
		} : null;
		const stats = /^https:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(String(raw.stats || "")) ? String(raw.stats).replace(/\/$/, "") : "";
		return { stable, blocked, auto: raw.auto !== false, stats, notice };
	}
	const savedStatus = () => cleanStatus(readJson(STATUS_KEY)?.status);
	const badLocal = () => { const b = readJson(BAD_KEY); return b && okVersion(b.version) && Date.now() - Number(b.at || 0) < 6 * 3600000 ? b : null; };

	setTimeout(() => refreshStatus().catch(() => {}), 2500);
	setInterval(() => refreshStatus().catch(() => {}), 4 * 3600000);

	let accepted = readJson(APP_KEY);
	const known = savedStatus();
	if (accepted?.pinned && accepted.version !== VERSION && !(known && known.auto && known.blocked.includes(VERSION) && known.stable === accepted.version && !known.blocked.includes(accepted.version) && isNewerVersion(VERSION, accepted.version))) {
		try { localStorage.removeItem(APP_KEY); } catch {}
		accepted = null;
	}
	if (accepted?.version && (accepted.pinned || !isNewer(VERSION, accepted.version)) && (accepted.code || isNewer(accepted.version, VERSION)) && window.yearlyRewindSkip !== accepted.version) {
		const boot = readJson(BOOT_KEY);
		const tries = boot?.v === accepted.version ? Number(boot.n || 0) + 1 : 1;
		if (tries > 3) {
			try { localStorage.removeItem(APP_KEY); localStorage.removeItem(BOOT_KEY); localStorage.setItem(BAD_KEY, JSON.stringify({ version: accepted.version, at: Date.now() })); } catch {}
			accepted = null;
		} else {
			try { localStorage.setItem(BOOT_KEY, JSON.stringify({ v: accepted.version, n: tries })); } catch {}
			setTimeout(() => { if (window.YearlyRewind) { try { localStorage.removeItem(BOOT_KEY); } catch {} } }, 9000);
		}
	}
	if (accepted?.version && (accepted.pinned || !isNewer(VERSION, accepted.version)) && (accepted.code || isNewer(accepted.version, VERSION)) && window.yearlyRewindSkip !== accepted.version) {
		window.yearlyRewindSkip = accepted.version;
		if (accepted.code) {
			try { return void handOff(() => new Function(accepted.code)()); }
			catch (e) {
				if (!(e instanceof EvalError)) log.warn("[Rewind] saved update ignored", e);
				else return handOff(() => loadRelease(accepted.version));
			}
		} else return handOff(() => loadRelease(accepted.version));
	}

	function loadRelease(v) {
		const script = document.createElement("script");
		script.src = mirrorUrl();
		script.onerror = () => { script.remove(); yearlyRewind(); };
		document.head.append(script);
	}

	const remoteCode = () => fetchText(releaseUrl()).catch(() => fetchText(mirrorUrl()));

	async function codeFor(v) {
		for (const url of [releaseUrl(), tagUrl(v), tagMirror(v), mirrorUrl()]) {
			try { const code = await fetchText(url); if (hasVersion(code, v)) return code; } catch {}
		}
		throw new Error("Version unavailable");
	}

	async function installRelease(v) {
		if (!okVersion(v)) throw new Error("Invalid version");
		const code = await codeFor(v);
		new Function(code);
		const record = { version: v, code, pinned: isNewerVersion(VERSION, v) };
		try { localStorage.setItem(APP_KEY, JSON.stringify(record)); }
		catch { localStorage.setItem(APP_KEY, JSON.stringify({ version: v, pinned: record.pinned })); }
	}

	async function refreshStatus() {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 9000);
		let raw;
		try {
			const res = await fetch(`${RAW_URL}status.json?time=${Math.floor(Date.now() / 300000)}`, { cache: "no-store", signal: controller.signal });
			if (!res.ok) return;
			raw = await res.json();
		} catch { return; } finally { clearTimeout(timer); }
		const status = cleanStatus(raw);
		if (!status) return;
		try { localStorage.setItem(STATUS_KEY, JSON.stringify({ at: Date.now(), status })); } catch {}
		document.dispatchEvent(new Event("yearly-rewind:status"));
		const held = readJson(APP_KEY);
		if (held?.pinned && held.version !== status.stable && held.version !== VERSION) { try { localStorage.removeItem(APP_KEY); } catch {} }
		if (held?.pinned && held.version === status.stable) return;
		if (!status.auto || !status.blocked.includes(VERSION) || !status.stable || status.stable === VERSION || status.blocked.includes(status.stable)) return;
		const last = readJson(SWITCH_KEY);
		if (last && last.v === status.stable && Date.now() - Number(last.at || 0) < 1800000) return;
		try {
			await installRelease(status.stable);
			localStorage.setItem(SWITCH_KEY, JSON.stringify({ v: status.stable, at: Date.now(), from: VERSION }));
			window.location.reload();
		} catch (e) { log.warn("[Rewind] safety switch failed", e); }
	}
	const LANGS = [["fr", "Français"], ["en", "English"], ["es", "Español"], ["pt", "Português (Brasil)"], ["de", "Deutsch"], ["hi", "हिन्दी"]];
	const LOCALES = { fr: "fr-FR", en: "en-US", es: "es-ES", pt: "pt-BR", de: "de-DE", hi: "hi-IN" };
	const I18N = {"es":{"<your name>":"<tu nombre>","Night owl":"Noctámbulo","Your music comes alive after dark.":"Tu música cobra vida cuando cae la noche.","Early bird":"Madrugador","Your mornings have a soundtrack.":"Tus mañanas tienen banda sonora.","Loyal fan":"Fan fiel","When you love, you really love.":"Cuando quieres, quieres de verdad.","Explorer":"Explorador","Always chasing the next sound.":"Siempre a la caza del siguiente sonido.","All-rounder":"Todoterreno","A bit of everything, any time.":"Un poco de todo, a cualquier hora.","Your music comes alive while everyone sleeps.":"Tu música cobra vida mientras todos duermen.","Your mornings always had a soundtrack.":"Tus mañanas siempre tuvieron banda sonora.","Repeat king":"Rey del repeat","A great song deserves ten listens.":"Una gran canción merece diez vueltas.","A bit of everything, at any hour.":"Un poco de todo, a cualquier hora.","Midnight metro":"Metro de medianoche","Late-night listening, headphones on, nobody around.":"Escucha nocturna, auriculares puestos y nadie alrededor.","First coffee":"Primer café","You start the day with a soundtrack.":"Empiezas el día con banda sonora.","Morning desk":"Escritorio matutino","Music keeps you company while you get things done.":"La música te hace compañía mientras sacas el trabajo adelante.","Country road":"Carretera secundaria","Long listens with the windows down.":"Largas escuchas con las ventanillas bajadas.","Evening lounge":"Salón nocturno","In the evening, you set the mood.":"Por la noche, tú pones el ambiente.","Starry rooftop":"Azotea bajo las estrellas","Late evening is where your best listening happens.":"Al final de la tarde-noche es cuando mejor escuchas.","Love":"Amor","Heartbreak":"Desamor","Freedom":"Libertad","Probably in love":"Quizá enamorado/a","Lots of tender songs: your heart seems in good company.":"Muchas canciones tiernas: tu corazón parece bien acompañado.","Healing heart":"Corazón en reparación","Songs for hard moments: you are sorting through your feelings.":"Canciones para momentos difíciles: estás poniendo en orden tus sentimientos.","Happily single":"Soltero/a y feliz","You listen to freedom, parties and yourself.":"Escuchas libertad, fiesta y a ti mismo/a.","Your year in music":"Tu año en música","From {0} until now":"Del {0} hasta hoy","Since {0}":"Desde el {0}","Scroll to begin":"Desliza para empezar","Your first song of {0}":"Tu primera canción de {0}","Your year in numbers":"Tu año en cifras","plays started":"reproducciones iniciadas","days":"días","songs":"canciones","artists":"artistas","Now, let's count the minutes.":"Ahora toca contar los minutos.","Your listening age":"Tu edad musical","Your ears are {0}: the music of {1} keeps you company the most.":"Tus oídos tienen {0} años: la música de {1} es la que más te acompaña.","A fun estimate based on the release years of your favourite songs.":"Una estimación divertida basada en los años de lanzamiento de tus canciones favoritas.","oldest":"la más antigua","newest":"la más reciente","Your favourite genres":"Tus géneros favoritos","You listened to {0} artists":"Has escuchado {0} artistas","{0} of them are new this year. Your top five are hiding just below.":"{0} de ellos son nuevos este año. Tus cinco favoritos te esperan justo debajo.","Your top five are hiding just below.":"Tus cinco favoritos te esperan justo debajo.","Guess: who is your #1 artist?":"Adivina: ¿quién es tu artista n.º 1?","It's {0}, with {1} minutes.":"Es {0}, con {1} minutos.","Guess: what is your #1 song?":"Adivina: ¿cuál es tu canción n.º 1?","Yes: {0}, played {1} times.":"Sí: {0}, escuchada {1} veces.","Your #1 song":"Tu canción n.º 1","plays · {0} min · since {1}":"reproducciones · {0} min · desde el {1}","Your top songs":"Tus canciones más escuchadas","Tap a song to listen":"Toca una canción para escucharla","Your albums":"Tus álbumes","On repeat":"En bucle","On {0}, you played {1} by {2} {3} times in a single day.":"El {0}, pusiste {1} de {2} {3} veces en un solo día.","Your music space":"Tu rincón musical","Favourite hour: {0}":"Hora favorita: {0}","Favourite day: {0}":"Día favorito: {0}","Your music status":"Tu perfil musical","variety":"variedad","loyalty":"fidelidad","Time machine":"Máquina del tiempo","listening time":"tiempo de escucha","Based on the data recorded for {0}.":"Según los datos registrados de {0}.","Your heart in music":"Tu corazón en música","Just for fun: based on titles and genres.":"Solo por diversión: según títulos y géneros.","music":"música","audiobooks":"audiolibros","Music, podcasts and audiobooks":"Música, pódcast y audiolibros","Your year was not only music":"Tu año no fue solo música","Your year: music, only music":"Tu año: música, solo música","0 min":"0 min","Only music counts in the rest of your Rewind.":"En el resto de tu Rewind solo cuenta la música.","Podcasts and audiobooks did not get a visit from you this year.":"Los pódcast y los audiolibros no recibieron tu visita este año.","No podcasts this year":"Ningún pódcast este año","Not your thing? No worries, the music talks enough.":"¿No es lo tuyo? Sin problema, la música habla por sí sola.","You keep voices for the choruses.":"Las voces las reservas para los estribillos.","Quiet on the chatter, loud on the playlists.":"Poca charla, muchas playlists.","No audiobooks this year":"Ningún audiolibro este año","Books can wait, songs cannot.":"Los libros pueden esperar, las canciones no.","No chapters, only choruses.":"Sin capítulos, solo estribillos.","Maybe next year? Or not, that is fine too.":"¿Quizá el año que viene? O no, también está bien.","Your podcasts":"Tus pódcast","podcasts":"pódcast","Your audiobooks":"Tus audiolibros","Only {0} min this year.":"Solo {0} min este año.","No pressure, listen the way you like.":"Sin presión, escucha como más te guste.","{0} minutes on your #1 {1}":"{0} minutos en tu {1} n.º 1","{0} minutes in total":"{0} minutos en total","A quick game":"Un juego rápido","Previous":"Anterior","Next":"Siguiente","YOUR ARTIST #{0}":"TU ARTISTA N.º {0}","of your time":"de tu tiempo","first listen":"primera escucha","songs played":"canciones reproducidas","plays":"reproducciones","Favourite song":"Canción favorita","Your top artists":"Tus artistas más escuchados","Tap a card to flip it":"Toca una tarjeta para darle la vuelta","Your music calendar":"Tu calendario musical","The darker the square, the more you listened":"Cuanto más oscuro el cuadrado, más escuchaste","days in a row":"días seguidos","non-stop":"sin parar","best day":"mejor día","best month":"mejor mes","in hours":"en horas","full days":"días completos","per listening day":"por día de escucha","That was your {0}.":"Así fue tu {0}.","Just the beginning: more to come!":"Solo el principio: ¡queda mucho más!","Your listening time":"Tu tiempo de escucha","Your {0}":"Tu {0}","minutes":"minutos","Artists":"Artistas","Songs":"Canciones","Genre":"Género","Album":"Álbum","Your favourites":"Tus favoritos","Artist":"Artista","Song":"Canción","You, musically":"Tú, musicalmente","listening age":"edad musical","{0} years":"{0} años","music status":"perfil musical","music space":"rincón musical","best streak":"mejor racha","{0} day{1}":"{0} día{1}","Replay":"Repetir","Creating the image…":"Creando la imagen…","Download my image":"Descargar mi imagen","Your summary":"Tu resumen","Close":"Cerrar","Download this story":"Descargar esta historia","Story saved to your downloads ✔":"Historia guardada en tus descargas ✔","The image could not be created, please try again in a moment.":"No se pudo crear la imagen, inténtalo de nuevo en un momento.","listening age {0}":"edad musical {0}","#1 artist":"Artista n.º 1","Total listening this year":"Tiempo total de escucha este año","{0} h in total":"{0} h en total","{0} min per listening day":"{0} min por día de escucha","Best day":"Mejor día","Days with music":"Días con música","Days in a row (record)":"Días seguidos (récord)","Favourite hour":"Hora favorita","Favourite day":"Día favorito","Best month":"Mejor mes","Top artists":"Artistas top","Top songs":"Canciones top","#1 album":"Álbum n.º 1","by":"por","Image saved to your downloads ✔":"Imagen guardada en tus descargas ✔","No listening yet for {0}":"Aún no hay escuchas en {0}","Yearly Rewind counts what you play from the moment it is installed on your desktop Spotify. Play a few songs and come back, or import your Spotify history to bring back past years.":"Yearly Rewind cuenta lo que reproduces desde que se instala en tu Spotify de escritorio. Escucha unas canciones y vuelve, o importa tu historial de Spotify para recuperar años anteriores.","There is no mobile version: Spicetify only works on computers.":"No hay versión móvil: Spicetify solo funciona en ordenadores.","Import my history":"Importar mi historial","(no error recorded)":"(ningún error registrado)","Your Rewind could not start":"Tu Rewind no pudo iniciarse","Here is what happened. Nothing is sent by itself: copy the text or open the report, it will already be filled in.":"Esto es lo que pasó. No se envía nada solo: copia el texto o abre el reporte, ya estará rellenado.","Report this problem":"Reportar este problema","Log copied ✔":"Registro copiado ✔","Copy":"Copiar","Reading your history…":"Leyendo tu historial…","Preparing your Rewind":"Preparando tu Rewind","Up to a minute the first time":"Hasta un minuto la primera vez","Cancel":"Cancelar","Loading covers and artists…":"Cargando portadas y artistas…","Analysing your genres…":"Analizando tus géneros…","Analysing your genres… {0}/{1}":"Analizando tus géneros… {0}/{1}","No backup folder yet: your data only lives inside Spotify.":"Aún no hay carpeta de copia: tus datos solo viven dentro de Spotify.","Spotify is no longer allowed to write to your backup folder.":"Spotify ya no tiene permiso para escribir en tu carpeta de copia.","The backup folder is not reachable (moved, renamed or protected).":"No se puede acceder a la carpeta de copia (movida, renombrada o protegida).","Could not copy: select the command by hand.":"No se pudo copiar: selecciona el comando a mano.","Command copied ✔":"Comando copiado ✔","The “Allow” window no longer shows?":"¿Ya no aparece la ventana «Permitir»?","Spotify may block it after several refusals or dismissals. To reset it:":"Spotify puede bloquearla tras varios rechazos o cierres. Para restablecerla:","Copy the command below":"Copia el comando de abajo","Press the Windows key, type PowerShell and open it":"Pulsa la tecla Windows, escribe PowerShell y ábrelo","Open a terminal":"Abre una terminal","Paste with Ctrl+V, then press Enter":"Pega con Ctrl+V y pulsa Intro","Copy the command":"Copia el comando","Spotify closes and reopens by itself. Your history is not touched.":"Spotify se cierra y se vuelve a abrir solo. Tu historial no se toca.","Could not open the folder.":"No se pudo abrir la carpeta.","Opens File Explorer in this folder (close it with Cancel)":"Abre el Explorador de archivos en esta carpeta (ciérralo con Cancelar)","Open":"Abrir","Could not use this folder. Try again or pick another one.":"No se pudo usar esta carpeta. Inténtalo de nuevo o elige otra.","The permission window did not show. Choose your folder again.":"La ventana de permiso no apareció. Elige tu carpeta de nuevo.","No permission received (window closed, clicked elsewhere or refused). You can try again.":"No se recibió permiso (ventana cerrada, clic fuera o rechazado). Puedes intentarlo otra vez.","1 · Folder":"1 · Carpeta","2 · Permission":"2 · Permiso","Your data will go here":"Tus datos irán aquí","Default folder":"Carpeta predeterminada","Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open.":"Haz clic en «Permitir acceso» y luego en «Permitir en cada visita» (o «Permitir») en la ventana pequeña. No hagas clic en otro sitio mientras esté abierta.","File Explorer opens on Documents. Keep Documents or pick any folder you like: a YearlyRewind folder is created inside.":"El Explorador de archivos se abre en Documentos. Quédate con Documentos o elige la carpeta que quieras: dentro se crea una carpeta YearlyRewind.","Choose the folder":"Elegir la carpeta","Choose my folder again":"Elegir mi carpeta otra vez","Try again":"Reintentar","Allow access":"Permitir acceso","Change folder":"Cambiar carpeta","Window not showing? Repair":"¿No aparece la ventana? Reparar","Trouble with the permission?":"¿Problemas con el permiso?","Delete the old folder":"Eliminar la carpeta antigua","Deleting…":"Eliminando…","{0} file(s) deleted from the old folder":"{0} archivo(s) eliminado(s) de la carpeta antigua","Could not delete: permission refused.":"No se pudo eliminar: permiso denegado.","Previous backup folder":"Carpeta de copia anterior","Everything was copied to the new folder. What should happen to the files in the old one?":"Todo se copió a la carpeta nueva. ¿Qué hacemos con los archivos de la antigua?","Old folder":"Carpeta antigua","Keep them (copy)":"Conservarlos (copiar)","Backup folder":"Carpeta de copia","Permission needed":"Permiso necesario","Later":"Más tarde","Automatic backup is on ✔":"La copia automática está activada ✔"," · {0} plays recovered":" · {0} reproducciones recuperadas","Backup paused: open Yearly Rewind, “My data”, then “Allow access”.":"Copia en pausa: abre Yearly Rewind, «Mis datos», y luego «Permitir acceso».","Welcome to Yearly Rewind":"Te damos la bienvenida a Yearly Rewind","Choose your language":"Elige tu idioma","Continue":"Continuar","Automatic backup is working.":"La copia automática funciona.","This Spotify version cannot write to a folder. Remember to use manual backup.":"Esta versión de Spotify no puede escribir en una carpeta. Recuerda usar la copia manual.","Your data is here":"Tus datos están aquí","Your listening is continuously saved to a folder on your PC.":"Tus escuchas se guardan continuamente en una carpeta de tu PC.","Back up your data":"Haz una copia de tus datos","You're all set":"Todo listo","Your listening is being tracked. Open the menu with the bar icon at the top of Spotify.":"Se está registrando tu escucha. Abre el menú con el icono de barras en la parte superior de Spotify.","Automatic backup is not on yet.":"La copia automática todavía no está activada.","Finish":"Terminar","What's new":"Novedades","Bug fixes":"Correcciones","The update failed, your current version is kept.":"La actualización falló, se conserva tu versión actual.","A new update is available":"Hay una actualización disponible","Version {0}: code update":"Versión {0}: actualización de código","Small improvements and fixes.":"Pequeñas mejoras y correcciones.","Nothing is installed without your consent.":"No se instala nada sin tu consentimiento.","Update":"Actualizar","Installing…":"Instalando…","Updated to version {0}":"Actualizado a la versión {0}","Yearly Rewind: remember to back up your data (My data).":"Yearly Rewind: recuerda hacer una copia de tus datos (Mis datos).","Tracking":"Seguimiento","Paused":"En pausa"," · counted ✓":" · contada ✓","Waiting for a song":"Esperando una canción","last listen":"última escucha","{0} s ago":"hace {0} s","{0} min ago":"hace {0} min","Backup on":"Copia activada","Backup paused: click to fix":"Copia en pausa: haz clic para arreglarlo","Backup off":"Copia desactivada","next in {0} s":"próxima en {0} s","saving…":"guardando…","next one at your next listen":"la próxima en tu siguiente escucha","Last: ":"Última: ","No backup yet":"Aún no hay copia","Automatic backup":"Copia automática","Stopped while the extension is turned off":"Detenida mientras la extensión está apagada","Change":"Cambiar","Not available in this Spotify version: use manual backup":"No disponible en esta versión de Spotify: usa la copia manual","Could not open this folder. Try another one.":"No se pudo abrir esta carpeta. Prueba con otra.","Searching…":"Buscando…","No backup found: this folder is very large, pick a more precise one.":"No se encontró ninguna copia: esta carpeta es muy grande, elige una más concreta.","No backup found in this folder or its subfolders.":"No se encontró ninguna copia en esta carpeta ni en sus subcarpetas.","{0} file(s) found · {1} plays added or completed":"{0} archivo(s) encontrado(s) · {1} reproducciones añadidas o completadas","Could not read this folder.":"No se pudo leer esta carpeta.","Automatic backup (continuous)":"Copia automática (continua)","Last write: ":"Última escritura: ","In Documents by default, or any folder you like":"En Documentos por defecto, o en la carpeta que prefieras","Turn on":"Activar","Location":"Ubicación","Permission trouble?":"¿Problemas con el permiso?","If the “Allow” window no longer shows":"Si la ventana «Permitir» ya no aparece","Repair":"Reparar","Merge another folder":"Combinar otra carpeta","Also searches subfolders, nothing is replaced":"También busca en subcarpetas, no se reemplaza nada","Choose":"Elegir","Update ({0})":"Actualizar ({0})","What's new in version {0}":"Novedades de la versión {0}","See what's new":"Ver novedades","New version {0} available":"Nueva versión {0} disponible","Update available":"Actualización disponible","✓ You're up to date (version {0})":"✓ Estás al día (versión {0})","Could not check right now, please try again later":"No se pudo comprobar ahora, inténtalo más tarde","Check":"Comprobar","Checking…":"Comprobando…","Updates":"Actualizaciones","Listening tracking":"Seguimiento de escucha","Yearly Rewind turned off":"Yearly Rewind desactivado","Yearly Rewind turned on ✔":"Yearly Rewind activado ✔","On: your listening is counted":"Activado: se cuenta tu escucha","Off: the extension is stopped, nothing is counted":"Desactivado: la extensión está parada, no se cuenta nada","Erase selection":"Borrar selección","{0} backup file(s) deleted":"{0} archivo(s) de copia eliminado(s)","Could not delete the files: permission refused.":"No se pudieron eliminar los archivos: permiso denegado.","Settings and cache erased":"Ajustes y caché borrados","Selection erased":"Selección borrada","The history of {0} plays will be removed from Spotify.":"El historial de {0} reproducciones se eliminará de Spotify.","The backup files in the chosen folder will be deleted.":"Se eliminarán los archivos de copia de la carpeta elegida.","Settings and cache will be reset (language, linked folder, setup).":"Se restablecerán los ajustes y la caché (idioma, carpeta vinculada, configuración inicial)."," This cannot be undone.":" Esta acción no se puede deshacer.","What do you want to erase?":"¿Qué quieres borrar?","Listening history":"Historial de escucha","The plays stored inside Spotify":"Las reproducciones guardadas dentro de Spotify","Backup files":"Archivos de copia","The files in the current backup folder":"Los archivos de la carpeta de copia actual","Settings and cache":"Ajustes y caché","Language, linked folder, tracking choice, cached images":"Idioma, carpeta vinculada, opción de seguimiento, imágenes en caché","I understand":"Lo entiendo","Back up first":"Primero haz una copia","Yearly Rewind is turned off":"Yearly Rewind está apagado","No tracking, no backup, no background task. Your data is kept.":"Sin seguimiento, sin copia, sin tareas en segundo plano. Tus datos se conservan.","Turn back on":"Volver a activar","Keep hidden":"Mantener oculto","Show":"Mostrar","Click to show":"Clic para mostrar","Nothing yet":"Todavía nada","Year":"Año","▶ Play my Rewind":"▶ Ver mi Rewind","{0} is in progress: you can already watch your Rewind whenever you like. The final version will be ready on January 1, {1}.":"{0} está en curso: ya puedes ver tu Rewind cuando quieras. La versión final estará lista el 1 de enero de {1}.","{0} is over: your Rewind is complete.":"{0} ha terminado: tu Rewind está completo.","minutes listened":"minutos escuchados","Importing…":"Importando…","{0} plays imported":"{0} reproducciones importadas",", {0} unreadable file(s)":", {0} archivo(s) ilegible(s)","JSON files sent by Spotify":"Archivos JSON enviados por Spotify","Request my data":"Solicitar mis datos","Import":"Importar","Manual backup":"Copia manual","A file you can restore with Import":"Un archivo que puedes restaurar con Importar","Back up":"Hacer copia","File saved to your downloads ✔":"Archivo guardado en tus descargas ✔","Erase data":"Borrar datos","You choose what is removed":"Tú eliges qué se elimina","Erase…":"Borrar…","Windows (other)":"Windows (otro)","Linux (other)":"Linux (otro)","Menu":"Menú","My year":"Mi año","My data":"Mis datos","Settings":"Ajustes","Backup":"Copia","Other":"Otro","Every time":"Siempre","Sometimes":"A veces","Only once":"Solo una vez","Manual":"Manual","Not sure":"No estoy seguro/a","Write your message first.":"Escribe primero tu mensaje.","Message copied: paste it into the GitHub page ✔":"Mensaje copiado: pégalo en la página de GitHub ✔","Open on GitHub":"Abrir en GitHub"," · detected":" · detectado"," · optional":" · opcional","What you did, what you saw, what you expected.":"Qué hiciste, qué viste, qué esperabas.","What you would like to see, and why.":"Qué te gustaría ver, y por qué.","Detected: ":"Detectado: ","E.g. stories do not start":"P. ej.: las historias no arrancan","E.g. a story about my evening artists":"P. ej.: una historia sobre mis artistas de la noche","Report a bug":"Reportar un error","Suggest an idea":"Sugerir una idea","Fill it in, then open GitHub: everything is already organised for you.":"Rellénalo y abre GitHub: todo viene ya organizado.","Describe your idea, the rest is prepared for you.":"Describe tu idea, el resto lo preparamos nosotros.","Short title":"Título corto","Your message":"Tu mensaje","Where does it happen?":"¿Dónde ocurre?","Not specified":"Sin especificar","How often":"Con qué frecuencia","Your system":"Tu sistema","Extension install":"Instalación de la extensión","E.g. 1.2.60":"P. ej.: 1.2.60","E.g. 2.40.0":"P. ej.: 2.40.0","Console / errors":"Consola / errores"," · filled automatically, editable":" · se rellena solo, editable","Paste the console text here if you have it.":"Pega aquí el texto de la consola si lo tienes.","How to copy Spotify's console":"Cómo copiar la consola de Spotify","1. In a terminal, run: spicetify enable-devtools. 2. In Spotify, press {0}. 3. Open the Console tab, redo the action that fails, select the red lines, copy, and paste them above. Nothing is recorded continuously: only the last 40 extension errors are kept in memory.":"1. En una terminal, ejecuta: spicetify enable-devtools. 2. En Spotify, pulsa {0}. 3. Abre la pestaña Console, repite la acción que falla, selecciona las líneas rojas, cópialas y pégalas arriba. No se graba nada de forma continua: solo se guardan en memoria los últimos 40 errores de la extensión.","Extension {0}. Detected info is locked. If a version could not be read, type it if you know it, otherwise leave it empty.":"Extensión {0}. Los datos detectados están bloqueados. Si no se pudo leer una versión, escríbela si la conoces; si no, déjala vacía.","See the message that will be sent":"Ver el mensaje que se enviará","A free GitHub account is needed. On the GitHub page, paste a screenshot with Ctrl+V.":"Hace falta una cuenta gratuita de GitHub. En la página de GitHub, pega una captura de pantalla con Ctrl+V.","Copy the message":"Copiar el mensaje","Message copied ✔":"Mensaje copiado ✔","No GitHub account? ":"¿Sin cuenta de GitHub? ","Message me on X":"Escríbeme en X","Installed twice (same version). Fix in Settings":"Instalada dos veces (misma versión). Arréglalo en Ajustes","Open PowerShell: Windows key, type PowerShell, Enter. Paste with Ctrl+V, then Enter.":"Abre PowerShell: tecla Windows, escribe PowerShell, Intro. Pega con Ctrl+V y pulsa Intro.","Open Terminal: Cmd+Space, type Terminal, Enter. Paste with Cmd+V, then Enter.":"Abre Terminal: Cmd+Espacio, escribe Terminal, Intro. Pega con Cmd+V y pulsa Intro.","Open a terminal (often Ctrl+Alt+T). Paste with Ctrl+Shift+V, then Enter.":"Abre una terminal (a menudo Ctrl+Alt+T). Pega con Ctrl+Shift+V y pulsa Intro.","Two different versions are installed: v{0} (the newest) and v{1} (behind). Mixing them corrupts stats and backups.":"Hay dos versiones distintas instaladas: v{0} (la más reciente) y v{1} (la atrasada). Mezclarlas corrompe las estadísticas y las copias.","Both copies are v{0}: same version, but only one should stay.":"Las dos copias son v{0}: misma versión, pero solo debe quedar una.","The running copy is v{0}. The other copy's version could not be read.":"La copia en ejecución es v{0}. No se pudo leer la versión de la otra copia.","Keep Marketplace (recommended)":"Quedarme con Marketplace (recomendado)","Updates arrive by themselves. We only delete the manual copy.":"Las actualizaciones llegan solas. Solo borramos la copia manual.","Paste this command:":"Pega este comando:","Wait for Spotify to close and reopen by itself.":"Espera a que Spotify se cierre y se vuelva a abrir solo.","Delete the manual copy":"Borrar la copia manual","Do not: uninstall from Marketplace, or you will have nothing left.":"No hagas esto: desinstalar desde Marketplace, o no te quedará nada.","Keep the manual copy":"Quedarme con la copia manual","You manage updates yourself. We remove the Marketplace version, then put the latest file back.":"Tú gestionas las actualizaciones. Quitamos la versión de Marketplace y volvemos a poner el último archivo.","Open Marketplace, Installed extensions, then the bin on Yearly Rewind.":"Abre Marketplace, Extensiones instaladas, y pulsa la papelera en Yearly Rewind.","Paste this command: it replaces the old file with the latest version.":"Pega este comando: reemplaza el archivo antiguo por la última versión.","Install the latest manual version":"Instalar la última versión manual","Do not: keep both, or remove Marketplace without updating the file.":"No hagas esto: mantener las dos, o quitar Marketplace sin actualizar el archivo.","Keep Marketplace":"Quedarme con Marketplace","Yearly Rewind is installed twice":"Yearly Rewind está instalada dos veces","Choose which copy to keep before using the extension, or it will not work properly.":"Elige qué copia conservar antes de usar la extensión, o no funcionará bien.","If unsure, keep Marketplace.":"Si dudas, quédate con Marketplace.","Your history is never touched. Restart Spotify once the command is done: this screen disappears by itself.":"Tu historial nunca se toca. Reinicia Spotify cuando termine el comando: esta pantalla desaparece sola.","a terminal":"una terminal","Open PowerShell: press the Windows key, type PowerShell, then Enter. Paste the command with Ctrl+V (or right-click), then press Enter.":"Abre PowerShell: pulsa la tecla Windows, escribe PowerShell y Intro. Pega el comando con Ctrl+V (o clic derecho) y pulsa Intro.","Open Terminal: press Cmd+Space, type Terminal, then Enter. Paste the command with Cmd+V, then press Enter.":"Abre Terminal: pulsa Cmd+Espacio, escribe Terminal y Intro. Pega el comando con Cmd+V y pulsa Intro.","Open a terminal: often Ctrl+Alt+T. Paste the command with Ctrl+Shift+V, then press Enter.":"Abre una terminal: a menudo Ctrl+Alt+T. Pega el comando con Ctrl+Shift+V y pulsa Intro.","Spotify closes and reopens by itself at the end of a command. This is normal.":"Spotify se cierra y se vuelve a abrir solo al final del comando. Es normal.","Installed twice: fix recommended":"Instalada dos veces: se recomienda arreglarlo","Manual copy: uninstall (optional)":"Copia manual: desinstalar (opcional)","The extension is installed from the Marketplace AND as a manual file, in the same version. It works, but one copy is useless. Recommended: turn off or delete the manual copy (the Marketplace keeps the extension up to date). Your history is not touched.":"La extensión está instalada desde Marketplace Y como archivo manual, en la misma versión. Funciona, pero una de las copias sobra. Recomendado: desactivar o borrar la copia manual (Marketplace mantiene la extensión al día). Tu historial no se toca.","Optional: these commands are only for turning off or removing the extension. You do not need to do anything for it to work.":"Opcional: estos comandos solo sirven para desactivar o quitar la extensión. No tienes que hacer nada para que funcione.","Turn off the manual copy (the file stays)":"Desactivar la copia manual (el archivo se conserva)","Turn off (the file stays, you can turn it back on)":"Desactivar (el archivo se conserva, puedes volver a activarla)","Turn back on (after turning it off)":"Volver a activar (tras desactivarla)","Delete the manual copy for good":"Borrar la copia manual definitivamente","Remove for good (the file is deleted)":"Quitar definitivamente (se borra el archivo)","The extension file is in {0}.":"El archivo de la extensión está en {0}.","Language":"Idioma","Setup":"Configuración","Run the welcome steps again":"Repetir los pasos de bienvenida","Run again":"Repetir","Support the project":"Apoya el proyecto","Free and ad-free. If you enjoy it, a small coffee is appreciated.":"Gratis y sin anuncios. Si te gusta, un cafecito se agradece.","Buy me a coffee":"Invítame a un café","Developed by ":"Desarrollado por ","A form prepares a tidy message with your versions and system, to send on GitHub.":"Un formulario prepara un mensaje ordenado con tus versiones y tu sistema, para enviarlo en GitHub.","Loaded copies: ":"Copias cargadas: ","manual":"manual","Your {0} Rewind is ready 🎉":"Tu Rewind {0} está listo 🎉","{0} is over: see your year in music.":"{0} ha terminado: mira tu año en música.","Watch":"Ver","podcast":"pódcast","audiobook":"audiolibro","A first step":"Un primer paso","An hour of music":"Una hora de música","It's taking shape":"Va tomando forma","500 minutes, well done!":"¡500 minutos, bien hecho!","Past 1,000!":"¡Superaste los 1000!","Serious music lover":"Melómano de los de verdad","5,000 minutes, impressive":"5000 minutos, impresionante","10,000! Incredible":"¡10 000! Increíble","Your life has a soundtrack":"Tu vida tiene banda sonora","Magnificent":"Magnífico","50,000 minutes, off the charts":"50 000 minutos, fuera de serie","Over 50 days of music!":"¡Más de 50 días de música!","100,000: legendary":"100 000: legendario","Over 100 days of music!":"¡Más de 100 días de música!","Do you ever sleep?":"¿Tú duermes alguna vez?","You live inside the music":"Vives dentro de la música","One million. Eternal respect.":"Un millón. Respeto eterno.","h":"h","min":"min","Top albums":"Álbumes top","Installed twice: remove one copy":"Instalada dos veces: quita una copia","The extension still works: the newest copy runs and the older one steps aside (on equal versions, the Marketplace copy). Remove one copy to keep things simple.":"La extensión sigue funcionando: la copia más reciente se encarga y la antigua se aparta (con la misma versión, la de Marketplace). Quita una copia para simplificar.","Installed twice (Marketplace and manual). The update applies to both copies. To refresh the manual file itself, go to Settings.":"Instalada dos veces (Marketplace y manual). La actualización se aplica a ambas copias. Para actualizar también el archivo manual, ve a Ajustes.","Update both copies":"Actualizar las dos copias","Please update: the newer version brings fixes and improvements.":"Actualiza, por favor: la versión más reciente trae correcciones y mejoras.","The problem is fixed in the newer version. Please update.":"El problema está corregido en la versión más reciente. Actualiza, por favor.","This is the recommended version. A newer one has a known problem, nothing to do.":"Esta es la versión recomendada. Una más reciente tiene un problema conocido, no tienes que hacer nada.","This version has a known problem. Please switch to the recommended version until it is fixed.":"Esta versión tiene un problema conocido. Cambia a la versión recomendada mientras se arregla.","A problem is being fixed. Your data is safe, nothing to do on your side.":"Estamos arreglando un problema. Tus datos están a salvo, no tienes que hacer nada.","Switch to this version":"Cambiar a esta versión","Hide":"Ocultar","Switched to a previous version because of a known problem.":"Volviste a una versión anterior por un problema conocido.","Spotify may block it after several refusals. This command only resets that permission, nothing is deleted:":"Spotify puede bloquearlo tras varios rechazos. Este comando solo restablece ese permiso, no se borra nada:","No questions asked: Spotify closes and reopens by itself. Your history and your data folder are not touched.":"Sin preguntas: Spotify se cierra y se vuelve a abrir solo. Tu historial y tu carpeta de datos no se tocan.","Fill in the title and the message first.":"Rellena primero el título y el mensaje.","Fill in the title and the message first":"Rellena primero el título y el mensaje","A random code counts the users (version, system, language). Never a name or any listening.":"Un código aleatorio cuenta a los usuarios (versión, sistema, idioma). Nunca un nombre ni lo que escuchas.","Automatic: follows the light or dark look of Spotify, or of mcloud.":"Automático: sigue el aspecto claro u oscuro de Spotify, o el de mcloud.","Bronze rank":"Rango Bronce","Silver rank":"Rango Plata","Gold rank":"Rango Oro","Platinum rank":"Rango Platino","Diamond rank":"Rango Diamante","Master rank":"Rango Maestro","Legend rank":"Rango Leyenda","Eternal rank":"Rango Eterno","Show my stats":"Mostrar mis stats","Hide my stats":"Ocultar mis stats","Numbers will be blurred again":"Las cifras volverán a difuminarse","Show every number, each time you open the menu":"Mostrar todas las cifras cada vez que abras el menú","Share":"Compartir","{0} min · since {1}":"{0} min · desde el {1}","Show all your numbers?":"¿Mostrar todos tus números?","Every number will stay visible each time you open the menu. You may spoil part of your Rewind before watching it. Are you sure?":"Todos los números seguirán visibles cada vez que abras el menú. Podrías descubrir una parte de tu Rewind antes de verlo. ¿Seguro?","Show all":"Mostrar todo","Appearance":"Apariencia","Auto":"Auto","Automatic":"Automático","Automatic: the mcloud style applies only when the mcloud theme is installed.":"Automático: el estilo mcloud solo se aplica cuando el tema mcloud está instalado.","Choose a folder":"Elegir una carpeta","Dark":"Oscuro","Default":"Predeterminado","Light":"Claro","Light or dark mode":"Modo claro u oscuro","Loading the theme, a few seconds…":"Cargando el tema, unos segundos…","Menu style":"Estilo del menú","Modern":"Moderno","Open PowerShell (Windows) or a terminal (macOS, Linux)":"Abre PowerShell (Windows) o una terminal (macOS, Linux)","Ready":"Listo","Share this story":"Compartir esta story","Theme applied":"Tema aplicado","They are saved inside Spotify, but they can disappear if you reinstall or reset Spicetify or Spotify. Pick a folder inside your Documents folder to keep them safe.":"Se guardan dentro de Spotify, pero pueden desaparecer si reinstalas o restableces Spicetify o Spotify. Elige una carpeta dentro de Documentos para mantenerlos a salvo.","Version {0} is ready. Nothing is installed without your consent.":"La versión {0} está lista. No se instala nada sin tu consentimiento.","An update is ready. Nothing is installed without your consent.":"Hay una actualización lista. No se instala nada sin tu consentimiento.","View":"Ver","at your next listen":"en tu próxima escucha","in {0} s":"en {0} s","online":"en línea","users":"usuarios","Your data is not protected":"Tus datos no están protegidos","Also: {0}":"También: {0}","Big waves of listening, then calm.":"Grandes oleadas de escucha, y luego calma.","Daily regular":"Pilar del día a día","Marathoner":"Maratoniano","Most of your favourites come from {0}":"La mayoría de tus favoritos son de {0}","Music takes over when the week stops.":"La música toma el control cuando acaba la semana.","Retro soul":"Alma retro","Sun chaser":"Cazador de sol","Trend chaser":"Cazador de novedades","Wave listener":"Oyente por oleadas","Weekend spirit":"Espíritu de fin de semana","You listened on {0} days out of {1}":"Has escuchado música {0} días de {1}","You mostly play what just came out.":"Sobre todo escuchas lo que acaba de salir.","You rarely let a day go by without music.":"Rara vez dejas pasar un día sin música.","Your #1 song has {0} plays, far above the rest":"Tu canción n.º 1 tiene {0} reproducciones, muy por encima del resto","Your 7 busiest days make {0} % of your listening":"Tus 7 días más intensos suman el {0} % de tus escuchas","Your favourites mostly came out around {0}":"Tus favoritas salieron sobre todo hacia {0}","Your heart stayed in another decade.":"Tu corazón se quedó en otra década.","Your listening sessions hardly ever stop.":"Tus sesiones de escucha casi nunca paran.","Your music follows the daylight.":"Tu música sigue la luz del día.","{0} % of your listening happens in the daytime":"El {0} % de tus escuchas ocurre de día","{0} % of your listening happens in the morning":"El {0} % de tus escuchas ocurre por la mañana","{0} % of your listening happens late at night":"El {0} % de tus escuchas ocurre de madrugada","{0} % of your listening happens on weekends":"El {0} % de tus escuchas ocurre en fin de semana","{0} % of your time went to {1}":"El {0} % de tu tiempo fue para {1}","{0} artists and no habit stands out":"{0} artistas y ningún hábito destaca","{0} different artists this year":"{0} artistas distintos este año","{0} new artists discovered this year":"{0} artistas nuevos descubiertos este año","or on Reddit":"o en Reddit","Spotify forgets the permission after a restart. Click “Allow access”, then “Allow on every visit” so it stays.":"Spotify olvida el permiso tras reiniciarse. Haz clic en «Permitir acceso» y luego en «Allow on every visit» para que se mantenga.","Backup paused":"Copia en pausa","Spotify forgot the permission. Allow access again so your plays keep being saved.":"Spotify olvidó el permiso. Vuelve a permitir el acceso para que tus reproducciones se sigan guardando.","Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open. After Spotify restarts you will be asked once more: choose “Allow on every visit”.":"Haz clic en «Permitir acceso» y luego en «Allow on every visit» (o «Allow») en la ventana pequeña. No hagas clic en otro sitio mientras esté abierta. Tras reiniciar Spotify se te pedirá una vez más: elige «Allow on every visit».","Without a backup folder, your data is kept only inside Spotify. If you reinstall or reset Spotify or Spicetify, it can be lost. Pick a folder in Documents to keep it safe.":"Sin carpeta de copia, tus datos solo se guardan dentro de Spotify. Si reinstalas o restableces Spotify o Spicetify, pueden perderse. Elige una carpeta en Documentos para conservarlos.","Soft":"Suave","My other extensions":"Mis otras extensiones","More Spicetify extensions from the same developer.":"Más extensiones de Spicetify del mismo desarrollador.","A mini-menu on Spotify's repeat button: your repeat is kept when you skip a song, with plays per song and auto-stop.":"Un minimenú en el botón de repetir de Spotify: tu repetición se mantiene al saltar una canción, con repeticiones por canción y parada automática.","Open the Marketplace and show justttapo's extensions":"Abrir el Marketplace y mostrar las extensiones de justttapo","Spotify forgot the permission for the backup folder. Click here to allow it again.":"Spotify olvidó el permiso de la carpeta de copia. Haz clic aquí para permitirlo de nuevo."},"pt":{"<your name>":"<seu nome>","Night owl":"Coruja noturna","Your music comes alive after dark.":"Sua música ganha vida depois que escurece.","Early bird":"Madrugador","Your mornings have a soundtrack.":"Suas manhãs têm trilha sonora.","Loyal fan":"Fã fiel","When you love, you really love.":"Quando você ama, ama de verdade.","Explorer":"Explorador","Always chasing the next sound.":"Sempre atrás do próximo som.","All-rounder":"Eclético","A bit of everything, any time.":"Um pouco de tudo, a qualquer hora.","Your music comes alive while everyone sleeps.":"Sua música ganha vida enquanto todo mundo dorme.","Your mornings always had a soundtrack.":"Suas manhãs sempre tiveram trilha sonora.","Repeat king":"Rei do repeat","A great song deserves ten listens.":"Uma ótima música merece dez voltas.","A bit of everything, at any hour.":"Um pouco de tudo, a qualquer hora.","Midnight metro":"Metrô da madrugada","Late-night listening, headphones on, nobody around.":"Som de madrugada, fone no ouvido e ninguém por perto.","First coffee":"Primeiro café","You start the day with a soundtrack.":"Você começa o dia com trilha sonora.","Morning desk":"Mesa de manhã","Music keeps you company while you get things done.":"A música te faz companhia enquanto você toca o dia.","Country road":"Estrada de terra","Long listens with the windows down.":"Escutas longas com as janelas abertas.","Evening lounge":"Sala à noite","In the evening, you set the mood.":"À noite, é você quem cria o clima.","Starry rooftop":"Terraço estrelado","Late evening is where your best listening happens.":"O fim de noite é quando você mais curte ouvir.","Love":"Amor","Heartbreak":"Dor de cotovelo","Freedom":"Liberdade","Probably in love":"Talvez apaixonado(a)","Lots of tender songs: your heart seems in good company.":"Muitas músicas românticas: seu coração parece estar em boa companhia.","Healing heart":"Coração em reconstrução","Songs for hard moments: you are sorting through your feelings.":"Músicas para fases difíceis: você está colocando os sentimentos em ordem.","Happily single":"Solteiro(a) e feliz","You listen to freedom, parties and yourself.":"Você ouve liberdade, festa e você mesmo(a).","Your year in music":"Seu ano em música","From {0} until now":"De {0} até agora","Since {0}":"Desde {0}","Scroll to begin":"Role para começar","Your first song of {0}":"Sua primeira música de {0}","Your year in numbers":"Seu ano em números","plays started":"reproduções iniciadas","days":"dias","songs":"músicas","artists":"artistas","Now, let's count the minutes.":"Agora vamos contar os minutos.","Your listening age":"Sua idade musical","Your ears are {0}: the music of {1} keeps you company the most.":"Seus ouvidos têm {0} anos: a música de {1} é a que mais te acompanha.","A fun estimate based on the release years of your favourite songs.":"Uma estimativa divertida, baseada no ano de lançamento das suas músicas favoritas.","oldest":"mais antiga","newest":"mais recente","Your favourite genres":"Seus gêneros favoritos","You listened to {0} artists":"Você ouviu {0} artistas","{0} of them are new this year. Your top five are hiding just below.":"{0} deles são novos este ano. Seus cinco favoritos estão logo abaixo.","Your top five are hiding just below.":"Seus cinco favoritos estão logo abaixo.","Guess: who is your #1 artist?":"Adivinhe: quem é o seu artista nº 1?","It's {0}, with {1} minutes.":"É {0}, com {1} minutos.","Guess: what is your #1 song?":"Adivinhe: qual é a sua música nº 1?","Yes: {0}, played {1} times.":"Isso: {0}, ouvida {1} vezes.","Your #1 song":"Sua música nº 1","plays · {0} min · since {1}":"reproduções · {0} min · desde {1}","Your top songs":"Suas músicas mais ouvidas","Tap a song to listen":"Toque numa música para ouvir","Your albums":"Seus álbuns","On repeat":"No repeat","On {0}, you played {1} by {2} {3} times in a single day.":"Em {0}, você ouviu {1} de {2} {3} vezes num único dia.","Your music space":"Seu cantinho musical","Favourite hour: {0}":"Hora favorita: {0}","Favourite day: {0}":"Dia favorito: {0}","Your music status":"Seu perfil musical","variety":"variedade","loyalty":"fidelidade","Time machine":"Máquina do tempo","listening time":"tempo de escuta","Based on the data recorded for {0}.":"Com base nos dados registrados de {0}.","Your heart in music":"Seu coração em música","Just for fun: based on titles and genres.":"Só de brincadeira: com base em títulos e gêneros.","music":"música","audiobooks":"audiolivros","Music, podcasts and audiobooks":"Música, podcasts e audiolivros","Your year was not only music":"Seu ano não foi só música","Your year: music, only music":"Seu ano: música, só música","0 min":"0 min","Only music counts in the rest of your Rewind.":"No resto do seu Rewind, só a música conta.","Podcasts and audiobooks did not get a visit from you this year.":"Podcasts e audiolivros não receberam sua visita este ano.","No podcasts this year":"Nenhum podcast este ano","Not your thing? No worries, the music talks enough.":"Não é a sua? Sem problema, a música fala por si.","You keep voices for the choruses.":"As vozes ficam reservadas para os refrões.","Quiet on the chatter, loud on the playlists.":"Pouca conversa, muita playlist.","No audiobooks this year":"Nenhum audiolivro este ano","Books can wait, songs cannot.":"Livro pode esperar, música não.","No chapters, only choruses.":"Sem capítulos, só refrões.","Maybe next year? Or not, that is fine too.":"Quem sabe ano que vem? Ou não, tudo bem também.","Your podcasts":"Seus podcasts","podcasts":"podcasts","Your audiobooks":"Seus audiolivros","Only {0} min this year.":"Só {0} min este ano.","No pressure, listen the way you like.":"Sem pressão, ouça do seu jeito.","{0} minutes on your #1 {1}":"{0} minutos no seu {1} nº 1","{0} minutes in total":"{0} minutos no total","A quick game":"Um joguinho rápido","Previous":"Anterior","Next":"Próximo","YOUR ARTIST #{0}":"SEU ARTISTA Nº {0}","of your time":"do seu tempo","first listen":"primeira vez","songs played":"músicas ouvidas","plays":"reproduções","Favourite song":"Música favorita","Your top artists":"Seus artistas mais ouvidos","Tap a card to flip it":"Toque num cartão para virar","Your music calendar":"Seu calendário musical","The darker the square, the more you listened":"Quanto mais escuro o quadrado, mais você ouviu","days in a row":"dias seguidos","non-stop":"sem parar","best day":"melhor dia","best month":"melhor mês","in hours":"em horas","full days":"dias inteiros","per listening day":"por dia de escuta","That was your {0}.":"Esse foi o seu {0}.","Just the beginning: more to come!":"Só o começo: vem mais por aí!","Your listening time":"Seu tempo de escuta","Your {0}":"Seu {0}","minutes":"minutos","Artists":"Artistas","Songs":"Músicas","Genre":"Gênero","Album":"Álbum","Your favourites":"Seus favoritos","Artist":"Artista","Song":"Música","You, musically":"Você, musicalmente","listening age":"idade musical","{0} years":"{0} anos","music status":"perfil musical","music space":"cantinho musical","best streak":"maior sequência","{0} day{1}":"{0} dia{1}","Replay":"Rever","Creating the image…":"Criando a imagem…","Download my image":"Baixar minha imagem","Your summary":"Seu resumo","Close":"Fechar","Download this story":"Baixar este story","Story saved to your downloads ✔":"Story salvo nos seus downloads ✔","The image could not be created, please try again in a moment.":"Não foi possível criar a imagem, tente de novo em instantes.","listening age {0}":"idade musical {0}","#1 artist":"Artista nº 1","Total listening this year":"Tempo total de escuta este ano","{0} h in total":"{0} h no total","{0} min per listening day":"{0} min por dia de escuta","Best day":"Melhor dia","Days with music":"Dias com música","Days in a row (record)":"Dias seguidos (recorde)","Favourite hour":"Hora favorita","Favourite day":"Dia favorito","Best month":"Melhor mês","Top artists":"Top artistas","Top songs":"Top músicas","#1 album":"Álbum nº 1","by":"por","Image saved to your downloads ✔":"Imagem salva nos seus downloads ✔","No listening yet for {0}":"Nenhuma escuta ainda em {0}","Yearly Rewind counts what you play from the moment it is installed on your desktop Spotify. Play a few songs and come back, or import your Spotify history to bring back past years.":"O Yearly Rewind conta o que você ouve a partir do momento em que é instalado no seu Spotify de computador. Ouça algumas músicas e volte, ou importe seu histórico do Spotify para recuperar anos anteriores.","There is no mobile version: Spicetify only works on computers.":"Não existe versão para celular: o Spicetify só funciona em computadores.","Import my history":"Importar meu histórico","(no error recorded)":"(nenhum erro registrado)","Your Rewind could not start":"Seu Rewind não pôde iniciar","Here is what happened. Nothing is sent by itself: copy the text or open the report, it will already be filled in.":"Veja o que aconteceu. Nada é enviado sozinho: copie o texto ou abra o relatório, ele já vai estar preenchido.","Report this problem":"Relatar este problema","Log copied ✔":"Registro copiado ✔","Copy":"Copiar","Reading your history…":"Lendo seu histórico…","Preparing your Rewind":"Preparando seu Rewind","Up to a minute the first time":"Até um minuto na primeira vez","Cancel":"Cancelar","Loading covers and artists…":"Carregando capas e artistas…","Analysing your genres…":"Analisando seus gêneros…","Analysing your genres… {0}/{1}":"Analisando seus gêneros… {0}/{1}","No backup folder yet: your data only lives inside Spotify.":"Ainda sem pasta de backup: seus dados só existem dentro do Spotify.","Spotify is no longer allowed to write to your backup folder.":"O Spotify não tem mais permissão para gravar na sua pasta de backup.","The backup folder is not reachable (moved, renamed or protected).":"Não foi possível acessar a pasta de backup (movida, renomeada ou protegida).","Could not copy: select the command by hand.":"Não foi possível copiar: selecione o comando manualmente.","Command copied ✔":"Comando copiado ✔","The “Allow” window no longer shows?":"A janela «Permitir» não aparece mais?","Spotify may block it after several refusals or dismissals. To reset it:":"O Spotify pode bloqueá-la depois de várias recusas ou fechamentos. Para redefinir:","Copy the command below":"Copie o comando abaixo","Press the Windows key, type PowerShell and open it":"Pressione a tecla Windows, digite PowerShell e abra","Open a terminal":"Abra um terminal","Paste with Ctrl+V, then press Enter":"Cole com Ctrl+V e aperte Enter","Copy the command":"Copie o comando","Spotify closes and reopens by itself. Your history is not touched.":"O Spotify fecha e abre sozinho. Seu histórico não é alterado.","Could not open the folder.":"Não foi possível abrir a pasta.","Opens File Explorer in this folder (close it with Cancel)":"Abre o Explorador de Arquivos nesta pasta (feche com Cancelar)","Open":"Abrir","Could not use this folder. Try again or pick another one.":"Não foi possível usar esta pasta. Tente de novo ou escolha outra.","The permission window did not show. Choose your folder again.":"A janela de permissão não apareceu. Escolha sua pasta de novo.","No permission received (window closed, clicked elsewhere or refused). You can try again.":"Nenhuma permissão recebida (janela fechada, clique fora ou recusa). Você pode tentar de novo.","1 · Folder":"1 · Pasta","2 · Permission":"2 · Permissão","Your data will go here":"Seus dados vão ficar aqui","Default folder":"Pasta padrão","Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open.":"Clique em «Permitir acesso» e depois em «Permitir em toda visita» (ou «Permitir») na janelinha. Não clique em outro lugar enquanto ela estiver aberta.","File Explorer opens on Documents. Keep Documents or pick any folder you like: a YearlyRewind folder is created inside.":"O Explorador de Arquivos abre em Documentos. Fique com Documentos ou escolha qualquer pasta: uma pasta YearlyRewind é criada dentro dela.","Choose the folder":"Escolher a pasta","Choose my folder again":"Escolher minha pasta de novo","Try again":"Tentar de novo","Allow access":"Permitir acesso","Change folder":"Trocar de pasta","Window not showing? Repair":"Janela não aparece? Reparar","Trouble with the permission?":"Problemas com a permissão?","Delete the old folder":"Excluir a pasta antiga","Deleting…":"Excluindo…","{0} file(s) deleted from the old folder":"{0} arquivo(s) excluído(s) da pasta antiga","Could not delete: permission refused.":"Não foi possível excluir: permissão negada.","Previous backup folder":"Pasta de backup anterior","Everything was copied to the new folder. What should happen to the files in the old one?":"Tudo foi copiado para a nova pasta. O que fazer com os arquivos da antiga?","Old folder":"Pasta antiga","Keep them (copy)":"Manter (copiar)","Backup folder":"Pasta de backup","Permission needed":"Permissão necessária","Later":"Depois","Automatic backup is on ✔":"Backup automático ativado ✔"," · {0} plays recovered":" · {0} reproduções recuperadas","Backup paused: open Yearly Rewind, “My data”, then “Allow access”.":"Backup pausado: abra o Yearly Rewind, «Meus dados» e depois «Permitir acesso».","Welcome to Yearly Rewind":"Boas-vindas ao Yearly Rewind","Choose your language":"Escolha seu idioma","Continue":"Continuar","Automatic backup is working.":"O backup automático está funcionando.","This Spotify version cannot write to a folder. Remember to use manual backup.":"Esta versão do Spotify não consegue gravar numa pasta. Lembre-se de usar o backup manual.","Your data is here":"Seus dados estão aqui","Your listening is continuously saved to a folder on your PC.":"Suas escutas são salvas continuamente numa pasta do seu PC.","Back up your data":"Faça backup dos seus dados","You're all set":"Tudo pronto","Your listening is being tracked. Open the menu with the bar icon at the top of Spotify.":"Suas escutas estão sendo registradas. Abra o menu pelo ícone de barras no topo do Spotify.","Automatic backup is not on yet.":"O backup automático ainda não está ativado.","Finish":"Concluir","What's new":"Novidades","Bug fixes":"Correções","The update failed, your current version is kept.":"A atualização falhou, sua versão atual foi mantida.","A new update is available":"Há uma nova atualização","Version {0}: code update":"Versão {0}: atualização de código","Small improvements and fixes.":"Pequenas melhorias e correções.","Nothing is installed without your consent.":"Nada é instalado sem o seu consentimento.","Update":"Atualizar","Installing…":"Instalando…","Updated to version {0}":"Atualizado para a versão {0}","Yearly Rewind: remember to back up your data (My data).":"Yearly Rewind: lembre-se de fazer backup dos seus dados (Meus dados).","Tracking":"Monitoramento","Paused":"Pausado"," · counted ✓":" · contada ✓","Waiting for a song":"Aguardando uma música","last listen":"última escuta","{0} s ago":"há {0} s","{0} min ago":"há {0} min","Backup on":"Backup ativo","Backup paused: click to fix":"Backup pausado: clique para resolver","Backup off":"Backup desativado","next in {0} s":"próximo em {0} s","saving…":"salvando…","next one at your next listen":"o próximo na sua próxima escuta","Last: ":"Último: ","No backup yet":"Ainda sem backup","Automatic backup":"Backup automático","Stopped while the extension is turned off":"Parado enquanto a extensão está desligada","Change":"Alterar","Not available in this Spotify version: use manual backup":"Indisponível nesta versão do Spotify: use o backup manual","Could not open this folder. Try another one.":"Não foi possível abrir esta pasta. Tente outra.","Searching…":"Procurando…","No backup found: this folder is very large, pick a more precise one.":"Nenhum backup encontrado: esta pasta é muito grande, escolha uma mais específica.","No backup found in this folder or its subfolders.":"Nenhum backup encontrado nesta pasta nem nas subpastas.","{0} file(s) found · {1} plays added or completed":"{0} arquivo(s) encontrado(s) · {1} reproduções adicionadas ou completadas","Could not read this folder.":"Não foi possível ler esta pasta.","Automatic backup (continuous)":"Backup automático (contínuo)","Last write: ":"Última gravação: ","In Documents by default, or any folder you like":"Em Documentos por padrão, ou em qualquer pasta que você quiser","Turn on":"Ativar","Location":"Local","Permission trouble?":"Problemas com a permissão?","If the “Allow” window no longer shows":"Se a janela «Permitir» não aparece mais","Repair":"Reparar","Merge another folder":"Mesclar outra pasta","Also searches subfolders, nothing is replaced":"Também procura nas subpastas, nada é substituído","Choose":"Escolher","Update ({0})":"Atualizar ({0})","What's new in version {0}":"Novidades da versão {0}","See what's new":"Ver novidades","New version {0} available":"Nova versão {0} disponível","Update available":"Atualização disponível","✓ You're up to date (version {0})":"✓ Você está em dia (versão {0})","Could not check right now, please try again later":"Não foi possível verificar agora, tente mais tarde","Check":"Verificar","Checking…":"Verificando…","Updates":"Atualizações","Listening tracking":"Monitoramento das escutas","Yearly Rewind turned off":"Yearly Rewind desligado","Yearly Rewind turned on ✔":"Yearly Rewind ligado ✔","On: your listening is counted":"Ligado: suas escutas são contadas","Off: the extension is stopped, nothing is counted":"Desligado: a extensão está parada, nada é contado","Erase selection":"Apagar seleção","{0} backup file(s) deleted":"{0} arquivo(s) de backup excluído(s)","Could not delete the files: permission refused.":"Não foi possível excluir os arquivos: permissão negada.","Settings and cache erased":"Configurações e cache apagados","Selection erased":"Seleção apagada","The history of {0} plays will be removed from Spotify.":"O histórico de {0} reproduções será removido do Spotify.","The backup files in the chosen folder will be deleted.":"Os arquivos de backup da pasta escolhida serão excluídos.","Settings and cache will be reset (language, linked folder, setup).":"As configurações e o cache serão redefinidos (idioma, pasta vinculada, configuração inicial)."," This cannot be undone.":" Isso não pode ser desfeito.","What do you want to erase?":"O que você quer apagar?","Listening history":"Histórico de escuta","The plays stored inside Spotify":"As reproduções guardadas dentro do Spotify","Backup files":"Arquivos de backup","The files in the current backup folder":"Os arquivos da pasta de backup atual","Settings and cache":"Configurações e cache","Language, linked folder, tracking choice, cached images":"Idioma, pasta vinculada, opção de monitoramento, imagens em cache","I understand":"Entendi","Back up first":"Fazer backup antes","Yearly Rewind is turned off":"O Yearly Rewind está desligado","No tracking, no backup, no background task. Your data is kept.":"Sem monitoramento, sem backup, sem tarefa em segundo plano. Seus dados são mantidos.","Turn back on":"Ligar de novo","Keep hidden":"Manter oculto","Show":"Mostrar","Click to show":"Clique para mostrar","Nothing yet":"Nada ainda","Year":"Ano","▶ Play my Rewind":"▶ Ver meu Rewind","{0} is in progress: you can already watch your Rewind whenever you like. The final version will be ready on January 1, {1}.":"{0} está em andamento: você já pode ver seu Rewind quando quiser. A versão final fica pronta em 1º de janeiro de {1}.","{0} is over: your Rewind is complete.":"{0} terminou: seu Rewind está completo.","minutes listened":"minutos ouvidos","Importing…":"Importando…","{0} plays imported":"{0} reproduções importadas",", {0} unreadable file(s)":", {0} arquivo(s) ilegível(is)","JSON files sent by Spotify":"Arquivos JSON enviados pelo Spotify","Request my data":"Solicitar meus dados","Import":"Importar","Manual backup":"Backup manual","A file you can restore with Import":"Um arquivo que você pode restaurar com Importar","Back up":"Fazer backup","File saved to your downloads ✔":"Arquivo salvo nos seus downloads ✔","Erase data":"Apagar dados","You choose what is removed":"Você escolhe o que será removido","Erase…":"Apagar…","Windows (other)":"Windows (outro)","Linux (other)":"Linux (outro)","Menu":"Menu","My year":"Meu ano","My data":"Meus dados","Settings":"Configurações","Backup":"Backup","Other":"Outro","Every time":"Sempre","Sometimes":"Às vezes","Only once":"Só uma vez","Manual":"Manual","Not sure":"Não tenho certeza","Write your message first.":"Escreva sua mensagem primeiro.","Message copied: paste it into the GitHub page ✔":"Mensagem copiada: cole na página do GitHub ✔","Open on GitHub":"Abrir no GitHub"," · detected":" · detectado"," · optional":" · opcional","What you did, what you saw, what you expected.":"O que você fez, o que viu, o que esperava.","What you would like to see, and why.":"O que você gostaria de ver, e por quê.","Detected: ":"Detectado: ","E.g. stories do not start":"Ex.: os stories não iniciam","E.g. a story about my evening artists":"Ex.: um story sobre meus artistas da noite","Report a bug":"Relatar um bug","Suggest an idea":"Sugerir uma ideia","Fill it in, then open GitHub: everything is already organised for you.":"Preencha e abra o GitHub: tudo já vai organizado.","Describe your idea, the rest is prepared for you.":"Descreva sua ideia, o resto a gente prepara.","Short title":"Título curto","Your message":"Sua mensagem","Where does it happen?":"Onde acontece?","Not specified":"Não especificado","How often":"Com que frequência","Your system":"Seu sistema","Extension install":"Instalação da extensão","E.g. 1.2.60":"Ex.: 1.2.60","E.g. 2.40.0":"Ex.: 2.40.0","Console / errors":"Console / erros"," · filled automatically, editable":" · preenchido automaticamente, editável","Paste the console text here if you have it.":"Cole aqui o texto do console, se tiver.","How to copy Spotify's console":"Como copiar o console do Spotify","1. In a terminal, run: spicetify enable-devtools. 2. In Spotify, press {0}. 3. Open the Console tab, redo the action that fails, select the red lines, copy, and paste them above. Nothing is recorded continuously: only the last 40 extension errors are kept in memory.":"1. Num terminal, rode: spicetify enable-devtools. 2. No Spotify, pressione {0}. 3. Abra a aba Console, refaça a ação que falha, selecione as linhas vermelhas, copie e cole acima. Nada é gravado continuamente: só os últimos 40 erros da extensão ficam na memória.","Extension {0}. Detected info is locked. If a version could not be read, type it if you know it, otherwise leave it empty.":"Extensão {0}. As informações detectadas ficam bloqueadas. Se uma versão não pôde ser lida, digite-a se souber; senão, deixe em branco.","See the message that will be sent":"Ver a mensagem que será enviada","A free GitHub account is needed. On the GitHub page, paste a screenshot with Ctrl+V.":"É preciso ter uma conta gratuita no GitHub. Na página do GitHub, cole uma captura de tela com Ctrl+V.","Copy the message":"Copiar a mensagem","Message copied ✔":"Mensagem copiada ✔","No GitHub account? ":"Sem conta no GitHub? ","Message me on X":"Me chame no X","Installed twice (same version). Fix in Settings":"Instalada duas vezes (mesma versão). Resolva em Configurações","Open PowerShell: Windows key, type PowerShell, Enter. Paste with Ctrl+V, then Enter.":"Abra o PowerShell: tecla Windows, digite PowerShell, Enter. Cole com Ctrl+V e aperte Enter.","Open Terminal: Cmd+Space, type Terminal, Enter. Paste with Cmd+V, then Enter.":"Abra o Terminal: Cmd+Espaço, digite Terminal, Enter. Cole com Cmd+V e aperte Enter.","Open a terminal (often Ctrl+Alt+T). Paste with Ctrl+Shift+V, then Enter.":"Abra um terminal (geralmente Ctrl+Alt+T). Cole com Ctrl+Shift+V e aperte Enter.","Two different versions are installed: v{0} (the newest) and v{1} (behind). Mixing them corrupts stats and backups.":"Há duas versões diferentes instaladas: v{0} (a mais nova) e v{1} (a desatualizada). Misturá-las corrompe estatísticas e backups.","Both copies are v{0}: same version, but only one should stay.":"As duas cópias são a v{0}: mesma versão, mas só uma deve ficar.","The running copy is v{0}. The other copy's version could not be read.":"A cópia em execução é a v{0}. Não foi possível ler a versão da outra cópia.","Keep Marketplace (recommended)":"Manter o Marketplace (recomendado)","Updates arrive by themselves. We only delete the manual copy.":"As atualizações chegam sozinhas. Só excluímos a cópia manual.","Paste this command:":"Cole este comando:","Wait for Spotify to close and reopen by itself.":"Espere o Spotify fechar e abrir sozinho.","Delete the manual copy":"Excluir a cópia manual","Do not: uninstall from Marketplace, or you will have nothing left.":"Não faça: desinstalar pelo Marketplace, senão não sobra nada.","Keep the manual copy":"Manter a cópia manual","You manage updates yourself. We remove the Marketplace version, then put the latest file back.":"Você cuida das atualizações. Removemos a versão do Marketplace e colocamos de novo o arquivo mais recente.","Open Marketplace, Installed extensions, then the bin on Yearly Rewind.":"Abra o Marketplace, Extensões instaladas, e clique na lixeira do Yearly Rewind.","Paste this command: it replaces the old file with the latest version.":"Cole este comando: ele substitui o arquivo antigo pela versão mais recente.","Install the latest manual version":"Instalar a versão manual mais recente","Do not: keep both, or remove Marketplace without updating the file.":"Não faça: manter as duas, ou remover o Marketplace sem atualizar o arquivo.","Keep Marketplace":"Manter o Marketplace","Yearly Rewind is installed twice":"O Yearly Rewind está instalado duas vezes","Choose which copy to keep before using the extension, or it will not work properly.":"Escolha qual cópia manter antes de usar a extensão, ou ela não vai funcionar direito.","If unsure, keep Marketplace.":"Na dúvida, mantenha o Marketplace.","Your history is never touched. Restart Spotify once the command is done: this screen disappears by itself.":"Seu histórico nunca é alterado. Reinicie o Spotify quando o comando terminar: esta tela some sozinha.","a terminal":"um terminal","Open PowerShell: press the Windows key, type PowerShell, then Enter. Paste the command with Ctrl+V (or right-click), then press Enter.":"Abra o PowerShell: pressione a tecla Windows, digite PowerShell e Enter. Cole o comando com Ctrl+V (ou botão direito) e aperte Enter.","Open Terminal: press Cmd+Space, type Terminal, then Enter. Paste the command with Cmd+V, then press Enter.":"Abra o Terminal: pressione Cmd+Espaço, digite Terminal e Enter. Cole o comando com Cmd+V e aperte Enter.","Open a terminal: often Ctrl+Alt+T. Paste the command with Ctrl+Shift+V, then press Enter.":"Abra um terminal: geralmente Ctrl+Alt+T. Cole o comando com Ctrl+Shift+V e aperte Enter.","Spotify closes and reopens by itself at the end of a command. This is normal.":"O Spotify fecha e abre sozinho no fim do comando. É normal.","Installed twice: fix recommended":"Instalada duas vezes: correção recomendada","Manual copy: uninstall (optional)":"Cópia manual: desinstalar (opcional)","The extension is installed from the Marketplace AND as a manual file, in the same version. It works, but one copy is useless. Recommended: turn off or delete the manual copy (the Marketplace keeps the extension up to date). Your history is not touched.":"A extensão está instalada pelo Marketplace E como arquivo manual, na mesma versão. Funciona, mas uma das cópias é inútil. Recomendado: desligar ou excluir a cópia manual (o Marketplace mantém a extensão atualizada). Seu histórico não é alterado.","Optional: these commands are only for turning off or removing the extension. You do not need to do anything for it to work.":"Opcional: estes comandos servem só para desligar ou remover a extensão. Você não precisa fazer nada para ela funcionar.","Turn off the manual copy (the file stays)":"Desligar a cópia manual (o arquivo fica)","Turn off (the file stays, you can turn it back on)":"Desligar (o arquivo fica, você pode religar)","Turn back on (after turning it off)":"Religar (depois de desligar)","Delete the manual copy for good":"Excluir a cópia manual de vez","Remove for good (the file is deleted)":"Remover de vez (o arquivo é apagado)","The extension file is in {0}.":"O arquivo da extensão está em {0}.","Language":"Idioma","Setup":"Configuração","Run the welcome steps again":"Refazer os passos de boas-vindas","Run again":"Refazer","Support the project":"Apoie o projeto","Free and ad-free. If you enjoy it, a small coffee is appreciated.":"Grátis e sem anúncios. Se você curtir, um cafezinho é muito bem-vindo.","Buy me a coffee":"Me pague um café","Developed by ":"Desenvolvido por ","A form prepares a tidy message with your versions and system, to send on GitHub.":"Um formulário prepara uma mensagem organizada com suas versões e seu sistema, para enviar no GitHub.","Loaded copies: ":"Cópias carregadas: ","manual":"manual","Your {0} Rewind is ready 🎉":"Seu Rewind {0} está pronto 🎉","{0} is over: see your year in music.":"{0} terminou: veja seu ano em música.","Watch":"Ver","podcast":"podcast","audiobook":"audiolivro","A first step":"Um primeiro passo","An hour of music":"Uma hora de música","It's taking shape":"Está ganhando forma","500 minutes, well done!":"500 minutos, mandou bem!","Past 1,000!":"Passou de 1000!","Serious music lover":"Melômano de verdade","5,000 minutes, impressive":"5000 minutos, impressionante","10,000! Incredible":"10 000! Incrível","Your life has a soundtrack":"Sua vida tem trilha sonora","Magnificent":"Magnífico","50,000 minutes, off the charts":"50 000 minutos, fora de série","Over 50 days of music!":"Mais de 50 dias de música!","100,000: legendary":"100 000: lendário","Over 100 days of music!":"Mais de 100 dias de música!","Do you ever sleep?":"Você dorme às vezes?","You live inside the music":"Você mora dentro da música","One million. Eternal respect.":"Um milhão. Respeito eterno.","h":"h","min":"min","Top albums":"Top álbuns","Installed twice: remove one copy":"Instalada duas vezes: remova uma cópia","The extension still works: the newest copy runs and the older one steps aside (on equal versions, the Marketplace copy). Remove one copy to keep things simple.":"A extensão continua funcionando: a cópia mais recente assume e a antiga sai de cena (na mesma versão, a do Marketplace). Remova uma cópia para simplificar.","Installed twice (Marketplace and manual). The update applies to both copies. To refresh the manual file itself, go to Settings.":"Instalada duas vezes (Marketplace e manual). A atualização vale para as duas cópias. Para atualizar também o arquivo manual, vá em Configurações.","Update both copies":"Atualizar as duas cópias","Please update: the newer version brings fixes and improvements.":"Atualize, por favor: a versão mais recente traz correções e melhorias.","The problem is fixed in the newer version. Please update.":"O problema foi corrigido na versão mais recente. Atualize, por favor.","This is the recommended version. A newer one has a known problem, nothing to do.":"Esta é a versão recomendada. Uma mais nova tem um problema conhecido, você não precisa fazer nada.","This version has a known problem. Please switch to the recommended version until it is fixed.":"Esta versão tem um problema conhecido. Troque para a versão recomendada até a correção.","A problem is being fixed. Your data is safe, nothing to do on your side.":"Estamos corrigindo um problema. Seus dados estão seguros, você não precisa fazer nada.","Switch to this version":"Trocar para esta versão","Hide":"Ocultar","Switched to a previous version because of a known problem.":"Voltamos para uma versão anterior por causa de um problema conhecido.","Spotify may block it after several refusals. This command only resets that permission, nothing is deleted:":"O Spotify pode bloquear depois de várias recusas. Este comando só redefine essa permissão, nada é apagado:","No questions asked: Spotify closes and reopens by itself. Your history and your data folder are not touched.":"Sem perguntas: o Spotify fecha e reabre sozinho. Seu histórico e sua pasta de dados não são tocados.","Fill in the title and the message first.":"Preencha primeiro o título e a mensagem.","Fill in the title and the message first":"Preencha primeiro o título e a mensagem","A random code counts the users (version, system, language). Never a name or any listening.":"Um código aleatório conta os usuários (versão, sistema, idioma). Nunca um nome nem o que você ouve.","Automatic: follows the light or dark look of Spotify, or of mcloud.":"Automático: segue o visual claro ou escuro do Spotify, ou o do mcloud.","Bronze rank":"Rank Bronze","Silver rank":"Rank Prata","Gold rank":"Rank Ouro","Platinum rank":"Rank Platina","Diamond rank":"Rank Diamante","Master rank":"Rank Mestre","Legend rank":"Rank Lenda","Eternal rank":"Rank Eterno","Show my stats":"Mostrar minhas stats","Hide my stats":"Ocultar minhas stats","Numbers will be blurred again":"Os números voltarão a ficar desfocados","Show every number, each time you open the menu":"Mostrar todos os números sempre que abrir o menu","Share":"Compartilhar","{0} min · since {1}":"{0} min · desde {1}","Show all your numbers?":"Mostrar todos os seus números?","Every number will stay visible each time you open the menu. You may spoil part of your Rewind before watching it. Are you sure?":"Todos os números ficarão visíveis sempre que você abrir o menu. Você pode descobrir parte do seu Rewind antes de assisti-lo. Tem certeza?","Show all":"Mostrar tudo","Appearance":"Aparência","Auto":"Auto","Automatic":"Automático","Automatic: the mcloud style applies only when the mcloud theme is installed.":"Automático: o estilo mcloud só se aplica quando o tema mcloud está instalado.","Choose a folder":"Escolher uma pasta","Dark":"Escuro","Default":"Padrão","Light":"Claro","Light or dark mode":"Modo claro ou escuro","Loading the theme, a few seconds…":"Carregando o tema, alguns segundos…","Menu style":"Estilo do menu","Modern":"Moderno","Open PowerShell (Windows) or a terminal (macOS, Linux)":"Abra o PowerShell (Windows) ou um terminal (macOS, Linux)","Ready":"Pronto","Share this story":"Compartilhar esta story","Theme applied":"Tema aplicado","They are saved inside Spotify, but they can disappear if you reinstall or reset Spicetify or Spotify. Pick a folder inside your Documents folder to keep them safe.":"Eles ficam salvos dentro do Spotify, mas podem desaparecer se você reinstalar ou redefinir o Spicetify ou o Spotify. Escolha uma pasta dentro de Documentos para mantê-los seguros.","Version {0} is ready. Nothing is installed without your consent.":"A versão {0} está pronta. Nada é instalado sem o seu consentimento.","An update is ready. Nothing is installed without your consent.":"Há uma atualização pronta. Nada é instalado sem o seu consentimento.","View":"Ver","at your next listen":"na sua próxima escuta","in {0} s":"em {0} s","online":"online","users":"usuários","Your data is not protected":"Seus dados não estão protegidos","Also: {0}":"Também: {0}","Big waves of listening, then calm.":"Grandes ondas de escuta, depois calmaria.","Daily regular":"Presença diária","Marathoner":"Maratonista","Most of your favourites come from {0}":"A maioria dos seus favoritos vem de {0}","Music takes over when the week stops.":"A música assume o controle quando a semana acaba.","Retro soul":"Alma retrô","Sun chaser":"Caçador de sol","Trend chaser":"Caçador de novidades","Wave listener":"Ouvinte em ondas","Weekend spirit":"Espírito de fim de semana","You listened on {0} days out of {1}":"Você ouviu música em {0} dias de {1}","You mostly play what just came out.":"Você ouve principalmente o que acabou de sair.","You rarely let a day go by without music.":"Você raramente deixa um dia passar sem música.","Your #1 song has {0} plays, far above the rest":"Sua música nº 1 tem {0} reproduções, muito acima do resto","Your 7 busiest days make {0} % of your listening":"Seus 7 dias mais intensos somam {0} % das suas audições","Your favourites mostly came out around {0}":"Seus favoritos saíram principalmente por volta de {0}","Your heart stayed in another decade.":"Seu coração ficou em outra década.","Your listening sessions hardly ever stop.":"Suas sessões de escuta quase nunca param.","Your music follows the daylight.":"Sua música acompanha a luz do dia.","{0} % of your listening happens in the daytime":"{0} % das suas audições acontecem durante o dia","{0} % of your listening happens in the morning":"{0} % das suas audições acontecem de manhã","{0} % of your listening happens late at night":"{0} % das suas audições acontecem de madrugada","{0} % of your listening happens on weekends":"{0} % das suas audições acontecem no fim de semana","{0} % of your time went to {1}":"{0} % do seu tempo foi para {1}","{0} artists and no habit stands out":"{0} artistas e nenhum hábito se destaca","{0} different artists this year":"{0} artistas diferentes este ano","{0} new artists discovered this year":"{0} novos artistas descobertos este ano","or on Reddit":"ou no Reddit","Spotify forgets the permission after a restart. Click “Allow access”, then “Allow on every visit” so it stays.":"O Spotify esquece a permissão ao reiniciar. Clique em «Permitir acesso» e depois em «Allow on every visit» para que ela fique.","Backup paused":"Backup pausado","Spotify forgot the permission. Allow access again so your plays keep being saved.":"O Spotify esqueceu a permissão. Permita o acesso novamente para que suas reproduções continuem sendo salvas.","Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open. After Spotify restarts you will be asked once more: choose “Allow on every visit”.":"Clique em «Permitir acesso» e depois em «Allow on every visit» (ou «Allow») na janela pequena. Não clique em outro lugar enquanto ela estiver aberta. Depois de reiniciar o Spotify, será pedido mais uma vez: escolha «Allow on every visit».","Without a backup folder, your data is kept only inside Spotify. If you reinstall or reset Spotify or Spicetify, it can be lost. Pick a folder in Documents to keep it safe.":"Sem pasta de backup, os teus dados ficam guardados apenas dentro do Spotify. Se reinstalares ou repuseres o Spotify ou o Spicetify, podem perder-se. Escolhe uma pasta em Documentos para os manter seguros.","Soft":"Suave","My other extensions":"As minhas outras extensões","More Spicetify extensions from the same developer.":"Mais extensões do Spicetify do mesmo programador.","A mini-menu on Spotify's repeat button: your repeat is kept when you skip a song, with plays per song and auto-stop.":"Um mini-menu no botão de repetir do Spotify: a repetição mantém-se quando mudas de música, com número de repetições por música e paragem automática.","Open the Marketplace and show justttapo's extensions":"Abrir o Marketplace e mostrar as extensões de justttapo","Spotify forgot the permission for the backup folder. Click here to allow it again.":"O Spotify esqueceu a permissão da pasta de backup. Clica aqui para a permitir novamente."},"de":{"<your name>":"<dein Name>","Night owl":"Nachteule","Your music comes alive after dark.":"Deine Musik erwacht erst nach Einbruch der Dunkelheit.","Early bird":"Frühaufsteher","Your mornings have a soundtrack.":"Deine Morgende haben einen Soundtrack.","Loyal fan":"Treuer Fan","When you love, you really love.":"Wenn du liebst, dann richtig.","Explorer":"Entdecker","Always chasing the next sound.":"Immer auf der Suche nach dem nächsten Sound.","All-rounder":"Allrounder","A bit of everything, any time.":"Von allem etwas, zu jeder Zeit.","Your music comes alive while everyone sleeps.":"Deine Musik erwacht, während alle schlafen.","Your mornings always had a soundtrack.":"Deine Morgende hatten schon immer einen Soundtrack.","Repeat king":"Wiederholungstäter","A great song deserves ten listens.":"Ein großartiger Song verdient zehn Durchläufe.","A bit of everything, at any hour.":"Von allem etwas, zu jeder Tageszeit.","Midnight metro":"Mitternachts-U-Bahn","Late-night listening, headphones on, nobody around.":"Hören spät in der Nacht, Kopfhörer auf, niemand in der Nähe.","First coffee":"Erster Kaffee","You start the day with a soundtrack.":"Du startest den Tag mit einem Soundtrack.","Morning desk":"Morgens am Schreibtisch","Music keeps you company while you get things done.":"Musik leistet dir Gesellschaft, während du Dinge erledigst.","Country road":"Landstraße","Long listens with the windows down.":"Lange Hörsessions bei offenem Fenster.","Evening lounge":"Abendlounge","In the evening, you set the mood.":"Abends bestimmst du die Stimmung.","Starry rooftop":"Sternendach","Late evening is where your best listening happens.":"Spätabends hörst du am allerliebsten.","Love":"Liebe","Heartbreak":"Liebeskummer","Freedom":"Freiheit","Probably in love":"Wahrscheinlich verliebt","Lots of tender songs: your heart seems in good company.":"Viele zärtliche Songs: Dein Herz scheint in guter Gesellschaft zu sein.","Healing heart":"Heilendes Herz","Songs for hard moments: you are sorting through your feelings.":"Songs für schwere Zeiten: Du sortierst gerade deine Gefühle.","Happily single":"Glücklich Single","You listen to freedom, parties and yourself.":"Du hörst Freiheit, Partys und dich selbst.","Your year in music":"Dein Jahr in Musik","From {0} until now":"Vom {0} bis heute","Since {0}":"Seit dem {0}","Scroll to begin":"Wischen zum Starten","Your first song of {0}":"Dein erster Song des Jahres {0}","Your year in numbers":"Dein Jahr in Zahlen","plays started":"gestartete Wiedergaben","days":"Tage","songs":"Songs","artists":"Künstler","Now, let's count the minutes.":"Jetzt zählen wir die Minuten.","Your listening age":"Dein Höralter","Your ears are {0}: the music of {1} keeps you company the most.":"Deine Ohren sind {0}: Die Musik von {1} begleitet dich am meisten.","A fun estimate based on the release years of your favourite songs.":"Eine spielerische Schätzung anhand der Erscheinungsjahre deiner Lieblingssongs.","oldest":"ältester","newest":"neuester","Your favourite genres":"Deine Lieblingsgenres","You listened to {0} artists":"Du hast {0} Künstler gehört","{0} of them are new this year. Your top five are hiding just below.":"{0} davon sind dieses Jahr neu. Deine Top 5 warten gleich darunter.","Your top five are hiding just below.":"Deine Top 5 warten gleich darunter.","Guess: who is your #1 artist?":"Rate mal: Wer ist dein Künstler Nr. 1?","It's {0}, with {1} minutes.":"Es ist {0}, mit {1} Minuten.","Guess: what is your #1 song?":"Rate mal: Was ist dein Song Nr. 1?","Yes: {0}, played {1} times.":"Genau: {0}, {1} Mal gehört.","Your #1 song":"Dein Song Nr. 1","plays · {0} min · since {1}":"Wiedergaben · {0} Min. · seit dem {1}","Your top songs":"Deine Top-Songs","Tap a song to listen":"Tippe auf einen Song, um ihn zu hören","Your albums":"Deine Alben","On repeat":"Auf Dauerschleife","On {0}, you played {1} by {2} {3} times in a single day.":"Am {0} hast du {1} von {2} an einem einzigen Tag {3} Mal gehört.","Your music space":"Dein Musikuniversum","Favourite hour: {0}":"Lieblingsuhrzeit: {0}","Favourite day: {0}":"Lieblingstag: {0}","Your music status":"Dein Musiktyp","variety":"Vielfalt","loyalty":"Treue","Time machine":"Zeitmaschine","listening time":"Hörzeit","Based on the data recorded for {0}.":"Basierend auf den für {0} erfassten Daten.","Your heart in music":"Dein Herz in Musik","Just for fun: based on titles and genres.":"Nur zum Spaß: basierend auf Titeln und Genres.","music":"Musik","audiobooks":"Hörbücher","Music, podcasts and audiobooks":"Musik, Podcasts und Hörbücher","Your year was not only music":"Dein Jahr war nicht nur Musik","Your year: music, only music":"Dein Jahr: Musik, nur Musik","0 min":"0 Min.","Only music counts in the rest of your Rewind.":"Im Rest deines Rewinds zählt nur Musik.","Podcasts and audiobooks did not get a visit from you this year.":"Podcasts und Hörbücher hast du dieses Jahr links liegen lassen.","No podcasts this year":"Keine Podcasts dieses Jahr","Not your thing? No worries, the music talks enough.":"Nicht dein Ding? Kein Problem, die Musik spricht für sich.","You keep voices for the choruses.":"Stimmen hebst du dir für die Refrains auf.","Quiet on the chatter, loud on the playlists.":"Wenig Gerede, viele Playlists.","No audiobooks this year":"Keine Hörbücher dieses Jahr","Books can wait, songs cannot.":"Bücher können warten, Songs nicht.","No chapters, only choruses.":"Keine Kapitel, nur Refrains.","Maybe next year? Or not, that is fine too.":"Vielleicht nächstes Jahr? Oder auch nicht, ist auch okay.","Your podcasts":"Deine Podcasts","podcasts":"Podcasts","Your audiobooks":"Deine Hörbücher","Only {0} min this year.":"Nur {0} Min. in diesem Jahr.","No pressure, listen the way you like.":"Kein Druck, hör so, wie du magst.","{0} minutes on your #1 {1}":"{0} Minuten bei deinem Nr.-1-{1}","{0} minutes in total":"{0} Minuten insgesamt","A quick game":"Ein kleines Spiel","Previous":"Zurück","Next":"Weiter","YOUR ARTIST #{0}":"DEIN KÜNSTLER NR. {0}","of your time":"deiner Zeit","first listen":"zum ersten Mal gehört","songs played":"gespielte Songs","plays":"Wiedergaben","Favourite song":"Lieblingssong","Your top artists":"Deine Top-Künstler","Tap a card to flip it":"Tippe auf eine Karte, um sie umzudrehen","Your music calendar":"Dein Musikkalender","The darker the square, the more you listened":"Je dunkler das Feld, desto mehr hast du gehört","days in a row":"Tage in Folge","non-stop":"am Stück","best day":"bester Tag","best month":"bester Monat","in hours":"in Stunden","full days":"ganze Tage","per listening day":"pro Hörtag","That was your {0}.":"Das war dein {0}.","Just the beginning: more to come!":"Erst der Anfang: Es kommt noch mehr!","Your listening time":"Deine Hörzeit","Your {0}":"Dein {0}","minutes":"Minuten","Artists":"Künstler","Songs":"Songs","Genre":"Genre","Album":"Album","Your favourites":"Deine Favoriten","Artist":"Künstler","Song":"Song","You, musically":"Du, musikalisch","listening age":"Höralter","{0} years":"{0} Jahre","music status":"Musiktyp","music space":"Musikuniversum","best streak":"längste Serie","{0} day{1}":"{0} Tag(e)","Replay":"Nochmal","Creating the image…":"Bild wird erstellt…","Download my image":"Mein Bild herunterladen","Your summary":"Deine Zusammenfassung","Close":"Schließen","Download this story":"Diese Story herunterladen","Story saved to your downloads ✔":"Story in deinen Downloads gespeichert ✔","The image could not be created, please try again in a moment.":"Das Bild konnte nicht erstellt werden. Versuch es gleich noch einmal.","listening age {0}":"Höralter {0}","#1 artist":"Künstler Nr. 1","Total listening this year":"Gesamte Hörzeit in diesem Jahr","{0} h in total":"{0} Std. insgesamt","{0} min per listening day":"{0} Min. pro Hörtag","Best day":"Bester Tag","Days with music":"Tage mit Musik","Days in a row (record)":"Tage in Folge (Rekord)","Favourite hour":"Lieblingsuhrzeit","Favourite day":"Lieblingstag","Best month":"Bester Monat","Top artists":"Top-Künstler","Top songs":"Top-Songs","#1 album":"Album Nr. 1","by":"von","Image saved to your downloads ✔":"Bild in deinen Downloads gespeichert ✔","No listening yet for {0}":"Noch keine Wiedergaben für {0}","Yearly Rewind counts what you play from the moment it is installed on your desktop Spotify. Play a few songs and come back, or import your Spotify history to bring back past years.":"Yearly Rewind zählt, was du hörst, sobald es in deinem Desktop-Spotify installiert ist. Hör ein paar Songs und komm wieder, oder importiere deinen Spotify-Verlauf, um frühere Jahre zurückzuholen.","There is no mobile version: Spicetify only works on computers.":"Es gibt keine mobile Version: Spicetify funktioniert nur auf Computern.","Import my history":"Meinen Verlauf importieren","(no error recorded)":"(kein Fehler aufgezeichnet)","Your Rewind could not start":"Dein Rewind konnte nicht starten","Here is what happened. Nothing is sent by itself: copy the text or open the report, it will already be filled in.":"Das ist passiert. Es wird nichts von selbst gesendet: Kopiere den Text oder öffne den Bericht, er ist schon ausgefüllt.","Report this problem":"Dieses Problem melden","Log copied ✔":"Protokoll kopiert ✔","Copy":"Kopieren","Reading your history…":"Dein Verlauf wird gelesen…","Preparing your Rewind":"Dein Rewind wird vorbereitet","Up to a minute the first time":"Beim ersten Mal bis zu einer Minute","Cancel":"Abbrechen","Loading covers and artists…":"Cover und Künstler werden geladen…","Analysing your genres…":"Deine Genres werden analysiert…","Analysing your genres… {0}/{1}":"Deine Genres werden analysiert… {0}/{1}","No backup folder yet: your data only lives inside Spotify.":"Noch kein Backup-Ordner: Deine Daten liegen nur in Spotify.","Spotify is no longer allowed to write to your backup folder.":"Spotify darf nicht mehr in deinen Backup-Ordner schreiben.","The backup folder is not reachable (moved, renamed or protected).":"Der Backup-Ordner ist nicht erreichbar (verschoben, umbenannt oder geschützt).","Could not copy: select the command by hand.":"Kopieren nicht möglich: Markiere den Befehl von Hand.","Command copied ✔":"Befehl kopiert ✔","The “Allow” window no longer shows?":"Das Fenster „Zulassen“ erscheint nicht mehr?","Spotify may block it after several refusals or dismissals. To reset it:":"Spotify blockiert es eventuell nach mehreren Ablehnungen oder Schließungen. So setzt du es zurück:","Copy the command below":"Kopiere den Befehl unten","Press the Windows key, type PowerShell and open it":"Drücke die Windows-Taste, tippe PowerShell und öffne es","Open a terminal":"Öffne ein Terminal","Paste with Ctrl+V, then press Enter":"Mit Strg+V einfügen, dann Enter drücken","Copy the command":"Befehl kopieren","Spotify closes and reopens by itself. Your history is not touched.":"Spotify schließt sich und öffnet sich von selbst wieder. Dein Verlauf bleibt unberührt.","Could not open the folder.":"Der Ordner konnte nicht geöffnet werden.","Opens File Explorer in this folder (close it with Cancel)":"Öffnet den Datei-Explorer in diesem Ordner (mit Abbrechen schließen)","Open":"Öffnen","Could not use this folder. Try again or pick another one.":"Dieser Ordner kann nicht verwendet werden. Versuch es erneut oder wähle einen anderen.","The permission window did not show. Choose your folder again.":"Das Berechtigungsfenster ist nicht erschienen. Wähle deinen Ordner erneut.","No permission received (window closed, clicked elsewhere or refused). You can try again.":"Keine Berechtigung erhalten (Fenster geschlossen, woanders geklickt oder abgelehnt). Du kannst es erneut versuchen.","1 · Folder":"1 · Ordner","2 · Permission":"2 · Berechtigung","Your data will go here":"Hier landen deine Daten","Default folder":"Standardordner","Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open.":"Klicke auf „Zugriff erlauben“, dann im kleinen Fenster auf „Bei jedem Besuch erlauben“ (oder „Erlauben“). Klicke nicht woanders hin, solange es offen ist.","File Explorer opens on Documents. Keep Documents or pick any folder you like: a YearlyRewind folder is created inside.":"Der Datei-Explorer öffnet sich in Dokumente. Bleib bei Dokumente oder wähle einen beliebigen Ordner: Darin wird ein Ordner YearlyRewind angelegt.","Choose the folder":"Ordner auswählen","Choose my folder again":"Meinen Ordner erneut wählen","Try again":"Erneut versuchen","Allow access":"Zugriff erlauben","Change folder":"Ordner ändern","Window not showing? Repair":"Fenster erscheint nicht? Reparieren","Trouble with the permission?":"Probleme mit der Berechtigung?","Delete the old folder":"Alten Ordner löschen","Deleting…":"Wird gelöscht…","{0} file(s) deleted from the old folder":"{0} Datei(en) aus dem alten Ordner gelöscht","Could not delete: permission refused.":"Löschen nicht möglich: Berechtigung verweigert.","Previous backup folder":"Vorheriger Backup-Ordner","Everything was copied to the new folder. What should happen to the files in the old one?":"Alles wurde in den neuen Ordner kopiert. Was soll mit den Dateien im alten Ordner geschehen?","Old folder":"Alter Ordner","Keep them (copy)":"Behalten (kopieren)","Backup folder":"Backup-Ordner","Permission needed":"Berechtigung erforderlich","Later":"Später","Automatic backup is on ✔":"Automatisches Backup ist aktiv ✔"," · {0} plays recovered":" · {0} Wiedergaben wiederhergestellt","Backup paused: open Yearly Rewind, “My data”, then “Allow access”.":"Backup pausiert: Öffne Yearly Rewind, „Meine Daten“, dann „Zugriff erlauben“.","Welcome to Yearly Rewind":"Willkommen bei Yearly Rewind","Choose your language":"Wähle deine Sprache","Continue":"Weiter","Automatic backup is working.":"Das automatische Backup funktioniert.","This Spotify version cannot write to a folder. Remember to use manual backup.":"Diese Spotify-Version kann nicht in einen Ordner schreiben. Denk daran, das manuelle Backup zu nutzen.","Your data is here":"Deine Daten liegen hier","Your listening is continuously saved to a folder on your PC.":"Dein Hörverlauf wird fortlaufend in einem Ordner auf deinem PC gespeichert.","Back up your data":"Sichere deine Daten","You're all set":"Alles bereit","Your listening is being tracked. Open the menu with the bar icon at the top of Spotify.":"Dein Hörverhalten wird erfasst. Öffne das Menü über das Balkensymbol oben in Spotify.","Automatic backup is not on yet.":"Das automatische Backup ist noch nicht aktiv.","Finish":"Fertig","What's new":"Neuigkeiten","Bug fixes":"Fehlerbehebungen","The update failed, your current version is kept.":"Das Update ist fehlgeschlagen, deine aktuelle Version bleibt erhalten.","A new update is available":"Ein neues Update ist verfügbar","Version {0}: code update":"Version {0}: Code-Update","Small improvements and fixes.":"Kleine Verbesserungen und Fehlerbehebungen.","Nothing is installed without your consent.":"Ohne deine Zustimmung wird nichts installiert.","Update":"Aktualisieren","Installing…":"Wird installiert…","Updated to version {0}":"Auf Version {0} aktualisiert","Yearly Rewind: remember to back up your data (My data).":"Yearly Rewind: Denk daran, deine Daten zu sichern (Meine Daten).","Tracking":"Erfassung","Paused":"Pausiert"," · counted ✓":" · gezählt ✓","Waiting for a song":"Warte auf einen Song","last listen":"zuletzt gehört","{0} s ago":"vor {0} Sek.","{0} min ago":"vor {0} Min.","Backup on":"Backup aktiv","Backup paused: click to fix":"Backup pausiert: zum Beheben klicken","Backup off":"Backup aus","next in {0} s":"nächstes in {0} Sek.","saving…":"speichert…","next one at your next listen":"das nächste beim nächsten Hören","Last: ":"Zuletzt: ","No backup yet":"Noch kein Backup","Automatic backup":"Automatisches Backup","Stopped while the extension is turned off":"Angehalten, solange die Erweiterung ausgeschaltet ist","Change":"Ändern","Not available in this Spotify version: use manual backup":"In dieser Spotify-Version nicht verfügbar: Nutze das manuelle Backup","Could not open this folder. Try another one.":"Dieser Ordner konnte nicht geöffnet werden. Versuch einen anderen.","Searching…":"Suche läuft…","No backup found: this folder is very large, pick a more precise one.":"Kein Backup gefunden: Dieser Ordner ist sehr groß, wähle einen genaueren.","No backup found in this folder or its subfolders.":"In diesem Ordner und seinen Unterordnern wurde kein Backup gefunden.","{0} file(s) found · {1} plays added or completed":"{0} Datei(en) gefunden · {1} Wiedergaben hinzugefügt oder ergänzt","Could not read this folder.":"Dieser Ordner konnte nicht gelesen werden.","Automatic backup (continuous)":"Automatisches Backup (fortlaufend)","Last write: ":"Zuletzt geschrieben: ","In Documents by default, or any folder you like":"Standardmäßig in Dokumente, oder in einem Ordner deiner Wahl","Turn on":"Einschalten","Location":"Speicherort","Permission trouble?":"Probleme mit der Berechtigung?","If the “Allow” window no longer shows":"Falls das Fenster „Zulassen“ nicht mehr erscheint","Repair":"Reparieren","Merge another folder":"Weiteren Ordner zusammenführen","Also searches subfolders, nothing is replaced":"Durchsucht auch Unterordner, nichts wird ersetzt","Choose":"Auswählen","Update ({0})":"Aktualisieren ({0})","What's new in version {0}":"Neuigkeiten in Version {0}","See what's new":"Neuigkeiten ansehen","New version {0} available":"Neue Version {0} verfügbar","Update available":"Update verfügbar","✓ You're up to date (version {0})":"✓ Du bist auf dem neuesten Stand (Version {0})","Could not check right now, please try again later":"Prüfung gerade nicht möglich, bitte später erneut versuchen","Check":"Prüfen","Checking…":"Wird geprüft…","Updates":"Updates","Listening tracking":"Hörerfassung","Yearly Rewind turned off":"Yearly Rewind ausgeschaltet","Yearly Rewind turned on ✔":"Yearly Rewind eingeschaltet ✔","On: your listening is counted":"An: Dein Hörverhalten wird gezählt","Off: the extension is stopped, nothing is counted":"Aus: Die Erweiterung ist gestoppt, nichts wird gezählt","Erase selection":"Auswahl löschen","{0} backup file(s) deleted":"{0} Backup-Datei(en) gelöscht","Could not delete the files: permission refused.":"Die Dateien konnten nicht gelöscht werden: Berechtigung verweigert.","Settings and cache erased":"Einstellungen und Cache gelöscht","Selection erased":"Auswahl gelöscht","The history of {0} plays will be removed from Spotify.":"Der Verlauf von {0} Wiedergaben wird aus Spotify entfernt.","The backup files in the chosen folder will be deleted.":"Die Backup-Dateien im gewählten Ordner werden gelöscht.","Settings and cache will be reset (language, linked folder, setup).":"Einstellungen und Cache werden zurückgesetzt (Sprache, verknüpfter Ordner, Einrichtung)."," This cannot be undone.":" Das lässt sich nicht rückgängig machen.","What do you want to erase?":"Was möchtest du löschen?","Listening history":"Hörverlauf","The plays stored inside Spotify":"Die in Spotify gespeicherten Wiedergaben","Backup files":"Backup-Dateien","The files in the current backup folder":"Die Dateien im aktuellen Backup-Ordner","Settings and cache":"Einstellungen und Cache","Language, linked folder, tracking choice, cached images":"Sprache, verknüpfter Ordner, Erfassungsoption, zwischengespeicherte Bilder","I understand":"Verstanden","Back up first":"Erst sichern","Yearly Rewind is turned off":"Yearly Rewind ist ausgeschaltet","No tracking, no backup, no background task. Your data is kept.":"Keine Erfassung, kein Backup, keine Hintergrundaufgabe. Deine Daten bleiben erhalten.","Turn back on":"Wieder einschalten","Keep hidden":"Verborgen lassen","Show":"Anzeigen","Click to show":"Zum Anzeigen klicken","Nothing yet":"Noch nichts","Year":"Jahr","▶ Play my Rewind":"▶ Meinen Rewind ansehen","{0} is in progress: you can already watch your Rewind whenever you like. The final version will be ready on January 1, {1}.":"{0} läuft noch: Du kannst deinen Rewind schon jederzeit ansehen. Die endgültige Version ist am 1. Januar {1} fertig.","{0} is over: your Rewind is complete.":"{0} ist vorbei: Dein Rewind ist komplett.","minutes listened":"gehörte Minuten","Importing…":"Wird importiert…","{0} plays imported":"{0} Wiedergaben importiert",", {0} unreadable file(s)":", {0} nicht lesbare Datei(en)","JSON files sent by Spotify":"Von Spotify gesendete JSON-Dateien","Request my data":"Meine Daten anfordern","Import":"Importieren","Manual backup":"Manuelles Backup","A file you can restore with Import":"Eine Datei, die du mit Importieren wiederherstellen kannst","Back up":"Sichern","File saved to your downloads ✔":"Datei in deinen Downloads gespeichert ✔","Erase data":"Daten löschen","You choose what is removed":"Du entscheidest, was entfernt wird","Erase…":"Löschen…","Windows (other)":"Windows (andere)","Linux (other)":"Linux (andere)","Menu":"Menü","My year":"Mein Jahr","My data":"Meine Daten","Settings":"Einstellungen","Backup":"Backup","Other":"Sonstiges","Every time":"Jedes Mal","Sometimes":"Manchmal","Only once":"Nur einmal","Manual":"Manuell","Not sure":"Nicht sicher","Write your message first.":"Schreib zuerst deine Nachricht.","Message copied: paste it into the GitHub page ✔":"Nachricht kopiert: Füge sie auf der GitHub-Seite ein ✔","Open on GitHub":"Auf GitHub öffnen"," · detected":" · erkannt"," · optional":" · optional","What you did, what you saw, what you expected.":"Was du getan hast, was du gesehen hast, was du erwartet hast.","What you would like to see, and why.":"Was du gern sehen würdest und warum.","Detected: ":"Erkannt: ","E.g. stories do not start":"Z. B. Stories starten nicht","E.g. a story about my evening artists":"Z. B. eine Story über meine Abend-Künstler","Report a bug":"Fehler melden","Suggest an idea":"Idee vorschlagen","Fill it in, then open GitHub: everything is already organised for you.":"Ausfüllen, dann GitHub öffnen: Alles ist schon für dich vorbereitet.","Describe your idea, the rest is prepared for you.":"Beschreibe deine Idee, den Rest bereiten wir vor.","Short title":"Kurzer Titel","Your message":"Deine Nachricht","Where does it happen?":"Wo tritt es auf?","Not specified":"Nicht angegeben","How often":"Wie oft","Your system":"Dein System","Extension install":"Installation der Erweiterung","E.g. 1.2.60":"Z. B. 1.2.60","E.g. 2.40.0":"Z. B. 2.40.0","Console / errors":"Konsole / Fehler"," · filled automatically, editable":" · automatisch ausgefüllt, bearbeitbar","Paste the console text here if you have it.":"Füge hier den Konsolentext ein, falls vorhanden.","How to copy Spotify's console":"So kopierst du die Konsole von Spotify","1. In a terminal, run: spicetify enable-devtools. 2. In Spotify, press {0}. 3. Open the Console tab, redo the action that fails, select the red lines, copy, and paste them above. Nothing is recorded continuously: only the last 40 extension errors are kept in memory.":"1. Führe in einem Terminal aus: spicetify enable-devtools. 2. Drücke in Spotify {0}. 3. Öffne den Tab Console, wiederhole die fehlerhafte Aktion, markiere die roten Zeilen, kopiere sie und füge sie oben ein. Es wird nichts dauerhaft aufgezeichnet: Nur die letzten 40 Fehler der Erweiterung bleiben im Speicher.","Extension {0}. Detected info is locked. If a version could not be read, type it if you know it, otherwise leave it empty.":"Erweiterung {0}. Erkannte Angaben sind gesperrt. Falls eine Version nicht gelesen werden konnte, gib sie ein, wenn du sie kennst, sonst lass das Feld leer.","See the message that will be sent":"Die Nachricht ansehen, die gesendet wird","A free GitHub account is needed. On the GitHub page, paste a screenshot with Ctrl+V.":"Ein kostenloses GitHub-Konto ist nötig. Füge auf der GitHub-Seite einen Screenshot mit Strg+V ein.","Copy the message":"Nachricht kopieren","Message copied ✔":"Nachricht kopiert ✔","No GitHub account? ":"Kein GitHub-Konto? ","Message me on X":"Schreib mir auf X","Installed twice (same version). Fix in Settings":"Doppelt installiert (gleiche Version). In den Einstellungen beheben","Open PowerShell: Windows key, type PowerShell, Enter. Paste with Ctrl+V, then Enter.":"Öffne PowerShell: Windows-Taste, PowerShell tippen, Enter. Mit Strg+V einfügen, dann Enter.","Open Terminal: Cmd+Space, type Terminal, Enter. Paste with Cmd+V, then Enter.":"Öffne das Terminal: Cmd+Leertaste, Terminal tippen, Enter. Mit Cmd+V einfügen, dann Enter.","Open a terminal (often Ctrl+Alt+T). Paste with Ctrl+Shift+V, then Enter.":"Öffne ein Terminal (oft Strg+Alt+T). Mit Strg+Umschalt+V einfügen, dann Enter.","Two different versions are installed: v{0} (the newest) and v{1} (behind). Mixing them corrupts stats and backups.":"Es sind zwei verschiedene Versionen installiert: v{0} (die neuere) und v{1} (die ältere). Beide zu mischen beschädigt Statistiken und Backups.","Both copies are v{0}: same version, but only one should stay.":"Beide Kopien sind v{0}: gleiche Version, aber nur eine sollte bleiben.","The running copy is v{0}. The other copy's version could not be read.":"Die laufende Kopie ist v{0}. Die Version der anderen Kopie konnte nicht gelesen werden.","Keep Marketplace (recommended)":"Marketplace behalten (empfohlen)","Updates arrive by themselves. We only delete the manual copy.":"Updates kommen von allein. Wir löschen nur die manuelle Kopie.","Paste this command:":"Füge diesen Befehl ein:","Wait for Spotify to close and reopen by itself.":"Warte, bis Spotify sich schließt und von selbst wieder öffnet.","Delete the manual copy":"Manuelle Kopie löschen","Do not: uninstall from Marketplace, or you will have nothing left.":"Nicht tun: über den Marketplace deinstallieren, sonst bleibt nichts übrig.","Keep the manual copy":"Manuelle Kopie behalten","You manage updates yourself. We remove the Marketplace version, then put the latest file back.":"Du kümmerst dich selbst um Updates. Wir entfernen die Marketplace-Version und legen die neueste Datei wieder ab.","Open Marketplace, Installed extensions, then the bin on Yearly Rewind.":"Öffne den Marketplace, Installierte Erweiterungen, dann den Papierkorb bei Yearly Rewind.","Paste this command: it replaces the old file with the latest version.":"Füge diesen Befehl ein: Er ersetzt die alte Datei durch die neueste Version.","Install the latest manual version":"Neueste manuelle Version installieren","Do not: keep both, or remove Marketplace without updating the file.":"Nicht tun: beide behalten oder den Marketplace entfernen, ohne die Datei zu aktualisieren.","Keep Marketplace":"Marketplace behalten","Yearly Rewind is installed twice":"Yearly Rewind ist doppelt installiert","Choose which copy to keep before using the extension, or it will not work properly.":"Wähle, welche Kopie bleibt, bevor du die Erweiterung nutzt, sonst funktioniert sie nicht richtig.","If unsure, keep Marketplace.":"Im Zweifel: Marketplace behalten.","Your history is never touched. Restart Spotify once the command is done: this screen disappears by itself.":"Dein Verlauf wird nie angetastet. Starte Spotify neu, sobald der Befehl durch ist: Dieser Bildschirm verschwindet von selbst.","a terminal":"ein Terminal","Open PowerShell: press the Windows key, type PowerShell, then Enter. Paste the command with Ctrl+V (or right-click), then press Enter.":"Öffne PowerShell: Windows-Taste drücken, PowerShell tippen, dann Enter. Füge den Befehl mit Strg+V (oder Rechtsklick) ein und drücke Enter.","Open Terminal: press Cmd+Space, type Terminal, then Enter. Paste the command with Cmd+V, then press Enter.":"Öffne das Terminal: Cmd+Leertaste drücken, Terminal tippen, dann Enter. Füge den Befehl mit Cmd+V ein und drücke Enter.","Open a terminal: often Ctrl+Alt+T. Paste the command with Ctrl+Shift+V, then press Enter.":"Öffne ein Terminal: oft Strg+Alt+T. Füge den Befehl mit Strg+Umschalt+V ein und drücke Enter.","Spotify closes and reopens by itself at the end of a command. This is normal.":"Spotify schließt sich am Ende eines Befehls und öffnet sich von selbst wieder. Das ist normal.","Installed twice: fix recommended":"Doppelt installiert: Behebung empfohlen","Manual copy: uninstall (optional)":"Manuelle Kopie: deinstallieren (optional)","The extension is installed from the Marketplace AND as a manual file, in the same version. It works, but one copy is useless. Recommended: turn off or delete the manual copy (the Marketplace keeps the extension up to date). Your history is not touched.":"Die Erweiterung ist über den Marketplace UND als manuelle Datei installiert, in derselben Version. Sie funktioniert, aber eine Kopie ist überflüssig. Empfohlen: die manuelle Kopie ausschalten oder löschen (der Marketplace hält die Erweiterung aktuell). Dein Verlauf bleibt unberührt.","Optional: these commands are only for turning off or removing the extension. You do not need to do anything for it to work.":"Optional: Diese Befehle dienen nur dazu, die Erweiterung auszuschalten oder zu entfernen. Du musst nichts tun, damit sie funktioniert.","Turn off the manual copy (the file stays)":"Manuelle Kopie ausschalten (die Datei bleibt)","Turn off (the file stays, you can turn it back on)":"Ausschalten (die Datei bleibt, du kannst sie wieder einschalten)","Turn back on (after turning it off)":"Wieder einschalten (nach dem Ausschalten)","Delete the manual copy for good":"Manuelle Kopie endgültig löschen","Remove for good (the file is deleted)":"Endgültig entfernen (die Datei wird gelöscht)","The extension file is in {0}.":"Die Datei der Erweiterung liegt in {0}.","Language":"Sprache","Setup":"Einrichtung","Run the welcome steps again":"Die Willkommensschritte erneut durchlaufen","Run again":"Erneut starten","Support the project":"Das Projekt unterstützen","Free and ad-free. If you enjoy it, a small coffee is appreciated.":"Kostenlos und werbefrei. Wenn es dir gefällt, freue ich mich über einen kleinen Kaffee.","Buy me a coffee":"Spendier mir einen Kaffee","Developed by ":"Entwickelt von ","A form prepares a tidy message with your versions and system, to send on GitHub.":"Ein Formular bereitet eine übersichtliche Nachricht mit deinen Versionen und deinem System vor, die du auf GitHub senden kannst.","Loaded copies: ":"Geladene Kopien: ","manual":"manuell","Your {0} Rewind is ready 🎉":"Dein Rewind {0} ist fertig 🎉","{0} is over: see your year in music.":"{0} ist vorbei: Sieh dir dein Jahr in Musik an.","Watch":"Ansehen","podcast":"Podcast","audiobook":"Hörbuch","A first step":"Ein erster Schritt","An hour of music":"Eine Stunde Musik","It's taking shape":"Es nimmt Form an","500 minutes, well done!":"500 Minuten, stark!","Past 1,000!":"Die 1000 geknackt!","Serious music lover":"Echter Musikliebhaber","5,000 minutes, impressive":"5000 Minuten, beeindruckend","10,000! Incredible":"10 000! Unglaublich","Your life has a soundtrack":"Dein Leben hat einen Soundtrack","Magnificent":"Großartig","50,000 minutes, off the charts":"50 000 Minuten, außer Konkurrenz","Over 50 days of music!":"Über 50 Tage Musik!","100,000: legendary":"100 000: legendär","Over 100 days of music!":"Über 100 Tage Musik!","Do you ever sleep?":"Schläfst du eigentlich auch mal?","You live inside the music":"Du wohnst in der Musik","One million. Eternal respect.":"Eine Million. Ewiger Respekt.","h":"Std.","min":"Min.","Top albums":"Top-Alben","Installed twice: remove one copy":"Doppelt installiert: eine Kopie entfernen","The extension still works: the newest copy runs and the older one steps aside (on equal versions, the Marketplace copy). Remove one copy to keep things simple.":"Die Erweiterung funktioniert trotzdem: Die neueste Kopie läuft, die ältere tritt zurück (bei gleicher Version die Marketplace-Kopie). Entferne eine Kopie, um es einfach zu halten.","Installed twice (Marketplace and manual). The update applies to both copies. To refresh the manual file itself, go to Settings.":"Doppelt installiert (Marketplace und manuell). Das Update gilt für beide Kopien. Um auch die manuelle Datei zu aktualisieren, öffne die Einstellungen.","Update both copies":"Beide Kopien aktualisieren","Please update: the newer version brings fixes and improvements.":"Bitte aktualisieren: Die neuere Version bringt Korrekturen und Verbesserungen.","The problem is fixed in the newer version. Please update.":"Das Problem ist in der neueren Version behoben. Bitte aktualisieren.","This is the recommended version. A newer one has a known problem, nothing to do.":"Das ist die empfohlene Version. Eine neuere hat ein bekanntes Problem, du musst nichts tun.","This version has a known problem. Please switch to the recommended version until it is fixed.":"Diese Version hat ein bekanntes Problem. Wechsle bitte zur empfohlenen Version, bis es behoben ist.","A problem is being fixed. Your data is safe, nothing to do on your side.":"Ein Problem wird gerade behoben. Deine Daten sind sicher, du musst nichts tun.","Switch to this version":"Zu dieser Version wechseln","Hide":"Ausblenden","Switched to a previous version because of a known problem.":"Wegen eines bekannten Problems wurde auf eine frühere Version gewechselt.","Spotify may block it after several refusals. This command only resets that permission, nothing is deleted:":"Spotify blockiert sie manchmal nach mehreren Ablehnungen. Dieser Befehl setzt nur diese Berechtigung zurück, es wird nichts gelöscht:","No questions asked: Spotify closes and reopens by itself. Your history and your data folder are not touched.":"Keine Rückfragen: Spotify schließt und öffnet sich von selbst. Dein Verlauf und dein Datenordner bleiben unberührt.","Fill in the title and the message first.":"Fülle zuerst Titel und Nachricht aus.","Fill in the title and the message first":"Fülle zuerst Titel und Nachricht aus","A random code counts the users (version, system, language). Never a name or any listening.":"Ein zufälliger Code zählt die Nutzer (Version, System, Sprache). Nie ein Name und nie, was du hörst.","Automatic: follows the light or dark look of Spotify, or of mcloud.":"Automatisch: folgt dem hellen oder dunklen Look von Spotify oder von mcloud.","Bronze rank":"Rang Bronze","Silver rank":"Rang Silber","Gold rank":"Rang Gold","Platinum rank":"Rang Platin","Diamond rank":"Rang Diamant","Master rank":"Rang Meister","Legend rank":"Rang Legende","Eternal rank":"Rang Ewig","Show my stats":"Meine Stats zeigen","Hide my stats":"Meine Stats verbergen","Numbers will be blurred again":"Die Zahlen werden wieder unscharf","Show every number, each time you open the menu":"Alle Zahlen bei jedem Öffnen des Menüs zeigen","Share":"Teilen","{0} min · since {1}":"{0} Min. · seit dem {1}","Show all your numbers?":"Alle Zahlen anzeigen?","Every number will stay visible each time you open the menu. You may spoil part of your Rewind before watching it. Are you sure?":"Alle Zahlen bleiben bei jedem Öffnen des Menüs sichtbar. Du könntest einen Teil deines Rewinds vor dem Ansehen verraten bekommen. Bist du sicher?","Show all":"Alles anzeigen","Appearance":"Erscheinungsbild","Auto":"Auto","Automatic":"Automatisch","Automatic: the mcloud style applies only when the mcloud theme is installed.":"Automatisch: Der mcloud-Stil gilt nur, wenn das mcloud-Theme installiert ist.","Choose a folder":"Ordner wählen","Dark":"Dunkel","Default":"Standard","Light":"Hell","Light or dark mode":"Heller oder dunkler Modus","Loading the theme, a few seconds…":"Theme wird geladen, ein paar Sekunden…","Menu style":"Menüstil","Modern":"Modern","Open PowerShell (Windows) or a terminal (macOS, Linux)":"Öffne PowerShell (Windows) oder ein Terminal (macOS, Linux)","Ready":"Fertig","Share this story":"Diese Story teilen","Theme applied":"Theme angewendet","They are saved inside Spotify, but they can disappear if you reinstall or reset Spicetify or Spotify. Pick a folder inside your Documents folder to keep them safe.":"Sie werden in Spotify gespeichert, können aber verschwinden, wenn du Spicetify oder Spotify neu installierst oder zurücksetzt. Wähle einen Ordner in deinen Dokumenten, um sie zu sichern.","Version {0} is ready. Nothing is installed without your consent.":"Version {0} ist bereit. Ohne deine Zustimmung wird nichts installiert.","An update is ready. Nothing is installed without your consent.":"Ein Update ist bereit. Ohne deine Zustimmung wird nichts installiert.","View":"Ansehen","at your next listen":"beim nächsten Hören","in {0} s":"in {0} Sek.","online":"online","users":"Nutzer","Your data is not protected":"Deine Daten sind nicht geschützt","Also: {0}":"Außerdem: {0}","Big waves of listening, then calm.":"Große Hörwellen, dann wieder Ruhe.","Daily regular":"Tägliche Konstante","Marathoner":"Marathon-Hörer","Most of your favourites come from {0}":"Die meisten deiner Favoriten stammen aus {0}","Music takes over when the week stops.":"Musik übernimmt, wenn die Woche endet.","Retro soul":"Retro-Seele","Sun chaser":"Sonnenjäger","Trend chaser":"Trendjäger","Wave listener":"Wellenhörer","Weekend spirit":"Wochenend-Typ","You listened on {0} days out of {1}":"Du hast an {0} von {1} Tagen gehört","You mostly play what just came out.":"Du hörst meist, was gerade erschienen ist.","You rarely let a day go by without music.":"Du lässt selten einen Tag ohne Musik vergehen.","Your #1 song has {0} plays, far above the rest":"Dein Song Nr. 1 hat {0} Wiedergaben, weit vor dem Rest","Your 7 busiest days make {0} % of your listening":"Deine 7 intensivsten Tage machen {0} % deines Hörens aus","Your favourites mostly came out around {0}":"Deine Favoriten erschienen meist um {0}","Your heart stayed in another decade.":"Dein Herz ist in einem anderen Jahrzehnt geblieben.","Your listening sessions hardly ever stop.":"Deine Hörsessions hören kaum auf.","Your music follows the daylight.":"Deine Musik folgt dem Tageslicht.","{0} % of your listening happens in the daytime":"{0} % deines Hörens finden tagsüber statt","{0} % of your listening happens in the morning":"{0} % deines Hörens finden morgens statt","{0} % of your listening happens late at night":"{0} % deines Hörens finden spät in der Nacht statt","{0} % of your listening happens on weekends":"{0} % deines Hörens finden am Wochenende statt","{0} % of your time went to {1}":"{0} % deiner Zeit gingen an {1}","{0} artists and no habit stands out":"{0} Künstler und keine Gewohnheit sticht hervor","{0} different artists this year":"{0} verschiedene Künstler in diesem Jahr","{0} new artists discovered this year":"{0} neue Künstler in diesem Jahr entdeckt","or on Reddit":"oder auf Reddit","Spotify forgets the permission after a restart. Click “Allow access”, then “Allow on every visit” so it stays.":"Spotify vergisst die Berechtigung nach einem Neustart. Klicke auf „Zugriff erlauben“ und dann auf „Allow on every visit“, damit sie bleibt.","Backup paused":"Sicherung pausiert","Spotify forgot the permission. Allow access again so your plays keep being saved.":"Spotify hat die Berechtigung vergessen. Erlaube den Zugriff erneut, damit deine Wiedergaben weiter gespeichert werden.","Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open. After Spotify restarts you will be asked once more: choose “Allow on every visit”.":"Klicke auf „Zugriff erlauben“ und dann im kleinen Fenster auf „Allow on every visit“ (oder „Allow“). Klicke nicht woanders, solange es offen ist. Nach einem Spotify-Neustart wirst du noch einmal gefragt: wähle „Allow on every visit“.","Without a backup folder, your data is kept only inside Spotify. If you reinstall or reset Spotify or Spicetify, it can be lost. Pick a folder in Documents to keep it safe.":"Ohne Sicherungsordner liegen deine Daten nur in Spotify. Wenn du Spotify oder Spicetify neu installierst oder zurücksetzt, können sie verloren gehen. Wähle einen Ordner in Dokumente, um sie zu sichern.","Soft":"Sanft","My other extensions":"Meine anderen Erweiterungen","More Spicetify extensions from the same developer.":"Weitere Spicetify-Erweiterungen vom selben Entwickler.","A mini-menu on Spotify's repeat button: your repeat is kept when you skip a song, with plays per song and auto-stop.":"Ein Mini-Menü am Wiederholen-Button von Spotify: Deine Wiederholung bleibt beim Überspringen erhalten, mit Wiedergaben pro Song und automatischem Stopp.","Open the Marketplace and show justttapo's extensions":"Marketplace öffnen und die Erweiterungen von justttapo anzeigen","Spotify forgot the permission for the backup folder. Click here to allow it again.":"Spotify hat die Berechtigung für den Sicherungsordner vergessen. Klicke hier, um sie erneut zu erlauben."},"hi":{"<your name>":"<आपका नाम>","Night owl":"रात का परिंदा","Your music comes alive after dark.":"अँधेरा होते ही आपका संगीत जाग उठता है।","Early bird":"सुबह का साथी","Your mornings have a soundtrack.":"आपकी सुबहों का अपना साउंडट्रैक है।","Loyal fan":"पक्का फैन","When you love, you really love.":"जब आप प्यार करते हैं, तो दिल से करते हैं।","Explorer":"खोजी","Always chasing the next sound.":"हमेशा अगली नई धुन की तलाश में।","All-rounder":"हरफ़नमौला","A bit of everything, any time.":"थोड़ा-थोड़ा सब कुछ, किसी भी समय।","Your music comes alive while everyone sleeps.":"जब सब सो जाते हैं, तब आपका संगीत जागता है।","Your mornings always had a soundtrack.":"आपकी सुबहों में हमेशा से संगीत रहा है।","Repeat king":"रिपीट का बादशाह","A great song deserves ten listens.":"एक शानदार गाना दस बार सुनने लायक होता है।","A bit of everything, at any hour.":"थोड़ा-थोड़ा सब कुछ, हर वक़्त।","Midnight metro":"आधी रात की मेट्रो","Late-night listening, headphones on, nobody around.":"देर रात का संगीत, कानों में हेडफ़ोन और आसपास कोई नहीं।","First coffee":"पहली चाय-कॉफ़ी","You start the day with a soundtrack.":"आप दिन की शुरुआत संगीत के साथ करते हैं।","Morning desk":"सुबह की डेस्क","Music keeps you company while you get things done.":"काम निपटाते समय संगीत आपका साथ देता है।","Country road":"खुली सड़क","Long listens with the windows down.":"खिड़कियाँ खोलकर लंबी सुनवाई।","Evening lounge":"शाम की महफ़िल","In the evening, you set the mood.":"शाम को माहौल आप बनाते हैं।","Starry rooftop":"तारों भरी छत","Late evening is where your best listening happens.":"देर शाम आपके सुनने का सबसे अच्छा वक़्त होता है।","Love":"प्यार","Heartbreak":"दिल टूटना","Freedom":"आज़ादी","Probably in love":"शायद प्यार में","Lots of tender songs: your heart seems in good company.":"ढेर सारे रूमानी गाने: लगता है आपका दिल अच्छी संगत में है।","Healing heart":"संभलता दिल","Songs for hard moments: you are sorting through your feelings.":"मुश्किल पलों के गाने: आप अपनी भावनाओं को समेट रहे हैं।","Happily single":"सिंगल और ख़ुश","You listen to freedom, parties and yourself.":"आप आज़ादी, पार्टी और ख़ुद को सुनते हैं।","Your year in music":"संगीत में आपका साल","From {0} until now":"{0} से अब तक","Since {0}":"{0} से","Scroll to begin":"शुरू करने के लिए स्क्रॉल करें","Your first song of {0}":"{0} का आपका पहला गाना","Your year in numbers":"आँकड़ों में आपका साल","plays started":"बार गाने चलाए गए","days":"दिन","songs":"गाने","artists":"कलाकार","Now, let's count the minutes.":"अब मिनट गिनते हैं।","Your listening age":"आपकी सुनने की उम्र","Your ears are {0}: the music of {1} keeps you company the most.":"आपके कान {0} साल के हैं: {1} का संगीत आपके सबसे ज़्यादा साथ रहता है।","A fun estimate based on the release years of your favourite songs.":"आपके पसंदीदा गानों के रिलीज़ वर्षों पर आधारित एक मज़ेदार अनुमान।","oldest":"सबसे पुराना","newest":"सबसे नया","Your favourite genres":"आपकी पसंदीदा शैलियाँ","You listened to {0} artists":"आपने {0} कलाकारों को सुना","{0} of them are new this year. Your top five are hiding just below.":"इनमें से {0} इस साल नए हैं। आपके टॉप पाँच ठीक नीचे छिपे हैं।","Your top five are hiding just below.":"आपके टॉप पाँच ठीक नीचे छिपे हैं।","Guess: who is your #1 artist?":"अंदाज़ा लगाइए: आपका नंबर 1 कलाकार कौन है?","It's {0}, with {1} minutes.":"यह {0} हैं, {1} मिनट के साथ।","Guess: what is your #1 song?":"अंदाज़ा लगाइए: आपका नंबर 1 गाना कौन-सा है?","Yes: {0}, played {1} times.":"सही: {0}, {1} बार सुना गया।","Your #1 song":"आपका नंबर 1 गाना","plays · {0} min · since {1}":"बार सुना · {0} मिनट · {1} से","Your top songs":"आपके टॉप गाने","Tap a song to listen":"सुनने के लिए किसी गाने पर टैप करें","Your albums":"आपके एल्बम","On repeat":"बार-बार वही","On {0}, you played {1} by {2} {3} times in a single day.":"{0} को आपने {2} का {1} एक ही दिन में {3} बार सुना।","Your music space":"आपकी संगीत की दुनिया","Favourite hour: {0}":"पसंदीदा समय: {0}","Favourite day: {0}":"पसंदीदा दिन: {0}","Your music status":"आपका संगीत मिज़ाज","variety":"विविधता","loyalty":"वफ़ादारी","Time machine":"टाइम मशीन","listening time":"सुनने का समय","Based on the data recorded for {0}.":"{0} के दर्ज किए गए डेटा के आधार पर।","Your heart in music":"संगीत में आपका दिल","Just for fun: based on titles and genres.":"बस मज़े के लिए: गानों के नाम और शैलियों पर आधारित।","music":"संगीत","audiobooks":"ऑडियोबुक","Music, podcasts and audiobooks":"संगीत, पॉडकास्ट और ऑडियोबुक","Your year was not only music":"आपका साल सिर्फ़ संगीत का नहीं था","Your year: music, only music":"आपका साल: संगीत, सिर्फ़ संगीत","0 min":"0 मिनट","Only music counts in the rest of your Rewind.":"आपके Rewind के बाकी हिस्से में सिर्फ़ संगीत गिना जाता है।","Podcasts and audiobooks did not get a visit from you this year.":"इस साल आपने पॉडकास्ट और ऑडियोबुक की तरफ़ रुख़ नहीं किया।","No podcasts this year":"इस साल कोई पॉडकास्ट नहीं","Not your thing? No worries, the music talks enough.":"आपके काम का नहीं? कोई बात नहीं, संगीत ख़ुद ही बहुत कुछ कह देता है।","You keep voices for the choruses.":"आवाज़ें आप सिर्फ़ गानों के लिए बचाकर रखते हैं।","Quiet on the chatter, loud on the playlists.":"बातें कम, प्लेलिस्ट ज़्यादा।","No audiobooks this year":"इस साल कोई ऑडियोबुक नहीं","Books can wait, songs cannot.":"किताबें इंतज़ार कर सकती हैं, गाने नहीं।","No chapters, only choruses.":"अध्याय नहीं, बस मुखड़े।","Maybe next year? Or not, that is fine too.":"शायद अगले साल? या नहीं, वह भी ठीक है।","Your podcasts":"आपके पॉडकास्ट","podcasts":"पॉडकास्ट","Your audiobooks":"आपकी ऑडियोबुक","Only {0} min this year.":"इस साल सिर्फ़ {0} मिनट।","No pressure, listen the way you like.":"कोई दबाव नहीं, अपने मन से सुनिए।","{0} minutes on your #1 {1}":"आपके नंबर 1 {1} पर {0} मिनट","{0} minutes in total":"कुल {0} मिनट","A quick game":"एक छोटा-सा खेल","Previous":"पिछला","Next":"अगला","YOUR ARTIST #{0}":"आपका कलाकार नंबर {0}","of your time":"आपके समय का","first listen":"पहली बार सुना","songs played":"गाने चलाए गए","plays":"बार सुना","Favourite song":"पसंदीदा गाना","Your top artists":"आपके टॉप कलाकार","Tap a card to flip it":"पलटने के लिए कार्ड पर टैप करें","Your music calendar":"आपका संगीत कैलेंडर","The darker the square, the more you listened":"वर्ग जितना गहरा, उतना ज़्यादा सुना","days in a row":"लगातार दिन","non-stop":"बिना रुके","best day":"सबसे अच्छा दिन","best month":"सबसे अच्छा महीना","in hours":"घंटों में","full days":"पूरे दिन","per listening day":"प्रति सुनने वाला दिन","That was your {0}.":"यह था आपका {0}।","Just the beginning: more to come!":"यह तो बस शुरुआत है: और भी आएगा!","Your listening time":"आपके सुनने का समय","Your {0}":"आपका {0}","minutes":"मिनट","Artists":"कलाकार","Songs":"गाने","Genre":"शैली","Album":"एल्बम","Your favourites":"आपके पसंदीदा","Artist":"कलाकार","Song":"गाना","You, musically":"आप, संगीत की नज़र से","listening age":"सुनने की उम्र","{0} years":"{0} साल","music status":"संगीत मिज़ाज","music space":"संगीत की दुनिया","best streak":"सबसे लंबी लकीर","{0} day{1}":"{0} दिन","Replay":"दोबारा देखें","Creating the image…":"इमेज बनाई जा रही है…","Download my image":"मेरी इमेज डाउनलोड करें","Your summary":"आपका सारांश","Close":"बंद करें","Download this story":"यह स्टोरी डाउनलोड करें","Story saved to your downloads ✔":"स्टोरी आपके डाउनलोड में सेव हो गई ✔","The image could not be created, please try again in a moment.":"इमेज नहीं बन सकी, कृपया थोड़ी देर बाद फिर कोशिश करें।","listening age {0}":"सुनने की उम्र {0}","#1 artist":"नंबर 1 कलाकार","Total listening this year":"इस साल कुल सुनने का समय","{0} h in total":"कुल {0} घंटे","{0} min per listening day":"प्रति सुनने वाले दिन {0} मिनट","Best day":"सबसे अच्छा दिन","Days with music":"संगीत वाले दिन","Days in a row (record)":"लगातार दिन (रिकॉर्ड)","Favourite hour":"पसंदीदा समय","Favourite day":"पसंदीदा दिन","Best month":"सबसे अच्छा महीना","Top artists":"टॉप कलाकार","Top songs":"टॉप गाने","#1 album":"नंबर 1 एल्बम","by":"द्वारा","Image saved to your downloads ✔":"इमेज आपके डाउनलोड में सेव हो गई ✔","No listening yet for {0}":"{0} के लिए अभी तक कुछ नहीं सुना गया","Yearly Rewind counts what you play from the moment it is installed on your desktop Spotify. Play a few songs and come back, or import your Spotify history to bring back past years.":"Yearly Rewind वही गिनता है जो आप अपने डेस्कटॉप Spotify पर इंस्टॉल होने के बाद चलाते हैं। कुछ गाने चलाकर वापस आइए, या पिछले सालों के लिए अपनी Spotify हिस्ट्री इम्पोर्ट कीजिए।","There is no mobile version: Spicetify only works on computers.":"मोबाइल वर्शन नहीं है: Spicetify सिर्फ़ कंप्यूटर पर चलता है।","Import my history":"मेरी हिस्ट्री इम्पोर्ट करें","(no error recorded)":"(कोई एरर दर्ज नहीं हुआ)","Your Rewind could not start":"आपका Rewind शुरू नहीं हो सका","Here is what happened. Nothing is sent by itself: copy the text or open the report, it will already be filled in.":"यह हुआ था। कुछ भी अपने आप नहीं भेजा जाता: टेक्स्ट कॉपी कीजिए या रिपोर्ट खोलिए, वह पहले से भरी हुई मिलेगी।","Report this problem":"इस समस्या की रिपोर्ट करें","Log copied ✔":"लॉग कॉपी हो गया ✔","Copy":"कॉपी करें","Reading your history…":"आपकी हिस्ट्री पढ़ी जा रही है…","Preparing your Rewind":"आपका Rewind तैयार हो रहा है","Up to a minute the first time":"पहली बार में एक मिनट तक लग सकता है","Cancel":"रद्द करें","Loading covers and artists…":"कवर और कलाकार लोड हो रहे हैं…","Analysing your genres…":"आपकी शैलियों का विश्लेषण हो रहा है…","Analysing your genres… {0}/{1}":"आपकी शैलियों का विश्लेषण हो रहा है… {0}/{1}","No backup folder yet: your data only lives inside Spotify.":"अभी कोई बैकअप फ़ोल्डर नहीं है: आपका डेटा सिर्फ़ Spotify के अंदर है।","Spotify is no longer allowed to write to your backup folder.":"Spotify को अब आपके बैकअप फ़ोल्डर में लिखने की अनुमति नहीं है।","The backup folder is not reachable (moved, renamed or protected).":"बैकअप फ़ोल्डर तक पहुँच नहीं हो पा रही (हटाया, नाम बदला या सुरक्षित किया गया)।","Could not copy: select the command by hand.":"कॉपी नहीं हो सका: कमांड को हाथ से चुनिए।","Command copied ✔":"कमांड कॉपी हो गया ✔","The “Allow” window no longer shows?":"«अनुमति दें» वाली विंडो अब नहीं दिखती?","Spotify may block it after several refusals or dismissals. To reset it:":"कई बार मना करने या बंद करने के बाद Spotify उसे रोक सकता है। उसे रीसेट करने के लिए:","Copy the command below":"नीचे दिया कमांड कॉपी करें","Press the Windows key, type PowerShell and open it":"Windows की दबाएँ, PowerShell लिखें और उसे खोलें","Open a terminal":"टर्मिनल खोलें","Paste with Ctrl+V, then press Enter":"Ctrl+V से पेस्ट करें, फिर Enter दबाएँ","Copy the command":"कमांड कॉपी करें","Spotify closes and reopens by itself. Your history is not touched.":"Spotify अपने आप बंद होकर दोबारा खुलता है। आपकी हिस्ट्री को कुछ नहीं होता।","Could not open the folder.":"फ़ोल्डर नहीं खुल सका।","Opens File Explorer in this folder (close it with Cancel)":"इसी फ़ोल्डर में फ़ाइल एक्सप्लोरर खोलता है (रद्द करें से बंद करें)","Open":"खोलें","Could not use this folder. Try again or pick another one.":"यह फ़ोल्डर इस्तेमाल नहीं हो सका। फिर कोशिश करें या दूसरा चुनें।","The permission window did not show. Choose your folder again.":"अनुमति वाली विंडो नहीं दिखी। अपना फ़ोल्डर दोबारा चुनें।","No permission received (window closed, clicked elsewhere or refused). You can try again.":"कोई अनुमति नहीं मिली (विंडो बंद हुई, कहीं और क्लिक हुआ या मना कर दिया गया)। आप फिर कोशिश कर सकते हैं।","1 · Folder":"1 · फ़ोल्डर","2 · Permission":"2 · अनुमति","Your data will go here":"आपका डेटा यहाँ रहेगा","Default folder":"डिफ़ॉल्ट फ़ोल्डर","Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open.":"छोटी विंडो में «एक्सेस दें» पर क्लिक करें, फिर «हर बार अनुमति दें» (या «अनुमति दें») पर। विंडो खुली हो तब कहीं और क्लिक न करें।","File Explorer opens on Documents. Keep Documents or pick any folder you like: a YearlyRewind folder is created inside.":"फ़ाइल एक्सप्लोरर Documents में खुलता है। Documents रखें या कोई भी फ़ोल्डर चुनें: उसके अंदर YearlyRewind नाम का फ़ोल्डर बन जाता है।","Choose the folder":"फ़ोल्डर चुनें","Choose my folder again":"मेरा फ़ोल्डर फिर से चुनें","Try again":"फिर कोशिश करें","Allow access":"एक्सेस दें","Change folder":"फ़ोल्डर बदलें","Window not showing? Repair":"विंडो नहीं दिख रही? ठीक करें","Trouble with the permission?":"अनुमति में दिक़्क़त है?","Delete the old folder":"पुराना फ़ोल्डर मिटाएँ","Deleting…":"मिटाया जा रहा है…","{0} file(s) deleted from the old folder":"पुराने फ़ोल्डर से {0} फ़ाइल मिटाई गईं","Could not delete: permission refused.":"मिटाया नहीं जा सका: अनुमति नहीं मिली।","Previous backup folder":"पिछला बैकअप फ़ोल्डर","Everything was copied to the new folder. What should happen to the files in the old one?":"सब कुछ नए फ़ोल्डर में कॉपी हो गया। पुराने फ़ोल्डर की फ़ाइलों का क्या करें?","Old folder":"पुराना फ़ोल्डर","Keep them (copy)":"रखें (कॉपी)","Backup folder":"बैकअप फ़ोल्डर","Permission needed":"अनुमति ज़रूरी है","Later":"बाद में","Automatic backup is on ✔":"ऑटोमैटिक बैकअप चालू है ✔"," · {0} plays recovered":" · {0} बार सुना हुआ वापस मिला","Backup paused: open Yearly Rewind, “My data”, then “Allow access”.":"बैकअप रुका है: Yearly Rewind खोलें, «मेरा डेटा», फिर «एक्सेस दें»।","Welcome to Yearly Rewind":"Yearly Rewind में आपका स्वागत है","Choose your language":"अपनी भाषा चुनें","Continue":"आगे बढ़ें","Automatic backup is working.":"ऑटोमैटिक बैकअप काम कर रहा है।","This Spotify version cannot write to a folder. Remember to use manual backup.":"यह Spotify वर्शन किसी फ़ोल्डर में नहीं लिख सकता। मैन्युअल बैकअप इस्तेमाल करना याद रखें।","Your data is here":"आपका डेटा यहाँ है","Your listening is continuously saved to a folder on your PC.":"आपका सुना हुआ लगातार आपके PC के एक फ़ोल्डर में सेव होता रहता है।","Back up your data":"अपने डेटा का बैकअप लें","You're all set":"सब तैयार है","Your listening is being tracked. Open the menu with the bar icon at the top of Spotify.":"आपका सुनना दर्ज हो रहा है। Spotify के ऊपर बार वाले आइकन से मेन्यू खोलें।","Automatic backup is not on yet.":"ऑटोमैटिक बैकअप अभी चालू नहीं है।","Finish":"पूरा करें","What's new":"नया क्या है","Bug fixes":"बग फ़िक्स","The update failed, your current version is kept.":"अपडेट नहीं हो सका, आपका मौजूदा वर्शन सुरक्षित है।","A new update is available":"नया अपडेट उपलब्ध है","Version {0}: code update":"वर्शन {0}: कोड अपडेट","Small improvements and fixes.":"छोटे सुधार और बग फ़िक्स।","Nothing is installed without your consent.":"आपकी मंज़ूरी के बिना कुछ भी इंस्टॉल नहीं होता।","Update":"अपडेट करें","Installing…":"इंस्टॉल हो रहा है…","Updated to version {0}":"वर्शन {0} पर अपडेट हो गया","Yearly Rewind: remember to back up your data (My data).":"Yearly Rewind: अपने डेटा का बैकअप लेना न भूलें (मेरा डेटा)।","Tracking":"ट्रैकिंग","Paused":"रुका हुआ"," · counted ✓":" · गिना गया ✓","Waiting for a song":"गाने का इंतज़ार","last listen":"आख़िरी बार सुना","{0} s ago":"{0} सेकंड पहले","{0} min ago":"{0} मिनट पहले","Backup on":"बैकअप चालू","Backup paused: click to fix":"बैकअप रुका है: ठीक करने के लिए क्लिक करें","Backup off":"बैकअप बंद","next in {0} s":"अगला {0} सेकंड में","saving…":"सेव हो रहा है…","next one at your next listen":"अगला आपके अगले गाने पर","Last: ":"आख़िरी: ","No backup yet":"अभी तक कोई बैकअप नहीं","Automatic backup":"ऑटोमैटिक बैकअप","Stopped while the extension is turned off":"एक्सटेंशन बंद रहने पर रुका हुआ","Change":"बदलें","Not available in this Spotify version: use manual backup":"इस Spotify वर्शन में उपलब्ध नहीं: मैन्युअल बैकअप इस्तेमाल करें","Could not open this folder. Try another one.":"यह फ़ोल्डर नहीं खुल सका। दूसरा चुनें।","Searching…":"खोज जारी है…","No backup found: this folder is very large, pick a more precise one.":"कोई बैकअप नहीं मिला: यह फ़ोल्डर बहुत बड़ा है, ज़्यादा सटीक फ़ोल्डर चुनें।","No backup found in this folder or its subfolders.":"इस फ़ोल्डर या उसके सब-फ़ोल्डर में कोई बैकअप नहीं मिला।","{0} file(s) found · {1} plays added or completed":"{0} फ़ाइल मिलीं · {1} बार सुना हुआ जोड़ा या पूरा किया गया","Could not read this folder.":"यह फ़ोल्डर पढ़ा नहीं जा सका।","Automatic backup (continuous)":"ऑटोमैटिक बैकअप (लगातार)","Last write: ":"आख़िरी बार लिखा गया: ","In Documents by default, or any folder you like":"डिफ़ॉल्ट रूप से Documents में, या आपकी पसंद के किसी भी फ़ोल्डर में","Turn on":"चालू करें","Location":"जगह","Permission trouble?":"अनुमति में दिक़्क़त है?","If the “Allow” window no longer shows":"अगर «अनुमति दें» वाली विंडो नहीं दिखती","Repair":"ठीक करें","Merge another folder":"दूसरा फ़ोल्डर मिलाएँ","Also searches subfolders, nothing is replaced":"सब-फ़ोल्डर में भी खोजता है, कुछ भी बदला नहीं जाता","Choose":"चुनें","Update ({0})":"अपडेट करें ({0})","What's new in version {0}":"वर्शन {0} में नया क्या है","See what's new":"नया क्या है देखें","New version {0} available":"नया वर्शन {0} उपलब्ध है","Update available":"अपडेट उपलब्ध है","✓ You're up to date (version {0})":"✓ आप अप-टू-डेट हैं (वर्शन {0})","Could not check right now, please try again later":"अभी जाँच नहीं हो सकी, कृपया बाद में कोशिश करें","Check":"जाँचें","Checking…":"जाँच हो रही है…","Updates":"अपडेट","Listening tracking":"सुनने की ट्रैकिंग","Yearly Rewind turned off":"Yearly Rewind बंद हो गया","Yearly Rewind turned on ✔":"Yearly Rewind चालू हो गया ✔","On: your listening is counted":"चालू: आपका सुनना गिना जा रहा है","Off: the extension is stopped, nothing is counted":"बंद: एक्सटेंशन रुका है, कुछ भी नहीं गिना जाता","Erase selection":"चुना हुआ मिटाएँ","{0} backup file(s) deleted":"{0} बैकअप फ़ाइल मिटाई गईं","Could not delete the files: permission refused.":"फ़ाइलें मिटाई नहीं जा सकीं: अनुमति नहीं मिली।","Settings and cache erased":"सेटिंग और कैश मिटा दिए गए","Selection erased":"चुना हुआ मिटा दिया गया","The history of {0} plays will be removed from Spotify.":"{0} बार सुनी हुई हिस्ट्री Spotify से हटा दी जाएगी।","The backup files in the chosen folder will be deleted.":"चुने हुए फ़ोल्डर की बैकअप फ़ाइलें मिटा दी जाएँगी।","Settings and cache will be reset (language, linked folder, setup).":"सेटिंग और कैश रीसेट हो जाएँगे (भाषा, जुड़ा हुआ फ़ोल्डर, सेटअप)।"," This cannot be undone.":" इसे वापस नहीं किया जा सकता।","What do you want to erase?":"आप क्या मिटाना चाहते हैं?","Listening history":"सुनने की हिस्ट्री","The plays stored inside Spotify":"Spotify के अंदर सेव की गई सुनवाई","Backup files":"बैकअप फ़ाइलें","The files in the current backup folder":"मौजूदा बैकअप फ़ोल्डर की फ़ाइलें","Settings and cache":"सेटिंग और कैश","Language, linked folder, tracking choice, cached images":"भाषा, जुड़ा हुआ फ़ोल्डर, ट्रैकिंग का चुनाव, कैश की गई इमेज","I understand":"मैं समझता/समझती हूँ","Back up first":"पहले बैकअप लें","Yearly Rewind is turned off":"Yearly Rewind बंद है","No tracking, no backup, no background task. Your data is kept.":"न ट्रैकिंग, न बैकअप, न कोई बैकग्राउंड काम। आपका डेटा सुरक्षित रहता है।","Turn back on":"फिर से चालू करें","Keep hidden":"छिपा रहने दें","Show":"दिखाएँ","Click to show":"दिखाने के लिए क्लिक करें","Nothing yet":"अभी कुछ नहीं","Year":"साल","▶ Play my Rewind":"▶ मेरा Rewind देखें","{0} is in progress: you can already watch your Rewind whenever you like. The final version will be ready on January 1, {1}.":"{0} अभी चल रहा है: आप अपना Rewind कभी भी देख सकते हैं। फ़ाइनल वर्शन 1 जनवरी {1} को तैयार होगा।","{0} is over: your Rewind is complete.":"{0} ख़त्म हो गया: आपका Rewind पूरा है।","minutes listened":"सुने गए मिनट","Importing…":"इम्पोर्ट हो रहा है…","{0} plays imported":"{0} बार सुना हुआ इम्पोर्ट हुआ",", {0} unreadable file(s)":", {0} फ़ाइल पढ़ी नहीं जा सकीं","JSON files sent by Spotify":"Spotify द्वारा भेजी गई JSON फ़ाइलें","Request my data":"मेरा डेटा माँगें","Import":"इम्पोर्ट करें","Manual backup":"मैन्युअल बैकअप","A file you can restore with Import":"एक फ़ाइल जिसे आप इम्पोर्ट से वापस ला सकते हैं","Back up":"बैकअप लें","File saved to your downloads ✔":"फ़ाइल आपके डाउनलोड में सेव हो गई ✔","Erase data":"डेटा मिटाएँ","You choose what is removed":"क्या हटेगा, यह आप तय करते हैं","Erase…":"मिटाएँ…","Windows (other)":"Windows (दूसरा)","Linux (other)":"Linux (दूसरा)","Menu":"मेन्यू","My year":"मेरा साल","My data":"मेरा डेटा","Settings":"सेटिंग","Backup":"बैकअप","Other":"अन्य","Every time":"हर बार","Sometimes":"कभी-कभी","Only once":"सिर्फ़ एक बार","Manual":"मैन्युअल","Not sure":"पक्का नहीं पता","Write your message first.":"पहले अपना संदेश लिखें।","Message copied: paste it into the GitHub page ✔":"संदेश कॉपी हो गया: उसे GitHub के पेज पर पेस्ट करें ✔","Open on GitHub":"GitHub पर खोलें"," · detected":" · पता चला"," · optional":" · वैकल्पिक","What you did, what you saw, what you expected.":"आपने क्या किया, क्या देखा, क्या उम्मीद थी।","What you would like to see, and why.":"आप क्या देखना चाहेंगे, और क्यों।","Detected: ":"पता चला: ","E.g. stories do not start":"जैसे: स्टोरी शुरू नहीं होतीं","E.g. a story about my evening artists":"जैसे: मेरे शाम के कलाकारों पर एक स्टोरी","Report a bug":"बग रिपोर्ट करें","Suggest an idea":"सुझाव दें","Fill it in, then open GitHub: everything is already organised for you.":"भरिए और GitHub खोलिए: सब कुछ पहले से सजा हुआ मिलेगा।","Describe your idea, the rest is prepared for you.":"अपना आइडिया बताइए, बाक़ी हम तैयार कर देंगे।","Short title":"छोटा शीर्षक","Your message":"आपका संदेश","Where does it happen?":"यह कहाँ होता है?","Not specified":"बताया नहीं गया","How often":"कितनी बार","Your system":"आपका सिस्टम","Extension install":"एक्सटेंशन इंस्टॉल","E.g. 1.2.60":"जैसे: 1.2.60","E.g. 2.40.0":"जैसे: 2.40.0","Console / errors":"कंसोल / एरर"," · filled automatically, editable":" · अपने आप भरा गया, बदला जा सकता है","Paste the console text here if you have it.":"अगर आपके पास कंसोल का टेक्स्ट है तो यहाँ पेस्ट करें।","How to copy Spotify's console":"Spotify का कंसोल कैसे कॉपी करें","1. In a terminal, run: spicetify enable-devtools. 2. In Spotify, press {0}. 3. Open the Console tab, redo the action that fails, select the red lines, copy, and paste them above. Nothing is recorded continuously: only the last 40 extension errors are kept in memory.":"1. टर्मिनल में चलाएँ: spicetify enable-devtools। 2. Spotify में {0} दबाएँ। 3. Console टैब खोलें, जो काम फ़ेल हो रहा है उसे दोबारा करें, लाल लाइनें चुनें, कॉपी करें और ऊपर पेस्ट करें। लगातार कुछ रिकॉर्ड नहीं होता: मेमोरी में सिर्फ़ एक्सटेंशन की आख़िरी 40 एरर रहती हैं।","Extension {0}. Detected info is locked. If a version could not be read, type it if you know it, otherwise leave it empty.":"एक्सटेंशन {0}। पता चली जानकारी लॉक है। अगर कोई वर्शन पढ़ा नहीं जा सका, तो पता हो तो लिखें, नहीं तो ख़ाली छोड़ दें।","See the message that will be sent":"जो संदेश भेजा जाएगा उसे देखें","A free GitHub account is needed. On the GitHub page, paste a screenshot with Ctrl+V.":"एक मुफ़्त GitHub खाता चाहिए। GitHub के पेज पर Ctrl+V से स्क्रीनशॉट पेस्ट करें।","Copy the message":"संदेश कॉपी करें","Message copied ✔":"संदेश कॉपी हो गया ✔","No GitHub account? ":"GitHub खाता नहीं है? ","Message me on X":"मुझे X पर लिखें","Installed twice (same version). Fix in Settings":"दो बार इंस्टॉल है (वही वर्शन)। सेटिंग में ठीक करें","Open PowerShell: Windows key, type PowerShell, Enter. Paste with Ctrl+V, then Enter.":"PowerShell खोलें: Windows की दबाएँ, PowerShell लिखें, Enter। Ctrl+V से पेस्ट करें, फिर Enter।","Open Terminal: Cmd+Space, type Terminal, Enter. Paste with Cmd+V, then Enter.":"Terminal खोलें: Cmd+Space, Terminal लिखें, Enter। Cmd+V से पेस्ट करें, फिर Enter।","Open a terminal (often Ctrl+Alt+T). Paste with Ctrl+Shift+V, then Enter.":"टर्मिनल खोलें (अक्सर Ctrl+Alt+T)। Ctrl+Shift+V से पेस्ट करें, फिर Enter।","Two different versions are installed: v{0} (the newest) and v{1} (behind). Mixing them corrupts stats and backups.":"दो अलग वर्शन इंस्टॉल हैं: v{0} (नया) और v{1} (पुराना)। दोनों को मिलाने से आँकड़े और बैकअप बिगड़ जाते हैं।","Both copies are v{0}: same version, but only one should stay.":"दोनों कॉपी v{0} हैं: वर्शन एक ही है, पर सिर्फ़ एक रहनी चाहिए।","The running copy is v{0}. The other copy's version could not be read.":"चल रही कॉपी v{0} है। दूसरी कॉपी का वर्शन पढ़ा नहीं जा सका।","Keep Marketplace (recommended)":"Marketplace वाली रखें (सुझाई गई)","Updates arrive by themselves. We only delete the manual copy.":"अपडेट अपने आप आते हैं। हम सिर्फ़ मैन्युअल कॉपी हटाते हैं।","Paste this command:":"यह कमांड पेस्ट करें:","Wait for Spotify to close and reopen by itself.":"Spotify के अपने आप बंद होकर दोबारा खुलने का इंतज़ार करें।","Delete the manual copy":"मैन्युअल कॉपी हटाएँ","Do not: uninstall from Marketplace, or you will have nothing left.":"यह न करें: Marketplace से अनइंस्टॉल, वरना कुछ नहीं बचेगा।","Keep the manual copy":"मैन्युअल कॉपी रखें","You manage updates yourself. We remove the Marketplace version, then put the latest file back.":"अपडेट आप ख़ुद संभालते हैं। हम Marketplace वाला वर्शन हटाकर सबसे नई फ़ाइल वापस रख देते हैं।","Open Marketplace, Installed extensions, then the bin on Yearly Rewind.":"Marketplace खोलें, इंस्टॉल किए गए एक्सटेंशन में जाएँ, फिर Yearly Rewind के कूड़ेदान पर क्लिक करें।","Paste this command: it replaces the old file with the latest version.":"यह कमांड पेस्ट करें: यह पुरानी फ़ाइल को सबसे नए वर्शन से बदल देता है।","Install the latest manual version":"सबसे नया मैन्युअल वर्शन इंस्टॉल करें","Do not: keep both, or remove Marketplace without updating the file.":"यह न करें: दोनों रखना, या फ़ाइल अपडेट किए बिना Marketplace हटाना।","Keep Marketplace":"Marketplace वाली रखें","Yearly Rewind is installed twice":"Yearly Rewind दो बार इंस्टॉल है","Choose which copy to keep before using the extension, or it will not work properly.":"एक्सटेंशन इस्तेमाल करने से पहले चुनें कि कौन-सी कॉपी रखनी है, वरना वह ठीक से काम नहीं करेगा।","If unsure, keep Marketplace.":"पक्का न हो तो Marketplace वाली रखें।","Your history is never touched. Restart Spotify once the command is done: this screen disappears by itself.":"आपकी हिस्ट्री को कभी हाथ नहीं लगाया जाता। कमांड पूरा होने पर Spotify दोबारा शुरू करें: यह स्क्रीन अपने आप हट जाएगी।","a terminal":"एक टर्मिनल","Open PowerShell: press the Windows key, type PowerShell, then Enter. Paste the command with Ctrl+V (or right-click), then press Enter.":"PowerShell खोलें: Windows की दबाएँ, PowerShell लिखें, फिर Enter। कमांड को Ctrl+V (या राइट-क्लिक) से पेस्ट करें और Enter दबाएँ।","Open Terminal: press Cmd+Space, type Terminal, then Enter. Paste the command with Cmd+V, then press Enter.":"Terminal खोलें: Cmd+Space दबाएँ, Terminal लिखें, फिर Enter। कमांड को Cmd+V से पेस्ट करें और Enter दबाएँ।","Open a terminal: often Ctrl+Alt+T. Paste the command with Ctrl+Shift+V, then press Enter.":"टर्मिनल खोलें: अक्सर Ctrl+Alt+T। कमांड को Ctrl+Shift+V से पेस्ट करें और Enter दबाएँ।","Spotify closes and reopens by itself at the end of a command. This is normal.":"कमांड के अंत में Spotify अपने आप बंद होकर दोबारा खुलता है। यह सामान्य है।","Installed twice: fix recommended":"दो बार इंस्टॉल: ठीक करना बेहतर है","Manual copy: uninstall (optional)":"मैन्युअल कॉपी: अनइंस्टॉल (वैकल्पिक)","The extension is installed from the Marketplace AND as a manual file, in the same version. It works, but one copy is useless. Recommended: turn off or delete the manual copy (the Marketplace keeps the extension up to date). Your history is not touched.":"एक्सटेंशन Marketplace से भी और मैन्युअल फ़ाइल के रूप में भी, एक ही वर्शन में इंस्टॉल है। यह चलता है, पर एक कॉपी बेकार है। सुझाव: मैन्युअल कॉपी बंद या डिलीट कर दें (Marketplace एक्सटेंशन को अपडेट रखता है)। आपकी हिस्ट्री को कुछ नहीं होता।","Optional: these commands are only for turning off or removing the extension. You do not need to do anything for it to work.":"वैकल्पिक: ये कमांड सिर्फ़ एक्सटेंशन बंद या हटाने के लिए हैं। उसके चलने के लिए आपको कुछ नहीं करना है।","Turn off the manual copy (the file stays)":"मैन्युअल कॉपी बंद करें (फ़ाइल रहेगी)","Turn off (the file stays, you can turn it back on)":"बंद करें (फ़ाइल रहेगी, आप फिर चालू कर सकते हैं)","Turn back on (after turning it off)":"फिर चालू करें (बंद करने के बाद)","Delete the manual copy for good":"मैन्युअल कॉपी हमेशा के लिए डिलीट करें","Remove for good (the file is deleted)":"हमेशा के लिए हटाएँ (फ़ाइल डिलीट हो जाती है)","The extension file is in {0}.":"एक्सटेंशन की फ़ाइल {0} में है।","Language":"भाषा","Setup":"सेटअप","Run the welcome steps again":"स्वागत के चरण फिर से चलाएँ","Run again":"फिर से चलाएँ","Support the project":"प्रोजेक्ट का साथ दें","Free and ad-free. If you enjoy it, a small coffee is appreciated.":"मुफ़्त और बिना विज्ञापन। पसंद आए तो एक कप चाय-कॉफ़ी का सहयोग बहुत अच्छा लगेगा।","Buy me a coffee":"मुझे एक कॉफ़ी पिलाएँ","Developed by ":"बनाने वाले: ","A form prepares a tidy message with your versions and system, to send on GitHub.":"एक फ़ॉर्म आपके वर्शन और सिस्टम के साथ एक करीने से तैयार संदेश बनाता है, जिसे आप GitHub पर भेज सकते हैं।","Loaded copies: ":"लोड हुई कॉपी: ","manual":"मैन्युअल","Your {0} Rewind is ready 🎉":"आपका {0} का Rewind तैयार है 🎉","{0} is over: see your year in music.":"{0} ख़त्म हो गया: संगीत में अपना साल देखिए।","Watch":"देखें","podcast":"पॉडकास्ट","audiobook":"ऑडियोबुक","A first step":"पहला क़दम","An hour of music":"एक घंटे का संगीत","It's taking shape":"रंग चढ़ने लगा है","500 minutes, well done!":"500 मिनट, बहुत बढ़िया!","Past 1,000!":"1,000 पार!","Serious music lover":"सच्चे संगीत प्रेमी","5,000 minutes, impressive":"5,000 मिनट, शानदार","10,000! Incredible":"10,000! कमाल है","Your life has a soundtrack":"आपकी ज़िंदगी का अपना साउंडट्रैक है","Magnificent":"लाजवाब","50,000 minutes, off the charts":"50,000 मिनट, बेमिसाल","Over 50 days of music!":"50 दिन से ज़्यादा का संगीत!","100,000: legendary":"1,00,000: ज़बरदस्त","Over 100 days of music!":"100 दिन से ज़्यादा का संगीत!","Do you ever sleep?":"क्या आप कभी सोते भी हैं?","You live inside the music":"आप तो संगीत में ही रहते हैं","One million. Eternal respect.":"एक मिलियन। हमेशा के लिए सलाम।","h":"घंटे","min":"मिनट","Top albums":"टॉप एल्बम","Installed twice: remove one copy":"दो बार इंस्टॉल है: एक कॉपी हटाएँ","The extension still works: the newest copy runs and the older one steps aside (on equal versions, the Marketplace copy). Remove one copy to keep things simple.":"एक्सटेंशन फिर भी चलता है: सबसे नई कॉपी चलती है और पुरानी पीछे हट जाती है (वर्शन बराबर हो तो Marketplace वाली)। बात सरल रखने के लिए एक कॉपी हटा दें।","Installed twice (Marketplace and manual). The update applies to both copies. To refresh the manual file itself, go to Settings.":"दो बार इंस्टॉल है (Marketplace और मैन्युअल)। अपडेट दोनों कॉपी पर लागू होता है। मैन्युअल फ़ाइल को भी नया करने के लिए सेटिंग में जाएँ।","Update both copies":"दोनों कॉपी अपडेट करें","Please update: the newer version brings fixes and improvements.":"कृपया अपडेट करें: नए वर्शन में सुधार और बेहतरी है।","The problem is fixed in the newer version. Please update.":"समस्या नए वर्शन में ठीक हो गई है। कृपया अपडेट करें।","This is the recommended version. A newer one has a known problem, nothing to do.":"यही सुझाया गया वर्शन है। नए वर्शन में एक ज्ञात समस्या है, आपको कुछ करने की ज़रूरत नहीं।","This version has a known problem. Please switch to the recommended version until it is fixed.":"इस वर्शन में एक ज्ञात समस्या है। ठीक होने तक कृपया सुझाए गए वर्शन पर जाएँ।","A problem is being fixed. Your data is safe, nothing to do on your side.":"एक समस्या ठीक की जा रही है। आपका डेटा सुरक्षित है, आपको कुछ करने की ज़रूरत नहीं।","Switch to this version":"इस वर्शन पर जाएँ","Hide":"छिपाएँ","Switched to a previous version because of a known problem.":"एक ज्ञात समस्या के कारण पिछले वर्शन पर लौटा गया।","Spotify may block it after several refusals. This command only resets that permission, nothing is deleted:":"कई बार मना करने के बाद Spotify इसे रोक सकता है। यह कमांड सिर्फ़ उस अनुमति को रीसेट करता है, कुछ भी मिटाया नहीं जाता:","No questions asked: Spotify closes and reopens by itself. Your history and your data folder are not touched.":"कोई सवाल नहीं: Spotify अपने-आप बंद होकर फिर खुल जाता है। तुम्हारी हिस्ट्री और डेटा फ़ोल्डर को छुआ नहीं जाता।","Fill in the title and the message first.":"पहले शीर्षक और संदेश भरो।","Fill in the title and the message first":"पहले शीर्षक और संदेश भरो","A random code counts the users (version, system, language). Never a name or any listening.":"एक रैंडम कोड यूज़र्स गिनता है (वर्शन, सिस्टम, भाषा)। कभी नाम या तुम क्या सुनते हो, यह नहीं।","Automatic: follows the light or dark look of Spotify, or of mcloud.":"ऑटोमैटिक: Spotify या mcloud का हल्का या गहरा रूप अपनाता है।","Bronze rank":"ब्रॉन्ज़ रैंक","Silver rank":"सिल्वर रैंक","Gold rank":"गोल्ड रैंक","Platinum rank":"प्लैटिनम रैंक","Diamond rank":"डायमंड रैंक","Master rank":"मास्टर रैंक","Legend rank":"लीजेंड रैंक","Eternal rank":"इटरनल रैंक","Show my stats":"मेरे स्टैट्स दिखाएँ","Hide my stats":"मेरे स्टैट्स छिपाएँ","Numbers will be blurred again":"आँकड़े फिर से धुंधले हो जाएँगे","Show every number, each time you open the menu":"मेन्यू खोलने पर हर बार सारे आँकड़े दिखाएँ","Share":"शेयर करें","{0} min · since {1}":"{0} मिनट · {1} से","Show all your numbers?":"अपने सभी आंकड़े दिखाएं?","Every number will stay visible each time you open the menu. You may spoil part of your Rewind before watching it. Are you sure?":"मेनू खोलने पर हर बार सारे आंकड़े दिखेंगे। देखने से पहले आपको अपने Rewind का कुछ हिस्सा पता चल सकता है। क्या आप निश्चित हैं?","Show all":"सब दिखाएं","Appearance":"रूप-रंग","Auto":"ऑटो","Automatic":"स्वचालित","Automatic: the mcloud style applies only when the mcloud theme is installed.":"स्वचालित: mcloud शैली केवल तभी लागू होती है जब mcloud थीम इंस्टॉल हो।","Choose a folder":"फ़ोल्डर चुनें","Dark":"डार्क","Default":"डिफ़ॉल्ट","Light":"लाइट","Light or dark mode":"लाइट या डार्क मोड","Loading the theme, a few seconds…":"थीम लोड हो रही है, कुछ सेकंड…","Menu style":"मेनू शैली","Modern":"मॉडर्न","Open PowerShell (Windows) or a terminal (macOS, Linux)":"PowerShell (Windows) या टर्मिनल (macOS, Linux) खोलें","Ready":"तैयार","Share this story":"यह स्टोरी शेयर करें","Theme applied":"थीम लागू हुई","They are saved inside Spotify, but they can disappear if you reinstall or reset Spicetify or Spotify. Pick a folder inside your Documents folder to keep them safe.":"ये Spotify के अंदर सेव होते हैं, लेकिन Spicetify या Spotify को दोबारा इंस्टॉल या रीसेट करने पर गायब हो सकते हैं। इन्हें सुरक्षित रखने के लिए Documents में कोई फ़ोल्डर चुनें।","Version {0} is ready. Nothing is installed without your consent.":"वर्शन {0} तैयार है। आपकी सहमति के बिना कुछ भी इंस्टॉल नहीं होता।","An update is ready. Nothing is installed without your consent.":"अपडेट तैयार है। आपकी सहमति के बिना कुछ भी इंस्टॉल नहीं होता।","View":"देखें","at your next listen":"आपके अगले सुनने पर","in {0} s":"{0} सेकंड में","online":"ऑनलाइन","users":"यूज़र","Your data is not protected":"आपका डेटा सुरक्षित नहीं है","Also: {0}":"साथ ही: {0}","Big waves of listening, then calm.":"सुनने की बड़ी लहरें, फिर शांति।","Daily regular":"रोज़ का साथी","Marathoner":"मैराथन श्रोता","Most of your favourites come from {0}":"आपके ज़्यादातर पसंदीदा {0} के हैं","Music takes over when the week stops.":"हफ़्ता ख़त्म होते ही संगीत छा जाता है।","Retro soul":"रेट्रो दिल","Sun chaser":"धूप का दीवाना","Trend chaser":"नए ट्रेंड का शिकारी","Wave listener":"लहरों में सुनने वाला","Weekend spirit":"वीकेंड वाला मिज़ाज","You listened on {0} days out of {1}":"आपने {1} में से {0} दिन संगीत सुना","You mostly play what just came out.":"आप ज़्यादातर वही सुनते हैं जो अभी रिलीज़ हुआ है।","You rarely let a day go by without music.":"आप शायद ही कोई दिन बिना संगीत के जाने देते हैं।","Your #1 song has {0} plays, far above the rest":"आपके नंबर 1 गाने को {0} बार सुना गया, बाकी से कहीं ज़्यादा","Your 7 busiest days make {0} % of your listening":"आपके 7 सबसे व्यस्त दिन आपके सुनने का {0} % हैं","Your favourites mostly came out around {0}":"आपके पसंदीदा ज़्यादातर {0} के आसपास रिलीज़ हुए","Your heart stayed in another decade.":"आपका दिल किसी और दशक में ही रह गया।","Your listening sessions hardly ever stop.":"आपके सुनने के सत्र शायद ही कभी रुकते हैं।","Your music follows the daylight.":"आपका संगीत दिन की रोशनी के साथ चलता है।","{0} % of your listening happens in the daytime":"आपका {0} % सुनना दिन में होता है","{0} % of your listening happens in the morning":"आपका {0} % सुनना सुबह होता है","{0} % of your listening happens late at night":"आपका {0} % सुनना देर रात होता है","{0} % of your listening happens on weekends":"आपका {0} % सुनना वीकेंड पर होता है","{0} % of your time went to {1}":"आपके समय का {0} % {1} को गया","{0} artists and no habit stands out":"{0} कलाकार और कोई आदत हावी नहीं","{0} different artists this year":"इस साल {0} अलग-अलग कलाकार","{0} new artists discovered this year":"इस साल {0} नए कलाकार खोजे","or on Reddit":"या Reddit पर","Spotify forgets the permission after a restart. Click “Allow access”, then “Allow on every visit” so it stays.":"Spotify रीस्टार्ट होने पर अनुमति भूल जाता है। “एक्सेस दें” पर क्लिक करें, फिर “Allow on every visit” चुनें ताकि यह बनी रहे।","Backup paused":"बैकअप रुका है","Spotify forgot the permission. Allow access again so your plays keep being saved.":"Spotify अनुमति भूल गया। एक्सेस फिर से दें ताकि आपके प्ले सहेजे जाते रहें।","Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open. After Spotify restarts you will be asked once more: choose “Allow on every visit”.":"“एक्सेस दें” पर क्लिक करें, फिर छोटी विंडो में “Allow on every visit” (या “Allow”) चुनें। जब तक वह खुली है, कहीं और क्लिक न करें। Spotify रीस्टार्ट होने पर एक बार फिर पूछा जाएगा: तब “Allow on every visit” चुनें।","Without a backup folder, your data is kept only inside Spotify. If you reinstall or reset Spotify or Spicetify, it can be lost. Pick a folder in Documents to keep it safe.":"बैकअप फ़ोल्डर के बिना तुम्हारा डेटा केवल Spotify के अंदर रहता है। Spotify या Spicetify को दोबारा इंस्टॉल या रीसेट करने पर वह खो सकता है। उसे सुरक्षित रखने के लिए Documents में एक फ़ोल्डर चुनो।","Soft":"सॉफ्ट","My other extensions":"मेरे अन्य एक्सटेंशन","More Spicetify extensions from the same developer.":"उसी डेवलपर के और Spicetify एक्सटेंशन।","A mini-menu on Spotify's repeat button: your repeat is kept when you skip a song, with plays per song and auto-stop.":"Spotify के रिपीट बटन पर एक मिनी-मेनू: गाना छोड़ने पर भी तुम्हारा रिपीट बना रहता है, हर गाने के प्ले और ऑटो-स्टॉप के साथ।","Open the Marketplace and show justttapo's extensions":"Marketplace खोलें और justttapo के एक्सटेंशन दिखाएँ","Spotify forgot the permission for the backup folder. Click here to allow it again.":"Spotify बैकअप फ़ोल्डर की अनुमति भूल गया। उसे फिर से देने के लिए यहाँ क्लिक करो।"}};
	function defaultLanguage() {
		const locale = (S.Locale?.getLocale?.() || navigator.language || "en").toLowerCase();
		const hit = LANGS.find(([code]) => locale.startsWith(code));
		return hit ? hit[0] : "en";
	}
	let lang = (() => { try { return localStorage.getItem("yearly-rewind:lang"); } catch { return null; } })();
	if (!LANGS.some(([code]) => code === lang)) lang = defaultLanguage();
	const COMPILED = {};
	function patternsFor(code) {
		if (COMPILED[code]) return COMPILED[code];
		const list = [];
		for (const [key, tx] of Object.entries(I18N[code] || {})) {
			if (!/\{\d\}/.test(key)) continue;
			const parts = key.split(/\{\d\}/);
			const re = new RegExp("^" + parts.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("([\\s\\S]*?)") + "$");
			list.push({ re, tx, weight: parts.join("").length });
		}
		list.sort((a, b) => b.weight - a.weight);
		return (COMPILED[code] = list);
	}
	function translate(en) {
		const dict = I18N[lang];
		if (!dict) return en;
		if (Object.prototype.hasOwnProperty.call(dict, en)) return dict[en];
		for (const p of patternsFor(lang)) {
			const m = p.re.exec(en);
			if (m) return p.tx.replace(/\{(\d)\}/g, (_, n) => { const v = m[Number(n) + 1]; return v === undefined ? "" : Object.prototype.hasOwnProperty.call(dict, v) ? dict[v] : v; });
		}
		return en;
	}
	const isFr = () => lang === "fr";
	const dateLocale = () => LOCALES[lang] || "en-US";
	const t = (fr, en) => (lang === "fr" ? fr : lang === "en" ? en : translate(en));
	const uMin = () => t("min", "min");
	const uH = () => t("h", "h");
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
				incomplete: !(item.name || m.title) || !(item.artists?.[0]?.name || m.artist_name) || undefined,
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
			incomplete: !(item.name || m.title) || undefined,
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

	const trackingOn = () => !!store.get("setup") && store.get("tracking") !== "off" && !suspended;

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

		if (session?.track.incomplete && track && session.track.uri === track.uri && !track.incomplete) session.track = track;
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

	const nativePrompt = async (fn) => {
		const host = document.getElementById("yearly-rewind-root");
		const before = host?.style.visibility;
		if (host) host.style.setProperty("visibility", "hidden", "important");
		try { return await fn(); }
		finally { if (host) host.style.setProperty("visibility", before || "visible", "important"); }
	};
	const pickFolder = (mode = "read", startIn = "documents") => nativePrompt(() => window.showDirectoryPicker({ mode, startIn }));
	const askPermission = (handle) => nativePrompt(() => handle.requestPermission({ mode: "readwrite" }));

	const RAW_PLATFORM = String(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || "");
	const OS_KNOWN = /mac|darwin|win|linux|x11|cros/i.test(RAW_PLATFORM);
	const OS = /mac|darwin/i.test(RAW_PLATFORM) ? "mac" : /win/i.test(RAW_PLATFORM) ? "win" : "linux";
	const PLATFORM = { win: { name: "Windows", shell: "PowerShell" }, mac: { name: "macOS", shell: "Terminal" }, linux: { name: "Linux", shell: "Terminal" } };
	function commandView(label, byOs) {
		const unix = byOs.mac === undefined || byOs.mac === byOs.linux;
		const list = OS_KNOWN ? [[OS, PLATFORM[OS].shell]] : unix ? [["win", "Windows · PowerShell"], ["linux", "macOS · Linux · Terminal"]] : [["win", "Windows · PowerShell"], ["mac", "macOS · Terminal"], ["linux", "Linux · Terminal"]];
		return div("yr-cmdset", ...list.map(([os, where]) => {
			const text = byOs[os] || byOs.linux || byOs.win;
			return div("yr-cmd", div("yr-cmdhead", label ? div("yr-muted", label) : null, el("span", { class: "yr-where" }, where)), div("yr-cmdrow", el("code", {}, text), el("button", { type: "button", class: "yr-btn", onclick: () => copyText(text) }, t("Copier", "Copy"))));
		}));
	}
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
			try { await target.removeEntry(name); } catch (e) { if (e?.name !== "NoModificationAllowedError" && e?.name !== "InvalidModificationError") throw e; }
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

	const isUnknown = (p) => !p.title || p.title === "?" || !p.artist || p.artist === "?";
	const healTried = new Set();
	let healing = null;
	function healUnknown() {
		healing ||= (async () => {
			const plays = await allPlays();
			const bad = plays.filter((p) => isUnknown(p) && /^spotify:(track|episode):/.test(p.uri || "") && !healTried.has(p.uri));
			const uris = [...new Set(bad.map((p) => p.uri))].slice(0, 80);
			if (!uris.length) return 0;
			const found = new Map();
			let next = 0;
			const worker = async () => {
				while (next < uris.length) {
					const uri = uris[next++];
					healTried.add(uri);
					try {
						const [, type, id] = uri.split(":");
						const m = await metadata(type, idToHex(id));
						if (type === "track") found.set(uri, { title: m.name, artist: m.artist?.[0]?.name, album: m.album?.name, img: fileUrl(m.album?.cover_group?.image) });
						else found.set(uri, { title: m.name, artist: m.show?.name, img: fileUrl(m.cover_image?.image || m.show?.cover_image?.image) });
					} catch {}
				}
			};
			await Promise.all([worker(), worker(), worker(), worker()]);
			const fixed = [];
			for (const p of bad) {
				const f = found.get(p.uri);
				if (!f || !f.title) continue;
				const q = { ...p };
				if (!q.title || q.title === "?") q.title = f.title;
				if ((!q.artist || q.artist === "?") && f.artist) q.artist = f.artist;
				if (!q.album && f.album) q.album = f.album;
				if (!q.img && f.img) q.img = f.img;
				delete q.incomplete;
				if (!isUnknown(q)) fixed.push(q);
			}
			if (fixed.length) {
				await putPlays(fixed);
				markDirty(fixed);
			}
			return fixed.length;
		})().catch((e) => { log.warn("[Rewind] repair skipped", e); return 0; }).finally(() => (healing = null));
		return healing;
	}
	async function viewPlays() {
		await Promise.race([healUnknown(), new Promise((r) => setTimeout(r, 5000))]);
		return (await snapshot()).filter((p) => !isUnknown(p));
	}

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
			if (!tags) errors++;
			else tags.forEach((g, rank) => scores.set(g, (scores.get(g) || 0) + subset[i].ms / (rank + 1)));
			onProgress?.(i + 1, subset.length);
		}
		onProgress?.(subset.length, subset.length);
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
			else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v);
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
.yr-dx{position:absolute;top:12px;right:12px;width:40px;height:40px;padding:10px;-webkit-app-region:no-drag;touch-action:manipulation;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2}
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
.yr-seg .yr-btn.yr-selected,.yr-seg .yr-btn.yr-selected:hover{background:rgba(76,240,138,.2)!important;border-color:#4cf08a!important;box-shadow:0 0 0 2px #4cf08a!important;font-weight:800}
:host(.yr-mc) .yr-seg .yr-btn.yr-selected,:host(.yr-mc) .yr-seg .yr-btn.yr-selected:hover{background:rgb(var(--am-ink,255 255 255)/.12)!important;border-color:var(--am-accent,#4cf08a)!important;box-shadow:0 0 0 2px var(--am-accent,#4cf08a)!important}
.yr-instant,.yr-instant *{animation:none!important}
.yr-themebox{align-items:stretch;text-align:left}
.yr-themebox h2{text-align:center}
.yr-tcol{display:flex;flex-direction:column;gap:8px;align-items:stretch}
.yr-seg{display:flex;flex-wrap:wrap;gap:8px}
.yr-seg.yr-five{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}
.yr-seg.yr-five .yr-btn{grid-column:span 2}
.yr-seg.yr-five .yr-btn:nth-child(n+4){grid-column:span 3}
.yr-seg .yr-btn{flex:1 1 90px;min-width:0;padding:9px 10px}
.yr-seg.off{opacity:.45}
.yr-seg.off .yr-btn{cursor:not-allowed}
.yr-warning{font-size:13px;line-height:1.5;padding:10px 14px;border-radius:14px;background:rgba(255,69,58,.14);border:1px solid rgba(255,105,97,.45);color:#ffd2cf}
.yr-danger,.yr-danger:hover{background:linear-gradient(180deg,#ff5b50,#e0352b);border-color:rgba(255,255,255,.35);color:#fff}
.yr-danger:hover{filter:brightness(1.1)}
.yr-btn:disabled{opacity:.4;cursor:not-allowed;filter:none}
.yr-confirm{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(8,6,14,.72);backdrop-filter:blur(10px);border-radius:inherit}
.yr-confirm .yr-dialog{max-width:92%;max-height:94%}
.yr-changes{align-self:stretch;padding:12px 14px;text-align:left;font-size:13px;line-height:1.6;border-radius:16px;background:rgba(255,255,255,.08);max-height:34vh;overflow:auto;flex:none}
.yr-changes{display:flex;flex-direction:column;gap:16px}
.yr-chg{display:grid;grid-template-columns:104px minmax(0,1fr);gap:12px;align-items:start;--c:#b69cff;--cb:rgba(182,156,255,.16)}
.yr-chg.fix{--c:#ffa14a;--cb:rgba(255,161,74,.16)}
.yr-kind{justify-self:start;padding:3px 11px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.04em;line-height:1.5;white-space:nowrap;color:var(--c);background:var(--cb)}
.yr-rail{list-style:none;margin:0;padding:0 0 0 20px;position:relative;display:flex;flex-direction:column;gap:12px}
.yr-rail::before{content:"";position:absolute;left:3px;top:.75em;bottom:.75em;width:1px;background:var(--c);opacity:.35}
.yr-rail li{position:relative}
.yr-rail li::before{content:"";position:absolute;left:-20px;top:.5em;width:7px;height:7px;border-radius:50%;background:var(--c)}
.yr-foot{flex:none;display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;min-height:34px}
.yr-version{background:none;border:0;padding:0;color:rgba(235,235,245,.55);font:600 12px inherit;font-family:inherit;cursor:pointer}
.yr-version:hover{color:#fff;text-decoration:underline}
.yr-update{padding:7px 14px!important;font-size:13px!important}
.yr-update,.yr-update:hover{background:#ffc542!important;color:#2a1c00!important;border-color:transparent!important}
.yr-update[hidden]{display:none}
.yr-notes{z-index:6}
a.yr-btn{text-decoration:none;display:inline-block}
a.yr-primary,a.yr-primary:hover{color:#04210f}
.yr-check{display:flex;gap:8px;align-items:center;font-size:14px;cursor:pointer}
.yr-spinner{width:44px;height:44px;border-radius:50%;border:4px solid rgba(255,255,255,.18);border-top-color:#4cf08a;animation:yr-spin .9s linear infinite}
.yr-progress{width:100%;height:8px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}
.yr-progress i{display:block;height:100%;width:0;border-radius:99px;background:#4cf08a;transition:width .25s linear}
.yr-percent{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;color:#fff}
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
.yr-entry>div:first-child{flex:1 1 260px;min-width:0}
.yr-entry .yr-actions{flex:none}
.yr-others{display:flex;flex-direction:column;gap:12px}
.yr-otherlist{display:flex;flex-direction:column;gap:12px}
.yr-other{display:flex;gap:14px;align-items:flex-start}
.yr-otherimg{width:72px;height:72px;border-radius:12px;object-fit:cover;flex:none;box-shadow:0 2px 10px rgba(0,0,0,.35)}
.yr-othertext{display:flex;flex-direction:column;gap:4px;min-width:0;align-items:flex-start}
.yr-othername{all:unset;cursor:pointer;font-weight:700;font-size:14px;color:inherit;text-decoration:underline;text-decoration-color:currentColor;text-underline-offset:3px}
.yr-othername:hover{opacity:.8}
.yr-spaced{margin-top:10px}
.yr-spaced>.yr-entry{margin-top:0}
*::-webkit-scrollbar{width:11px!important;height:11px!important;background:transparent!important}
*::-webkit-scrollbar-track{background:transparent!important;margin:6px 0}
*::-webkit-scrollbar-corner{background:transparent!important}
*::-webkit-scrollbar-thumb{background:var(--yr-sb)!important;border:3.5px solid transparent!important;background-clip:padding-box!important;border-radius:10px!important;min-height:34px;transition:background .15s}
*::-webkit-scrollbar-thumb:hover,*::-webkit-scrollbar-thumb:active{background:var(--yr-sbh)!important;background-clip:padding-box!important}
:host{--yr-sb:rgba(255,255,255,.2);--yr-sbh:rgba(255,255,255,.42)}
:host(.yr-light){--yr-sb:rgba(60,30,130,.26);--yr-sbh:rgba(60,30,130,.5)}
:host(.yr-md){--yr-sb:rgba(255,255,255,.16);--yr-sbh:rgba(255,255,255,.38)}
:host(.yr-md.yr-light){--yr-sb:rgba(34,28,66,.24);--yr-sbh:rgba(34,28,66,.48)}
:host(.yr-sf){--yr-sb:rgba(160,170,255,.3);--yr-sbh:rgba(160,170,255,.55)}
:host(.yr-sf.yr-light){--yr-sb:rgba(70,50,30,.28);--yr-sbh:rgba(70,50,30,.5)}
:host(.yr-mc){--yr-sb:rgb(var(--am-ink,255 255 255)/.2);--yr-sbh:rgb(var(--am-ink,255 255 255)/.42)}
.yr-btn.yr-off{opacity:.4;cursor:not-allowed}
.yr-statsline{display:flex;align-items:center;gap:7px;margin-top:6px;font-size:12.5px;color:rgba(255,255,255,.62)}
.yr-statsline i{width:8px;height:8px;border-radius:50%;background:#7a7a86;flex:none}
.yr-statsline.ok i{background:#4cf08a}
.yr-statsline.bad i{background:#ff6b6b}
.yr-statsline.bad{color:#ff9b9b}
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
.yr-toast.update{background:#17131f;border:1px solid rgba(255,197,66,.6);backdrop-filter:none}
.yr-topbar.yr-has-update::before{content:"";position:absolute;top:-3px;right:-3px;z-index:2;width:14px;height:14px;border-radius:50%;background:#ffc542;border:2px solid #0c0916;box-shadow:0 0 0 2px rgba(255,197,66,.35)}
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
.yr-cmdhead{display:flex;align-items:center;justify-content:space-between;gap:10px}
.yr-where{flex:none;font-size:10.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:2px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.22);opacity:.85}
.yr-cmdrow{display:flex;gap:8px;align-items:stretch;margin-top:6px}
.yr-cmdrow code{flex:1;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;padding:9px 10px;border-radius:8px;background:rgba(0,0,0,.35);font-size:12px;user-select:all}
.yr-chip:hover{background:rgba(255,255,255,.14)}
.yr-dot.warn{background:#ffb347}
.yr-new{color:#ffc542!important;font-weight:700}
.yr-noticebox{flex:none}
.yr-notice{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:12px;padding:10px 14px;border-radius:12px;border-left:3px solid #ffc542;background:rgba(255,197,66,.08);font-size:13px;line-height:1.4}
.yr-notice.urgent{border-left-color:#ff6b6b;background:rgba(255,107,107,.1)}
.yr-notice-text{flex:1 1 220px;min-width:0}
.yr-notice-text b{color:#ffc542}
.yr-notice.urgent .yr-notice-text b{color:#ff6b6b}
.yr-notice-actions{display:flex;gap:8px;flex:none}
.yr-bad-btn,.yr-bad-btn:hover{background:#ff6b6b;color:#2a0707;border-color:transparent}
.yr-ok{color:#4cf08a!important}
.yr-bad{color:#ff6b6b!important}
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
.yr-confirm .yr-repair{flex:none;border:0;background:none;padding:0;box-shadow:none}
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
.yr-titlebox{display:flex;flex-direction:column;gap:3px;min-width:0}
.yr-live{display:flex;align-items:center;gap:6px;font-size:11.5px;color:rgba(235,235,245,.6);font-weight:500}
.yr-live i{width:6px;height:6px;border-radius:50%;background:#1ed760;flex:none}
.yr-live[hidden]{display:none}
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
.yr-langs{flex-wrap:wrap}
.yr-about .yr-rnote{text-align:center;line-height:1.5;padding:2px 14px;text-wrap:balance}
.yr-about>h3,.yr-about>.yr-muted,.yr-about>.yr-row{text-align:center;justify-content:center}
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
.yr-tabwarn{color:#ff6b6b!important}
.yr-tabwarn::after{content:"";display:inline-block;width:7px;height:7px;margin-left:7px;border-radius:50%;background:#ff6b6b;vertical-align:middle}
.yr-tabwarn::before{content:"";display:inline-block;width:7px;height:7px;margin-right:7px;vertical-align:middle;visibility:hidden}
.yr-alert{margin-top:10px;border:1px solid rgba(255,107,107,.65)!important;background:rgba(255,107,107,.1)!important}
.yr-alert h3{color:#ff8a8a}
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
.yr-fire{position:relative;display:inline-block;--fa:#fff;--fb:transparent;--fc:#fff}
.yr-fire .yr-huge{position:relative;z-index:1;transition:color .4s}
.yr-fire.r0,.yr-tier.r0{--fa:#f2c9a0;--fb:#c0702a;--fc:#8f5222}
.yr-fire.r1,.yr-tier.r1{--fa:#f4f8fc;--fb:#a9bdd2;--fc:#7690ab}
.yr-fire.r2,.yr-tier.r2{--fa:#fff0a8;--fb:#ffbb22;--fc:#d98200}
.yr-fire.r3,.yr-tier.r3{--fa:#eafdff;--fb:#53e1ff;--fc:#1fa3c9}
.yr-fire.r4,.yr-tier.r4{--fa:#ebe3ff;--fb:#8a82ff;--fc:#35d8ff}
.yr-fire.r5,.yr-tier.r5{--fa:#ffd9f8;--fb:#e24dff;--fc:#7b3dff}
.yr-fire.r6,.yr-tier.r6{--fa:#ffe5ad;--fb:#ff4d2e;--fc:#ff9a1f}
.yr-fire.r7,.yr-tier.r7{--fa:#fff;--fb:#ffd86b;--fc:#6fe3ff}
.yr-fire:is(.r0,.r1,.r2,.r3,.r4,.r5,.r6,.r7) .yr-huge{color:var(--fa);text-shadow:0 .5cqw 1.8cqw var(--fc)}
.yr-fire:is(.r1,.r2,.r3,.r4,.r7) .yr-huge{background:linear-gradient(100deg,var(--fc) 0 26%,var(--fa) 40%,#fff 50%,var(--fa) 60%,var(--fc) 74% 100%) 0 0/260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 0 1.6cqw var(--fb));animation:yr-sheen 3.2s linear infinite}
.yr-fire.r4 .yr-huge{animation:yr-sheen 2.6s linear infinite,yr-hue 6s linear infinite}
.yr-fire.r7 .yr-huge{background:linear-gradient(100deg,#ff6b6b,#ffd86b,#6bff9c,#6fe3ff,#b69cff,#ff6bd6,#ff6b6b) 0 0/300% 100%;-webkit-background-clip:text;background-clip:text;animation:yr-sheen 2.2s linear infinite;filter:drop-shadow(0 0 2.4cqw var(--fb))}
.yr-fire:is(.r5,.r6) .yr-huge{text-shadow:0 -.6cqw 1.6cqw var(--fb),0 -1.6cqw 3.4cqw var(--fb),0 -3cqw 6cqw var(--fb);animation:yr-flick .25s steps(2) infinite alternate}
.yr-fire.r6 .yr-huge{text-shadow:0 -.8cqw 2cqw var(--fb),0 -2.2cqw 4.6cqw var(--fb),0 -4cqw 8cqw var(--fc)}
.yr-fire.burst{animation:yr-burst .8s cubic-bezier(.2,1.4,.4,1)}
.yr-sparks{position:absolute;left:0;right:0;top:10%;bottom:30%;pointer-events:none;display:none}
.yr-fire:is(.r2,.r3,.r4,.r5,.r6,.r7) .yr-sparks{display:block}
.yr-fire.r2 .yr-sparks i:nth-child(n+5),.yr-fire.r3 .yr-sparks i:nth-child(n+7),.yr-fire.r4 .yr-sparks i:nth-child(n+9){display:none}
.yr-sparks i{position:absolute;top:30%;width:1.1cqw;height:1.1cqw;border-radius:50%;background:var(--fb);box-shadow:0 0 1.4cqw var(--fb);opacity:0;animation:yr-spark 1.6s ease-out infinite}
.yr-fire:is(.r5,.r6,.r7) .yr-sparks i{width:1.5cqw;height:1.5cqw}
.yr-fire:is(.r6,.r7) .yr-sparks i{animation-duration:1.1s}
.yr-fire::before,.yr-fire::after{content:"";position:absolute;left:50%;top:50%;width:34cqw;height:34cqw;margin:-17cqw 0 0 -17cqw;border-radius:50%;border:.7cqw solid var(--fb);opacity:0;pointer-events:none}
.yr-fire:is(.r3,.r4,.r5,.r6,.r7)::before{animation:yr-ring 2.6s ease-out infinite}
.yr-fire:is(.r6,.r7)::after{animation:yr-ring 2.6s ease-out 1.3s infinite}
.yr-fire.burst::before{animation:yr-shock .9s ease-out both}
.yr-tierrow{min-height:6.4cqh;display:flex;align-items:center;justify-content:center}
.yr-tier{display:inline-flex;align-items:center;gap:1.8cqw;padding:1.3cqw 4cqw;border-radius:99px;font:800 3.6cqw var(--disp,inherit);letter-spacing:.16em;text-transform:uppercase;color:#190f26;background:linear-gradient(100deg,var(--fc),var(--fa) 50%,var(--fc));opacity:0;transform:scale(.6)}
.yr-tier:not(.r0):not(.r1):not(.r2):not(.r3):not(.r4):not(.r5):not(.r6):not(.r7){display:none}
.yr-tier.on{animation:yr-pop .6s cubic-bezier(.2,1.3,.4,1) both;opacity:1}
.yr-tier svg{width:4.2cqw;height:4.2cqw;flex:none}
.yr-tier.r7{box-shadow:0 0 3cqw var(--fb)}
.yr-ladder{display:flex;justify-content:center;gap:1.8cqw;margin-top:1.4cqh}
.yr-ladder i{width:4.4cqw;height:1.2cqw;border-radius:99px;background:rgba(255,255,255,.16);transition:background .35s,box-shadow .35s,transform .35s}
.yr-ladder i.pre{background:rgba(255,255,255,.5)}
.yr-ladder i.on{transform:scaleY(1.5);box-shadow:0 0 2cqw var(--c);background:var(--c)}
.yr-ladder i.r0{--c:#c0702a}.yr-ladder i.r1{--c:#a9bdd2}.yr-ladder i.r2{--c:#ffbb22}.yr-ladder i.r3{--c:#53e1ff}.yr-ladder i.r4{--c:#8a82ff}.yr-ladder i.r5{--c:#e24dff}.yr-ladder i.r6{--c:#ff4d2e}.yr-ladder i.r7{--c:#6fe3ff}
.yr-fire.wait .yr-huge{opacity:.35;animation:yr-wait .7s ease-in-out infinite alternate}
@keyframes yr-wait{to{opacity:.85}}
@keyframes yr-sheen{from{background-position:0 0}to{background-position:-260% 0}}
@keyframes yr-hue{from{filter:drop-shadow(0 0 1.6cqw var(--fb)) hue-rotate(0)}to{filter:drop-shadow(0 0 1.6cqw var(--fb)) hue-rotate(360deg)}}
@keyframes yr-ring{0%{opacity:.55;transform:scale(.35)}100%{opacity:0;transform:scale(.85)}}
@keyframes yr-shock{0%{opacity:.8;transform:scale(.3)}100%{opacity:0;transform:scale(1.5)}}
@keyframes yr-flick{from{transform:translateY(0);filter:brightness(1)}to{transform:translateY(-.5cqw);filter:brightness(1.12)}}
@keyframes yr-burst{0%{transform:scale(.7)}60%{transform:scale(1.18)}100%{transform:scale(1)}}
@keyframes yr-spark{0%{opacity:0;transform:translateY(0) scale(1)}15%{opacity:.95}100%{opacity:0;transform:translateY(-15cqw) scale(.3)}}
.yr-topbar{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:none!important;position:relative!important;overflow:visible!important;width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;padding:0!important;margin:0 8px!important;border-radius:50%!important;border:1px solid rgba(255,255,255,.18)!important;cursor:pointer;box-sizing:border-box!important;color:#fff!important;background:radial-gradient(90% 90% at 10% 0,#8b5cff,transparent 62%),radial-gradient(80% 80% at 100% 100%,#2ee6ff,transparent 62%),radial-gradient(60% 60% at 100% 0,#ff5e7a,transparent 70%),#0c0916!important}
.yr-topbar{position:relative!important;align-self:center!important}
.yr-topbar::after{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:.16;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.5 0 0 0 -.5'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.yr-topbar:hover{filter:brightness(1.18)}
.yr-themepill{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:100000;display:flex;align-items:center;gap:10px;padding:9px 16px;border-radius:999px;background:rgba(20,16,36,.94);color:#fff;font:600 13px/1.2 -apple-system,"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.14);pointer-events:none;white-space:nowrap}
.yr-themespin{width:14px;height:14px;border-radius:50%;border:2px solid rgba(255,255,255,.25);border-top-color:#4cf08a;animation:yr-spin .8s linear infinite}
.yr-themepill.done .yr-themespin{animation:none;border-color:#4cf08a;background:#4cf08a}
:host(.yr-light) .yr-themepill{background:#fff;color:#1d1830;border-color:rgba(34,28,66,.14);box-shadow:0 8px 28px rgba(34,28,66,.22)}
:host(.yr-light) .yr-themespin{border-color:rgba(34,28,66,.18);border-top-color:#14a84e}
:host(.yr-light) .yr-themepill.done .yr-themespin{border-color:#14a84e;background:#14a84e}
.yr-chip.yr-bk{width:292px;max-width:100%;flex:none}
.yr-chip.yr-bk .yr-chipbox{min-width:0;flex:1}
.yr-chip.yr-bk .yr-chiptext,.yr-chip.yr-bk small{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.yr-topbar.yr-env-light{border-color:rgba(34,28,66,.2)!important;color:#2a2150!important;background:radial-gradient(90% 90% at 10% 0,rgba(139,92,255,.5),transparent 62%),radial-gradient(80% 80% at 100% 100%,rgba(46,230,255,.5),transparent 62%),radial-gradient(60% 60% at 100% 0,rgba(255,94,122,.35),transparent 70%),#fff!important}
.yr-topbar.yr-env-light::after{display:none}
.yr-topbar.yr-env-light.yr-has-update::before{border-color:#fff}
.yr-topbar.yr-env-mc{border-color:rgb(var(--am-ink,255 255 255)/.16)!important;color:rgb(var(--am-ink,255 255 255)/.92)!important;background:rgb(var(--am-ink,255 255 255)/.1)!important}
.yr-topbar.yr-env-mc::after{display:none}
.yr-topbar.yr-env-mc.yr-has-update::before{border-color:var(--am-settings-window,#2c2c2c)}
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
.yr-hd{text-wrap:balance;font-family:var(--disp);font-weight:800;line-height:1;letter-spacing:-.005em;text-transform:uppercase;font-variation-settings:"wdth" 75;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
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
.yr-glyph>i{position:absolute;border:.9cqw solid #fff;border-radius:50%}
.yr-glyph>i:nth-child(1){inset:0}
.yr-glyph>i:nth-child(2){inset:4cqw;border-color:var(--c);opacity:.8}
.yr-glyph svg{position:absolute;left:8cqw;top:8cqw;width:18cqw;height:18cqw}
.yr-proof{display:flex;align-items:center;justify-content:center;gap:2cqw;font-size:3.5cqw;line-height:1.25;text-align:center;max-width:84cqw}
.yr-proof i{flex:none;width:2.2cqw;height:2.2cqw;border-radius:50%}
.yr-also{font-size:3.2cqw;opacity:.72;margin-top:1.4cqh;letter-spacing:.02em}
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
.yr-sbtn{border:1px solid rgba(255,255,255,.4);border-radius:999px;background:rgba(255,255,255,.18);color:#fff;font:600 14px inherit;font-family:inherit;padding:10px 20px;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.24);transition:background .2s,transform .2s}
.yr-sbtn:hover{background:rgba(255,255,255,.28)}
.yr-sbtn:active{transform:scale(.96)}
.yr-sbtn.yr-sgo,.yr-sbtn.yr-sgo:hover{background:linear-gradient(180deg,#4cf08a,#1ed760);color:#04210f;border-color:rgba(255,255,255,.4)}
.yr-sbtn.yr-sgo:hover{filter:brightness(1.08)}
.yr-sbtn:disabled{opacity:.6;cursor:wait}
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
.yr-sharebtn{all:unset;cursor:pointer;position:absolute;right:3cqw;bottom:calc(2.4cqh + 3.4cqw);z-index:5;display:flex;align-items:center;gap:1.4cqw;padding:1.8cqw 3cqw;border-radius:999px;background:rgba(8,6,16,.72);border:1px solid rgba(255,255,255,.24);color:#fff;font:600 3cqw var(--disp,inherit);backdrop-filter:blur(8px);transition:transform .2s,background .2s}
.yr-sharebtn svg{width:3.8cqw;height:3.8cqw}
.yr-sharebtn:hover{background:rgba(8,6,16,.88);transform:scale(1.05)}
.yr-sharebtn[hidden]{display:none}
.yr-sharebtn:disabled{opacity:.6;cursor:wait}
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
.yr-yearnote{font-size:12px;margin:8px 0 10px}
.yr-statbar{display:flex;justify-content:flex-end;margin:0 0 8px}
.yr-statbtn{display:inline-flex;align-items:center;gap:7px;padding:5px 12px;font-size:12px}
.yr-statbtn svg{width:16px;height:16px;flex:none}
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
.yr-notesdlg{align-items:stretch;text-align:left;width:min(540px,92vw);padding:30px 26px 26px;gap:12px}
.yr-dialog:has(>.yr-dbar){overflow:hidden}
.yr-dbar{position:relative;z-index:2;flex:none;align-self:stretch;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:54px;padding:8px 10px 8px 24px;border-bottom:1px solid transparent;text-align:left;transition:border-color .2s ease}
.yr-dbar.on{border-bottom-color:rgba(255,255,255,.1)}
.yr-dbar.solo{position:absolute;top:0;right:0;left:auto;align-self:auto;min-height:0;padding:10px;border:0;z-index:3}
.yr-dbar-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px;font-weight:800;color:#fff}
.yr-dbar .yr-dx{position:static;margin-left:auto;flex:none}
.yr-dbody{flex:1 1 auto;min-height:0;align-self:stretch;overflow:auto;display:flex;flex-direction:column;overscroll-behavior:contain}

.yr-overlay:not(.yr-ambient):not(.yr-ambient):not(.yr-ambient):not(.yr-ambient):not(.yr-ambient):not(.yr-ambient),.yr-overlay:not(.yr-ambient):not(.yr-ambient):not(.yr-ambient):not(.yr-ambient):not(.yr-ambient):not(.yr-ambient)>.yr-confirm{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.yr-hit{display:none;position:fixed;inset:0;z-index:99998;background:transparent;-webkit-app-region:drag;clip-path:polygon(84px 0,calc(100% - 160px) 0,calc(100% - 160px) 44px,100% 44px,100% 100%,0 100%,0 44px,84px 44px)}
.yr-root:has(.yr-overlay.yr-ambient)>.yr-hit{display:block}
.yr-overlay :is(.yr-btn,.yr-tab,.yr-version):not(.yr-bugbtn):not(.yr-dx){white-space:nowrap;min-width:0;max-width:100%;overflow:hidden}
.yr-mqin{display:inline-flex;align-items:center;gap:inherit;white-space:nowrap;will-change:transform}
.yr-mq .yr-mqin{animation:yr-mq var(--mqd,6s) ease-in-out infinite alternate}
@keyframes yr-mq{0%,18%{transform:translateX(0)}82%,100%{transform:translateX(calc(var(--mqx,0px) * -1))}}
.yr-one{white-space:nowrap!important;overflow-wrap:normal!important}
@media (prefers-reduced-motion:reduce){.yr-mq .yr-mqin{animation:none}}
.yr-overlay{pointer-events:none}
.yr-overlay>*{pointer-events:auto}
.yr-overlay>.yr-confirm{pointer-events:none}
.yr-overlay>.yr-confirm>*{pointer-events:auto}
.yr-overlay>:not(.yr-confirm){transition:opacity .12s}
.yr-overlay:has(>.yr-confirm)>:not(.yr-confirm){opacity:.6}
.yr-chip.yr-bk{position:relative}
.yr-bkbang{flex:none;width:16px;height:16px;border-radius:50%;background:#ffa14a;color:#2a1700;font-size:11px;font-weight:800;line-height:16px;text-align:center;margin-left:8px}
.yr-bktip{display:block;position:absolute;right:0;top:calc(100% + 8px);width:min(290px,78vw);box-sizing:border-box;padding:10px 12px;border-radius:10px;background:#1c1830;color:#f2f0fc;border:1px solid rgba(255,255,255,.14);font-size:12px;font-weight:500;line-height:1.4;font-family:inherit;text-align:left;white-space:normal;box-shadow:0 8px 24px rgba(0,0,0,.35);opacity:0;visibility:hidden;transform:translateY(-3px);transition:opacity .12s,transform .12s,visibility .12s;pointer-events:none;z-index:30;cursor:default}
.yr-chip.yr-bk:hover .yr-bktip,.yr-chip.yr-bk:focus-visible .yr-bktip{opacity:1;visibility:visible;transform:none}
.yr-overlay.yr-ambient{pointer-events:auto}
.yr-overlay *{-webkit-app-region:no-drag}
.yr-notesdlg h2{font-size:20px;line-height:1.25;margin-top:0}
.yr-notesdlg .yr-changes{max-height:none;overflow:visible;background:none;padding:0;font-size:14px;line-height:1.55}
.yr-dupnote{align-self:stretch;text-align:left;background:rgba(255,107,107,.12);border:0;border-left:3px solid #ff6b6b;border-radius:0 8px 8px 0;padding:8px 12px;color:#ff9a9a;font:700 12.5px inherit;font-family:inherit;cursor:pointer}
.yr-dupnote:hover{text-decoration:underline}
.yr-adv.urgent{border:1px solid #ff6b6b;background:rgba(255,107,107,.1)}
.yr-adv.urgent summary{color:#ff9a9a;font-weight:800}
.yr-adv.urgent summary::before{content:"! "}
.yr-adv.opt summary{color:rgba(235,235,245,.75)}
@media (prefers-reduced-motion:reduce){.yr-sec.on .yr-rib{animation:none}}
@media (prefers-reduced-motion:reduce){.yr-in,.yr-pop,.yr-col i,.yr-blob,.yr-fill{animation:none}}
`;
	const BAR = "html body #global-nav-bar button.yr-topbar.yr-topbar.yr-topbar.yr-topbar";
	const BAR_CSS = `${BAR}{display:inline-flex!important;visibility:visible!important;pointer-events:auto!important;opacity:1!important;transform:none!important;width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;min-height:34px!important;padding:0!important;margin:0 8px!important;border-radius:50%!important;border:1px solid rgba(255,255,255,.18)!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:radial-gradient(90% 90% at 10% 0,#8b5cff,transparent 62%),radial-gradient(80% 80% at 100% 100%,#2ee6ff,transparent 62%),radial-gradient(60% 60% at 100% 0,#ff5e7a,transparent 70%),#0c0916!important}
${BAR}.yr-env-light{border-color:rgba(34,28,66,.2)!important;background:radial-gradient(90% 90% at 10% 0,rgba(139,92,255,.5),transparent 62%),radial-gradient(80% 80% at 100% 100%,rgba(46,230,255,.5),transparent 62%),radial-gradient(60% 60% at 100% 0,rgba(255,94,122,.35),transparent 70%),#fff!important}
${BAR}.yr-env-mc{border-color:rgb(var(--am-ink,255 255 255)/.16)!important;background:rgb(var(--am-ink,255 255 255)/.1)!important}
${BAR} svg{width:auto!important;height:auto!important}`;
	const OUTER_CSS = CSS.split("\n").filter((line) => /^\.yr-top(bar)?[\s{:.]/.test(line)).join("\n") + "\n" + BAR_CSS;
	const ROOT_CSS = `.yr-root{font-family:-apple-system,"SF Pro Display","Segoe UI Variable Display",var(--font-family,system-ui),sans-serif;font-size:16px;line-height:1.4;color:#fff;pointer-events:none;-webkit-font-smoothing:antialiased;text-align:start;letter-spacing:normal;text-transform:none}
.yr-root *{box-sizing:border-box}
.yr-hit,.yr-snack,.yr-toast{pointer-events:auto}`;

	const MC_CSS = `
:host(.yr-mc) .yr-root{font-family:-apple-system,BlinkMacSystemFont,"mcloud Inter","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;letter-spacing:-.01em;color:var(--am-text,rgb(255 255 255/.847))}
:host(.yr-mc) .yr-overlay{color:var(--am-text,rgb(255 255 255/.847));color-scheme:dark;font-family:inherit}
:host(.yr-mc.yr-mc-light) .yr-overlay{color-scheme:light}
:host(.yr-mc) .yr-overlay:not(.yr-ambient){background:rgb(0 0 0/.26)}
:host(.yr-mc) .yr-confirm{background:rgb(0 0 0/.3)}
:host(.yr-mc) :is(.yr-panel,.yr-dialog){background:color-mix(in srgb,var(--am-settings-window,#2c2c2c) 92%,transparent);border:0;border-radius:16px;backdrop-filter:blur(40px) saturate(1.8);box-shadow:var(--am-rim-lines,inset 0 0 0 .5px #000000d9,inset 0 1px #ffffff1f,inset 0 1.5px #ffffff33,inset 0 -1px #ffffff1f,inset 0 -1.5px #ffffff30),0 22px 70px #0000008c;color:var(--am-text,rgb(255 255 255/.847))}
:host(.yr-mc.yr-mc-solid) :is(.yr-panel,.yr-dialog){background:var(--am-settings-window,#2c2c2c);backdrop-filter:none}
:host(.yr-mc) :is(.yr-panel,.yr-dialog)::after{display:none}
:host(.yr-mc) .yr-panel h1,:host(.yr-mc) .yr-dialog h2,:host(.yr-mc) .yr-box h3,:host(.yr-mc) .yr-dbar-title{color:var(--am-label,rgb(255 255 255/.847))}
:host(.yr-mc) .yr-panel h1{font-weight:700;letter-spacing:-.02em}
:host(.yr-mc) .yr-dbar-title{font-size:14px;font-weight:600}
:host(.yr-mc) .yr-box h3{font-size:13px;font-weight:600}
:host(.yr-mc) :is(.yr-muted,.yr-sub){color:var(--am-sub,rgb(255 255 255/.549));font-weight:400}
:host(.yr-mc) :is(.yr-card,.yr-box,.yr-stat,.yr-mini){background:rgb(var(--am-ink,255 255 255)/.05);border:0;box-shadow:inset 0 0 0 .5px rgb(var(--am-ink,255 255 255)/.07);border-radius:10px;backdrop-filter:none}
:host(.yr-mc) .yr-card b{font-weight:700;color:var(--am-label,rgb(255 255 255/.847))}
:host(.yr-mc) .yr-alert{border:1px solid rgba(255,107,107,.55)!important;background:rgba(255,107,107,.1)!important}
:host(.yr-mc) .yr-btn{border:0;border-radius:7px;background:rgb(var(--am-ink,255 255 255)/.1);color:var(--am-text,rgb(255 255 255/.847));box-shadow:inset 0 .5px rgb(var(--am-ink,255 255 255)/.1);font-weight:500;backdrop-filter:none}
:host(.yr-mc) .yr-btn:hover{background:rgb(var(--am-ink,255 255 255)/.17)}
:host(.yr-mc) .yr-btn:active{transform:none;background:rgb(var(--am-ink,255 255 255)/.24)}
:host(.yr-mc) :is(.yr-primary,.yr-primary:hover){background:var(--am-accent,#fa2d48);color:#fff;border:0;box-shadow:none;font-weight:600;filter:none}
:host(.yr-mc) .yr-primary:hover{background:var(--am-accent-focus,var(--am-accent,#ff4059))}
:host(.yr-mc) .yr-update,:host(.yr-mc) .yr-update:hover{background:#ffc542!important;color:#2a1c00!important}
:host(.yr-mc) :is(.yr-btn,.yr-tab,.yr-chip,.yr-switch,.yr-dx):focus-visible{outline:2px solid var(--am-accent-focus,var(--am-accent,#ff4059));outline-offset:2px}
:host(.yr-mc) .yr-tabs{background:rgb(var(--am-ink,255 255 255)/.1);border:0;border-radius:8px;padding:2px;gap:2px;margin-top:14px}
:host(.yr-mc) .yr-tab{border-radius:6px;padding:7px 4px;margin:0;border:0;color:var(--am-text,rgb(255 255 255/.847));font-weight:500;font-size:13px}
:host(.yr-mc) .yr-tab[aria-selected=true]{background:rgb(var(--am-ink,255 255 255)/.24);border:0;border-image:none;box-shadow:0 1px 2px #0004;color:var(--am-label,#fff)}
:host(.yr-mc) .yr-tabwarn{color:#ff6b6b!important}
:host(.yr-mc) .yr-switch{width:34px;height:20px;padding:2px;background:rgb(var(--am-ink,255 255 255)/.16)}
:host(.yr-mc) .yr-switch i{width:16px;height:16px;box-shadow:0 1px 2px #0006}
:host(.yr-mc) .yr-switch[aria-checked="true"]{background:var(--am-accent,#fa2d48)}
:host(.yr-mc) .yr-switch[aria-checked="true"] i{transform:translateX(14px)}
:host(.yr-mc) .yr-chip{border:0;border-radius:7px;background:rgb(var(--am-ink,255 255 255)/.1);color:var(--am-text,rgb(255 255 255/.847));backdrop-filter:none}
:host(.yr-mc) .yr-chip:hover{background:rgb(var(--am-ink,255 255 255)/.17)}
:host(.yr-mc) .yr-dx{border:0;background:rgb(var(--am-ink,255 255 255)/.1);color:var(--am-text,rgb(255 255 255/.847))}
:host(.yr-mc) .yr-dx:hover{background:rgb(var(--am-ink,255 255 255)/.2)}
:host(.yr-mc) .yr-dbar{background:rgb(var(--am-ink,255 255 255)/.035);border-bottom-color:transparent;box-shadow:0 1px var(--am-settings-hairline,rgb(0 0 0/.4))}
:host(.yr-mc) .yr-dbar.solo{background:none;box-shadow:none}
:host(.yr-mc) .yr-dbar.on{border-bottom-color:transparent}
:host(.yr-mc) .yr-input{border:0;border-radius:6px;background:rgb(var(--am-ink,255 255 255)/.1);box-shadow:inset 0 .5px rgb(var(--am-ink,255 255 255)/.1);color:var(--am-text,rgb(255 255 255/.847))}
:host(.yr-mc) [role=option][aria-selected=true]{background:color-mix(in srgb,var(--am-accent,#fa2d48) 28%,transparent);color:var(--am-label,#fff)}
:host(.yr-mc) [role=option][aria-selected=true] *{color:var(--am-accent,#fa2d48)}
:host(.yr-mc) .yr-rfield{border:0;border-radius:6px;background:rgb(var(--am-ink,255 255 255)/.1);box-shadow:inset 0 .5px rgb(var(--am-ink,255 255 255)/.1);color:var(--am-text,rgb(255 255 255/.847))}
:host(.yr-mc) .yr-rfield:focus{outline:2px solid var(--am-accent-focus,var(--am-accent,#ff4059));outline-offset:1px}
:host(.yr-mc) .yr-rbox label{color:var(--am-label,rgb(255 255 255/.847))}
:host(.yr-mc) :is(.yr-link,.yr-textlink){color:var(--am-accent,#fa2d48)}
:host(.yr-mc) .yr-pos{color:var(--am-accent,#fa2d48)}
:host(.yr-mc) .yr-hide{background:var(--am-settings-popover,#3a3a3c);border:0;color:var(--am-text,#fff);box-shadow:0 0 0 .5px rgb(var(--am-ink,255 255 255)/.14),0 4px 14px #0000004d}
:host(.yr-mc) .yr-menu{background:var(--am-settings-popover,#3a3a3c);border:0;border-radius:10px;box-shadow:0 0 0 .5px rgb(var(--am-ink,255 255 255)/.14),0 8px 24px #00000059}
:host(.yr-mc) .yr-menu button:hover{background:var(--am-accent,#fa2d48);color:#fff}
:host(.yr-mc) :is(.yr-live,.yr-version,.yr-status){color:var(--am-sub,rgb(255 255 255/.549))}
:host(.yr-mc) .yr-version:hover{color:var(--am-label,#fff)}
:host(.yr-mc) .yr-statsline{color:var(--am-sub,rgb(255 255 255/.549))}
:host(.yr-mc) .yr-statsline.bad{color:#ff6b6b}
:host(.yr-mc) .yr-menu button{background:none;color:var(--am-text,rgb(255 255 255/.847))}
:host(.yr-mc) .yr-menu button[aria-selected=true]{background:color-mix(in srgb,var(--am-accent,#fa2d48) 24%,transparent);color:var(--am-label,#fff)}
:host(.yr-mc) .yr-menu button:hover{background:var(--am-accent,#fa2d48);color:#fff}
:host(.yr-mc) .yr-path{background:rgb(var(--am-ink,255 255 255)/.06);border:0;box-shadow:inset 0 0 0 .5px rgb(var(--am-ink,255 255 255)/.1)}
:host(.yr-mc) .yr-path :is(code,small){color:var(--am-text,rgb(255 255 255/.847))}
:host(.yr-mc) .yr-selected,:host(.yr-mc) .yr-selected:hover{background:color-mix(in srgb,var(--am-accent,#fa2d48) 26%,transparent);color:var(--am-label,#fff);box-shadow:inset 0 0 0 1px var(--am-accent,#fa2d48)}
:host(.yr-mc) :is(.yr-danger,.yr-danger:hover){background:#e5484d;color:#fff}
:host(.yr-mc) .yr-tab[aria-selected=true].yr-tabwarn{color:var(--am-label,#fff)!important}
:host(.yr-mc) :is(.yr-rfield,.yr-input)::placeholder{color:var(--am-sub,rgb(255 255 255/.549));opacity:1}
:host(.yr-mc.yr-mc-light) .yr-overlay :is(.yr-muted,.yr-sub,.yr-version,.yr-live,.yr-status,.yr-statsline){color:color-mix(in srgb,var(--am-sub-2,#6e6e73) 68%,#000)}
:host(.yr-mc.yr-mc-light) .yr-overlay .yr-rnote{opacity:1;color:color-mix(in srgb,var(--am-sub-2,#6e6e73) 68%,#000)}
:host(.yr-mc:not(.yr-mc-light)) .yr-overlay .yr-rnote{opacity:1;color:var(--am-text,rgb(255 255 255/.847))}
:host(.yr-mc:not(.yr-mc-light)) .yr-overlay :is(.yr-link,.yr-textlink,.yr-pos){color:color-mix(in srgb,var(--am-accent,#fa2d48) 58%,#fff)}
:host(.yr-mc.yr-mc-light) .yr-overlay :is(.yr-link,.yr-textlink,.yr-pos){color:color-mix(in srgb,var(--am-accent,#fa2d48) 72%,#000)}
:host(.yr-mc.yr-mc-light) .yr-overlay .yr-tabwarn,:host(.yr-mc.yr-mc-light) .yr-overlay .yr-tab[aria-selected=true].yr-tabwarn{color:#8f1620!important}
:host(.yr-mc.yr-mc-light) .yr-overlay .yr-new{color:#8a5a00!important}
:host(.yr-mc.yr-mc-light) .yr-overlay .yr-icon.yr-warn{color:#b3202a}
:host(.yr-mc.yr-mc-light) .yr-overlay .yr-chg{--c:#6a3fe0;--cb:rgba(106,63,224,.14)}
:host(.yr-mc.yr-mc-light) .yr-overlay .yr-chg.fix{--c:#b35a00;--cb:rgba(179,90,0,.14)}
:host(.yr-mc.yr-mc-fb){--am-ink:0 0 0;--am-text:rgb(0 0 0/.85);--am-label:#1d1d1f;--am-sub:rgb(0 0 0/.55);--am-settings-window:#f5f5f7;--am-settings-popover:#ffffff;--am-settings-hairline:rgb(0 0 0/.12);--am-rim-lines:inset 0 0 0 .5px rgb(0 0 0/.12)}
:host(.yr-mc.yr-mc-fb) .yr-overlay:not(.yr-ambient){background:rgb(0 0 0/.18)}
:host(.yr-mc.yr-mc-fbd){--am-ink:255 255 255;--am-text:rgb(255 255 255/.85);--am-label:#fff;--am-sub:rgb(255 255 255/.55);--am-settings-window:#2c2c2c;--am-settings-popover:#3a3a3c;--am-settings-hairline:rgb(255 255 255/.12);--am-rim-lines:inset 0 0 0 .5px rgb(255 255 255/.12)}
:host(.yr-mc.yr-mc-fbd) .yr-overlay:not(.yr-ambient){background:rgb(0 0 0/.3)}
:host(.yr-mc.yr-mc-fbd) .yr-tab[aria-selected=true]{background:rgb(255 255 255/.14);box-shadow:none}
:host(.yr-mc.yr-mc-fb) .yr-tab[aria-selected=true]{background:#fff;box-shadow:0 1px 3px #0002}
`;
	const MD_CSS = `
:host(.yr-md) .yr-root{letter-spacing:-.006em}
:host(.yr-md) .yr-overlay:not(.yr-ambient){background:rgba(6,6,10,.62);backdrop-filter:none!important}
:host(.yr-md) .yr-confirm{background:rgba(6,6,10,.6);backdrop-filter:none}
:host(.yr-md) :is(.yr-panel,.yr-dialog){background:#121218;border:1px solid rgba(255,255,255,.08);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.5);backdrop-filter:none;animation:yr-fade .12s ease-out both;contain:layout paint}
:host(.yr-md) :is(.yr-panel,.yr-dialog)::after{display:none}
:host(.yr-md) .yr-panel{padding:22px}
:host(.yr-md) .yr-panel h1{font-size:24px;font-weight:700;letter-spacing:-.02em}
:host(.yr-md) .yr-dialog h2{font-size:19px;font-weight:700}
:host(.yr-md) .yr-dbar-title{font-size:15px;font-weight:600}
:host(.yr-md) :is(.yr-muted,.yr-sub){color:rgba(235,235,245,.6)}
:host(.yr-md) :is(.yr-card,.yr-box,.yr-stat,.yr-mini){background:#1a1a22;border:1px solid rgba(255,255,255,.06);box-shadow:none;border-radius:12px;backdrop-filter:none}
:host(.yr-md) .yr-card b{font-weight:700}
:host(.yr-md) .yr-btn{border:1px solid rgba(255,255,255,.1);border-radius:10px;background:#22222c;color:#fff;box-shadow:none;font-weight:600;transition:background-color .1s,border-color .1s}
:host(.yr-md) .yr-btn:hover{background:#2c2c38;border-color:rgba(255,255,255,.16)}
:host(.yr-md) .yr-btn:active{transform:none;background:#34343f}
:host(.yr-md) :is(.yr-primary,.yr-primary:hover){background:#1ed760;color:#04210f;border-color:transparent;box-shadow:none;font-weight:700;filter:none}
:host(.yr-md) .yr-primary:hover{background:#3be477}
:host(.yr-md) .yr-danger,:host(.yr-md) .yr-danger:hover{background:#e5484d;border-color:transparent;color:#fff;filter:none}
:host(.yr-md) .yr-update,:host(.yr-md) .yr-update:hover{background:#ffc542!important;color:#2a1c00!important}
:host(.yr-md) .yr-tabs{background:none;border:0;border-bottom:1px solid rgba(255,255,255,.08);border-radius:0;padding:0;gap:0;margin-top:14px}
:host(.yr-md) .yr-tab{border-radius:0;padding:10px 4px;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;background:none;color:rgba(235,235,245,.6);font-weight:600;transition:color .1s,border-color .1s}
:host(.yr-md) .yr-tab:hover{color:#fff}
:host(.yr-md) .yr-tab[aria-selected=true]{color:#fff;border-image:none;border-bottom-color:#1ed760;background:none;box-shadow:none}
:host(.yr-md) .yr-tabwarn{color:#ff6b6b!important}
:host(.yr-md) .yr-switch{background:#33333f;transition:background-color .12s}
:host(.yr-md) .yr-switch i{transition:transform .12s ease}
:host(.yr-md) .yr-switch[aria-checked="true"]{background:#1ed760}
:host(.yr-md) .yr-chip{border:1px solid rgba(255,255,255,.1);border-radius:8px;background:#22222c;backdrop-filter:none;transition:background-color .1s}
:host(.yr-md) .yr-chip:hover{background:#2c2c38}
:host(.yr-md) .yr-dx{border:1px solid rgba(255,255,255,.1);background:#22222c;transition:background-color .1s}
:host(.yr-md) .yr-dx:hover{background:#2c2c38}
:host(.yr-md) .yr-dbar{background:#121218;border-bottom-color:transparent}
:host(.yr-md) .yr-dbar.solo{background:none}
:host(.yr-md) .yr-dbar.on{border-bottom-color:rgba(255,255,255,.08)}
:host(.yr-md) .yr-input,:host(.yr-md) .yr-rfield{border:1px solid rgba(255,255,255,.1);border-radius:8px;background:#1a1a22;box-shadow:none}
:host(.yr-md) .yr-rfield:focus,:host(.yr-md) .yr-input:focus{outline:2px solid #1ed760;outline-offset:1px}
:host(.yr-md) .yr-menu,:host(.yr-md) .yr-hide{background:#1d1d26;border:1px solid rgba(255,255,255,.1);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.5);backdrop-filter:none}
:host(.yr-md) .yr-menu button:hover{background:#2c2c38}
:host(.yr-md) .yr-spinner{animation-duration:.7s}
:host(.yr-md) .yr-overlay:not(.yr-ambient) :is(.yr-in,.yr-pop,.yr-slide){animation:yr-fade .12s ease-out both;animation-delay:0s!important}
`;
	const LP = ":host(.yr-light) .yr-overlay:not(.yr-ambient)";
	const LIGHT_HAND = `
:host(.yr-light) .yr-overlay:not(.yr-ambient) .yr-seg .yr-btn.yr-btn.yr-selected{background:rgba(20,168,78,.16)!important;border-color:#14a84e!important;box-shadow:0 0 0 2px #14a84e!important;color:#0e5a2c!important}
${LP}{background:rgba(205,192,244,.6);color:#1d1236;color-scheme:light}
${LP} .yr-panel{background:radial-gradient(75% 55% at 0 0,rgba(139,92,255,.36),transparent 70%),radial-gradient(65% 50% at 100% 100%,rgba(46,230,255,.3),transparent 70%),radial-gradient(45% 35% at 92% 0,rgba(255,94,122,.2),transparent 70%),#e7dffa;border:1px solid rgba(139,92,255,.3);box-shadow:0 30px 80px rgba(60,30,130,.35),inset 0 1px 0 rgba(255,255,255,.7);backdrop-filter:none}
${LP} .yr-dialog{background:radial-gradient(70% 40% at 50% 100%,rgba(46,230,255,.22),transparent 72%),#e9e2fb;border:1px solid rgba(139,92,255,.3);box-shadow:0 30px 80px rgba(60,30,130,.35),inset 0 1px 0 rgba(255,255,255,.7);backdrop-filter:none}
${LP} :is(.yr-panel,.yr-dialog)::after{display:none}
${LP} :is(.yr-card,.yr-box,.yr-stat,.yr-mini){background:rgba(255,255,255,.46);border:1px solid rgba(139,92,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}
${LP} .yr-btn{background:rgba(255,255,255,.55);border:1px solid rgba(139,92,255,.3);color:#2a1a5c;box-shadow:none}
${LP} .yr-btn:hover{background:rgba(255,255,255,.85);border-color:rgba(139,92,255,.6)}
${LP} :is(.yr-primary,.yr-primary:hover){background:linear-gradient(180deg,#4cf08a,#1ed760);color:#04210f;border-color:rgba(8,90,40,.3)}
${LP} :is(.yr-danger,.yr-danger:hover){background:linear-gradient(180deg,#ff5b50,#e0352b);color:#fff;border-color:transparent}
${LP} .yr-update,${LP} .yr-update:hover{background:#ffc542!important;color:#2a1c00!important}
${LP} .yr-selected,${LP} .yr-selected:hover{background:rgba(30,215,96,.28);border-color:#14a84e;color:#0a4a22}
${LP} .yr-tabs{border-bottom-color:rgba(139,92,255,.28)}
${LP} .yr-tab{color:rgba(42,26,92,.62)}
${LP} .yr-tab[aria-selected=true]{color:#1d1236}
${LP} .yr-tabwarn{color:#b3202a!important}
${LP} :is(.yr-pos,.yr-link,.yr-textlink){color:#0a6b35}
${LP} :is(.yr-muted,.yr-sub,.yr-live,.yr-statsline,.yr-status){color:rgba(34,28,66,.78)}
${LP} .yr-rnote{opacity:1;color:rgba(34,28,66,.8)}
${LP} .yr-new{color:#8a5a00!important}
${LP} .yr-icon.yr-warn{color:#b3202a}
${LP} :is(.yr-chip,.yr-dx){background:rgba(255,255,255,.6);border:1px solid rgba(139,92,255,.3);color:#2a1a5c;backdrop-filter:none}
${LP} :is(.yr-chip,.yr-dx):hover{background:rgba(255,255,255,.88)}
${LP} .yr-dbar{background:#e9e2fb}
${LP} .yr-dbar.solo{background:none}
${LP} .yr-dbar.on{border-bottom-color:rgba(139,92,255,.26)}
${LP} :is(.yr-input,.yr-rfield){background:rgba(255,255,255,.75);border:1px solid rgba(139,92,255,.32);color:#1d1236}
${LP} :is(.yr-menu,.yr-hide){background:#f4f0fe;border:1px solid rgba(139,92,255,.32);color:#1d1236;box-shadow:0 12px 32px rgba(60,30,130,.3);backdrop-filter:none}
${LP} .yr-menu button{color:#1d1236}
${LP} .yr-menu button:hover{background:rgba(139,92,255,.2)}
${LP} .yr-menu button[aria-selected=true]{background:rgba(139,92,255,.2)}
${LP} .yr-switch{background:rgba(60,30,130,.24)}
${LP} .yr-switch[aria-checked="true"]{background:#1ed760}
${LP} .yr-switch i{background:#fff;box-shadow:0 1px 3px rgba(60,30,130,.4)}
${LP} .yr-confirm{background:rgba(205,192,244,.68)}
${LP} .yr-chg{--c:#6a3fe0;--cb:rgba(106,63,224,.14)}
${LP} .yr-chg.fix{--c:#b35a00;--cb:rgba(179,90,0,.14)}
${LP} :is(.yr-rfield,.yr-input) option{background:#fff;color:#1d1236}
${LP} .yr-path{background:rgba(255,255,255,.5);border-color:rgba(139,92,255,.22)}
${LP} .yr-spinner{border-color:rgba(60,30,130,.18);border-top-color:#1ed760}
${LP} .yr-version{color:rgba(42,26,92,.62)}
${LP} .yr-version:hover{color:#1d1236}
${LP} :is(.yr-btn,.yr-tab,.yr-chip,.yr-version,.yr-menu button):focus-visible{outline-color:#8b5cff}
`;
	const LIGHT_TEXT = { "#4cf08a": "#0a6b35", "#4cf0a8": "#0a6b35", "#1ed760": "#0a6b35", "#ff6b6b": "#d1383d", "#ff9a9a": "#c0343a", "#ffd2cf": "#7a1c18", "#ffc542": "#8a5a00", "#ffd23f": "#8a5a00", "#ffe7b0": "#6b4a00", "#ffb347": "#a35a00", "#ff6961": "#d1383d", "#b69cff": "#6a3fe0", "#ffa14a": "#b35a00" };
	let lightCache = "";
	function lightCss() {
		if (lightCache) return lightCache;
		let src = CSS;
		[/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, /@media[^{]+\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, /@[a-z-]+[^{]*\{[^{}]*\}/g].forEach((re) => { src = src.replace(re, ""); });
		const props = /^(color|background|background-color|background-image|border|border-color|border-top|border-bottom|border-left|border-right|box-shadow|text-shadow|outline|fill|stroke)$/;
		const white = /#fff(?:fff)?\b|rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/gi;
		const darken = (hex) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.52).toString(16).padStart(2, "0")).join("");
		const lumHex = (hex) => (0.2126 * parseInt(hex.slice(1, 3), 16) + 0.7152 * parseInt(hex.slice(3, 5), 16) + 0.0722 * parseInt(hex.slice(5, 7), 16)) / 255;
		const out = [];
		src.replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, body) => {
			sel = sel.trim();
			if (!/\.yr-/.test(sel) || sel.includes("::") || sel.includes("yr-ambient") || sel.startsWith("@")) return m;
			const list = []; let depth = 0, cur = "";
			for (const ch of body) {
				if (ch === "(") depth++; else if (ch === ")") depth--;
				if (ch === ";" && !depth) { list.push(cur); cur = ""; } else cur += ch;
			}
			list.push(cur);
			const keep = [];
			list.forEach((d) => {
				const i = d.indexOf(":");
				if (i < 0) return;
				const prop = d.slice(0, i).trim().toLowerCase();
				if (!props.test(prop)) return;
				let val = d.slice(i + 1);
				const before = val;
				val = val.replace(white, (x, r, g, b, a) => {
					if (a === undefined) return "#1d1830";
					const lo = Math.min(r, g, b), hi = Math.max(r, g, b);
					return lo >= 215 && hi - lo <= 40 ? `rgba(34,28,66,${a})` : x;
				});
				if (prop === "color") val = val.replace(/#[0-9a-f]{3,6}\b/gi, (raw) => { const x = raw.length === 4 ? "#" + raw.slice(1).replace(/./g, "$&$&") : raw; return LIGHT_TEXT[x.toLowerCase()] || (x.length === 7 && lumHex(x) > 0.5 && x.toLowerCase() !== "#ffffff" ? darken(x) : raw); });
				keep.push(prop + ":" + val.trim());
			});
			if (keep.length) out.push(`${LP} :is(${sel}){${keep.join(";")}}`);
			return m;
		});
		lightCache = out.join("\n") + LIGHT_HAND;
		return lightCache;
	}
	const MD_LIGHT = `
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-seg .yr-btn.yr-btn.yr-selected{background:rgba(20,168,78,.16)!important;border-color:#14a84e!important;box-shadow:0 0 0 2px #14a84e!important;color:#0e5a2c!important}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient){background:rgba(236,233,246,.7);color:#1d1830;color-scheme:light}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-panel,.yr-dialog){background:#fbfaff;border:1px solid rgba(34,28,66,.1);box-shadow:0 12px 40px rgba(34,28,66,.22)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-panel h1,.yr-dialog h2,.yr-dbar-title,.yr-card b,.yr-box h3){color:#1d1830}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-muted,.yr-sub){color:rgba(34,28,66,.74)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-card,.yr-box,.yr-stat,.yr-mini){background:#fff;border:1px solid rgba(34,28,66,.08)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-btn{background:#fff;border:1px solid rgba(34,28,66,.14);color:#2a2150}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-btn:hover{background:#f1eefb;border-color:rgba(34,28,66,.22)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-primary,.yr-primary:hover){background:#1ed760;color:#04210f;border-color:transparent}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-primary:hover{background:#3be477}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-danger,.yr-danger:hover){background:#e5484d;color:#fff}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-tabs{border-bottom-color:rgba(34,28,66,.1)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-tab{color:rgba(34,28,66,.58)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-tab:hover{color:#1d1830}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-tab[aria-selected=true]{color:#1d1830;border-bottom-color:#14a84e}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-switch{background:rgba(34,28,66,.2)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-switch[aria-checked="true"]{background:#1ed760}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-switch i{background:#fff;box-shadow:0 1px 3px rgba(34,28,66,.35)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-chip{background:#fff;border:1px solid rgba(34,28,66,.14);color:#2a2150}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-chip:hover{background:#f1eefb}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-dx{background:#fff;border:1px solid rgba(34,28,66,.14);color:#2a2150}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-dx:hover{background:#f1eefb}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-dbar{background:#fbfaff}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-dbar.solo{background:none}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-dbar.on{border-bottom-color:rgba(34,28,66,.1)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-input,.yr-rfield){background:#fff;border:1px solid rgba(34,28,66,.16);color:#1d1830}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-menu,.yr-hide){background:#fff;border:1px solid rgba(34,28,66,.12);color:#1d1830;box-shadow:0 10px 28px rgba(34,28,66,.2)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-menu button:hover{background:#f1eefb}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-confirm{background:rgba(236,233,246,.7)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-version{color:rgba(34,28,66,.72)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-pos,.yr-link,.yr-textlink){color:#0a6b35}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-rnote{opacity:1;color:rgba(34,28,66,.8)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-tabwarn{color:#b3202a!important}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-new{color:#8a5a00!important}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-icon.yr-warn{color:#b3202a}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-live,.yr-statsline,.yr-status){color:rgba(34,28,66,.74)}
:host(.yr-md.yr-light) .yr-overlay:not(.yr-ambient) .yr-version:hover{color:#1d1830}
`;
	const SF_CSS = `
:host(.yr-sf) .yr-root{letter-spacing:-.004em}
:host(.yr-sf) .yr-overlay:not(.yr-ambient){background:rgba(8,9,24,.5);backdrop-filter:none!important}
:host(.yr-sf) .yr-confirm{background:rgba(8,9,24,.5);backdrop-filter:none}
:host(.yr-sf) :is(.yr-panel,.yr-dialog){background:#181a2b;border:1px solid rgba(160,170,255,.14);border-radius:24px;box-shadow:0 22px 60px rgba(4,5,18,.6);backdrop-filter:none;animation:yr-sfin .2s ease-out both;contain:layout paint}
:host(.yr-sf) :is(.yr-panel,.yr-dialog)::after{display:none}
:host(.yr-sf) .yr-panel{padding:24px}
:host(.yr-sf) .yr-panel h1{font-size:26px;font-weight:800;letter-spacing:-.02em}
:host(.yr-sf) .yr-dialog h2{font-size:20px;font-weight:700}
:host(.yr-sf) .yr-dbar-title{font-size:15px;font-weight:700}
:host(.yr-sf) :is(.yr-muted,.yr-sub){color:rgba(226,229,255,.66)}
:host(.yr-sf) :is(.yr-card,.yr-box,.yr-stat,.yr-mini){background:#202339;border:0;box-shadow:inset 0 0 0 1px rgba(160,170,255,.08);border-radius:18px;backdrop-filter:none}
:host(.yr-sf) .yr-card b{font-weight:800}
:host(.yr-sf) .yr-btn{border:0;border-radius:999px;background:#2a2e4b;color:#fff;box-shadow:none;font-weight:600;transition:background-color .15s}
:host(.yr-sf) .yr-btn:hover{background:#343a5d}
:host(.yr-sf) .yr-btn:active{transform:none;background:#3b4268}
:host(.yr-sf) :is(.yr-primary,.yr-primary:hover){background:#8b8cff;color:#12123a;box-shadow:none;font-weight:700;filter:none}
:host(.yr-sf) .yr-primary:hover{background:#a0a1ff}
:host(.yr-sf) .yr-danger,:host(.yr-sf) .yr-danger:hover{background:#d6333a;color:#fff;filter:none}
:host(.yr-sf) .yr-update,:host(.yr-sf) .yr-update:hover{background:#ffc542!important;color:#2a1c00!important}
:host(.yr-sf) .yr-tabs{background:#202339;border:0;border-radius:999px;padding:4px;gap:4px;margin-top:16px}
:host(.yr-sf) .yr-tab{border-radius:999px;padding:8px 14px;border:0;margin:0;background:none;color:rgba(226,229,255,.7);font-weight:600;transition:background-color .15s,color .15s}
:host(.yr-sf) .yr-tab:hover{color:#fff;background:rgba(160,170,255,.12)}
:host(.yr-sf) .yr-tab[aria-selected=true]{background:#8b8cff;color:#12123a;border-image:none;box-shadow:none;font-weight:700}
:host(.yr-sf) .yr-tabwarn{color:#ff8a8a!important}
:host(.yr-sf) .yr-tab[aria-selected=true].yr-tabwarn{color:#12123a!important}
:host(.yr-sf) .yr-tab[aria-selected=true].yr-tabwarn::after{background:#b3202a}
:host(.yr-sf) .yr-switch{background:#3b4268;transition:background-color .15s}
:host(.yr-sf) .yr-switch[aria-checked="true"]{background:#8b8cff}
:host(.yr-sf) .yr-chip{border:0;border-radius:999px;background:#2a2e4b;backdrop-filter:none;transition:background-color .15s}
:host(.yr-sf) .yr-chip:hover{background:#343a5d}
:host(.yr-sf) .yr-dx{border:0;background:#2a2e4b;transition:background-color .15s}
:host(.yr-sf) .yr-dx:hover{background:#343a5d}
:host(.yr-sf) .yr-dbar{background:#181a2b;border-bottom-color:transparent}
:host(.yr-sf) .yr-dbar.solo{background:none}
:host(.yr-sf) .yr-dbar.on{border-bottom-color:rgba(160,170,255,.12)}
:host(.yr-sf) .yr-input,:host(.yr-sf) .yr-rfield{border:1px solid rgba(160,170,255,.2);border-radius:12px;background:#202339;box-shadow:none}
:host(.yr-sf) .yr-rfield:focus,:host(.yr-sf) .yr-input:focus{outline:2px solid #8b8cff;outline-offset:1px}
:host(.yr-sf) .yr-menu,:host(.yr-sf) .yr-hide{background:#242842;border:1px solid rgba(160,170,255,.16);border-radius:14px;box-shadow:0 12px 30px rgba(4,5,18,.5);backdrop-filter:none}
:host(.yr-sf) .yr-menu button:hover{background:#343a5d}
:host(.yr-sf) :is(.yr-input,.yr-rfield)::placeholder{color:rgba(226,229,255,.6)}
:host(.yr-sf) .yr-overlay:not(.yr-ambient) .yr-seg .yr-btn.yr-btn.yr-selected{background:rgba(139,140,255,.22)!important;border-color:#8b8cff!important;box-shadow:0 0 0 2px #8b8cff!important;color:#fff!important}
:host(.yr-sf) .yr-overlay:not(.yr-ambient) :is(.yr-in,.yr-pop,.yr-slide){animation:yr-fade .15s ease-out both;animation-delay:0s!important}
@keyframes yr-sfin{from{opacity:0;transform:translateY(6px) scale(.99)}to{opacity:1;transform:none}}
`;
	const SF_LIGHT = `
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient){background:rgba(240,232,222,.7);color:#2b2438;color-scheme:light}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-panel,.yr-dialog){background:#fffaf3;border:1px solid rgba(70,50,30,.1);box-shadow:0 22px 60px rgba(70,50,30,.2)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-panel h1,.yr-dialog h2,.yr-dbar-title,.yr-card b,.yr-box h3){color:#2b2438}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-muted,.yr-sub){color:rgba(43,36,56,.74)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-card,.yr-box,.yr-stat,.yr-mini){background:#f6efe4;box-shadow:inset 0 0 0 1px rgba(70,50,30,.08)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-btn{background:#efe8dc;color:#2b2438}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-btn:hover{background:#e6ddcd}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-primary,.yr-primary:hover){background:#4f4fcf;color:#fff}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-primary:hover{background:#4343b8}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-danger,.yr-danger:hover){background:#c62d34;color:#fff}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-tabs{background:#f1e9dc}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-tab{color:rgba(43,36,56,.7)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-tab:hover{color:#2b2438;background:rgba(70,50,30,.07)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-tab[aria-selected=true]{background:#4f4fcf;color:#fff}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-tabwarn{color:#b3202a!important}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-tab[aria-selected=true].yr-tabwarn{color:#fff!important}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-tab[aria-selected=true].yr-tabwarn::after{background:#ffb3b8}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-switch{background:rgba(43,36,56,.22)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-switch[aria-checked="true"]{background:#4f4fcf}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-switch i{background:#fff;box-shadow:0 1px 3px rgba(43,36,56,.35)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-chip{background:#efe8dc;color:#2b2438}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-chip:hover{background:#e6ddcd}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-dx{background:#efe8dc;color:#2b2438}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-dx:hover{background:#e6ddcd}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-dbar{background:#fffaf3}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-dbar.solo{background:none}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-dbar.on{border-bottom-color:rgba(70,50,30,.12)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-input,.yr-rfield){background:#fff;border:1px solid rgba(43,36,56,.18);color:#2b2438}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-menu,.yr-hide){background:#fff;border:1px solid rgba(70,50,30,.14);color:#2b2438;box-shadow:0 12px 30px rgba(70,50,30,.2)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-menu button:hover{background:#f1e9dc}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-confirm{background:rgba(240,232,222,.7)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-seg .yr-btn.yr-btn.yr-selected{background:rgba(79,79,207,.14)!important;border-color:#4f4fcf!important;box-shadow:0 0 0 2px #4f4fcf!important;color:#2a2a8f!important}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-version{color:rgba(43,36,56,.72)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-version:hover{color:#2b2438}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-btn,.yr-chip,.yr-dx,.yr-tabs,.yr-tab){border-color:transparent}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(em,small,.yr-rcount){color:rgba(43,36,56,.82)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-input,.yr-rfield)::placeholder{color:rgba(43,36,56,.66)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-chg{--c:#4a2fc4;--cb:rgba(74,47,196,.12)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-chg.fix{--c:#9a4d00;--cb:rgba(154,77,0,.13)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-pos,.yr-link,.yr-textlink){color:#0a6b35}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-rnote{opacity:1;color:rgba(43,36,56,.8)}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-new{color:#8a5a00!important}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) .yr-icon.yr-warn{color:#b3202a}
:host(.yr-sf.yr-light) .yr-overlay:not(.yr-ambient) :is(.yr-live,.yr-statsline,.yr-status){color:rgba(43,36,56,.74)}
`;
	function mcloudActive() {
		try {
			const style = getComputedStyle(document.documentElement);
			return Boolean(style.getPropertyValue("--am-ink").trim() && style.getPropertyValue("--am-settings-window").trim());
		} catch { return false; }
	}
	function restoreCaption() {
		try {
			if (localStorage.getItem("mcloud:caption-hidden") !== "1" || mcloudActive()) return;
			const P = S.Platform || {};
			const ui = P.ControlMessageAPI?._updateUiClient || P.NativeAPI?._updateUiClient || P.UpdateAPI?._updateUiClient;
			if (!ui?.setButtonsVisibility) return;
			ui.updateTitlebarHeight?.({ height: 64 })?.catch?.(() => {});
			ui.setButtonsVisibility({ showButtons: true })?.catch?.(() => {});
			localStorage.removeItem("mcloud:caption-hidden");
		} catch (e) { log.warn("[Rewind] window buttons", e); }
	}
	function envLight() {
		try {
			const root = document.documentElement, body = document.body;
			if (body?.classList.contains("am-light") || root.classList.contains("am-light")) return true;
			const lum = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
			const cs = getComputedStyle(root);
			const raw = (cs.getPropertyValue("--spice-main") || cs.getPropertyValue("--background-base") || "").trim();
			const hex = raw.match(/^#?([0-9a-f]{6})$/i);
			if (hex) { const n = parseInt(hex[1], 16); return lum(n >> 16 & 255, n >> 8 & 255, n & 255) > 0.62; }
			const bg = body ? getComputedStyle(body).backgroundColor.match(/[\d.]+/g) : null;
			if (bg && bg.length >= 3 && (bg.length < 4 || Number(bg[3]) > 0.5)) return lum(Number(bg[0]), Number(bg[1]), Number(bg[2])) > 0.62;
		} catch {}
		return false;
	}
	const APPEARANCES = ["auto", "dark", "light"];
	const appearance = () => { const v = store.get("appearance"); return APPEARANCES.includes(v) ? v : "auto"; };
	const MENU_STYLES = ["auto", "default", "mcloud", "modern", "soft"];
	const menuStyle = () => { const v = store.get("menustyle"); return MENU_STYLES.includes(v) ? v : "auto"; };
	function paintEnv() {
		const mc = mcloudActive(), light = !mc && envLight();
		document.querySelectorAll(".yr-topbar").forEach((x) => { x.classList.toggle("yr-env-mc", mc); x.classList.toggle("yr-env-light", light); });
	}
	function syncTheme() {
		try { paintEnv(); applyTheme(); } catch (e) { log.warn("theme", e); }
	}
	const envKey = () => [mcloudActive(), envLight(), document.documentElement.className.includes("am-solid") || document.body?.className.includes("am-solid"), Spicetify?.Config?.current_theme, Spicetify?.Config?.color_scheme].join("|");
	function themePill(loading) {
		const box = uiBox();
		let pill = box.querySelector(".yr-themepill");
		if (!pill) {
			pill = div("yr-themepill", div("yr-themespin"), el("span", {}));
			box.append(pill);
		}
		pill.classList.toggle("done", !loading);
		pill.lastChild.textContent = loading ? t("Thème en cours de chargement, quelques secondes…", "Loading the theme, a few seconds…") : t("Thème appliqué", "Theme applied");
		return pill;
	}
	function watchTheme() {
		let last = envKey(), settle = 0, hide = 0, shown = false;
		const finish = () => {
			const now = envKey();
			if (now === last && !shown) return;
			last = now;
			syncTheme();
			if (shown) {
				themePill(false);
				clearTimeout(hide);
				hide = setTimeout(() => { uiNodes?.box?.querySelector(".yr-themepill")?.remove(); shown = false; }, 1600);
			}
		};
		let pending = 0;
		const check = () => {
			pending = 0;
			if (!shown && envKey() !== last) {
				shown = true;
				clearTimeout(hide);
				try { themePill(true); } catch (e) { log.warn("themepill", e); }
			}
			if (shown) { clearTimeout(settle); settle = setTimeout(finish, 1200); }
		};
		const bump = () => { if (!pending) pending = setTimeout(check, 400); };
		const mo = new MutationObserver(bump);
		mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
		if (document.body) mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
		mo.observe(document.head, { childList: true });
		const stored = store.get("themekey");
		const now = envKey();
		store.set("themekey", now);
		if (stored && stored !== now) {
			shown = true;
			try { themePill(true); } catch (e) { log.warn("themepill", e); }
			settle = setTimeout(finish, 2500);
		}
		window.addEventListener("pagehide", () => { try { store.set("themekey", envKey()); } catch {} });
	}
	function applyTheme() {
		const host = uiNodes?.host;
		if (!host?.isConnected) return;
		const pref = menuStyle();
		const on = pref === "mcloud" || (pref === "auto" && mcloudActive());
		const modern = pref === "modern";
		host.classList.toggle("yr-md", modern);
		const soft = pref === "soft";
		host.classList.toggle("yr-sf", soft);
		const ap = appearance();
		const light = !on && (ap === "light" || (ap === "auto" && envLight()));
		host.classList.toggle("yr-light", light);
		const css = (key, wanted, text) => {
			if (wanted && !uiNodes[key]) { uiNodes[key] = el("style", {}, text()); host.shadowRoot.append(uiNodes[key]); }
			if (!wanted && uiNodes[key]) { uiNodes[key].remove(); uiNodes[key] = null; }
		};
		css("md", modern, () => MD_CSS);
		css("sf", soft, () => SF_CSS);
		css("sfl", soft && light, () => SF_LIGHT);
		css("mdl", modern && light, () => MD_LIGHT);
		css("lt", light, lightCss);
		host.classList.toggle("yr-mc", on);
		if (!on) { uiNodes.mc?.remove(); uiNodes.mc = null; host.classList.remove("yr-mc-fb", "yr-mc-fbd", "yr-mc-light", "yr-mc-solid"); return; }
		if (!uiNodes.mc) { uiNodes.mc = el("style", {}, MC_CSS); host.shadowRoot.append(uiNodes.mc); }
		const mcLight = document.body.classList.contains("am-light") || document.documentElement.classList.contains("am-light");
		const realMc = mcloudActive();
		const wantLight = ap === "light" || (ap === "auto" && (realMc ? mcLight : envLight()));
		host.classList.toggle("yr-mc-fb", wantLight && (!realMc || !mcLight));
		host.classList.toggle("yr-mc-fbd", realMc && !wantLight && mcLight);
		host.classList.toggle("yr-mc-light", wantLight);
		host.classList.toggle("yr-mc-solid", document.body.classList.contains("am-solid"));
	}
	document.querySelectorAll("#yearly-rewind-style").forEach((x) => x.remove());
	document.head.append(el("style", { id: "yearly-rewind-style" }, OUTER_CSS));

	function uiBox() {
		if (uiNodes?.host.isConnected) return uiNodes.box;
		document.querySelectorAll("#yearly-rewind-root").forEach((x) => x.remove());
		const host = document.createElement("div");
		host.id = "yearly-rewind-root";
		host.style.cssText = "all:initial!important;position:fixed!important;inset:0!important;z-index:2147483000!important;pointer-events:none!important;display:block!important";
		const shadow = host.attachShadow({ mode: "open" });
		const box = div("yr-root");
		shadow.append(el("style", {}, CSS + ROOT_CSS), box);
		document.body.append(host);
		uiNodes = { host, box, mc: null };
		syncTheme();
		return box;
	}

	let closeCurrent = null;

	function notify(message, isError) {
		uiFind(".yr-snack")?.remove();
		const snack = div("yr-snack" + (isError ? " error" : ""), message);
		snack.setAttribute("role", "status");
		uiBox().append(snack);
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

	function dialogBar(onClose) {
		const label = el("span", { class: "yr-dbar-title" });
		const x = withIcon(el("button", { type: "button", class: "yr-dx", "aria-label": t("Fermer", "Close"), title: t("Fermer", "Close"), onclick: onClose }), CROSS);
		const bar = div("yr-dbar", label, x);
		queueMicrotask(() => {
			const host = bar.parentNode;
			if (!host || host.querySelector(":scope>.yr-dbody")) return;
			const cs = getComputedStyle(host);
			const body = div("yr-dbody");
			body.style.gap = cs.rowGap;
			body.style.alignItems = cs.alignItems;
			body.style.textAlign = cs.textAlign;
			const heading = host.querySelector(":scope>h2,:scope>h3,:scope>*:not(.yr-dbar)>h2:first-child,:scope>*:not(.yr-dbar)>h3:first-child");
			body.style.padding = `${heading ? "4px" : cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`;
			if (heading) { label.textContent = heading.textContent; heading.remove(); } else bar.classList.add("solo");
			[...host.children].forEach((c) => { if (c !== bar) body.append(c); });
			host.style.padding = "0";
			host.style.gap = "0";
			host.append(body);
			body.addEventListener("scroll", () => bar.classList.toggle("on", body.scrollTop > 2), { passive: true });
		});
		return bar;
	}

	const MQ_SEL = ".yr-btn:not(.yr-bugbtn):not(.yr-dx):not(.yr-chip), .yr-tab, .yr-version";
	function marquee(scope) {
		scope.querySelectorAll(MQ_SEL).forEach((b) => {
			if (b.disabled && !b.textContent.trim()) return;
			const wrapped = b.querySelector(":scope>.yr-mqin");
			const cs = getComputedStyle(b);
			const room = b.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
			if (!room) return;
			let inner = wrapped;
			if (!inner) {
				if (b.scrollWidth <= b.clientWidth + 1) return;
				inner = el("span", { class: "yr-mqin" });
				inner.append(...b.childNodes);
				b.append(inner);
			}
			const extra = inner.offsetWidth - room;
			if (extra > 2) {
				b.style.setProperty("--mqx", `${Math.ceil(extra)}px`);
				b.style.setProperty("--mqd", `${Math.max(4, Math.round(extra / 22) + 3)}s`);
				b.classList.add("yr-mq");
			} else b.classList.remove("yr-mq");
		});
	}
	function watchMarquee(overlay) {
		let queued = 0;
		const run = () => { queued = 0; if (overlay.isConnected) marquee(overlay); };
		const schedule = () => { if (!queued) queued = requestAnimationFrame(run); };
		const mo = new MutationObserver(schedule);
		mo.observe(overlay, { childList: true, subtree: true, characterData: true });
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
		ro?.observe(overlay);
		schedule();
		return () => { mo.disconnect(); ro?.disconnect(); cancelAnimationFrame(queued); };
	}

	function openOverlay(content, onKey, onClose, { locked = false, instant = false } = {}) {
		closeCurrent?.();
		uiFindAll(".yr-overlay, .yr-hit").forEach((o) => o.remove());
		syncTheme();
		const overlay = div("yr-overlay" + (instant ? " yr-instant" : ""), content);
		const hit = div("yr-hit");
		overlay.setAttribute("role", "dialog");
		overlay.setAttribute("aria-modal", "true");
		if (!locked && content.classList?.contains("yr-dialog") && !/yr-(loading|setup)/.test(content.className) && !content.querySelector(":scope>.yr-dbar")) content.prepend(dialogBar(() => close()));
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
		let unwatch = null;
		function close() {
			window.removeEventListener("keydown", key, true);
			window.removeEventListener("keyup", keyUp, true);
			layerWatch.disconnect();
			unwatch?.();
			overlay.remove();
			hit.remove();
			closeCurrent = null;
			onClose?.();
		}
		const lock = () => {
			const layers = [...overlay.querySelectorAll(":scope>.yr-confirm")];
			[...content.children].forEach((c) => { c.inert = layers.length > 0; });
			layers.forEach((l, i) => { l.inert = i < layers.length - 1; });
		};
		const layerWatch = new MutationObserver(lock);
		layerWatch.observe(overlay, { childList: true });
		layerWatch.observe(content, { childList: true });
		window.addEventListener("keydown", key, true);
		uiBox().append(hit, overlay);
		unwatch = watchMarquee(overlay);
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
		node.dataset.final = num(value) + suffix;
		const step = (now) => {
			const k = Math.max(0, Math.min(1, (now - start) / 1800));
			node.textContent = num(value * (1 - Math.pow(1 - k, 4))) + suffix;
			if (k < 1 && node.isConnected) requestAnimationFrame(step);
		};
		node.textContent = "0" + suffix;
		requestAnimationFrame(step);
	}

	const hourLabel = (h) => { try { return new Intl.DateTimeFormat(dateLocale(), { hour: "numeric" }).format(new Date(2024, 0, 1, h)); } catch { return `${h} h`; } };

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
	const tierOf = (index) => (index < 3 ? 0 : Math.min(7, 1 + Math.floor((index - 3) / 2)));
	const RANKS = [["Bronze", "Bronze"], ["Argent", "Silver"], ["Or", "Gold"], ["Platine", "Platinum"], ["Diamant", "Diamond"], ["Maître", "Master"], ["Légende", "Legend"], ["Éternel", "Eternal"]];
	const rankLabel = (tier) => t(`Rang ${RANKS[tier][0]}`, `${RANKS[tier][1]} rank`);
	let storyFrozen = false;

	const PREVIEWS = new Map();

	function previewFor(track) {
		const key = norm(track.artist) + "|" + norm(track.name);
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
				} catch (e) { if (e?.name !== "AbortError") log.warn("[Rewind] preview", e); return; }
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
		["daylight", t("Chasseur de soleil", "Sun chaser"), t("Ta musique suit la lumière du jour.", "Your music follows the daylight.")],
		["loyal", t("Fan fidèle", "Loyal fan"), t("Quand tu aimes, tu ne comptes pas.", "When you love, you really love.")],
		["explorer", t("Explorateur", "Explorer"), t("Toujours à la recherche du prochain son.", "Always chasing the next sound.")],
		["loop", t("Roi de la boucle", "Repeat king"), t("Un bon titre mérite d'être écouté dix fois.", "A great song deserves ten listens.")],
		["marathon", t("Marathonien", "Marathoner"), t("Tes sessions d'écoute ne s'arrêtent presque jamais.", "Your listening sessions hardly ever stop.")],
		["regular", t("Pilier du quotidien", "Daily regular"), t("Tu as rarement laissé passer un jour sans musique.", "You rarely let a day go by without music.")],
		["weekend", t("Esprit week-end", "Weekend spirit"), t("La musique prend le dessus quand la semaine s'arrête.", "Music takes over when the week stops.")],
		["retro", t("Âme rétro", "Retro soul"), t("Ton cœur est resté dans une autre décennie.", "Your heart stayed in another decade.")],
		["fresh", t("Chasseur de nouveautés", "Trend chaser"), t("Tu écoutes surtout ce qui vient de sortir.", "You mostly play what just came out.")],
		["waves", t("Écoute par vagues", "Wave listener"), t("De grosses vagues d'écoute, puis le calme.", "Big waves of listening, then calm.")],
		["balanced", t("Mélomane équilibré", "All-rounder"), t("Un peu de tout, à toute heure.", "A bit of everything, at any hour.")],
	];

	const ARCHE_COLOR = { night: "#a9b6ff", early: "#ffb347", daylight: "#ffd23f", loyal: "#ff5d8f", explorer: "#2ee6ff", loop: "#b6ff3b", marathon: "#ff7a45", regular: "#62e08c", weekend: "#ff66d9", retro: "#e0b36a", fresh: "#7affd2", waves: "#4dc3ff", balanced: "#ffffff" };

	function archetypes(s, age) {
		const total = s.totalMs || 1;
		const share = (a, b) => s.hours.slice(a, b).reduce((x, y) => x + y, 0) / total;
		const night = share(0, 5) + share(22, 24), early = share(5, 11), day = share(11, 18);
		const top = s.artists[0] ? s.artists[0].ms / total : 0;
		const avgPlays = Math.max(1, s.count / Math.max(1, s.trackCount));
		const loopRatio = s.tracks[0] ? s.tracks[0].plays / avgPlays : 0;
		const knownNew = s.discoveries != null && s.artistCount > 30;
		const fresh = knownNew ? s.discoveries / s.artistCount : Math.min(1, s.artistCount / 250);
		const perDay = total / 60000 / Math.max(1, s.activeDays);
		const elapsed = Math.max(1, Math.round((Math.min(Date.now(), new Date(s.year, 11, 31, 23, 59).getTime()) - new Date(s.year, 0, 1).getTime()) / 86400000));
		const regular = s.activeDays / elapsed;
		const weekdayTotal = s.weekdays.reduce((x, y) => x + y, 0) || 1;
		const weekend = (s.weekdays[5] + s.weekdays[6]) / weekdayTotal;
		const busy = [...s.days.values()].sort((a, b) => b - a);
		const peak = busy.slice(0, 7).reduce((x, y) => x + y, 0) / total;
		const even = Math.min(1, 7 / Math.max(1, s.activeDays));
		const old = age ? Math.max(0, (age.age - 28) / 12) : 0;
		const young = age ? Math.max(0, (30 - age.age) / 10) : 0;
		const pct = (v) => Math.round(v * 100);
		const evidence = {
			night: t(`${pct(night)} % de tes écoutes ont lieu tard dans la nuit`, `${pct(night)} % of your listening happens late at night`),
			early: t(`${pct(early)} % de tes écoutes ont lieu le matin`, `${pct(early)} % of your listening happens in the morning`),
			daylight: t(`${pct(day)} % de tes écoutes ont lieu en journée`, `${pct(day)} % of your listening happens in the daytime`),
			loyal: s.artists[0] ? t(`${pct(top)} % de ton temps est passé sur ${s.artists[0].name}`, `${pct(top)} % of your time went to ${s.artists[0].name}`) : "",
			loop: s.tracks[0] ? t(`Ton titre n°1 a ${num(s.tracks[0].plays)} écoutes, bien au-dessus du reste`, `Your #1 song has ${num(s.tracks[0].plays)} plays, far above the rest`) : "",
			explorer: knownNew ? t(`${num(s.discoveries)} nouveaux artistes découverts cette année`, `${num(s.discoveries)} new artists discovered this year`) : t(`${num(s.artistCount)} artistes différents cette année`, `${num(s.artistCount)} different artists this year`),
			marathon: t(`${num(perDay)} min par jour d'écoute`, `${num(perDay)} min per listening day`),
			regular: t(`Tu as écouté ${num(s.activeDays)} jours sur ${num(elapsed)}`, `You listened on ${num(s.activeDays)} days out of ${num(elapsed)}`),
			weekend: t(`${pct(weekend)} % de tes écoutes ont lieu le week-end`, `${pct(weekend)} % of your listening happens on weekends`),
			retro: age ? t(`La plupart de tes favoris viennent de ${age.year}`, `Most of your favourites come from ${age.year}`) : "",
			fresh: age ? t(`Tes favoris sont surtout sortis vers ${age.year}`, `Your favourites mostly came out around ${age.year}`) : "",
			waves: t(`Tes 7 journées les plus chargées font ${pct(peak)} % de tes écoutes`, `Your 7 busiest days make ${pct(peak)} % of your listening`),
			balanced: t(`${num(s.artistCount)} artistes et aucune habitude ne domine`, `${num(s.artistCount)} artists and no habit stands out`),
		};
		const score = {
			night: night / 0.35, early: early / 0.4, daylight: day / 0.62, loyal: top / 0.25, loop: loopRatio / 4,
			explorer: fresh / 0.55, marathon: perDay / 160, regular: regular / 0.8, weekend: weekend / 0.45,
			retro: old, fresh: young, waves: (peak - even) / 0.3, balanced: 0.55,
		};
		return ARCHETYPES().map((x) => [...x, evidence[x[0]], score[x[0]] || 0]).filter((x) => x[3]).sort((a, b) => b[4] - a[4]);
	}

	function archetype(s, age) {
		const [key, name, text] = archetypes(s, age)[0];
		return [key, name, text];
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

	const ONE_SEL = ".yr-kick,.yr-note,.yr-small,.yr-verdict,.yr-unit,.yr-ft b,.yr-ft span,.yr-ft small,.yr-traittext b,.yr-traittext small,.yr-fit1,.yr-proof span,.yr-also";
	function fitOne(n) {
		if (n.dataset.fs0 == null) n.dataset.fs0 = n.style.fontSize;
		n.style.fontSize = n.dataset.fs0;
		n.classList.add("yr-one");
		const parent = n.parentElement;
		if (!parent) return;
		const cs = getComputedStyle(n);
		const own = /px$/.test(cs.maxWidth) ? parseFloat(cs.maxWidth) : Infinity;
		const pcs = getComputedStyle(parent);
		const room = parent.clientWidth - (parseFloat(pcs.paddingLeft) || 0) - (parseFloat(pcs.paddingRight) || 0);
		const limit = Math.min(room > 0 ? room : Infinity, own);
		const need = n.scrollWidth;
		if (!Number.isFinite(limit) || !limit || need <= limit + 0.5) return;
		const base = parseFloat(cs.fontSize), scale = limit / need;
		if (scale < 0.7) { n.classList.remove("yr-one"); n.style.fontSize = `${base * 0.9}px`; return; }
		n.style.fontSize = `${base * scale * 0.97}px`;
	}
	function fitLines(root) { root.querySelectorAll(ONE_SEL).forEach(fitOne); }
	function watchLines(root) {
		const pending = new Set();
		let queued = 0;
		const flush = () => { queued = 0; pending.forEach((n) => { if (n.isConnected) fitOne(n); }); pending.clear(); };
		const mo = new MutationObserver((list) => {
			for (const m of list) {
				const base = m.target.nodeType === 3 ? m.target.parentElement : m.target;
				const hit = base?.closest?.(ONE_SEL);
				if (hit) pending.add(hit);
			}
			if (pending.size && !queued) queued = requestAnimationFrame(flush);
		});
		mo.observe(root, { childList: true, subtree: true, characterData: true });
		let resizing = 0;
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(() => fitLines(root)); }) : null;
		ro?.observe(root);
		fitLines(root);
		document.fonts?.ready?.then(() => fitLines(root)).catch(() => {});
		setTimeout(() => fitLines(root), 400);
		return () => { mo.disconnect(); ro?.disconnect(); cancelAnimationFrame(queued); cancelAnimationFrame(resizing); };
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
	const glue = (x) => (typeof x === "string" ? x.replace(/\s+([?!:;»%])/g, "\u00a0$1").replace(/(n°|Nr\.|No\.|N\.º|#)\s+(\d)/gi, "$1\u00a0$2").replace(/ (\S+)$/, "\u00a0$1") : x);
	const head = (x, i = 1, max = 11) => fit(rise(div("yr-hd", el("span", {}, glue(x))), i), x, max, 5.5);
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
		const topNames = new Set(s.artists.slice(0, 5).map((a) => norm(a.name)));
		const calm = s.tracks.slice(5).find((x) => !topNames.has(norm(x.artist))) || null;
		const quiet = calm ? { song: calm } : { silent: true };
		const others = s.artists.slice(5, 10);

		add({ kind: "aurora", theme: themeOf(null, 0), ...quiet, nodes: [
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

		const playsTotal = s.count || s.trackCount;
		add({ kind: "rings", theme: themeOf(null, 5), auto: 4200, nodes: [
			kick(t("Ton année en chiffres", "Your year in numbers")),
			rise(div("yr-bignum count", "0"), 1, "pop"),
			note(t("écoutes lancées", "plays started"), 2),
			div("yr-pair", rise(stat(num(s.activeDays), t("jours", "days")), 3), rise(stat(num(s.trackCount), t("titres", "songs")), 4), rise(stat(num(s.artistCount), t("artistes", "artists")), 5)),
			finish(t("Maintenant, on compte les minutes.", "Now, let's count the minutes."), 7)],
			enter: (root) => countUp(root.querySelector(".count"), playsTotal, "", 1300) });

		add(minutesSection(s));

		const age = listeningAge(s);
		if (age) add({ kind: "halftone", light: true, theme: ["#f1e7d3", "#e3d3b3", "#d94f2b"], nodes: [
			kick(t("Ton âge d'écoute", "Your listening age")),
			rise(div("yr-bignum ink", String(age.age)), 1, "pop"),
			note(t(`Ton oreille a l'âge de ${age.age} ans : c'est la musique de ${age.year} qui t'accompagne le plus.`, `Your ears are ${age.age}: the music of ${age.year} keeps you company the most.`), 3),
			finish(t("Estimation amusante, calculée sur les années de sortie de tes titres favoris.", "A fun estimate based on the release years of your favourite songs."), 5),
			s.era.oldest !== s.era.newest ? div("yr-pair", rise(stat(String(s.era.oldest), t("le plus ancien", "oldest")), 4), rise(stat(String(s.era.newest), t("le plus récent", "newest")), 5)) : null] });

		if (genres.length) add({ kind: "stripes", theme: themeOf(null, 2), ...quiet, nodes: [
			kick(t("Tes genres préférés", "Your favourite genres")),
			div("yr-ranked", genres.map((g, i) => rise(div("yr-rankrow", el("i", {}, String(i + 1)), el("b", {}, g.name), el("span", {}, Math.round(g.share * 100) + " %")), i + 1, "slide")))] });

		add({ kind: "aurora", theme: themeOf(null, 3), ...quiet, nodes: [
			rise(div("yr-collage", others.map((a, i) => el("span", { class: "yr-bub b" + i }, picture(a.photo, "yr-bubimg")))), 0),
			head(t(`Tu as écouté ${num(s.artistCount)} artistes`, `You listened to ${num(s.artistCount)} artists`), 1, 8.5),
			note(s.discoveries ? t(`Dont ${num(s.discoveries)} nouveaux cette année. Tes cinq préférés se cachent juste en dessous.`, `${num(s.discoveries)} of them are new this year. Your top five are hiding just below.`) : t("Tes cinq préférés se cachent juste en dessous.", "Your top five are hiding just below."), 3)] });

		const artistChoices = s.artists.slice(0, 4);
		if (artistChoices.length === 4) add(Object.assign(quizSection(t("Devine : qui est ton artiste n°1 ?", "Guess: who is your #1 artist?"), shuffled(artistChoices, s.year), topA, (a) => a.name, themeOf(null, 1), api, t(`C'est bien ${topA.name}, avec ${minutes(topA.ms)} minutes.`, `It's ${topA.name}, with ${minutes(topA.ms)} minutes.`)), quiet));

		add(artistCards(s, themeOf, songOfArtist, api));

		const trackChoices = s.tracks.slice(0, 4);
		if (trackChoices.length === 4) add(Object.assign(quizSection(t("Devine : quel est ton titre n°1 ?", "Guess: what is your #1 song?"), shuffled(trackChoices, s.year + 1), topT, (x) => x.name, themeOf(null, 4), api, t(`Oui : ${topT.name}, écouté ${num(topT.plays)} fois.`, `Yes: ${topT.name}, played ${num(topT.plays)} times.`)), quiet));

		add({ kind: "halftone", theme: themeOf(topT, 1), song: topT, nodes: [
			kick(t("Ton titre n°1", "Your #1 song")),
			rise(picture(topT.img, "yr-bigcover"), 1, "pop"),
			fit(rise(div("yr-hd yr-left", el("span", {}, topT.name)), 3), topT.name, 8.5, 5),
			note(topT.artist, 4),
			rise(div("yr-bignum count", "0"), 5),
			note(t("écoutes", "plays"), 6),
			note(t(`${minutes(topT.ms)} min · depuis le ${dateFr(topT.firstTs)}`, `${minutes(topT.ms)} min · since ${dateFr(topT.firstTs)}`), 7)],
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

		const archeList = archetypes(s, age);
		const [archeKey, archeName, archeText, archeProof] = archeList[0];
		const archeNext = archeList[1];
		add({ kind: "contour", theme: themeOf(topA, 5), song: topT, nodes: [
			kick(t("Ton statut musical", "Your music status")),
			rise(div("yr-glyph", el("i"), el("i"), icon("a-" + archeKey, ARCHE_COLOR[archeKey] || "#ffd23f")), 1, "pop"),
			(() => { const h = head(archeName, 3, 11); h.classList.add("yr-fit1"); return h; })(),
			note(archeText, 4),
			archeProof ? rise(div("yr-proof", el("i", { style: `background:${ARCHE_COLOR[archeKey] || "#fff"}` }), el("span", {}, archeProof)), 5) : null,
			archeNext && archeNext[4] >= 0.6 ? rise(div("yr-also", t(`Aussi : ${archeNext[1]}`, `Also: ${archeNext[1]}`)), 6) : null,
			div("yr-pair", rise(stat(Math.round((s.artistCount / Math.max(1, s.trackCount)) * 100) + " %", t("variété", "variety")), 7), rise(stat(Math.round((s.artists[0].ms / s.totalMs) * 100) + " %", t("fidélité", "loyalty")), 8))] });

		if (s.previous) {
			const change = Math.round((s.totalMs / s.previous.totalMs - 1) * 100);
			add({ kind: "rings", theme: themeOf(null, 2), nodes: [
				kick(t("Machine à remonter le temps", "Time machine")),
				note(`${s.year - 1} → ${s.year}`, 1),
				rise(div("yr-bignum", `${change > 0 ? "+" : ""}${num(change)} %`), 2, "pop"),
				note(t("de temps d'écoute", "listening time"), 3),
				div("yr-pair", rise(stat(`${minutes(s.previous.totalMs)} ${uMin()}`, String(s.year - 1)), 4), rise(stat(`${minutes(s.totalMs)} ${uMin()}`, String(s.year)), 5)),
				finish(t(`Selon les données enregistrées pour ${s.year - 1}.`, `Based on the data recorded for ${s.year - 1}.`), 6)] });
		}

		const heart = heartStats(s, genres);
		if (heart) add({ kind: "aurora", theme: themeOf(null, 2), nodes: [
			kick(t("Ton cœur en musique", "Your heart in music")),
			head(heart.name, 1, 8),
			note(heart.text, 3),
			div("yr-mxlist", heart.parts.map(([name, pct], i) => rise(div("yr-mxrow", el("b", {}, name), div("yr-mxtrack", el("i", { style: `width:${Math.max(4, pct)}%` })), el("span", {}, `${pct} %`)), i + 4))),
			finish(t("Pour rire : basé sur les titres et les genres.", "Just for fun: based on titles and genres."), 8)] });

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
				data.shows.length > 1 ? div("yr-simple", data.shows.slice(0, 4).map((x, i) => rise(div("yr-ln", el("i", {}, String(i + 1)), el("b", {}, x.name), el("span", {}, `${minutes(x.ms)} ${uMin()}`)), i + 4))) : null,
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
				{ const from = api.index(), seen = api.touches(); setTimeout(() => { if (api.index() === from && api.touches() === seen) api.next(); }, 2400); }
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
		"a-night": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></g>',
		"a-early": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.9 9.9l1.8 1.8M19.1 9.9l-1.8 1.8"/></g>',
		"a-daylight": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></g>',
		"a-loyal": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></g>',
		"a-explorer": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></g>',
		"a-loop": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l3 3-3 3M20 5H9a5 5 0 0 0-5 5M7 22l-3-3 3-3M4 19h11a5 5 0 0 0 5-5"/></g>',
		"a-marathon": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></g>',
		"a-regular": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/></g>',
		"a-weekend": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></g>',
		"a-retro": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h18v11H3z"/><circle cx="8.5" cy="12.5" r="2"/><circle cx="15.5" cy="12.5" r="2"/><path d="M8.5 16h7"/></g>',
		"a-fresh": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></g>',
		"a-waves": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 16c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/></g>',
		"a-balanced": '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/></g>',
		sparkle: '<path fill="currentColor" d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z"/>',
		star: '<path fill="currentColor" d="M12 1.5l3 6.9 7.5.7-5.7 5 1.7 7.4L12 17.5 5.5 21.5l1.7-7.4-5.7-5 7.5-.7z"/>',
		ring: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="3.4"/>',
		plus: '<path fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" d="M12 3v18M3 12h18"/>',
		palette: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.100 0 1.700-.8 1.700-1.600 0-.5-.2-.9-.5-1.300-.3-.4-.4-.8-.4-1.200 0-1 .8-1.900 1.900-1.900H17a4 4 0 0 0 4-4c0-4.400-4-8-9-8Z"/><circle cx="7.500" cy="11" r="1" fill="currentColor"/><circle cx="10.500" cy="7" r="1" fill="currentColor"/><circle cx="15" cy="7.500" r="1" fill="currentColor"/></g>',
		eye: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></g>',
		eyeoff: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.600-7 10-7c2.100 0 3.900.6 5.400 1.500M22 12s-3.600 7-10 7c-2.100 0-3.900-.6-5.400-1.500"/><path d="M9.900 9.900a3 3 0 0 0 4.200 4.200M3 3l18 18"/></g>',
		idea: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21.500h4"/><path d="M12 2.500a6.500 6.500 0 0 0-3.800 11.800c.7.5 1.100 1.200 1.100 2.100v.1h5.400v-.1c0-.9.400-1.600 1.100-2.100A6.500 6.500 0 0 0 12 2.500Z"/></g>',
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
					stat(num(a.dayset?.size || 1), t("jours", "days")),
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
		let deckView = null;
		const live = () => {
			const sec = deckView?.car?.closest?.(".yr-sec");
			if (!sec || !sec.parentElement) return false;
			const r = sec.getBoundingClientRect(), f = sec.parentElement.getBoundingClientRect();
			return Math.abs(r.top - f.top) < f.height * 0.5;
		};
		deckView = carousel(cards, (i) => { if (live()) api.play(songOfArtist(order[i])); });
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
				rise(fact(new Date(s.topDay[0] + "T12:00").toLocaleDateString(dateLocale(), { day: "numeric", month: "short" }), t("meilleur jour", "best day"), `${minutes(max)} ${uMin()}`), 8),
				rise(fact(monthName(month, "short"), t("meilleur mois", "best month"), `${minutes(s.months[month])} ${uMin()}`), 9))] };
	}

	function minutesSection(s) {
		const total = Math.round(s.totalMs / 60000);
		const text = num(total);
		const big = div("yr-huge", "0");
		big.style.fontSize = text.length <= 5 ? "" : text.length <= 7 ? "19cqw" : "14cqw";
		const sparks = div("yr-sparks", Array.from({ length: 10 }, (_, i) => el("i", { style: `left:${6 + i * 9.5}%;animation-delay:${(i * 0.37) % 1.6}s` })));
		const fire = div("yr-fire l0", big, sparks);
		const rank = div("yr-tier");
		const paintRank = (tier) => rank.replaceChildren(icon(tier < 3 ? "star" : "sparkle", "currentColor"), el("span", {}, rankLabel(tier)));
		const ladder = div("yr-ladder", Array.from({ length: 8 }, (_, i) => el("i", { class: `r${i}` })));
		const lightLadder = (upto) => ladder.querySelectorAll("i").forEach((pip, i) => pip.classList.toggle("on", i <= upto));
		const ladderHtml = (upto) => Array.from({ length: 8 }, (_, i) => `<i class="r${i}${i <= upto ? " on" : ""}"></i>`).join("");
		const verdict = div("yr-verdict", "");
		const facts = div("yr-trio yr-late",
			div("yr-ft", el("b", {}, num(s.totalMs / 3600000) + " " + uH()), el("span", {}, t("en heures", "in hours"))),
			div("yr-ft", el("b", {}, (s.totalMs / 86400000).toLocaleString(dateLocale(), { maximumFractionDigits: 1 })), el("span", {}, t("jours entiers", "full days"))),
			div("yr-ft", el("b", {}, num(s.totalMs / 60000 / Math.max(1, s.activeDays)) + " " + uMin()), el("span", {}, t("par jour d'écoute", "per listening day"))));
		const crossed = MILESTONES.filter((m) => m[0] <= total);
		const stops = crossed.slice(-5);
		big.dataset.final = text;
		verdict.dataset.final = crossed.length ? t(crossed[crossed.length - 1][1], crossed[crossed.length - 1][2]) : t("Tout début : la suite arrive !", "Just the beginning: more to come!");
		verdict.dataset.finalClass = "yr-verdict on";
		facts.dataset.finalClass = "yr-trio yr-late show";
		const topTier = stops.length ? tierOf(MILESTONES.indexOf(stops[stops.length - 1])) : -1;
		if (topTier >= 0) {
			fire.dataset.finalClass = `yr-fire r${topTier}`;
			paintRank(topTier);
			rank.dataset.finalHtml = rank.innerHTML;
			rank.dataset.finalClass = `yr-tier r${topTier} on`;
			rank.replaceChildren();
		}
		ladder.dataset.finalHtml = ladderHtml(topTier);
		const plan = [];
		let from = 0;
		for (const stop of stops) {
			plan.push({ up: [from, stop[0]], ms: 1300 }, { hold: t(stop[1], stop[2]), level: tierOf(MILESTONES.indexOf(stop)), ms: 1500 });
			from = stop[0];
		}
		plan.push({ up: [from, total], ms: 2400, last: true });
		const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
		let token = 0;
		const enter = () => {
			const mine = ++token;
			big.textContent = "0";
			fire.className = "yr-fire l0 wait";
			rank.className = "yr-tier";
			rank.replaceChildren();
			lightLadder(-1);
			ladder.querySelectorAll("i").forEach((pip) => pip.classList.remove("pre"));
			verdict.className = "yr-verdict";
			verdict.textContent = "";
			facts.classList.remove("show");
			plan.forEach((p) => (p.shown = false));
			let k = 0, clock = -1500, segStart = 0, last = performance.now();
			const frame = (now) => {
				if (mine !== token || !big.isConnected) return;
				clock += Math.min(now - last, 100);
				last = now;
				if (clock < 0) {
					const lit = Math.floor(((clock + 1500) / 1500) * 9);
					ladder.querySelectorAll("i").forEach((pip, i) => pip.classList.toggle("pre", i < lit));
					requestAnimationFrame(frame);
					return;
				}
				if (fire.classList.contains("wait")) {
					fire.classList.remove("wait");
					ladder.querySelectorAll("i").forEach((pip) => pip.classList.remove("pre"));
				}
				const seg = plan[k];
				const p = Math.max(0, Math.min(1, (clock - segStart) / seg.ms));
				if (seg.up) {
					big.textContent = num(Math.round(seg.up[0] + (seg.up[1] - seg.up[0]) * (seg.last ? 1 - Math.pow(1 - p, 4) : ease(p))));
					if (p >= 1 && seg.last) {
						verdict.textContent = crossed.length ? t(crossed[crossed.length - 1][1], crossed[crossed.length - 1][2]) : t("Tout début : la suite arrive !", "Just the beginning: more to come!");
						verdict.className = "yr-verdict on";
						facts.classList.add("show");
						return;
					}
				} else if (!seg.shown) {
					seg.shown = true;
					fire.className = `yr-fire r${seg.level} burst`;
					lightLadder(seg.level);
					paintRank(seg.level);
					rank.className = "yr-tier";
					void rank.offsetWidth;
					rank.className = `yr-tier r${seg.level} on`;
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
			kick(t("Ton temps d'écoute", "Your listening time")), rise(fire, 1), rise(div("yr-unit", t("minutes", "minutes")), 1), rise(div("yr-tierrow", rank), 1), rise(ladder, 1), verdict, facts] };
	}

	function finalSection(s, genres, api, themeOf, age, archeName, placeName) {
		const topA = s.artists[0], topT = s.tracks[0];
		const list = (items, detail) => div("yr-sumlist", items.slice(0, 5).map((x, i) => div("yr-sumline", el("i", {}, String(i + 1)), el("b", {}, x.name), el("span", {}, detail(x)))));
		const cardOne = div("yr-sumcard c1",
			el("h4", {}, t(`Ton année ${s.year}`, `Your ${s.year}`)),
			div("yr-sumtotal", minutes(s.totalMs), el("small", {}, t("minutes", "minutes"))),
			div("yr-sumcols", div("", el("h5", {}, t("Artistes", "Artists")), list(s.artists, (a) => `${minutes(a.ms)} ${uMin()}`)), div("", el("h5", {}, t("Titres", "Songs")), list(s.tracks, (x) => x.artist))),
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
			el("button", { type: "button", class: "yr-sbtn", "data-replay": "", onclick: () => api.go(0) }, t("Revoir", "Replay")),
			el("button", { type: "button", class: "yr-sbtn yr-sgo", onclick: (e) => busy(e.currentTarget, t("Création de l'image…", "Creating the image…"), () => saveCard(s, genres)) }, t("Télécharger mon image", "Download my image")));
		return { kind: "aurora", theme: themeOf(topA, 0), song: topT, horizontal: deckView.move, enter: () => deckView.reset(), nodes: [
			kick(t("Ton résumé", "Your summary")), rise(deckView.car, 1), ui(rise(deckView.controls, 2)), ui(rise(actions, 3))] };
	}

	function finishState(node) {
		const undo = [];
		node.querySelectorAll("[data-final], [data-final-class], [data-final-html]").forEach((n) => {
			const text = n.textContent, html = n.innerHTML, cls = n.className, hasText = n.dataset.final != null, hasHtml = n.dataset.finalHtml != null, hasClass = n.dataset.finalClass != null;
			if (hasText) n.textContent = n.dataset.final;
			if (hasHtml) n.innerHTML = n.dataset.finalHtml;
			if (hasClass) n.className = n.dataset.finalClass;
			undo.push(() => { if (hasText) n.textContent = text; if (hasHtml) n.innerHTML = html; if (hasClass) n.className = cls; });
		});
		const saved = [];
		for (const a of node.getAnimations({ subtree: true })) {
			const end = a.effect?.getComputedTiming?.().endTime;
			if (!Number.isFinite(end)) continue;
			saved.push([a, a.currentTime]);
			try { a.currentTime = end; } catch {}
		}
		return () => {
			saved.forEach(([a, time]) => { try { a.currentTime = time; } catch {} });
			undo.forEach((fn) => fn());
		};
	}

	async function snapStory(node, stamp) {
		const restore = finishState(node);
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
				for (const pseudo of o.classList.contains("yr-fire") ? [] : ["::before", "::after"]) {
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
		for (const [o, c] of pairs) {
			if (!(o instanceof HTMLElement) || !o.classList.contains("yr-flip")) continue;
			const flipped = o.classList.contains("flipped");
			const inner = c.querySelector(".yr-flipin");
			if (!inner) continue;
			inner.style.cssText += ";transform:none;transform-style:flat";
			[...inner.children].forEach((face) => {
				const isBack = face.classList.contains("back");
				if (isBack === flipped) face.style.cssText += ";transform:none;backface-visibility:visible;-webkit-backface-visibility:visible";
				else face.remove();
			});
		}
		for (const [c, span, first] of pseudos) { if (first) c.prepend(span); else c.append(span); }
		restore();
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
			touches: () => touches,
		};
		sections = buildSections(stats, genres, api);
		const scroller = div("yr-scroll");
		let unwatchLines = null;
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
		const SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M7.5 7.5L12 3l4.5 4.5"/><path d="M5 13v5a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-5"/></svg>';
		const shareButton = withIcon(el("button", { type: "button", class: "yr-sharebtn", title: t("Partager cette story", "Share this story"), "aria-label": t("Partager cette story", "Share this story") }), SHARE + `<span>${t("Partager", "Share")}</span>`);
		shareButton.addEventListener("click", async () => {
			if (shareButton.dataset.busy) return;
			shareButton.dataset.busy = "1";
			shareButton.disabled = true;
			try {
				const blob = await snapStory(nodes[index], stamp);
				if (!blob) throw new Error("empty image");
				download(`rewind-${stats.year}-story-${index + 1}.png`, blob);
				notify(t("Story enregistrée dans tes téléchargements ✔", "Story saved to your downloads ✔"));
			} catch (e) {
				log.error("[Rewind] story image", e);
				notify(t("L'image n'a pas pu être créée, réessaie dans un instant.", "The image could not be created, please try again in a moment."), true);
			}
			delete shareButton.dataset.busy;
			shareButton.disabled = false;
		});
		const stage = div("yr-rwstage", scroller, div("yr-rwtop", eq), nextButton, stamp, shareButton);
		const frame = div("yr-rwframe", stage, closeButton, dots);
		let manual = false;
		let touches = 0;
		const touched = () => { manual = true; touches++; clearTimeout(timer); };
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
			if (sec.silent) deck.play(null);
			else if (sec.song !== null) deck.play(sec.song || deck.current());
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
			unwatchLines?.();
			observer?.disconnect();
			sections.forEach((sec) => sec.leave?.());
			deck.release();
		}, { locked: true });

		nodes.forEach((n, j) => n.classList.toggle("far", j > 1));
		observer = new IntersectionObserver((entries) => {
			for (const entry of entries) if (entry.isIntersecting) activate(nodes.indexOf(entry.target));
		}, { root: scroller, threshold: 0.6 });
		nodes.forEach((n) => observer.observe(n));
		unwatchLines = watchLines(scroller);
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

		const stats = [[t("Record en 1 jour", "Best day"), `${minutes(s.topDay[1])} ${uMin()}`], [t("Titres", "Songs"), num(s.trackCount)], [t("Artistes", "Artists"), num(s.artistCount)],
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
				const right = round ? `${minutes(item.ms)} ${uMin()}` : `${num(item.plays)}×`;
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
		const keys = [];
		try { manual = [...document.scripts].some((x) => /extensions\/yearly-rewind\.js/.test(x.src || "")) || performance.getEntriesByType("resource").some((x) => /extensions\/yearly-rewind\.js/.test(x.name)); } catch {}
		try {
			for (const k of Object.keys(localStorage)) {
				if (/apolololo\/spotify-wrapped-pc/i.test(k)) { market = true; keys.push(k.slice(0, 80)); continue; }
				if (!/marketplace/i.test(k)) continue;
				const raw = String(localStorage.getItem(k) || "");
				if (!/spotify-wrapped-pc|yearly-rewind/i.test(k + raw.slice(0, 20000))) continue;
				market = true;
				keys.push(k.slice(0, 80));
				try { const v = JSON.parse(raw); marketVersion = String(v?.version || v?.manifest?.version || marketVersion || ""); } catch {}
			}
		} catch {}
		try { if (performance.getEntriesByType("resource").some((x) => x.initiatorType === "script" && /raw\.githubusercontent\.com\/apolololo\/spotify-wrapped-pc\//i.test(x.name)) || [...document.scripts].some((x) => /raw\.githubusercontent\.com\/apolololo\/spotify-wrapped-pc\//i.test(x.src || ""))) market = true; } catch {}
		const copies = window.yearlyRewindCopies || [];
		if (copies.some((c) => c.source === "manual")) manual = true;
		if (SOURCE !== "manual" || copies.some((c) => c.source !== "manual")) market = true;
		if (window.yearlyRewindOther) { if (SOURCE === "manual") market = true; else manual = true; }
		return { manual, market, marketVersion, keys };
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
		if (suspended && window.YearlyRewind && window.YearlyRewind.open !== openDashboard) return window.YearlyRewind.open(year, "home");
		if (preparing) return;
		preparing = true;
		let cancelled = false;
		const label = div("yr-muted", t("Lecture de tes écoutes…", "Reading your history…"));
		const fill = el("i");
		const percent = el("b", { class: "yr-percent" }, "0%");
		let shown = 0;
		const progress = (value, message) => {
			shown = Math.max(shown, Math.min(100, Math.round(value)));
			fill.style.width = shown + "%";
			percent.textContent = shown + "%";
			if (message) label.textContent = message;
		};
		const close = openOverlay(div("yr-dialog yr-loading",
			div("yr-spinner"),
			el("h2", {}, t("Préparation de ton Rewind", "Preparing your Rewind")),
			label,
			div("yr-progress", fill),
			percent,
			div("yr-muted", t("Jusqu'à une minute la première fois", "Up to a minute the first time")),
			el("button", { type: "button", class: "yr-btn", onclick: () => { cancelled = true; preparing = false; closeCurrent?.(); } }, t("Annuler", "Cancel"))),
			null, null, { locked: true });
		try {
			progress(5);
			tick();
			const stats = compute(await viewPlays(), year);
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
				if (!cancelled) progress(55 + (i / n) * 40, t("Analyse de tes genres…", "Analysing your genres…"));
			}, () => cancelled).catch(() => []);
			if (cancelled) return;
			progress(100, t("C'est prêt", "Ready"));
			await new Promise((r) => setTimeout(r, 350));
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

	const dialogX = (layer) => dialogBar(() => layer.remove());
	const dialogButton = (label, onclick, cls = "") => el("button", { type: "button", class: "yr-btn " + cls, onclick }, label);

	function folderProblem(status) {
		if (status === "off") return t("Aucun dossier de sauvegarde n'est choisi : tes données ne sont que dans Spotify.", "No backup folder yet: your data only lives inside Spotify.");
		if (status === "permission") return t("Spotify oublie l'autorisation à chaque redémarrage. Clique « Autoriser », puis « Allow on every visit » pour qu'elle reste.", "Spotify forgets the permission after a restart. Click “Allow access”, then “Allow on every visit” so it stays.");
		return t("Le dossier de sauvegarde n'est pas accessible (déplacé, renommé ou protégé).", "The backup folder is not reachable (moved, renamed or protected).");
	}

	const REPAIR_COMMAND = { win: "irm https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/reset-folder-access.ps1 | iex", linux: "curl -fsSL https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/reset-folder-access.sh | bash" };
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
			div("yr-muted", t("Spotify la bloque parfois après plusieurs refus. Cette commande remet seulement cette autorisation à zéro, sans rien supprimer :", "Spotify may block it after several refusals. This command only resets that permission, nothing is deleted:")),
			el("ol", {},
				el("li", {}, t("Copie la commande ci-dessous", "Copy the command below")),
				el("li", {}, OS_KNOWN ? (OS === "win" ? t("Appuie sur la touche Windows, tape PowerShell et ouvre-le", "Press the Windows key, type PowerShell and open it") : t("Ouvre un terminal", "Open a terminal")) : t("Ouvre PowerShell (Windows) ou un terminal (macOS, Linux)", "Open PowerShell (Windows) or a terminal (macOS, Linux)")),
				el("li", {}, t("Colle avec Ctrl+V puis Entrée", "Paste with Ctrl+V, then press Enter"))),
			commandView("", REPAIR_COMMAND),
			div("yr-muted", t("Aucune question : Spotify se ferme et se rouvre tout seul. Ton historique et ton dossier de sauvegarde ne sont pas touchés.", "No questions asked: Spotify closes and reopens by itself. Your history and your data folder are not touched.")));
	}

	function openRepair(host) {
		const layer = div("yr-confirm");
		layer.append(div("yr-dialog", dialogX(layer), repairBox()));
		host.append(layer);
	}

	async function openFolder(dir) {
		let start = dir;
		try { if (await folderAllowed(dir)) start = await dataFolder(dir); } catch {}
		try { await nativePrompt(() => window.showDirectoryPicker({ mode: "read", startIn: start })); }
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
		if (!(await folderAllowed(dir)) && (await askPermission(dir)) !== "granted") throw Object.assign(new Error("permission"), { name: "NotAllowedError" });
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
				if ((await askPermission(target)) !== "granted") return refused(Date.now() - started < 400);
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
					? t("Clique « Autoriser », puis « Allow on every visit » (ou « Allow ») dans la petite fenêtre. Ne clique pas ailleurs tant qu'elle est affichée. Après un redémarrage de Spotify, cette autorisation sera redemandée une fois : choisis alors « Allow on every visit ».",
						"Click “Allow access”, then “Allow on every visit” (or “Allow”) in the small window. Do not click elsewhere while it is open. After Spotify restarts you will be asked once more: choose “Allow on every visit”.")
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
					if (!change && status !== "permission") store.set("later-until", String(Date.now() + 3 * 86400000));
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
			if (status === "off" || promptedThisSession) return status;
			if (status !== "permission" && (closeCurrent || Date.now() < Number(store.get("later-until") || 0))) return status;
			promptedThisSession = true;
			if (status === "permission") {
				if (closeCurrent) announceBackup();
				else showAccess(status, await folderHandle());
				return status;
			}
			notify(t("Sauvegarde en pause : ouvre Yearly Rewind, « Mes données », puis « Autoriser ».", "Backup paused: open Yearly Rewind, “My data”, then “Allow access”."), true);
			return status;
		}
		showAccess(status, await folderHandle());
		return status;
	}

	function announceBackup() {
		if (uiFind(".yr-toast.backup")) return;
		const toast = div("yr-toast backup",
			el("h2", { style: "margin:0 0 6px;color:#fff" }, t("Sauvegarde en pause", "Backup paused")),
			div("", t("Spotify a oublié l'autorisation. Autorise à nouveau l'accès pour que tes écoutes continuent d'être sauvegardées.", "Spotify forgot the permission. Allow access again so your plays keep being saved.")),
			div("yr-row",
				el("button", { class: "yr-btn yr-primary", onclick: async () => { toast.remove(); showAccess("permission", await folderHandle()); } }, t("Autoriser", "Allow access")),
				el("button", { class: "yr-btn", onclick: () => toast.remove() }, t("Plus tard", "Later"))));
		uiBox().append(toast);
		setTimeout(() => toast.remove(), 30000);
	}

	async function allowNow() {
		const dir = await folderHandle();
		if (!dir) return showAccess("off", null);
		try {
			if ((await askPermission(dir)) === "granted") {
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
					div("yr-actions center yr-langs", LANGS.map(([code, label]) => choice(code, label))),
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
		const group = (kind, title, entries) => {
			const lines = entries?.[lang] || entries?.en || [];
			return lines.length ? div("yr-chg " + kind, el("span", { class: "yr-kind" }, title), el("ul", { class: "yr-rail" }, lines.map((line) => el("li", {}, String(line))))) : null;
		};
		return div("yr-changes", group("new", t("Nouveautés", "What's new"), info.changelog), group("fix", t("Corrections", "Bug fixes"), info.fixes));
	}

	function knownRelease() {
		try {
			const info = JSON.parse(store.get("available"));
			if (info?.version && isNewer(info.version, VERSION)) return info;
		} catch {}
		return null;
	}
	let latestRelease = knownRelease();

	async function findUpdate() {
		await refreshStatus().catch(() => {});
		const status = savedStatus();
		if (status?.stable) {
			if (!isNewerVersion(status.stable, VERSION) || status.blocked.includes(status.stable) || badLocal()?.version === status.stable) {
				store.del("available");
				return null;
			}
			const meta = await releaseInfo().catch(() => null);
			const pick = (meta?.version === status.stable ? meta : null) || {};
			const kept = { version: status.stable, build: "", changelog: pick.changelog, fixes: pick.fixes };
			store.set("available", JSON.stringify(kept));
			return kept;
		}
		const code = await remoteCode();
		const version = code.match(/^\/\/ VERSION: (\d+\.\d+\.\d+)\s*$/m)?.[1];
		if (!version) throw new Error("Unexpected file");
		if (badLocal()?.version === version || !isNewer(version, VERSION)) {
			store.del("available");
			return null;
		}
		const info = await releaseInfo().catch(() => null);
		const notes = (info?.version === version ? info : null) || {};
		const found = { version, build: "", changelog: notes.changelog, fixes: notes.fixes };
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

	const applyUpdate = () => applyVersion(latestRelease.version);
	async function applyVersion(version) {
		try { await installRelease(version); }
		catch (e) {
			log.warn("[Rewind] update", e);
			notify(t("La mise à jour a échoué, la version actuelle est conservée.", "The update failed, your current version is kept."), true);
			return;
		}
		store.del("available");
		store.set("version", version);
		tick();
		savePending();
		await flush();
		await autoBackup();
		window.location.reload();
	}

	function activeNotice() {
		const status = savedStatus(), n = status?.notice;
		if (!n) return null;
		if (n.until && new Date().toISOString().slice(0, 10) > n.until) return null;
		if (n.below && !isNewerVersion(n.below, VERSION)) return null;
		let relevant = true;
		if (n.code === "update" || n.code === "fixed") relevant = Boolean(n.version) && isNewerVersion(n.version, VERSION);
		else if (n.code === "stay") relevant = n.version === VERSION;
		else if (n.code === "rollback") relevant = n.bad === VERSION && Boolean(n.version) && n.version !== VERSION;
		return relevant ? n : null;
	}

	function noticeText(n) {
		if (n.code === "update") return t("Merci de passer à la version plus récente : elle apporte des corrections et des améliorations.", "Please update: the newer version brings fixes and improvements.");
		if (n.code === "fixed") return t("Le problème est corrigé dans la version plus récente. Merci de mettre à jour.", "The problem is fixed in the newer version. Please update.");
		if (n.code === "stay") return t("C'est la version recommandée. Une version plus récente a un problème connu, rien à faire.", "This is the recommended version. A newer one has a known problem, nothing to do.");
		if (n.code === "rollback") return t("Cette version a un problème connu. Merci de passer à la version recommandée en attendant la correction.", "This version has a known problem. Please switch to the recommended version until it is fixed.");
		return t("Un problème est en cours de correction. Tes données sont en sécurité, rien à faire de ton côté.", "A problem is being fixed. Your data is safe, nothing to do on your side.");
	}

	function noticeBar(onChange) {
		const n = activeNotice();
		if (!n || n.show === "toast" || (n.code !== "rollback" && !n.sticky && store.get("notice:hidden") === String(n.id))) return [];
		const urgent = n.code === "rollback";
		const target = n.code === "rollback" || n.code === "update" || n.code === "fixed" ? n.version : "";
		const buttons = [];
		if (target) buttons.push(dialogButton(n.code === "rollback" ? t("Passer à cette version", "Switch to this version") : t("Mise à jour", "Update"), (e) => busy(e.currentTarget, t("Installation…", "Installing…"), () => applyVersion(target)), urgent ? "yr-bad-btn" : "yr-primary"));
		if (!urgent && !n.sticky) buttons.push(dialogButton(t("Masquer", "Hide"), () => { store.set("notice:hidden", String(n.id)); onChange(); }));
		return [div("yr-notice" + (urgent ? " urgent" : ""),
			div("yr-notice-text", noticeText(n), target ? el("b", {}, ` v${target}`) : null),
			buttons.length ? div("yr-notice-actions", buttons) : null)];
	}

	function announceNotice() {
		const n = activeNotice();
		const moved = readJson(SWITCH_KEY);
		if (moved?.v === VERSION && store.get("notice:moved") !== String(moved.at)) {
			store.set("notice:moved", String(moved.at));
			notify(t("Retour à une version précédente à cause d'un problème connu.", "Switched to a previous version because of a known problem."), false);
			return;
		}
		if (n && n.show !== "banner" && store.get("notice:toast") !== String(n.id)) {
			store.set("notice:toast", String(n.id));
			notify(noticeText(n), n.code === "rollback");
		}
	}

	document.addEventListener("yearly-rewind:status", announceNotice);

	const SESSION = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
	const statsOn = () => true;
	const installId = () => {
		let id = store.get("uid");
		if (!/^[0-9a-f]{16}$/.test(id || "")) {
			id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => x.toString(16).padStart(2, "0")).join("");
			store.set("uid", id);
		}
		return id;
	};
	let pingFails = 0, lastPing = 0, pingTimer = 0, pingOk = false, publicMemo = null;
	const platformName = () => {
		const p = String(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || "");
		return /win/i.test(p) ? "Windows" : /mac/i.test(p) ? "macOS" : /linux|x11/i.test(p) ? "Linux" : "Other";
	};
	const planPing = (ms) => { clearTimeout(pingTimer); pingTimer = setTimeout(pingStats, ms); };
	const netState = { ping: "", pub: "" };
	async function pingStats() {
		if (suspended || !statsOn()) return;
		const url = savedStatus()?.stats;
		if (!url) netState.ping = "no address";
		if (!url || (pingFails >= 5 && Date.now() - lastPing < 600000) || Date.now() - lastPing < 20000) return planPing(60000);
		lastPing = Date.now();
		let next = 60;
		try {
			const controller = new AbortController();
			const timer = setTimeout(() => controller.abort(), 8000);
			const res = await fetch(url + "/ping", {
				method: "POST", mode: "cors", keepalive: true, credentials: "omit", signal: controller.signal,
				headers: { "Content-Type": "text/plain" },
				body: JSON.stringify({ s: SESSION, u: installId(), v: VERSION, os: platformName(), src: SOURCE === "manual" ? "manual" : "marketplace", lang: lang || "auto" }),
			});
			clearTimeout(timer);
			netState.ping = res.ok ? "ok" : "HTTP " + res.status;
			if (res.ok) {
				const data = await res.json().catch(() => null);
				if (data?.paused) { pingFails++; netState.ping = "paused"; } else { pingFails = 0; pingOk = true; }
				if (Number(data?.next) >= 60 && Number(data.next) <= 3600) next = Number(data.next);
				if (!data?.paused && Number.isFinite(data?.live) && Number.isFinite(data?.users)) publicMemo = { at: Date.now(), live: data.live, users: data.users, ttl: 1200000 };
			} else pingFails++;
		} catch { pingFails++; netState.ping = "network error"; }
		if (pingFails) next = Math.max(next, Math.min(1800, 120 * 2 ** Math.min(pingFails, 5)));
		planPing(next * 1000);
	}
	planPing(20000);
	document.addEventListener("yearly-rewind:status", () => { if (!pingOk && !pingFails) planPing(1500); });

	async function publicStats() {
		const url = savedStatus()?.stats;
		if (!url) netState.pub = "no address";
		if (!url || !statsOn() || suspended) return null;
		if (publicMemo && Date.now() - publicMemo.at < (publicMemo.ttl || 300000)) return publicMemo;
		try {
			const res = await fetch(url + "/public", { mode: "cors", credentials: "omit" });
			netState.pub = res.ok ? "ok" : "HTTP " + res.status;
			if (!res.ok) return null;
			const data = await res.json();
			if (data?.paused) { netState.pub = "paused"; return null; }
			if (!Number.isFinite(data?.live) || !Number.isFinite(data?.users)) { netState.pub = "bad data"; return null; }
			publicMemo = { at: Date.now(), live: data.live, users: data.users };
			return publicMemo;
		} catch { netState.pub = "network error"; return null; }
	}

	let postponed = false, updateOpen = false;
	function showUpdate() {
		const info = latestRelease;
		uiFind(".yr-toast")?.remove();
		updateOpen = true;
		openOverlay(div("yr-dialog",
			logo(),
			el("h2", {}, t("Nouvelle mise à jour disponible", "A new update is available")),
			div("yr-muted yr-new", isNewer(info.version, VERSION) ? `Version ${VERSION} → ${info.version}` : t(`Version ${VERSION} : mise à jour du code`, `Version ${VERSION}: code update`)),
			(info.changelog || info.fixes) ? releaseNotes(info) : div("yr-muted", t("Petites améliorations et corrections.", "Small improvements and fixes.")),
			div("yr-muted", t("Rien n'est installé sans ton accord.", "Nothing is installed without your consent.")),
			div("yr-actions center",
				dialogButton(t("Mettre à jour", "Update"), (e) => busy(e.currentTarget, t("Installation…", "Installing…"), applyUpdate), "yr-primary"),
				dialogButton(t("Plus tard", "Later"), () => { postponed = true; closeCurrent?.(); }))),
			null, () => { updateOpen = false; }, { locked: true });
	}

	const quiet = (key, ms, max = Infinity) => {
		const last = Number(store.get("n:" + key) || 0), seen = Number(store.get("n:" + key + ":count") || 0);
		if (Date.now() - last < ms || seen >= max) return false;
		store.set("n:" + key, String(Date.now()));
		store.set("n:" + key + ":count", String(seen + 1));
		return true;
	};

	function announceUpdate() {
		const info = latestRelease;
		if (!info || suspended || updateOpen || uiFind(".yr-toast")) return;
		const memo = readJson("yearly-rewind:update:toast");
		const same = memo?.version === info.version;
		if (same && (Number(memo.count || 0) >= 3 || Date.now() - Number(memo.at || 0) < 86400000)) return;
		try { localStorage.setItem("yearly-rewind:update:toast", JSON.stringify({ version: info.version, count: same ? Number(memo.count || 0) + 1 : 1, at: Date.now() })); } catch {}
		const toast = div("yr-toast update",
			el("h2", { style: "margin:0 0 6px;color:#ffc542" }, t("Mise à jour disponible", "Update available")),
			div("", isNewer(info.version, VERSION) ? t(`La version ${info.version} est prête. Rien n'est installé sans ton accord.`, `Version ${info.version} is ready. Nothing is installed without your consent.`) : t("Une mise à jour est prête. Rien n'est installé sans ton accord.", "An update is ready. Nothing is installed without your consent.")),
			div("yr-row",
				el("button", { class: "yr-btn yr-primary", onclick: () => { toast.remove(); showUpdate(); } }, t("Voir", "View")),
				el("button", { class: "yr-btn", onclick: () => toast.remove() }, t("Plus tard", "Later"))));
		uiBox().append(toast);
		setTimeout(() => toast.remove(), 20000);
	}

	async function checkForUpdate() {
		if (suspended) return "waiting";
		const status = await lookForUpdate();
		if (status !== "available") return status;
		if (closeCurrent) { announceUpdate(); return "waiting"; }
		if (postponed) { announceUpdate(); return "waiting"; }
		if (!quiet("update:" + latestRelease.version, 60000)) { announceUpdate(); return "snoozed"; }
		showUpdate();
		return "shown";
	}

	let shownNotes = false;
	async function showWhatsNew() {
		const previous = store.get("version");
		if (previous === VERSION) return;
		if (!store.get("setup")) return store.set("version", VERSION);
		if (previous && !isNewer(VERSION, previous)) return store.set("version", VERSION);
		if (Number(store.get("n:update:" + VERSION + ":count") || 0) > 0) return store.set("version", VERSION);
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
			setInterval(() => store.get("setup") && checkForUpdate(), 30 * 60000),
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
			S.Player.removeEventListener?.("songchange", loop);
			S.Player.removeEventListener?.("onplaypause", onPlayPause);
			window.removeEventListener("beforeunload", persist);
			window.removeEventListener("pagehide", persist);
			document.removeEventListener("visibilitychange", loop);
			uiFind(".yr-toast")?.remove();
			stopEngine = null;
		};
	}

	async function startupCheck() {
		if (suspended) return;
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

	const OTHER_EXTENSIONS = [{
		name: "Auto Repeat - Smart repeat for Spotify",
		desc: ["Un mini-menu sur le bouton répétition de Spotify : ta répétition est gardée quand tu passes un titre, avec le nombre de lectures et l'arrêt automatique.", "A mini-menu on Spotify's repeat button: your repeat is kept when you skip a song, with plays per song and auto-stop."],
		search: "justttapo",
		github: "https://github.com/apolololo/spotify-auto-repeat",
		image: "data:image/webp;base64,UklGRooKAABXRUJQVlA4WAoAAAAQAAAAjwAAjwAAQUxQSMICAAABoCTbtmorWuds3J0GuKXh1gi3JkAJupHu7q5Fypl4Od1xTXe5WxbO/cQ7u/ojYgLQYxUAo5ftfuLAyZ/+CQ7c+Oenkwce371sNACpuA1rBaZsffVr5YDXr1/dOgWodaiKACtevECSbh4xmCLcnCQvvLgCkDIkAqz6wEkz58B3M9LfWwVIf0Uw7WElNdjIUFIfmgYpPVVg40nS2FQjT25Eqb0IRt5HKpur5L0jIT0IZn5EdzbYjR/OhNySYN7n7Njojp/Pg9yCYO4ZKputPDMXclMVs7+isuHKL2ej3kSRMceobLry2BgpNxqBJ9mx8R2fxIgbCLZT2XzlNsh1Spn5Y3j7PH6YUcs1gqdpTKDxaQiAWla4MYVmK0oFKj5gFvgBKiqWds4kencHquBZahaUz0Iw6Qd6Fpw/TAK20phG4xbg7dA8aLyFccfpeXAeH7fGmUrfsI+WCeO+Z7Lx9AF6JpwHjjMyETz+QzYu/c1k/hXZcA77f9j/wwCNbMTf2fj7R0Ymgj8cz8bxA/RMOA88Q8uE8em92di7xplKWzfuBD0Pzm/H4K3QPGi8Dmym5cG4CZj0Az0LzksTMQLPUrOgfAYjKpZ2ngXvFqOi4j1aDozvogK1LLMchNk9pQIQPE3LgPIJCACUMuOH8PZ5/Di9lGsg2E5tn3IbBNcfgSeprVM+gRG4YZHRR2htMx4ZLeVGqJj1JbVlyi9moeJmBXPPUtulPDsHgpsXzP+SXas6fjkPglsVzD5K8xa58cgsCG5dMPYJUqM1oeTjYyHoswKbT5IWTTHy5Gagot8imHrf/6RGK0LJ/++bCinoXYB73jbSzAefm5H29j2AYCiLAMtevEiSZu4RgyjC3YwkL76wDJCCIa4VmLbrzW+cA96/eWvXdKBW3IZVAIxZu+eB/R+f/j0GT/x++uP9D+xZMxqAVPQIVlA4IKIHAADQLgCdASqQAJAAPlUmkEYjoiOpJlMLkSAKiWMAzUZc3T67/vOcwNb+cZL+fT9h/9qvSZuh9ai0A3+Nf4z8lduBkk/oH+x4ztJf+g+XL/M+yl/I/9/+/ecH8y/wv/l/znwDfyD+q9aj0Jf1V/+wb93Cl2X6ntn7RDkXE8hkEiRxJGkhbc6l6pXQRJdoR+CJmbS4YEaMrzi1ttXkKXliafwKTDul3U4PAP8JMQWZ2InFab0Iwnf82AMSOb/dATR5eTdw7J56j/JsUA92sKJzGqJZ7/4lFjOtkfHzDfEkGA3Y76fjgKtZP4NTWHgvP/0df6t8dIN/F17wOtirhg+XioujODqYMOv/qEubupnDJU9da1gOok7W1cylvEca6sYb1ZWT+RZM2yQC/cSVCOzd9PshtD3Gix4rWTALIXC0E52nMUoFyN58TpJ5I44rx6UOW5DUgw+O5o15FHch/1FZq+u+Ya4OPZeXzNzdGpOCazvyfAtmtwiMEF/QQrVy8s8sAAD+/zpB9ldg5O6tFPlUNAA5vn+JFRqqTURejAZ/5NvOeC731maxue9n/4mP+XH0W/ahtyv+pP7XabUMMiP+ZAbVKtycpiaUVjVveWqpDPIDZ6eMjGZGMbZ2MEZjW+9G8KWBUzpeO75MCzKU4PWcXr7gbxltt8nBAOtFAGCSNUvCCM476Ker3lm57vGeHO35PGUpkG3Zp688S4IAtrQEAoi5LOgJucT7arjlbWR4nXDHQ77//xrl08MaXJ7IKwtWmIViMNpZV1vgvnsWD4Cmxf5rO5T/uHA9Dvc30rm58n57Yzv1zw8WQDdf0In9u7FzF+16fgDnrSa7NM+XnqNgqERvnt6IEu9YfmcVOyiF+Z0vaZlWZz0eIc9U6Ou8TORMg6leDMN67Xo3ZkuTEcb0JuQG7rZ1EvNkhz3tv/gzGjD/fchLzhE4fqUBw2M5TuM1azyAoIcvv/IvC7OzIYHFiXP4fAqjMhnbdvirOfFcEBni8AD2eLOK7qkJIol8MVAnarwnx25FqCeSa91TeV/gYSOMzcHpcQCdCxdzZudq3W+ianx6M/bv4RS6mvEKKHHXI8IMF+X37/lFQN+4ex+FbvUZiwXGDFJAig+YVPY84DJEeIDTiAu7IHm6E8ABcwZVtsUclZe0gAmTTzCrI6fracow61yEtUM/jae0eI1Jl27Zab6JV/gA803A/oHBQd+jbm+QUz0s9fcrkcOzcLydUZA9obMkPetaJkwR4QKJ5ABn/vS5riIWUyf51OiXT/U1YTrsxbUfnCGK1cAjkl8CTUQpiNj4guNEG4ldQTs6g1csK/kT5YNPCasLmXgaY1KV4Sr9nbrTpltmPXsWdpNk/v3zsRIigRCC5AYK2KqlFdFInp4g/7qi7v/7vQF2dy/Cu7x58mXy8Gs1HXP7e/+39QD2KDABEiZsnJ+K4syZoyGMbQU3KBwYh00bT7Jf8CN0emhO0EtxXTxkwmCkjjLYRjWa6eTYNZAJ8NtRHBedrojLqttPurcAmz6VSxTJbOmk4WyhOel6MQpOXPQTnWYgNVGCnrAlRPhcx0raeZQo5Fx0DnvqRE89d65tdue/3rcXRnAPluJuPifZeHNy7bef+PonGSZu+LHmKFandAZVoC/9PBPevPOj2w6tmWdvIDHAYV9DfF3W/+PyC3euvYD0A9huKmBPiGgP3l/3NV/wZ9v2pR7B5fbahrvkDFz75wnpHvxj4cYs7CrK5m9tXna2TLn0I582PIcT0z2t/8ed7RH//DXzYZ6f+CuV+68S/4jAy80vTHjAEHMbAQE6lrIN9sDt46vXnE2DylsDu6tFemjCmuYwzOANEaTu+l1QGiQH2UMwrVHOfFFhMDUbqU0Zc7NcEoRcxxs//GkzFUXv2khCy59skpL61OjUwZbdAFNTLuiSYLfW5VDyvyI2XR95EQFzIDyTGuRlaIHcXMVLCFzCAVmNzAnsb+lXVRn+I1J8cSaNTFO9BMjv9s+dDIJvFfml/cfShsNrr3eWaGiQyvO9PhS4x4BwKU3Pyuv/H8ZLgI/xWgHt9jt6GvE+UfCO55n94of2UomLtOFahDIew7oY+g4fzc3JHwfMHeQpGAjAcbRuqyg1ecXHQmxoWjNDCrzrjTkcSwVEPhqarxvHkcolcm35yAZv04/TN9yO4l7EQ1vHONdlW4vMQIao/X9Q/41HTBcf/cYZ9bHfp/yTzogKLgS6URewmsTBuhxTYCkXB7FP/msHbVG4qzzX66j/bLnxUSQQpksuJ1vlx2KTz4hI14ShgA5PACbBjbgmDbsq2zD6fSTWbXIuswDXQZ9X5MWqd8xtUEVV+2TH4EagAARIBs8i6FfJzcdLEoON+mwbQEYCJIf0L80iRMBrvjEvfy90yPW2KGb1Xnf/TYdh0PHd5v+j4DcDipTJ2OR9hFsCDmy2JDUIl3rx6mpTQgwNJXJAl/gwRNYhI1S0bMI0EqV6YgzrysLiPoVkVVKd6OMClv5vHFCdz/JAbxVMjfD/86FmOz8MBT8/Ikoko//8+4N6yxtbD6LZ14/6LI/U03uZl+dIoDJ4L+c0C/6j0A/3888q4KjKmuD81p724hWB1zbfcoAA"
	}];
	let othersOpen = false;
	function openMarketplace(query) {
		try { localStorage.setItem("marketplace:active-tab", "Extensions"); } catch {}
		try { S.Platform.History.push("/marketplace"); } catch { return; }
		closeCurrent?.();
		let tries = 0, typed = 0;
		const fill = () => {
			const input = document.querySelector("input.searchbar-bar");
			if (input) {
				const grid = document.querySelector(".marketplace-grid[data-tab]");
				const tab = grid?.getAttribute("data-tab");
				if (tab && tab !== "Extensions") {
					const btn = [...document.querySelectorAll("button, a, li, div")].find((n) => !n.children.length && /^\s*extensions?\s*$/i.test(n.textContent || ""));
					btn?.click();
				}
				const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
				setter.call(input, query);
				input.dispatchEvent(new Event("input", { bubbles: true }));
				if (++typed >= 3) return;
			}
			if (++tries < 40) setTimeout(fill, input ? 700 : 250);
		};
		setTimeout(fill, 300);
	}
	async function openDashboard(selected, tab = "home", opts = {}) {
		if (suspended && window.YearlyRewind && window.YearlyRewind.open !== openDashboard) return window.YearlyRewind.open(selected, tab, opts);
		if (!store.get("setup")) return openSetup();
		const active = trackingOn();
		tick();
		const plays = active ? await viewPlays() : [];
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
		const exposed = active && folderSupported() && !folder;
		const lostAccess = active && !!folder && access !== "ok";
		const tipText = exposed ? t("Sans dossier de sauvegarde, tes données ne sont gardées que dans Spotify. Si tu réinstalles ou réinitialises Spotify ou Spicetify, elles peuvent être perdues. Choisis un dossier dans Documents pour les garder.", "Without a backup folder, your data is kept only inside Spotify. If you reinstall or reset Spotify or Spicetify, it can be lost. Pick a folder in Documents to keep it safe.") : lostAccess ? t("Spotify a oublié l'autorisation du dossier de sauvegarde. Clique ici pour l'autoriser à nouveau.", "Spotify forgot the permission for the backup folder. Click here to allow it again.") : "";
		const backupTip = tipText && el("span", { class: "yr-bktip", role: "tooltip" }, tipText);
		const backupChip = el("button", { type: "button", class: "yr-chip yr-bk", title: tipText || null, onclick: () => (folder && access !== "ok" ? allowNow().then(() => openDashboard(year, "data")) : show("data")) }, backupDot, el("span", { class: "yr-chipbox" }, backupText, backupWhen), tipText ? el("span", { class: "yr-bkbang", "aria-hidden": "true" }, "!") : null, backupTip || null);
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
			backupDot.classList.toggle("warn", !on && (!!folder || exposed));
			backupText.textContent = on ? t("Sauvegarde active", "Backup on")
				: folder ? t("Sauvegarde en pause : cliquer pour régler", "Backup paused: click to fix")
					: t("Sauvegarde désactivée", "Backup off");
			if (!on) { backupWhen.textContent = ""; return; }
			const same = at && new Date(at).toDateString() === new Date().toDateString();
			const stamp = at ? new Date(at).toLocaleString(dateLocale(), same ? { hour: "numeric", minute: "2-digit" } : { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
			let next = "";
			if (!trackingOn()) next = "";
			else if (wasPlaying) {
				const left = Math.max(0, Math.ceil((Math.max(lastBackup, at) + BACKUP_EVERY - Date.now()) / 1000));
				next = left ? t(`dans ${left} s`, `in ${left} s`) : t("en cours…", "saving…");
			} else next = t("à la prochaine écoute", "at your next listen");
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
			const alertBox = !folder && div("yr-box yr-alert",
				el("h3", {}, t("Tes données ne sont pas protégées", "Your data is not protected")),
				div("yr-muted", t("Elles sont bien enregistrées dans Spotify, mais elles peuvent disparaître si tu réinstalles ou réinitialises Spicetify ou Spotify. Choisis un dossier dans ton dossier Documents pour les garder en sécurité.", "They are saved inside Spotify, but they can disappear if you reinstall or reset Spicetify or Spotify. Pick a folder inside your Documents folder to keep them safe.")),
				div("yr-actions", button(t("Choisir un dossier", "Choose a folder"), change, true)));
			return [alertBox, saved,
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

		function liveBadge() {
			const node = el("small", { class: "yr-live" });
			node.hidden = true;
			const paint = (d) => {
				if (!d) return false;
				node.replaceChildren(el("i", {}), document.createTextNode(` ${num(Math.max(1, d.live))} ${t("en ligne", "online")} · ${num(Math.max(1, d.users))} ${t("utilisateurs", "users")}`));
				node.hidden = false;
				return true;
			};
			publicStats().then((d) => {
				if (paint(d)) return;
				const retry = () => publicStats().then(paint);
				document.addEventListener("yearly-rewind:status", retry, { once: true });
				setTimeout(retry, 6000);
			});
			return node;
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
					try { await setTracking(!on); } catch (e) { log.error("[Rewind] tracking switch", e); }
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
			const layer = div("yr-confirm");
			layer.append(div("yr-dialog", dialogX(layer),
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
			(panel.closest(".yr-overlay") || panel).append(layer);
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
			const always = () => store.get("showstats") === "1";
			const draws = [];
			const ask = (onYes) => {
				const layer = div("yr-confirm");
				layer.append(div("yr-dialog", dialogX(layer),
					div("yr-icon yr-warn", "?"),
					el("h2", {}, t("Tout afficher ?", "Show all your numbers?")),
					div("yr-muted", t("Tous les chiffres resteront visibles à chaque ouverture du menu. Tu risques de découvrir une partie de ton Rewind avant de le regarder. Tu es sûr ?", "Every number will stay visible each time you open the menu. You may spoil part of your Rewind before watching it. Are you sure?")),
					div("yr-actions center",
						button(t("Garder caché", "Keep hidden"), () => layer.remove(), true),
						button(t("Tout afficher", "Show all"), () => { layer.remove(); onYes(); }))));
				(panel.closest(".yr-overlay") || panel).append(layer);
			};
			const veil = (key, node, build) => {
				const seen = () => always() || shown.has(key);
				const draw = () => {
					node.replaceChildren(...build(seen()).filter(Boolean));
					node.classList.toggle("yr-veiled", !seen());
					if (seen()) { node.removeAttribute("role"); node.removeAttribute("tabindex"); node.title = ""; }
					else {
						node.setAttribute("role", "button");
						node.tabIndex = 0;
						node.title = t("Cliquer pour afficher", "Click to show");
					}
				};
				const open = () => { if (!seen()) { shown.add(key); draw(); } };
				draws.push(draw);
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
				(() => {
					const toggle = el("button", { type: "button", class: "yr-btn yr-statbtn" });
					const paint = () => {
						toggle.replaceChildren(icon(always() ? "eyeoff" : "eye", "currentColor"), el("span", {}, always() ? t("Masquer mes stats", "Hide my stats") : t("Afficher mes stats", "Show my stats")));
						toggle.title = always() ? t("Les chiffres seront floutés à nouveau", "Numbers will be blurred again") : t("Afficher tous les chiffres, à chaque ouverture", "Show every number, each time you open the menu");
					};
					const flip = () => {
						store.set("showstats", always() ? "0" : "1");
						if (!always()) shown.clear();
						paint();
						draws.forEach((draw) => draw());
					};
					toggle.onclick = () => { if (always()) flip(); else ask(flip); };
					paint();
					return div("yr-statbar", toggle);
				})(),
				div("yr-cards",
					card("minutes", t("minutes écoutées", "minutes listened"), () => minutes(figures().totalMs)),
					card("artists", t("artistes", "artists"), () => num(figures().artistCount)),
					card("songs", t("titres", "songs"), () => num(figures().trackCount))),
				div("yr-cols",
					ranking("topArtists", t("Top artistes", "Top artists"), () => figures().artists, (x) => `${minutes(x.ms)} ${uMin()}`),
					ranking("topSongs", t("Top titres", "Top songs"), () => figures().tracks, (x) => `${num(x.plays)} ×`),
					ranking("topAlbums", t("Top albums", "Top albums"), () => figures().albums, (x) => `${minutes(x.ms)} ${uMin()}`)),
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
				rows.push(["System", labelOf(osList, osValue())], ["Install", { market: "Marketplace", manual: "Manual", unknown: "Not sure" }[installValue()]], ["Language", (LANGS.find(([c]) => c === lang) || [])[1] || lang]);
				if (bug) {
					rows.push(["Menu style", menuStyle() + (mcloudActive() ? ", mcloud theme detected" : "")], ["Appearance", appearance() + (envLight() ? ", Spotify looks light" : ", Spotify looks dark")], ["mcloud variables", (() => { try { const cs = getComputedStyle(document.documentElement); return ["--am-ink", "--am-accent", "--am-text", "--am-settings-window"].map((k) => k + (cs.getPropertyValue(k).trim() ? " ok" : " missing")).join(", "); } catch { return "unreadable"; } })()], ["Stats link", !savedStatus()?.stats ? "no address" : "ping " + (netState.ping || "none") + ", public " + (netState.pub || "none")], ["Detected install", (installInfo().market ? (installInfo().manual ? "marketplace (manual file also present)" : "marketplace") : installInfo().manual ? "manual" : "none")], ["Marketplace keys", installInfo().keys.slice(0, 3).join(", ") || "none"], ["Tracking", trackingOn() ? "on" : "off"], ["Window", `${window.innerWidth}x${window.innerHeight}`], ["Loaded copies", ((window.yearlyRewindCopies || []).map((c) => `${c.source} ${c.version}`).join(" + ") || SOURCE + " " + VERSION) + (window.yearlyRewindTakeover ? " (took over: " + window.yearlyRewindTakeover + ")" : "")]);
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
			const ready = () => !!(clean(s.title) && clean(s.msg));
			const send = el("a", { class: "yr-btn yr-primary", target: "_blank", rel: "noopener noreferrer", onclick: (e) => {
				if (!ready()) { e.preventDefault(); return notify(t("Remplis le titre et le message d'abord.", "Fill in the title and the message first."), true); }
				if (!issue().whole) copyText(message(), t("Message copié : colle-le dans la page GitHub ✔", "Message copied: paste it into the GitHub page ✔"));
			} }, t("Ouvrir sur GitHub", "Open on GitHub"));
			const gated = [send];
			const sync = () => {
				counter.textContent = `${s.msg.length} / ${LIMIT.msg}`;
				preview.value = message();
				const ok = ready();
				gated.forEach((b) => { b.classList.toggle("yr-off", !ok); b.setAttribute("aria-disabled", String(!ok)); b.title = ok ? "" : t("Remplis le titre et le message d'abord", "Fill in the title and the message first"); });
				if (ok) send.href = issue().url; else send.removeAttribute("href");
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
					div("yr-rmain", send, (() => { const b = dialogButton(t("Copier le message", "Copy the message"), () => { if (!ready()) return notify(t("Remplis le titre et le message d'abord.", "Fill in the title and the message first."), true); copyText(message(), t("Message copié ✔", "Message copied ✔")); }); gated.push(b); return b; })()),
					div("yr-rsub", div("yr-rhelp", t("Pas de compte GitHub ? ", "No GitHub account? "), link(t("Écris-moi sur X", "Message me on X"), AUTHOR_URL), " · ", link(t("ou sur Reddit", "or on Reddit"), REDDIT_URL)))));
			const logArea = box.querySelector(".yr-rlog");
			if (logArea) logArea.value = s.log;
			box.prepend(dialogX(layer));
			layer.append(box);
			sync();
			panel.closest(".yr-overlay").append(layer);
			return layer;
		}

		function themeDialog() {
			const host = uiFind(".yr-overlay");
			if (!host) return;
			uiFindAll(".yr-themedlg").forEach((x) => x.remove());
			const layer = div("yr-confirm yr-themedlg");
			const styles = [["auto", t("Automatique", "Automatic")], ["default", t("Par défaut", "Default")], ["mcloud", "mcloud"], ["modern", t("Moderne", "Modern")], ["soft", t("Doux", "Soft")]];
			const modes = [["auto", t("Auto", "Auto")], ["dark", t("Sombre", "Dark")], ["light", t("Clair", "Light")]];
			const seg = (list, value, pick, off) => div("yr-seg" + (list.length === 5 ? " yr-five" : "") + (off ? " off" : ""), ...list.map(([v, label]) => el("button", { type: "button", class: "yr-btn" + (v === value ? " yr-selected" : ""), "aria-pressed": String(v === value), ...(off ? { disabled: "" } : {}), onclick: () => { if (v !== value) pick(v); } }, label)));
			const render = (instant) => {
				const box = div("yr-dialog yr-themebox", dialogX(layer), el("h2", {}, t("Apparence", "Appearance")),
					div("yr-box yr-tcol", el("h3", {}, t("Style du menu", "Menu style")),
						div("yr-muted", t("Automatique : le style mcloud s'applique seulement avec le thème mcloud installé.", "Automatic: the mcloud style applies only when the mcloud theme is installed.")),
						seg(styles, menuStyle(), (v) => { store.set("menustyle", v); syncTheme(); render(true); })),
					div("yr-box yr-tcol", el("h3", {}, t("Mode clair ou sombre", "Light or dark mode")),
						div("yr-muted", t("Automatique : suit le thème clair ou sombre de Spotify, ou celui de mcloud.", "Automatic: follows the light or dark look of Spotify, or of mcloud.")),
						seg(modes, appearance(), (v) => { store.set("appearance", v); syncTheme(); render(true); })));
				if (instant) layer.classList.add("yr-instant");
				layer.replaceChildren(box);
			};
			render(false);
			host.append(layer);
		}

		function about() {
			const language = dropdown(t("Langue", "Language"), LANGS, lang, (code) => {
				lang = code;
				store.set("lang", code);
				openDashboard(year, "about", { instant: true, scroll: body.scrollTop });
			});
			const languageBox = div("yr-box yr-entry yr-over", div("", el("h3", {}, t("Langue", "Language"))), language);
			languageBox.style.zIndex = "14";
			return [languageBox,
				updateRow(),
				div("yr-box yr-entry", div("", el("h3", {}, t("Soutenir le projet", "Support the project")), div("yr-muted", t("Gratuit et sans pub. Si l'extension te plaît, un petit café fait plaisir.", "Free and ad-free. If you enjoy it, a small coffee is appreciated."))),
					link(t("Offrir un café", "Buy me a coffee"), SUPPORT_URL)),
				div("yr-box yr-others yr-spaced",
					div("yr-entry",
						div("", el("h3", {}, t("Mes autres extensions", "My other extensions")), div("yr-muted", t("D'autres extensions Spicetify du même développeur.", "More Spicetify extensions from the same developer."))),
						el("button", { type: "button", class: "yr-btn", onclick: () => { othersOpen = !othersOpen; const y = body.scrollTop; show("about"); body.scrollTop = y; } }, othersOpen ? t("Masquer", "Hide") : t("Voir", "Show"))),
					othersOpen ? div("yr-otherlist", ...OTHER_EXTENSIONS.map((x) => div("yr-other",
						el("img", { class: "yr-otherimg", src: x.image, alt: "", width: 72, height: 72 }),
						div("yr-othertext",
							el("button", { type: "button", class: "yr-othername", title: t("Ouvrir le Marketplace et afficher les extensions de justttapo", "Open the Marketplace and show justttapo's extensions"), onclick: () => openMarketplace(x.search) }, x.name),
							div("yr-muted", t(x.desc[0], x.desc[1])),
							link("GitHub", x.github))))) : null),
				div("yr-box yr-about",
				el("h3", {}, "Yearly Rewind"),
				div("yr-muted", t("Développé par ", "Developed by "), link(`${AUTHOR} (x.com)`, AUTHOR_URL)),
				div("yr-row", link("GitHub", REPO_URL), link("X / Twitter", AUTHOR_URL)),
				div("yr-row", button(t("Signaler un bug", "Report a bug"), () => reportDialog("bug")), button(t("Proposer une idée", "Suggest an idea"), () => reportDialog("idea"))),
				div("yr-muted yr-rnote", t("Un formulaire prépare un message rangé avec tes versions et ton système, à envoyer sur GitHub.", "A form prepares a tidy message with your versions and system, to send on GitHub."))),
			].filter(Boolean);
		}

		const pages = { home, data, about };
		const unprotected = active && folderSupported() && !folder;
		const tabs = [["home", t("Mon année", "My year")], ["data", t("Mes données", "My data")], ["about", t("Réglages", "Settings")]]
			.map(([id, label]) => el("button", { type: "button", class: "yr-tab" + (id === "data" && unprotected ? " yr-tabwarn" : ""), title: id === "data" && unprotected ? t("Sans dossier de sauvegarde, tes données ne sont gardées que dans Spotify. Si tu réinstalles ou réinitialises Spotify ou Spicetify, elles peuvent être perdues. Choisis un dossier dans Documents pour les garder.", "Without a backup folder, your data is kept only inside Spotify. If you reinstall or reset Spotify or Spicetify, it can be lost. Pick a folder in Documents to keep it safe.") : null, "data-tab": id, onclick: () => show(id) }, label));
		function show(id) {
			tab = id;
			tabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === id)));
			body.replaceChildren(...pages[id]());
		}

		const statusBox = div("yr-noticebox");
		const paintStatus = () => statusBox.replaceChildren(...noticeBar(paintStatus));
		paintStatus();
		document.addEventListener("yearly-rewind:status", paintStatus);
		const panel = div("yr-panel",
			div("yr-head", div("yr-titlebox", el("h1", {}, "Yearly Rewind"), liveBadge()), div("yr-headbtns", el("button", { type: "button", class: "yr-btn yr-bugbtn", title: t("Apparence", "Appearance"), "aria-label": t("Apparence", "Appearance"), onclick: () => themeDialog() }, icon("palette", "currentColor")), el("button", { type: "button", class: "yr-btn yr-bugbtn", title: t("Proposer une idée", "Suggest an idea"), "aria-label": t("Proposer une idée", "Suggest an idea"), onclick: () => reportDialog("idea") }, icon("idea", "currentColor")), el("button", { type: "button", class: "yr-btn yr-bugbtn", title: t("Signaler un bug", "Report a bug"), "aria-label": t("Signaler un bug", "Report a bug"), onclick: () => reportDialog("bug") }, icon("bug", "currentColor")), button(t("Fermer", "Close"), () => closeCurrent?.()))),
			div("yr-tabs", tabs), statusBox, body, footer());
		show(tab);
		openOverlay(panel, null, () => {
			clearInterval(refresher);
			listeners.forEach((l) => document.removeEventListener("yearly-rewind:update", l));
			document.removeEventListener("yearly-rewind:status", paintStatus);
			if (!trackingOn()) closeDb();
		}, { instant: !!opts.instant });
		if (opts.scroll) body.scrollTop = opts.scroll;
		if (active) lookForUpdate();
		if (opts.report) reportDialog(opts.report);
	}

	async function maybeInvite(now = new Date()) {
		if (now.getMonth() > 2) return false;
		const year = now.getFullYear() - 1;
		if (store.get("seen:" + year) || uiFind(".yr-toast") || !store.get("setup")) return false;
		if (Number(store.get("snooze") || 0) > now.getTime()) return false;
		const stats = compute(await viewPlays(), year);
		if (stats.totalMs < 30 * 60000) return false;
		const toast = div("yr-toast",
			el("h2", { style: "margin:0 0 6px;color:#fff" }, t(`Ton Rewind ${year} est prêt 🎉`, `Your ${year} Rewind is ready 🎉`)),
			div("", t(`${year} est terminée : découvre ton année en musique.`, `${year} is over: see your year in music.`)),
			div("yr-row",
				el("button", { class: "yr-btn yr-primary", onclick: () => { store.set("seen:" + year, "1"); toast.remove(); launch(year); } }, t("Voir", "Watch")),
				el("button", { class: "yr-btn", onclick: () => { store.set("snooze", String(Date.now() + 86400000)); toast.remove(); } }, t("Plus tard", "Later"))));
		uiBox().append(toast);
		return true;
	}

	startEngine();
	if (trackingOn()) navigator.storage?.persist?.().catch(() => {});

	function addButton() {
		if (suspended) return;
		const gen = ++mountGen;
		if (!S.Topbar?.Button || !S.showNotification) return setTimeout(addButton, 500);
		const open = () => openDashboard().catch((e) => { log.error(e); notify("Yearly Rewind: " + e.message, true); });
		const html = '<span class="yr-top">' + LOGO + '</span>';
		const top = new S.Topbar.Button("Yearly Rewind", html, open, false);
		top.element?.classList.add("yr-topbar");
		ownTop = top;
		syncTheme();
		watchTheme();
		const rescue = () => {
			if (suspended || gen !== mountGen || !S.Menu?.Item) return;
			try {
				window.yearlyRewindMenu?.deregister?.();
				const item = new S.Menu.Item("Yearly Rewind", false, () => open(), '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M8 1.5a6.5 6.5 0 1 0 6.2 8.4l-1.5-.5A5 5 0 1 1 8 3a5 5 0 0 1 3.5 1.4L9.5 6.5H14V2l-1.6 1.6A6.5 6.5 0 0 0 8 1.5zm-.7 3.3h1.4V8l2.1 1.3-.7 1.2-2.8-1.7z"/></svg>');
				item.register();
				window.yearlyRewindMenu = item;
			} catch (e) { log.warn("menu", e); }
		};
		rescue();
		setTimeout(rescue, 4000);
		[3000, 9000, 20000].forEach((ms) => setTimeout(restoreCaption, ms));
		const paintDot = () => top.element?.classList.toggle("yr-has-update", Boolean(store.get("available")) && !suspended);
		document.addEventListener("yearly-rewind:update", paintDot);
		paintDot();
		const hideOthers = () => { if (!suspended && gen === mountGen && window.yearlyRewindTakeover) document.querySelectorAll(".yr-topbar").forEach((x) => { if (x !== top.element) x.style.display = "none"; }); };
		[300, 1200, 3500].forEach((ms) => setTimeout(hideOthers, ms));
		let missing = 0;
		const shown = () => {
			const el = top.element;
			if (!el?.isConnected) return false;
			const r = el.getBoundingClientRect();
			if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > 90 || r.right > innerWidth + 2) return false;
			const cs = getComputedStyle(el);
			return cs.display !== "none" && cs.visibility !== "hidden";
		};
		const rehome = () => {
			const el = top.element;
			const lead = document.querySelector("#global-nav-bar .am-toolbar-leading");
			if (el?.isConnected && lead && el.parentElement !== lead) lead.append(el);
		};
		const rebuild = () => {
			if (suspended || gen !== mountGen) return;
			try {
				top.deleteButton?.();
				const again = new S.Topbar.Button("Yearly Rewind", html, open, false);
				again.element?.classList.add("yr-topbar");
				top.element = again.element;
				ownTop = top;
				paintDot();
				syncTheme();
				rehome();
			} catch (e) { log.warn("button", e); }
		};
		const watch = () => {
			if (suspended || gen !== mountGen) return;
			if (!top.element?.isConnected) {
				missing++;
				if (missing >= 2) { missing = 0; rebuild(); }
			} else if (!shown()) {
				missing++;
				rehome();
				if (missing >= 3) { missing = 0; rebuild(); }
			} else missing = 0;
			const all = [...document.querySelectorAll(".yr-topbar")];
			if (all.length < 2) return;
			all.forEach((x) => { if (x !== top.element && !window.yearlyRewindTakeover) x.remove(); });
		};
		[1500, 4000, 9000, 18000].forEach((ms) => setTimeout(watch, ms));
		setInterval(watch, 6000);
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
		setTimeout(() => { if (store.get("setup")) lookForUpdate().then((state) => { if (state === "available" && closeCurrent) announceUpdate(); }).catch(() => {}); }, 6000);
		setTimeout(async () => {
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
	}
	addButton();

	ownApi = { version: VERSION, build: BUILD, source: SOURCE, open: openDashboard, aware: true, caps: 2, suspend: suspendSelf };
	window.YearlyRewind = ownApi;
	window.yearlyRewindBeat = Date.now();
	setInterval(() => { if (!suspended) window.yearlyRewindBeat = Date.now(); }, 3000);
	try { localStorage.removeItem(BOOT_KEY_EARLY); } catch {}
})();
