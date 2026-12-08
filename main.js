(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Boot sequence (once per session) ---------- */
  const boot = $("#boot");
  const bootLines = [
    "[ 0.000] initialising portfolio kernel...",
    "[ 0.112] loading module: frontend.react ........ <span class='ok'>OK</span>",
    "[ 0.204] loading module: frontend.nextjs ....... <span class='ok'>OK</span>",
    "[ 0.318] loading module: secops.siem ........... <span class='ok'>OK</span>",
    "[ 0.402] loading module: secops.ids ............ <span class='ok'>OK</span>",
    "[ 0.497] verifying integrity (sha256) .......... <span class='ok'>PASS</span>",
    "[ 0.560] establishing secure session ........... <span class='ok'>TLS 1.3</span>",
    "[ 0.611] welcome, visitor.",
  ];
  async function runBoot() {
    let seen = false; try { seen = !!sessionStorage.getItem("booted"); } catch (_) {}
    if (reduce || seen) { boot.classList.add("done"); return startHero(); }
    document.body.classList.add("booting");
    const log = $("#boot-log");
    for (const line of bootLines) { log.innerHTML += line + "\n"; await sleep(140); }
    await sleep(300);
    boot.classList.add("done");
    document.body.classList.remove("booting");
    try { sessionStorage.setItem("booted", "1"); } catch (_) {}
    startHero();
  }
  boot.addEventListener("click", () => { boot.classList.add("done"); document.body.classList.remove("booting"); });

  /* ---------- Text scramble ---------- */
  const glyphs = "!<>-_\\/[]{}=+*^?#01ABCDEF";
  function scramble(el) {
    if (reduce || el.dataset.done) return;
    el.dataset.done = "1";
    const final = el.textContent;
    let frame = 0;
    const total = final.length * 2 + 12;
    const tick = () => {
      let out = "";
      for (let i = 0; i < final.length; i++) {
        if (final[i] === " ") { out += " "; continue; }
        out += frame > i * 2 + 8 ? final[i] : glyphs[(Math.random() * glyphs.length) | 0];
      }
      el.textContent = out;
      if (++frame <= total) requestAnimationFrame(tick); else el.textContent = final;
    };
    tick();
  }

  /* ---------- Hero typing ---------- */
  const codeHTML = [
    "<span class='k'>export default function</span> <span class='t'>Hero</span>() {",
    "  <span class='k'>const</span> stack = [<span class='s'>'React'</span>, <span class='s'>'Next.js'</span>, <span class='s'>'TS'</span>];",
    "  <span class='c'>// responsive, accessible, fast</span>",
    "  <span class='k'>return</span> &lt;<span class='t'>Interface</span> secure ship /&gt;;",
    "}",
  ];
  const termHTML = [
    "<span class='m'>$</span> sudo systemctl status wazuh-manager",
    "● active (running) · agents: 12 online",
    "<span class='m'>$</span> tail -f /var/log/suricata/fast.log",
    "<span class='w'>[ALERT]</span> ET SCAN Nmap -sS from 10.0.0.23",
    "<span class='r'>[BLOCK]</span> active-response: firewall-drop ✓",
  ];
  async function typeLines(el, lines, speed) {
    el.innerHTML = "";
    for (const line of lines) {
      // type plain text char by char, then swap in the highlighted line
      const plain = line.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      const row = document.createElement("div");
      el.appendChild(row);
      for (let i = 1; i <= plain.length; i++) {
        row.textContent = plain.slice(0, i);
        await sleep(speed);
      }
      row.innerHTML = line;
      await sleep(120);
    }
    const c = document.createElement("span"); c.className = "caret"; el.appendChild(c);
  }
  function startHero() {
    $$(".hero [data-scramble]").forEach(scramble);
    if (reduce) {
      $("#code-type").innerHTML = codeHTML.join("\n");
      $("#term-type").innerHTML = termHTML.join("\n");
      return;
    }
    typeLines($("#code-type"), codeHTML, 14);
    sleep(600).then(() => typeLines($("#term-type"), termHTML, 16));
  }

  /* ---------- Reveal + counters + section scramble ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      if (el.classList.contains("reveal")) el.classList.add("in");
      if (el.hasAttribute("data-scramble")) scramble(el);
      if (el.hasAttribute("data-count")) countUp(el);
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal, .section [data-scramble], [data-count]").forEach((el, i) => {
    if (el.classList.contains("reveal")) el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });
  function countUp(el) {
    const end = +el.dataset.count;
    if (reduce) { el.textContent = end; return; }
    const start = performance.now(), dur = 1200;
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Nav ---------- */
  const nav = $(".nav");
  const links = $$("#nav-links a[href^='#']");
  const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const onScroll = () => {
    nav.classList.toggle("scrolled", scrollY > 30);
    let current = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const toggle = $(".nav-toggle"), menu = $("#nav-links");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", open); menu.classList.toggle("open", open);
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) { toggle.setAttribute("aria-expanded", "false"); menu.classList.remove("open"); }
  });

  /* ---------- Skill mode switch ---------- */
  const sw = $(".mode-switch"), ind = $(".mode-indicator"), grid = $(".skills-grid");
  const placeInd = (btn) => { ind.style.width = btn.offsetWidth + "px"; ind.style.transform = `translateX(${btn.offsetLeft - 4}px)`; };
  $$("button", sw).forEach((b) => b.addEventListener("click", () => {
    $$("button", sw).forEach((x) => x.setAttribute("aria-selected", x === b));
    grid.dataset.active = b.dataset.mode; placeInd(b);
  }));
  const placeCurrent = () => placeInd($("[aria-selected='true']", sw));
  addEventListener("resize", placeCurrent);
  document.fonts?.ready.then(placeCurrent); placeCurrent();

  /* ---------- Work filter ---------- */
  $$(".filter button").forEach((b) => b.addEventListener("click", () => {
    $$(".filter button").forEach((x) => x.classList.toggle("active", x === b));
    const f = b.dataset.filter;
    $$(".project").forEach((p) => {
      const show = f === "all" || p.dataset.type === f;
      p.classList.toggle("hide", !show);
      if (show && !reduce) { p.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" }); }
    });
  }));

  /* ---------- Card glow + tilt ---------- */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".project:not(.feature)").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", x + "px"); card.style.setProperty("--my", y + "px");
        const rx = (y / r.height - 0.5) * -6, ry = (x / r.width - 0.5) * 6;
        card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- Background network (nodes + packets) ---------- */
  const cv = $("#net");
  if (!reduce && cv) {
    const ctx = cv.getContext("2d");
    let W, H, nodes = [], packets = [], mouse = { x: -999, y: -999 };
    const DPR = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
      cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
      const n = Math.round(Math.min(70, (innerWidth * innerHeight) / 22000));
      nodes = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.25 * DPR, vy: (Math.random() - 0.5) * 0.25 * DPR,
        sec: Math.random() < 0.4,
      }));
    };
    resize(); addEventListener("resize", resize);
    addEventListener("mousemove", (e) => { mouse.x = e.clientX * DPR; mouse.y = e.clientY * DPR; });
    const LINK = 150 * DPR;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(127,224,176,${(1 - d / LINK) * 0.22})`;
            ctx.lineWidth = DPR * 0.8;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            if (Math.random() < 0.0008 && packets.length < 14) packets.push({ a, b, t: 0 });
          }
        }
      }
      for (const n of nodes) {
        const near = Math.hypot(n.x - mouse.x, n.y - mouse.y) < 120 * DPR;
        ctx.fillStyle = n.sec ? "rgba(255,179,138,.8)" : "rgba(127,224,176,.8)";
        ctx.beginPath(); ctx.arc(n.x, n.y, (near ? 3 : 1.6) * DPR, 0, Math.PI * 2); ctx.fill();
      }
      packets = packets.filter((p) => {
        p.t += 0.012;
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = "rgba(255,179,138,.95)";
        ctx.shadowColor = "#ffb38a"; ctx.shadowBlur = 8 * DPR;
        ctx.fillRect(x - 2 * DPR, y - 2 * DPR, 4 * DPR, 4 * DPR);
        ctx.shadowBlur = 0;
        return p.t < 1;
      });
      requestAnimationFrame(draw);
    };
    draw();
  }

  /* ---------- Screenshot lightbox ---------- */
  const lb = $("#lightbox");
  if (lb && lb.showModal) {
    const lbImg = $("img", lb);
    $$("[data-full]").forEach((btn) => btn.addEventListener("click", () => {
      lbImg.src = btn.dataset.full;
      lbImg.alt = btn.querySelector("img")?.alt || "";
      lb.showModal();
    }));
    $(".lb-close", lb).addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  }

  runBoot();
})();
