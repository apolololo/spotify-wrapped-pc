(function () {
	var doc = document, root = doc.documentElement, body = doc.body;
	root.classList.add("js");
	function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

	var os = store("yr-os");
	if (os !== "win" && os !== "mac" && os !== "linux") {
		var ua = navigator.userAgent || "";
		os = /Windows/i.test(ua) ? "win" : /Mac/i.test(ua) && !/Mobile/i.test(ua) ? "mac" : /Linux|X11/i.test(ua) && !/Android/i.test(ua) ? "linux" : "win";
	}
	function setOs(v) {
		os = v; body.setAttribute("data-os", v); store("yr-os", v);
		[].forEach.call(doc.querySelectorAll(".ossw button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-os") === v ? "true" : "false"); });
	}
	setOs(os);
	[].forEach.call(doc.querySelectorAll(".ossw button"), function (b) { b.addEventListener("click", function () { setOs(b.getAttribute("data-os")); }); });

	[].forEach.call(doc.querySelectorAll(".cmd .bar button"), function (button) {
		button.addEventListener("click", function () {
			var code = button.closest(".cmd").querySelector("code");
			var text = code.textContent;
			var done = function () { button.textContent = "Copied"; setTimeout(function () { button.textContent = "Copy"; }, 1600); };
			if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
			else { var a = doc.createElement("textarea"); a.value = text; body.appendChild(a); a.select(); try { doc.execCommand("copy"); done(); } catch (e) {} a.remove(); }
		});
	});

	var starEl = doc.getElementById("starn");
	if (starEl) {
		var fmt = function (n) { return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n); };
		var cached = null;
		try { cached = JSON.parse(store("yr-stars") || "null"); } catch (e) {}
		if (cached && typeof cached.n === "number") starEl.textContent = fmt(cached.n);
		if (!cached || Date.now() - cached.t > 3600000) {
			fetch("https://api.github.com/repos/apolololo/spotify-wrapped-pc", { headers: { Accept: "application/vnd.github+json" } })
				.then(function (r) { return r.ok ? r.json() : null; })
				.then(function (j) { if (j && typeof j.stargazers_count === "number") { starEl.textContent = fmt(j.stargazers_count); store("yr-stars", JSON.stringify({ n: j.stargazers_count, t: Date.now() })); } })
				.catch(function () {});
		}
	}

	var lb = doc.getElementById("lb");
	if (lb) {
		var im = doc.getElementById("lbi"), x = doc.getElementById("lbx"), last = null;
		var open = function (e) { last = e; im.src = e.currentSrc || e.src; im.alt = e.alt || ""; lb.classList.add("on"); body.classList.add("lbopen"); x.focus(); };
		var close = function () { lb.classList.remove("on"); body.classList.remove("lbopen"); im.removeAttribute("src"); if (last && last.focus) last.focus(); };
		[].forEach.call(doc.querySelectorAll("img.shot"), function (e) {
			e.tabIndex = 0; e.setAttribute("role", "button");
			e.addEventListener("click", function () { open(e); });
			e.addEventListener("keydown", function (k) { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); open(e); } });
		});
		lb.addEventListener("click", function (e) { if (e.target !== im) close(); });
		doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && lb.classList.contains("on")) close(); });
	}

	var v = doc.querySelector(".phone video"), vb = doc.getElementById("vtoggle");
	if (v && vb) {
		var user = false, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
		var sync = function () { var p = v.paused; vb.classList.toggle("paused", p); vb.setAttribute("aria-label", p ? "Play the video" : "Pause the video"); vb.title = p ? "Play" : "Pause"; };
		if (still) { v.removeAttribute("autoplay"); v.pause(); }
		vb.addEventListener("click", function () { user = true; if (v.paused) v.play().catch(function () {}); else v.pause(); });
		v.addEventListener("play", sync); v.addEventListener("pause", sync); sync();
		new IntersectionObserver(function (e) {
			if (!e[0].isIntersecting) { if (!v.paused && !user) v.pause(); }
			else if (v.paused && !user && !still) v.play().catch(function () {});
		}).observe(v);
	}

	var oldMap = { "#install": "#install", "#terminal": "#terminal", "#step1": "#install-spicetify", "#step2": "#install-extension", "#step3": "#first-launch", "#already": "#already", "#help": "#fix" };
	if (body.classList.contains("home") && oldMap[location.hash]) { location.replace("docs.html" + oldMap[location.hash]); return; }

	var pages = [].slice.call(doc.querySelectorAll(".page"));
	if (!pages.length) return;
	var side = doc.getElementById("side"), tocBox = doc.getElementById("toc"), tocNav = tocBox && tocBox.querySelector("nav");
	var spy = null;

	function closeMenu() { body.classList.remove("menuopen"); }
	var mb = doc.getElementById("menubtn");
	if (mb) mb.addEventListener("click", function () { body.classList.toggle("menuopen"); });
	var scrim = doc.getElementById("scrim");
	if (scrim) scrim.addEventListener("click", closeMenu);

	function buildToc(pg) {
		if (!tocNav) return;
		tocNav.innerHTML = "";
		var hs = [].slice.call(pg.querySelectorAll("h2[id]"));
		tocBox.style.visibility = hs.length > 1 ? "visible" : "hidden";
		hs.forEach(function (h) {
			var a = doc.createElement("a"); a.href = "#" + h.id; a.textContent = h.textContent; tocNav.appendChild(a);
		});
		if (spy) spy.disconnect();
		if (!("IntersectionObserver" in window)) return;
		spy = new IntersectionObserver(function (entries) {
			entries.forEach(function (en) {
				if (en.isIntersecting) {
					[].forEach.call(tocNav.querySelectorAll("a"), function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id); });
				}
			});
		}, { rootMargin: "-80px 0px -70% 0px" });
		hs.forEach(function (h) { spy.observe(h); });
	}

	function show(pg, target, first) {
		pages.forEach(function (p) { p.classList.toggle("on", p === pg); });
		[].forEach.call(doc.querySelectorAll(".side a"), function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + pg.id); });
		doc.title = pg.getAttribute("data-title") + " | Yearly Rewind docs";
		buildToc(pg);
		closeMenu();
		if (target) requestAnimationFrame(function () { target.scrollIntoView(); });
		else if (!first) window.scrollTo(0, 0);
	}
	function route(first) {
		var id = decodeURIComponent(location.hash.slice(1));
		var target = id ? doc.getElementById(id) : null;
		var pg = target ? target.closest(".page") : null;
		if (!pg) { pg = pages[0]; target = null; }
		show(pg, target && target !== pg ? target : null, first);
	}
	window.addEventListener("hashchange", function () { route(false); });
	route(true);

	var sm = doc.getElementById("sm"), si = doc.getElementById("si"), sl = doc.getElementById("sl"), sbtn = doc.getElementById("sbtn");
	if (!sm) return;
	var index = [];
	pages.forEach(function (pg) {
		var title = pg.getAttribute("data-title");
		index.push({ isPage: true, title: title, page: title, id: pg.id, text: (pg.querySelector(".intro") || {}).textContent || "" });
		[].forEach.call(pg.querySelectorAll("h2[id]"), function (h) {
			var t = "", n = h.nextElementSibling;
			while (n && n.tagName !== "H2") { t += " " + n.textContent; n = n.nextElementSibling; }
			index.push({ title: h.textContent, page: title, id: h.id, text: t });
		});
	});
	var cur = 0, res = [];
	function render() {
		sl.innerHTML = "";
		if (!res.length) { var d = doc.createElement("div"); d.className = "none"; d.textContent = "Nothing found"; sl.appendChild(d); return; }
		res.forEach(function (r, i) {
			var li = doc.createElement("li"), a = doc.createElement("a");
			a.href = "#" + r.id; a.className = i === cur ? "on" : "";
			a.innerHTML = "";
			a.appendChild(doc.createTextNode(r.title));
			var s = doc.createElement("small"); s.textContent = r.page; a.appendChild(s);
			a.addEventListener("click", function () { closeSearch(); });
			li.appendChild(a); sl.appendChild(li);
		});
	}
	function find(q) {
		q = q.trim().toLowerCase();
		if (!q) return index.filter(function (e) { return e.isPage; });
		var words = q.split(/\s+/);
		var out = [];
		index.forEach(function (e) {
			var t = e.title.toLowerCase(), x = e.text.toLowerCase(), score = 0, ok = true;
			words.forEach(function (w) {
				if (t.indexOf(w) >= 0) score += 3; else if (x.indexOf(w) >= 0) score += 1; else ok = false;
			});
			if (ok) out.push({ e: e, s: score });
		});
		out.sort(function (a, b) { return b.s - a.s; });
		return out.slice(0, 8).map(function (o) { return o.e; });
	}
	function openSearch() { sm.classList.add("on"); si.value = ""; res = find(""); cur = 0; render(); si.focus(); }
	function closeSearch() { sm.classList.remove("on"); }
	if (sbtn) sbtn.addEventListener("click", openSearch);
	sm.addEventListener("click", function (e) { if (e.target === sm) closeSearch(); });
	si.addEventListener("input", function () { res = find(si.value); cur = 0; render(); });
	si.addEventListener("keydown", function (e) {
		if (e.key === "ArrowDown") { e.preventDefault(); cur = Math.min(res.length - 1, cur + 1); render(); }
		else if (e.key === "ArrowUp") { e.preventDefault(); cur = Math.max(0, cur - 1); render(); }
		else if (e.key === "Enter" && res[cur]) { e.preventDefault(); location.hash = "#" + res[cur].id; closeSearch(); }
	});
	doc.addEventListener("keydown", function (e) {
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); sm.classList.contains("on") ? closeSearch() : openSearch(); }
		else if (e.key === "Escape" && sm.classList.contains("on")) closeSearch();
		else if (e.key === "/" && !/input|textarea/i.test((doc.activeElement || {}).tagName || "") && !sm.classList.contains("on")) { e.preventDefault(); openSearch(); }
	});
})();
