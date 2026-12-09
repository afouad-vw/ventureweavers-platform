/* VentureWeavers website preview: scroll scenes, 3D effects and small interactions. */
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) document.documentElement.classList.add("still");
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const smooth = (t) => t * t * (3 - 2 * t);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  let vw = innerWidth, vh = innerHeight;

  // Icons
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });

  // Headline words rise in
  $$(".split").forEach((el) => {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(w); return; }
            const s = document.createElement("span");
            s.className = "w"; s.style.setProperty("--i", i++); s.textContent = w;
            frag.append(s);
          });
          n.replaceWith(frag);
        } else walk(n);
      });
    };
    walk(el);
  });

  // Scroll text lit word by word
  const lits = $$("[data-lit]").map((el) => {
    const teal = (el.dataset.teal || "").split(",");
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="${teal.includes(w.replace(/[,.]/g, "")) ? "t" : ""}">${w} </span>`).join("");
    return { el, words: $$("span", el) };
  });

  // Smooth scrolling
  let lenis = null;
  if (!still && window.Lenis) {
    lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, touchMultiplier: 1.15, smoothWheel: true });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    const t = id.length > 1 && $(id);
    if (!t) return;
    e.preventDefault();
    closeSheet();
    if (lenis) lenis.scrollTo(t, { offset: id === "#top" ? 0 : 0, duration: 1.6 });
    else t.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  });

  // Nav
  const nav = $("#nav"), sheet = $("#navSheet"), burger = $("[data-burger]");
  function closeSheet() { sheet.hidden = true; burger.setAttribute("aria-expanded", "false"); }
  burger.addEventListener("click", () => { sheet.hidden = !sheet.hidden; burger.setAttribute("aria-expanded", String(!sheet.hidden)); });

  // Reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); countUp(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  $$("[data-reveal]").forEach((el) => io.observe(el));
  function countUp(root) {
    $$("[data-count]", root).forEach((b) => {
      const to = +b.dataset.count, t0 = performance.now();
      const step = (now) => { const t = clamp((now - t0) / 1400); b.textContent = Math.round(to * ease(t)) + (b.dataset.suffix || ""); if (t < 1) requestAnimationFrame(step); };
      still ? (b.textContent = to + (b.dataset.suffix || "")) : requestAnimationFrame(step);
    });
  }

  // Progress of a pinned scene: 0 when it reaches the top, 1 when its end leaves the bottom
  const prog = (el) => { const r = el.getBoundingClientRect(); const len = r.height - vh; return len > 0 ? clamp(-r.top / len) : 0; };
  // Progress of a section passing through the viewport
  const pass = (el) => { const r = el.getBoundingClientRect(); return clamp((vh - r.top) / (vh + r.height)); };

  /* ---------------- hero: the woven mark lives in the particle field (field.js) */
  const hero = $("#top");
  function drawHero() { hero.style.setProperty("--hp", clamp(-hero.getBoundingClientRect().top / vh).toFixed(3)); }

  /* ---------------- pillars: copy unfolds while the form turns (the turn happens in the field) */
  const spaces = $$(".sp");
  function drawSpace(el) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = still ? 1 : prog(el), dir = el.classList.contains("sp-r") ? -1 : 1;
    el.style.setProperty("--m", clamp((p + 0.12) / 0.4));
    el.style.setProperty("--p", p);
    el.style.setProperty("--wx", ((0.5 - p) * vw * 0.35 * dir).toFixed(1) + "px");
  }

  /* ---------------- VEaaS: six pillars orbit the rotunda */
  const veaas = $("#veaas"), ring = $("#vRing"), els = $$(".v-el", veaas);
  let R = 360;
  const vcore = $(".v-core");
  function sizeVeaas() {
    R = vw < 700 ? Math.min(vw * 0.4, 165) : Math.min(vw * 0.27, 360, vh * 0.5);
    const d = Math.round(R * (vw < 700 ? 1.25 : 1.15));
    Object.assign(vcore.style, { width: d + "px", height: d + "px", marginLeft: -d / 2 + "px", marginTop: -d / 2 + (vw < 700 ? 6 : -34) + "px" });
    els.forEach((el, i) => (el.dataset.base = i * 60));
  }
  function drawVeaas() {
    const r = veaas.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = prog(veaas);
    const ang = -p * 330 + 18;
    ring.style.transform = `translateY(${vw < 700 ? 6 : -34}px) translateZ(${vw < 700 ? 0 : -110}px) rotateX(${vw < 700 ? -8 : -10}deg) rotateY(${ang}deg)`;
    let best = 0, bestCos = -2;
    els.forEach((el, i) => {
      const w = ((i * 60 + ang) * Math.PI) / 180, c = Math.cos(w);
      el.style.transform = `rotateY(${i * 60}deg) translateZ(${R}px)`;
      el.style.opacity = (0.25 + 0.75 * ((c + 1) / 2)).toFixed(3);
      if (c > bestCos) { bestCos = c; best = i; }
    });
    els.forEach((el, i) => el.classList.toggle("front", i === best));
  }

  /* ---------------- platform: phones fan open */
  const platform = $("#platform"), phones = $$(".phone", platform);
  function drawPhones() {
    const r = $("#phones").getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    const q = clamp((vh - r.top) / (vh * 0.85));
    const t = still ? 1 : ease(clamp((q - 0.15) / 0.65));
    const small = vw < 700, k = small ? 0.72 : 1, spread = small ? vw * 0.27 : Math.min(270, vw * 0.24);
    const lift = (1 - t) * 40;
    phones[0].style.transform = `scale(${k}) translateX(${-spread * t / k}px) translateZ(${-120 * t}px) rotateY(${26 * t}deg) rotateZ(${-5 * t}deg) rotateX(${lift}deg)`;
    phones[2].style.transform = `scale(${k}) translateX(${spread * t / k}px) translateZ(${-120 * t}px) rotateY(${-26 * t}deg) rotateZ(${5 * t}deg) rotateX(${lift}deg)`;
    phones[1].style.transform = `scale(${k}) translateY(${(1 - t) * 60}px) translateZ(${40 * t}px) rotateX(${lift}deg)`;
  }

  /* ---------------- who it's for: a row that travels sideways */
  const who = $("#who"), row = $("#whoRow"), whoCards = $$("article", row);
  function drawWho() {
    if (still) { row.style.transform = ""; whoCards.forEach((c) => { c.style.removeProperty("--ry"); c.style.removeProperty("--tz"); }); return; }
    const r = who.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = prog(who), shift = p * Math.max(0, row.scrollWidth - vw);
    row.style.transform = `translate3d(${-shift}px,0,0)`;
    whoCards.forEach((c) => {
      const b = c.getBoundingClientRect(), d = (b.left + b.width / 2 - vw / 2) / vw;
      c.style.setProperty("--ry", (-clamp(d, -1, 1) * 18).toFixed(2) + "deg");
      c.style.setProperty("--sc", (1 - Math.min(1, Math.abs(d)) * 0.08).toFixed(3));
    });
  }
  function sizeWho() { if (!still) who.style.height = row.scrollWidth - vw + vh * (vw < 900 ? 1.05 : 1.6) + "px"; else who.style.height = ""; }

  /* ---------------- flagships: rooms tilt with scroll and pointer */
  const flags = $$(".fl-vis").map((v) => ({ v, frame: $(".fl-frame", v), uis: $$(".fl-ui", v), hover: false, hx: 0, hy: 0 }));
  flags.forEach((f) => {
    if (!fine) return;
    f.v.addEventListener("pointermove", (e) => { const b = f.v.getBoundingClientRect(); f.hover = true; f.hx = (e.clientX - b.left) / b.width - 0.5; f.hy = (e.clientY - b.top) / b.height - 0.5; });
    f.v.addEventListener("pointerleave", () => (f.hover = false));
  });
  function drawFlags() {
    flags.forEach((f) => {
      const r = f.v.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const q = pass(f.v.closest(".fl"));
      const right = f.v.closest(".fl-r") ? -1 : 1;
      const rx = f.hover ? -f.hy * 14 : lerp(22, -6, q);
      const ry = f.hover ? f.hx * 18 : right * lerp(-16, 8, q);
      f.frame.style.setProperty("--rx", rx.toFixed(2) + "deg");
      f.frame.style.setProperty("--ry", ry.toFixed(2) + "deg");
      f.uis.forEach((u, i) => {
        const depth = (i + 1) * 14;
        u.style.setProperty("--mx", (f.hover ? f.hx * depth : 0) + "px");
        u.style.setProperty("--my", (f.hover ? f.hy * depth : (0.5 - q) * depth * 3) + "px");
      });
    });
  }

  /* flagships: the room opens, the copy drifts */
  const fls = $$(".fl");
  function drawFl() {
    fls.forEach((f) => {
      const r = f.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const q = pass(f), o = ease(clamp((q - 0.05) / 0.4));
      const fr = $(".fl-frame", f);
      fr.style.setProperty("--clip", ((1 - o) * 22).toFixed(1) + "%");
      fr.style.setProperty("--zs", (1.18 - 0.18 * o).toFixed(3));
      $(".fl-txt", f).style.setProperty("--ty", ((0.5 - q) * 60).toFixed(1) + "px");
    });
  }
  /* who we are: the founder cards swing in from both sides */
  const fds = $$(".fd");
  function drawTeam() {
    fds.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const q = clamp((vh - r.top) / (vh * 0.75)), o = ease(q), side = i % 2 ? -1 : 1;
      c.style.setProperty("--fr", (side * (1 - o) * 28).toFixed(2) + "deg");
      c.style.setProperty("--fz", ((1 - o) * -160).toFixed(1) + "px");
      c.style.setProperty("--fo", side > 0 ? "0%" : "100%");
      c.style.setProperty("--fo2", (0.2 + 0.8 * o).toFixed(3));
      $(".fd-ph img", c).style.setProperty("--py", (pass(c) * 30).toFixed(1) + "%");
    });
  }
  function drawLits() {
    lits.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      const q = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3));
      const n = Math.round(q * words.length);
      words.forEach((w, i) => w.classList.toggle("on", still || i < n));
    });
  }

  /* ---------------- pointer tilt, glass light and magnetic buttons */
  if (fine) {
    document.addEventListener("pointermove", (e) => {
      const g = e.target.closest?.(".glass, .btn, .bb-card, .v-el");
      if (!g) return;
      const b = g.getBoundingClientRect();
      g.style.setProperty("--gx", (((e.clientX - b.left) / b.width) * 100).toFixed(1) + "%");
      g.style.setProperty("--gy", (((e.clientY - b.top) / b.height) * 100).toFixed(1) + "%");
    }, { passive: true });
  }
  if (fine && !still) {
    $$(".tilt").forEach((el) => {
      el.addEventListener("pointermove", (e) => { const b = el.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5; el.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateZ(6px)`; });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
    $$(".magnet").forEach((el) => {
      el.addEventListener("pointermove", (e) => { const b = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.18}px, ${(e.clientY - b.top - b.height / 2) * 0.25}px)`; });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  /* ---------------- founders: Read more */
  const BIOS = {
    ahmed: ["Founding Partner", "Ahmed Fouad", [
      "Ahmed Fouad is a Founding Partner of VentureWeavers, based in Cairo. A venture builder and ecosystem enabler, he brings 15 years of diverse, cross-functional experience across venture building, investment management and consulting. He began as a mechanical and production engineer in paper and plastic manufacturing, then moved into consulting with ADS Consulting and Solutions Consulting, while assisting a professor on master's programmes at several universities.",
      "He operated inside ventures that later went through M&A, including Easy Taxi, Yumamia, Akelni and Tabibi. He co-founded Sweetspot Consulting, later acqui-hired by SeaSand Shipping, and served as Managing Partner of DINARe Ventures. Along the way he has evaluated more than 300 ventures, advised over 50, participated in two exits, founded two ventures and developed three educational programmes.",
      "Today he leads product architecture and AI workflow design at VentureWeavers, turning frameworks into working systems. He sits on the GLG council and is a member of Empower Africa.",
    ]],
    karim: ["Founding Partner", "Karim Hemdan", [
      "Karim Hemdan is a Founding Partner of VentureWeavers, based in Cairo. He began in RF and telecom engineering, then joined Rocket Internet in Berlin and moved into Easy Taxi as Entrepreneur in Residence. Over the following decade he operated inside ventures that went on to an IPO or M&A: leading logistics and fulfilment at Yumamia, strategic projects and logistics expansion at Jumia Group across Egypt, Nigeria and Kenya, and expansion across Egypt and Central MENA at Delivery Hero/Talabat.",
      "He co-founded Sweetspot Consulting, later acqui-hired by SeaSand Shipping, where as CVC Director he launched the venture studio that spun out as DINARe Ventures, which he led as Managing Partner.",
      "He is an alumnus of 500 Global VCU, Angel School and Morrow/GSSN, sits on four boards, judges for Founder Institute MENA, and was selected for the Swedish Institute's Impact Pioneers '26 programme. He works as a strategist, investor, operator and ecosystem enabler.",
    ]],
  };
  const bio = $("#bio");
  $$("[data-bio]").forEach((b) => b.addEventListener("click", () => {
    const [role, name, paras] = BIOS[b.dataset.bio];
    $("#bioBody").innerHTML = `<p class="eyebrow">${role}</p><h3>${name}</h3>${paras.map((x) => `<p>${x}</p>`).join("")}`;
    bio.showModal(); lenis?.stop();
  }));
  bio.addEventListener("close", () => lenis?.start());
  $("[data-close]", bio).addEventListener("click", () => bio.close());
  bio.addEventListener("click", (e) => { if (e.target === bio) bio.close(); });

  /* ---------------- loop */
  let sized = false;
  function resize() {
    const sameWidth = innerWidth === vw, small = Math.abs(innerHeight - vh) < 160;
    vh = innerHeight; dirty = true;
    if (sized && sameWidth && small && vw < 900) return; // phone address bar: no re-layout, no jumps
    sized = true;
    vw = innerWidth;
    sizeVeaas(); sizeWho();
  }
  let lastY = -1, dirty = true;
  addEventListener("pointermove", () => (dirty = true), { passive: true });
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.bottom > -100 && r.top < vh + 100; };
  function frame(time) {
    lenis?.raf(time);
    const y = scrollY;
    if (y !== lastY || dirty) {
      lastY = y; dirty = false;
      nav.classList.toggle("solid", y > 40);
      if (visible(hero)) drawHero();
      spaces.forEach(drawSpace); drawVeaas(); drawPhones(); drawWho(); drawFlags(); drawLits(); drawFl(); drawTeam();
    }
    requestAnimationFrame(frame);
  }
  addEventListener("resize", resize);
  addEventListener("load", () => { sizeWho(); dirty = true; });
  resize();
  requestAnimationFrame(frame);
})();
