/* Uzman Oto Lastik — etkileşimler (kütüphanesiz) */
(() => {
  "use strict";

  const PHONE_WA = "905432111143";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nf0 = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
  const nf1 = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });
  const nf2 = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });
  const waLink = (text) => `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(text)}`;

  /* ---------- Bildirim ---------- */
  const toastEl = $("[data-toast]");
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2800);
  }

  /* ---------- Üst çubuk ve alt eylem çubuğu ---------- */
  const topbar = $("[data-topbar]");
  let lastY = window.scrollY;
  function onScrollBars() {
    const y = window.scrollY;
    topbar.classList.toggle("is-solid", y > 10);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (y > 600 && goingDown && !document.body.classList.contains("menu-open")) topbar.classList.add("is-hidden");
    if (goingUp || y < 600) topbar.classList.remove("is-hidden");
    lastY = y;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    topbar.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : "0");
    topbar.style.setProperty("--brand-spin", `${(y * 0.25) % 360}deg`);
    marqueeKick(y);
  }

  /* ---------- Mobil menü ---------- */
  const burger = $("[data-burger]");
  const sheet = $("[data-sheet]");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.querySelector(".sr").textContent = open ? "Menüyü kapat" : "Menüyü aç";
    document.body.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      sheet.hidden = false;
      requestAnimationFrame(() => sheet.classList.add("is-open"));
      topbar.classList.remove("is-hidden");
      setTimeout(() => sheet.querySelector("a")?.focus({ preventScroll: true }), 200);
    } else {
      sheet.classList.remove("is-open");
      setTimeout(() => { if (!sheet.classList.contains("is-open")) sheet.hidden = true; }, 600);
    }
  }
  burger?.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  sheet?.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burger?.getAttribute("aria-expanded") === "true") { setMenu(false); burger.focus(); }
  });
  window.matchMedia("(min-width: 980px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });

  /* ---------- Lastik çizimi: diş blokları ve bijonlar ---------- */
  const svgNS = "http://www.w3.org/2000/svg";
  const tread = $("[data-tread]");
  if (tread) {
    const n = 44;
    for (let i = 0; i < n; i++) {
      const g = document.createElementNS(svgNS, "path");
      // Çekiş deseni: dışa açılan, zikzaklı bloklar
      g.setAttribute("d", i % 2 ? "M-9 -214 L9 -214 L6 -184 L-12 -184 Z" : "M-9 -214 L9 -214 L12 -184 L-6 -184 Z");
      g.setAttribute("transform", `rotate(${(360 / n) * i})`);
      tread.appendChild(g);
    }
  }
  const lugs = $("[data-lugs]");
  if (lugs) {
    for (let i = 0; i < 10; i++) {
      const c = document.createElementNS(svgNS, "circle");
      const a = (Math.PI * 2 * i) / 10;
      c.setAttribute("cx", (Math.cos(a) * 40).toFixed(2));
      c.setAttribute("cy", (Math.sin(a) * 40).toFixed(2));
      c.setAttribute("r", "6.5");
      lugs.appendChild(c);
    }
  }

  /* Kaydırınca dönen lastik */
  const spin = $("[data-tire-spin]");
  let idle = 0, tickId = 0;
  function tireTick() {
    if (!spin) return;
    if (!reduceMotion) idle += 0.08;
    const deg = window.scrollY * 0.35 + idle;
    spin.style.setProperty("--spin", `${deg % 360}deg`);
    tickId = requestAnimationFrame(tireTick);
  }
  if (spin) {
    const stage = $("[data-tire-stage]");
    const io = new IntersectionObserver(([en]) => {
      cancelAnimationFrame(tickId);
      if (en.isIntersecting) tickId = requestAnimationFrame(tireTick);
    });
    io.observe(stage);
  }

  /* ---------- Başlıkları kelimelere böl ---------- */
  function splitWords(root) {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const parts = ch.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "w";
            const inner = document.createElement("span");
            inner.textContent = part;
            inner.style.setProperty("--i", String(i++));
            w.append(inner);
            frag.append(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.tagName !== "BR") {
          walk(ch);
        }
      });
    };
    walk(root);
    root.classList.add("split");
  }
  $$(".sec-head h2, .cta-band h2").forEach(splitWords);

  /* ---------- Belirme animasyonu ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); revealIO.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$("[data-draw]").forEach((el) => revealIO.observe(el));
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
    revealIO.observe(el);
  });

  /* ---------- Sayaç ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      const el = en.target;
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || "0", 10);
      const fmt = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (reduceMotion) { el.textContent = fmt.format(end); return; }
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = fmt.format(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- İnce imleç etkileşimleri (yalnızca fare) ---------- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion;
  if (finePointer) {
    $$(".bento .card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add("is-tilt");
        card.style.transform = `rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.classList.remove("is-tilt"); card.style.transform = ""; });
    });
    $$("[data-magnet]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${(dx * 0.12).toFixed(1)}px, ${(dy * 0.22).toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  /* ---------- Kaydırma hızına göre hızlanan şeritler ---------- */
  const marqueeAnims = reduceMotion ? [] : $$("[data-marquee]").flatMap((el) => el.getAnimations ? el.getAnimations() : []);
  let mqLastY = window.scrollY, mqBoost = 0, mqRaf = 0;
  function marqueeKick(y) {
    if (!marqueeAnims.length) return;
    mqBoost = Math.min(5, mqBoost + Math.abs(y - mqLastY) / 40);
    mqLastY = y;
    if (!mqRaf) mqRaf = requestAnimationFrame(mqDecay);
  }
  function mqDecay() {
    mqBoost *= 0.92;
    marqueeAnims.forEach((a) => { a.playbackRate = 1 + mqBoost; });
    mqRaf = mqBoost > 0.02 ? requestAnimationFrame(mqDecay) : 0;
  }

  /* ---------- Menüde kayan gösterge ---------- */
  const navInd = $("[data-nav-ind]");
  function moveInd() {
    if (!navInd) return;
    const cur = $(".nav a[aria-current='true']");
    if (!cur) { navInd.style.setProperty("--o", "0"); return; }
    const navBox = navInd.parentElement.getBoundingClientRect();
    const r = cur.getBoundingClientRect();
    navInd.style.setProperty("--x", `${r.left - navBox.left}px`);
    navInd.style.setProperty("--w", `${r.width}px`);
    navInd.style.setProperty("--o", "1");
  }
  window.addEventListener("resize", moveInd);

  /* ---------- Kartlarda ışık takibi ---------- */
  $$("[data-spot]").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Menüde etkin bölüm ---------- */
  const navLinks = $$(".nav a");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === `#${en.target.id}`));
      navLinks.forEach((a) => { if (a.hasAttribute("aria-current")) a.setAttribute("aria-current", "true"); });
      moveInd();
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => navIO.observe(s));

  /* ---------- Saat (Yunak / İstanbul saati) ---------- */
  const clockEls = $$("[data-clock]");
  const liveText = $("[data-live-text]");
  function tickClock() {
    const t = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }).format(new Date());
    clockEls.forEach((el) => { el.textContent = `Yunak saatiyle şu an ${t}, açığız.`; });
    if (liveText) liveText.textContent = `Şu an açık · ${t}`;
  }
  tickClock();
  setInterval(tickClock, 30_000);
  $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Araç seçici ---------- */
  const VEHICLES = {
    tir: {
      title: "Tır & çekici", badge: "Ana uzmanlık",
      text: "Uzun yolda zaman paradır. Çekici ve dorse lastiklerinde tamir, değişim ve yeni lastik için gece gündüz buradayız.",
      sizes: ["315/80 R22.5", "385/65 R22.5", "295/80 R22.5", "315/70 R22.5"],
    },
    kamyon: {
      title: "Kamyon & otobüs", badge: "Ana uzmanlık",
      text: "Dağıtımdan yolcu taşımacılığına; kamyon, kamyonet ve otobüs lastiklerinde tamir, değişim ve satış.",
      sizes: ["295/80 R22.5", "275/70 R22.5", "235/75 R17.5", "215/75 R17.5"],
    },
    traktor: {
      title: "Traktör & tarım", badge: "Ana uzmanlık",
      text: "Tarla sezonu beklemez. Ön ve arka traktör lastiklerinde, römork lastiklerinde yanınızdayız.",
      sizes: ["480/70 R38", "420/85 R34", "18.4-38", "16.9-30", "12.4-24"],
    },
    ticari: {
      title: "Hafif ticari", badge: "Her araç",
      text: "Panelvan, kamyonet ve minibüs için lastik tamiri, değişimi, yeni lastik ve bakım.",
      sizes: ["215/65 R16C", "195/70 R15C", "225/65 R16C"],
    },
    binek: {
      title: "Otomobil & SUV", badge: "Her araç",
      text: "Ağır vasıtadaki ustalığımızı otomobilinize de taşıyoruz: lastik tamiri, değişimi, yeni lastik ve bakım.",
      sizes: ["205/55 R16", "195/65 R15", "225/45 R17", "215/60 R17"],
    },
  };
  const garage = $("[data-garage]");
  if (garage) {
    const tabs = $$("[role=tab]", garage);
    const panel = $("[role=tabpanel]", garage);
    const art = $("[data-vehicle-art]", garage);
    const sizesEl = $("[data-vehicle-sizes]", garage);
    function select(tab, focus) {
      const key = tab.dataset.vehicle;
      const v = VEHICLES[key];
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panel.setAttribute("aria-labelledby", tab.id);
      $("[data-vehicle-title]", garage).textContent = v.title;
      $("[data-vehicle-badge]", garage).textContent = v.badge;
      $("[data-vehicle-text]", garage).textContent = v.text;
      art.querySelector("use").setAttribute("href", `#v-${key}`);
      art.classList.remove("is-in"); void art.getBBox(); art.classList.add("is-in");
      const info = $(".garage__info", garage);
      info.classList.remove("is-swap"); void info.offsetWidth; info.classList.add("is-swap");
      sizesEl.replaceChildren(...v.sizes.map((s) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "size-chip"; b.textContent = s;
        b.setAttribute("aria-label", `${s} ebadını ebat okuyucuda aç`);
        b.addEventListener("click", () => { decodeAndShow(s, true); });
        return b;
      }));
      if (focus) tab.focus();
      tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        let j = null;
        if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
        if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
        if (e.key === "Home") j = 0;
        if (e.key === "End") j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
    // ilk açılış (kaydırma yapmadan)
    const first = tabs[0];
    const v0 = VEHICLES[first.dataset.vehicle];
    sizesEl.replaceChildren(...v0.sizes.map((s) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "size-chip"; b.textContent = s;
      b.setAttribute("aria-label", `${s} ebadını ebat okuyucuda aç`);
      b.addEventListener("click", () => decodeAndShow(s, true));
      return b;
    }));
  }

  /* ---------- Lastik ebadı okuyucu ---------- */
  // Yük endeksi tablosu (lastik başına kg), ETRTO/ISO 4223
  const LI = [250,257,265,272,280,290,300,307,315,325,335,345,355,365,375,387,400,412,425,437,450,462,475,487,500,515,530,545,560,580,600,615,630,650,670,690,710,730,750,775,800,825,850,875,900,925,950,975,1000,1030,1060,1090,1120,1150,1180,1215,1250,1285,1320,1360,1400,1450,1500,1550,1600,1650,1700,1750,1800,1850,1900,1950,2000,2060,2120,2180,2240,2300,2360,2430,2500,2575,2650,2725,2800,2900,3000,3075,3150,3250,3350,3450,3550,3650,3750,3875,4000,4125,4250,4375,4500,4625,4750,4875,5000,5150,5300,5450,5600,5800,6000];
  const loadKg = (i) => (i >= 60 && i <= 170 ? LI[i - 60] : null);
  const SPEED = { A1: 5, A2: 10, A3: 15, A4: 20, A5: 25, A6: 30, A7: 35, A8: 40, B: 50, C: 60, D: 65, E: 70, F: 80, G: 90, J: 100, K: 110, L: 120, M: 130, N: 140, P: 150, Q: 160, R: 170, S: 180, T: 190, U: 200, H: 210, V: 240, W: 270, Y: 300 };
  const STRUCT = { R: "Radyal", ZR: "Radyal (240 km/s üstü)", RF: "Radyal, patlayınca gidebilen (run-flat)", D: "Diyagonal (çapraz katlı)", "-": "Diyagonal (çapraz katlı)", B: "Kuşaklı diyagonal" };

  function parseSize(raw) {
    const s = raw.toUpperCase().replace(/,/g, ".").replace(/\s+/g, " ").trim();
    if (!s) return { error: "Lastiğin yanağındaki ebadı yazın; örneğin 315/80 R22.5." };
    // Metrik: 315/80 R22.5 156/150L, 205/55R16 91V, 215/65 R16C 109/107T, LT245/75R16
    let m = s.match(/^(P|LT|ST|T)?\s?(\d{3})\s?\/\s?(\d{2,3})\s?(ZR|RF|R|D|B|-)\s?(\d{2}(?:\.\d)?)\s?(C)?\b\s?(?:(\d{2,3})(?:\/(\d{2,3}))?\s?(A[1-8]|[B-HJ-NP-WYZ]))?/);
    if (m) {
      const [, prefix, w, ar, st, rim, c, li1, li2, sp] = m;
      return { kind: "metric", prefix, widthMm: +w, aspect: +ar, struct: st, rimIn: +rim, commercial: !!c || prefix === "LT", li1: li1 ? +li1 : null, li2: li2 ? +li2 : null, speed: sp || null, text: s };
    }
    // İnç/eski tip: 18.4-38, 12.4R28, 11R22.5, 6.50-16, 16.9-30 8PR
    m = s.match(/^(\d{1,2}(?:\.\d{1,2})?)\s?(R|-|D)\s?(\d{2}(?:\.\d)?)\b\s?(?:(\d{2,3})(?:\/(\d{2,3}))?\s?(A[1-8]|[B-HJ-NP-WYZ]))?/);
    if (m) {
      const [, w, st, rim, li1, li2, sp] = m;
      return { kind: "inch", widthMm: Math.round(+w * 25.4), widthIn: +w, aspect: null, struct: st, rimIn: +rim, li1: li1 ? +li1 : null, li2: li2 ? +li2 : null, speed: sp || null, text: s };
    }
    return { error: "Bu yazımı tanıyamadım. 315/80 R22.5 ya da 18.4-38 gibi yazmayı deneyin." };
  }

  function vehicleHint(p) {
    const r = p.rimIn;
    if ([17.5, 19.5, 22.5, 24.5].includes(r)) return "Ağır vasıta: tır, kamyon, otobüs";
    if (p.speed && /^A\d$/.test(p.speed)) return "Tarım: traktör ve iş makinesi";
    if (r >= 24 && p.widthMm >= 250) return "Tarım: traktör (arka)";
    if (p.kind === "inch" && r >= 20) return "Tarım ya da iş makinesi";
    if (p.commercial) return "Hafif ticari: panelvan, kamyonet";
    return "Otomobil, SUV ya da hafif ticari";
  }

  const grid = $("[data-decoder-grid]");
  const msg = $("[data-decoder-msg]");
  const input = $("#ebat-girdi");
  const waBtn = $("[data-decoder-wa]");
  const waText = $("[data-decoder-wa-text]");
  const dg = $("[data-dg]");

  function row(label, value, sub, wide) {
    const d = document.createElement("div");
    if (wide) d.className = "wide";
    const dt = document.createElement("dt"); dt.textContent = label;
    const dd = document.createElement("dd"); dd.textContent = value;
    if (sub) { const sm = document.createElement("small"); sm.textContent = sub; dd.appendChild(sm); }
    d.append(dt, dd);
    return d;
  }

  function drawDiagram(widthMm, sideMm, rimMm, outerMm, estimated) {
    if (!dg) return;
    const cx = 130, cy = 140, R = 112;
    const k = R / (outerMm / 2);
    const rr = (rimMm / 2) * k;
    const wPx = Math.max(26, Math.min(110, widthMm * k));
    const sPx = R - rr;
    const x0 = 288 - wPx / 2;
    const yTop = cy - R + 26;
    const dsvg = dg.ownerSVGElement;
    dsvg.classList.remove("is-draw"); void dsvg.getBBox(); dsvg.classList.add("is-draw");
    dg.innerHTML = `
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#hatch)" stroke="#3a3f48" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${rr.toFixed(1)}" fill="#0e1013" stroke="#a9adb4" stroke-width="3"/>
      <circle cx="${cx}" cy="${cy}" r="${(rr * 0.38).toFixed(1)}" fill="#ffc21a"/>
      <path class="dg-line" d="M${cx} ${cy - rr} V${yTop}" stroke-dasharray="4 4"/>
      <path class="dg-line" d="M${cx - R} ${cy + R + 16} H${cx + R}"/>
      <path class="dg-line" d="M${cx - R} ${cy + R + 10} v12 M${cx + R} ${cy + R + 10} v12"/>
      <text class="dg-label" x="${cx}" y="${cy + R + 34}" text-anchor="middle">Ø ${nf0.format(outerMm)} mm${estimated ? " (yaklaşık)" : ""}</text>
      <text class="dg-sub" x="${cx + 8}" y="${cy - rr - sPx / 2 + 4}">yanak ${nf0.format(sideMm)} mm</text>
      <text class="dg-sub" x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#0e1013" style="fill:#0e1013;font-weight:700">${nf1.format(rimMm / 25.4)}″</text>
      <rect x="${x0.toFixed(1)}" y="${yTop}" width="${wPx.toFixed(1)}" height="${sPx.toFixed(1)}" rx="${Math.min(18, wPx / 4).toFixed(1)}" fill="url(#hatch)" stroke="#3a3f48" stroke-width="2"/>
      <rect x="${(x0 + 6).toFixed(1)}" y="${(yTop + sPx - 8).toFixed(1)}" width="${(wPx - 12).toFixed(1)}" height="10" fill="#a9adb4" rx="3"/>
      <path class="dg-line" d="M${x0} ${yTop - 12} H${x0 + wPx} M${x0} ${yTop - 18} v12 M${x0 + wPx} ${yTop - 18} v12"/>
      <text class="dg-label" x="288" y="${yTop - 24}" text-anchor="middle">${nf0.format(widthMm)} mm</text>
      <text class="dg-sub" x="288" y="${yTop + sPx + 26}" text-anchor="middle">kesit</text>`;
  }

  function decodeAndShow(raw, scroll) {
    if (!grid) return;
    if (input && raw !== input.value) input.value = raw;
    const p = parseSize(raw);
    grid.replaceChildren();
    msg.classList.remove("is-error");
    if (p.error) {
      msg.textContent = p.error; msg.classList.add("is-error");
      waBtn.href = waLink("Merhaba, lastik için fiyat ve stok bilgisi almak istiyorum.");
      waText.textContent = "Ebadı bilmiyorum, fotoğraf göndereyim";
      if (dg) dg.innerHTML = "";
      return;
    }
    const rimMm = p.rimIn * 25.4;
    const estimated = p.aspect == null;
    const ratio = estimated ? 0.85 : p.aspect / 100;
    const sideMm = p.widthMm * ratio;
    const outerMm = rimMm + 2 * sideMm;
    const items = [];
    items.push(row("Taban genişliği", `${nf0.format(p.widthMm)} mm`, p.widthIn ? `${nf2.format(p.widthIn)} inç` : "Lastiğin yere basan genişliği"));
    items.push(row("Yanak", estimated ? `≈ ${nf0.format(sideMm)} mm` : `%${p.aspect}`, estimated ? "Oran yazmıyor; tahmini değer" : `Yükseklik ${nf0.format(sideMm)} mm`));
    items.push(row("Jant çapı", `${nf1.format(p.rimIn)}″`, `${nf0.format(rimMm)} mm`));
    items.push(row("Yapı", STRUCT[p.struct] || p.struct, p.struct === "-" ? "Ebat yazısındaki tire işareti" : `Ebat yazısındaki “${p.struct}” harfi`));
    items.push(row("Dış çap", `${estimated ? "≈ " : ""}${nf0.format(outerMm)} mm`, `Bir turda ${nf2.format((Math.PI * outerMm) / 1000)} m yol`));
    if (p.li1) {
      const a = loadKg(p.li1), b = p.li2 ? loadKg(p.li2) : null;
      if (a) {
        const v = b ? `${nf0.format(a)} / ${nf0.format(b)} kg` : `${nf0.format(a)} kg`;
        items.push(row("Taşıma kapasitesi", v, b ? `Lastik başına: tekli / çiftli (ikiz) montaj · endeks ${p.li1}/${p.li2}` : `Lastik başına · endeks ${p.li1}`));
      } else {
        items.push(row("Yük endeksi", String(p.li1), "Tablomuzda yok; atölyede birlikte bakalım"));
      }
    }
    if (p.speed && SPEED[p.speed]) items.push(row("Hız sınırı", `${SPEED[p.speed]} km/s`, `Hız sembolü ${p.speed}`));
    items.push(row("Kullanım", vehicleHint(p), p.commercial ? "“C” ya da “LT”: ticari araç lastiği" : null, true));
    grid.replaceChildren(...items);
    msg.textContent = estimated ? "Bu yazımda yanak oranı yok; yanak ve dış çap yaklaşık hesaplandı." : "";
    drawDiagram(p.widthMm, sideMm, rimMm, outerMm, estimated);
    const label = raw.trim().toUpperCase();
    waBtn.href = waLink(`Merhaba, ${label} ebatlı lastik için fiyat ve stok bilgisi almak istiyorum.`);
    waText.textContent = `${label} için fiyat sor`;
    if (scroll) {
      const target = $("#ebat");
      target?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  const form = $("[data-decoder-form]");
  form?.addEventListener("submit", (e) => { e.preventDefault(); decodeAndShow(input.value); input.blur(); });
  let typeTimer;
  input?.addEventListener("input", () => {
    clearTimeout(typeTimer);
    typeTimer = setTimeout(() => { if (!parseSize(input.value).error) decodeAndShow(input.value); }, 350);
  });
  $$("[data-example]").forEach((b) => b.addEventListener("click", () => decodeAndShow(b.dataset.example)));
  if (input) decodeAndShow(input.value);

  /* ---------- Harita (tıklayınca yüklenir; çerez yok) ---------- */
  $("[data-map-load]")?.addEventListener("click", (e) => {
    const map = $("[data-map]");
    const f = document.createElement("iframe");
    f.src = "https://www.google.com/maps?q=38.8078261,31.7412683&z=16&hl=tr&output=embed";
    f.title = "Uzman Oto Lastik konumu, Google Haritalar";
    f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade";
    f.allowFullscreen = true;
    map.replaceChildren(f);
    e.currentTarget?.blur();
  });

  /* ---------- Adresi kopyala ---------- */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast("Adres kopyalandı"); }
    catch { toast("Kopyalanamadı. Adres: " + b.dataset.copy); }
  }));

  /* ---------- Yolda kaldım: konumu WhatsApp ile gönder ---------- */
  $$("[data-sos]").forEach((sos) => {
    const sosText = $("[data-sos-text]", sos);
    const label = sosText.textContent;
    sos.addEventListener("click", () => {
      const fallback = () => { window.open(waLink("Merhaba, yolda kaldım. Konumumu buradan paylaşacağım."), "_blank", "noopener"); };
      if (!("geolocation" in navigator)) { fallback(); return; }
      sosText.textContent = "Konum alınıyor…";
      sos.disabled = true;
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const link = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
        const text = `Merhaba, yolda kaldım, lastik için yardım istiyorum. Konumum: ${link} (yaklaşık ${Math.round(accuracy)} m)`;
        sosText.textContent = label;
        sos.disabled = false;
        window.location.href = waLink(text);
      }, () => {
        sosText.textContent = label;
        sos.disabled = false;
        toast("Konum izni verilmedi. WhatsApp'ta konumu elle paylaşabilirsiniz.");
        setTimeout(fallback, 900);
      }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
    });
  });

  /* ---------- Kaydırma dinleyicisi ---------- */
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScrollBars(); ticking = false; });
  }, { passive: true });
  onScrollBars();

  /* ---------- Açılış ---------- */
  const markLoaded = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("is-loaded")));
  if (document.readyState === "complete") markLoaded();
  else { window.addEventListener("load", markLoaded, { once: true }); setTimeout(markLoaded, 1200); }
})();
