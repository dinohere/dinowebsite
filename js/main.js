/* =========================================================
   dinohere — script utama
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;

  /* ---------------- Loading screen ---------------- */
  var loader = document.getElementById("loader");
  var loaderText = document.getElementById("loaderText");
  var loaderBar = document.getElementById("loaderBar");
  var ammo = document.getElementById("ammo");
  var LOAD_MS = 4200; // harus sama dengan --t-load di CSS

  // Teks & amunisi mengikuti tahapan animasi (persen dari durasi)
  var steps = [
    { at: 0.00, text: "Initializing…" },
    { at: 0.14, text: "Ejecting magazine…", ammo: "AMMO 00 / 10" },
    { at: 0.30, text: "Inserting fresh mag…" },
    { at: 0.43, ammo: "AMMO 10 / 10" },
    { at: 0.52, text: "Racking slide…" },
    { at: 0.60, ammo: "AMMO 10 + 1" },
    { at: 0.66, text: "Setting weapon down…" },
    { at: 0.88, text: "Ready." }
  ];

  var start = performance.now();
  var stepIndex = 0;
  var pageLoaded = false;
  var animDone = false;
  var finished = false;
  var safetyTimer = null;

  function tick(now) {
    if (finished) return;
    var p = Math.min((now - start) / LOAD_MS, 1);
    loaderBar.style.width = (p * 100).toFixed(1) + "%";

    while (stepIndex < steps.length && p >= steps[stepIndex].at) {
      var s = steps[stepIndex];
      if (s.text) loaderText.textContent = s.text;
      if (s.ammo) {
        ammo.textContent = s.ammo;
        ammo.classList.add("flash");
        setTimeout(function () { ammo.classList.remove("flash"); }, 200);
      }
      stepIndex++;
    }

    if (p < 1) {
      requestAnimationFrame(tick);
    } else {
      animDone = true;
      maybeFinish();
    }
  }

  function maybeFinish() {
    if (animDone && pageLoaded) setTimeout(finishLoader, 450);
  }

  function finishLoader() {
    if (finished) return;
    finished = true;
    clearTimeout(safetyTimer);
    loader.classList.add("done");
    body.classList.remove("is-loading");
    revealHeroNow();
  }

  function startLoader() {
    finished = false;
    animDone = false;
    stepIndex = 0;
    start = performance.now();
    ammo.textContent = "AMMO 02 / 10";
    loaderText.textContent = "Initializing…";
    loaderBar.style.width = "0%";
    loader.classList.remove("done");
    body.classList.add("is-loading");

    // Restart animasi CSS pada elemen SVG
    var animated = loader.querySelectorAll("#gun, #mag, #slide, #hammer, .table-line, .gun-shadow");
    animated.forEach(function (el) { el.style.animation = "none"; });
    void loader.offsetWidth;
    animated.forEach(function (el) { el.style.animation = ""; });

    clearTimeout(safetyTimer);
    safetyTimer = setTimeout(finishLoader, 10000);
    requestAnimationFrame(tick);
  }

  window.addEventListener("load", function () {
    pageLoaded = true;
    maybeFinish();
  });
  safetyTimer = setTimeout(finishLoader, 10000);

  document.getElementById("skipLoader").addEventListener("click", finishLoader);
  var replayBtn = document.getElementById("replayLoader");
  if (replayBtn) {
    replayBtn.addEventListener("click", function () {
      pageLoaded = true;
      startLoader();
    });
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    LOAD_MS = 1200;
    root.style.setProperty("--t-load", "1.2s");
  }

  requestAnimationFrame(tick);

  /* ---------------- Ganti tema ---------------- */
  var themeToggle = document.getElementById("themeToggle");
  themeToggle.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });

  /* ---------------- Menu mobile ---------------- */
  var menuToggle = document.getElementById("menuToggle");
  var navLinks = document.getElementById("navLinks");
  menuToggle.addEventListener("click", function () {
    body.classList.toggle("menu-open");
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.tagName === "A") body.classList.remove("menu-open");
  });

  /* ---------------- Navbar saat scroll ---------------- */
  var nav = document.querySelector(".nav");
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- Link aktif ---------------- */
  var links = Array.prototype.slice.call(navLinks.querySelectorAll("a"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });

  var activeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) {
        a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(function (s) { if (s) activeObserver.observe(s); });

  /* ---------------- Galeri karya ---------------- */
  var gallery = document.getElementById("gallery");
  var karya = Array.isArray(window.KARYA) ? window.KARYA : [];

  function isVideo(file) { return /\.(mp4|webm|mov)$/i.test(file); }

  karya.forEach(function (k, idx) {
    var item = document.createElement("button");
    item.type = "button";
    item.className = "gallery-item reveal";
    item.setAttribute("aria-label", "Preview " + (k.judul || "work"));

    var media;
    if (isVideo(k.file)) {
      media = document.createElement("video");
      media.src = k.file;
      media.muted = true;
      media.loop = true;
      media.playsInline = true;
      media.preload = "metadata";
      item.addEventListener("mouseenter", function () { media.play(); });
      item.addEventListener("mouseleave", function () { media.pause(); });
      var badge = document.createElement("span");
      badge.className = "badge-video";
      badge.textContent = "ANIMATION";
      item.appendChild(badge);
    } else {
      media = document.createElement("img");
      media.src = k.file;
      media.loading = "lazy";
      media.alt = k.judul || "Render work";
    }
    if (k.pos) media.style.objectPosition = k.pos;
    item.insertBefore(media, item.firstChild);

    var info = document.createElement("div");
    info.className = "gallery-info";
    info.innerHTML = "<strong></strong><small></small>";
    info.querySelector("strong").textContent = k.judul || "Untitled";
    info.querySelector("small").textContent = [k.deskripsi, k.tahun].filter(Boolean).join(" · ");
    item.appendChild(info);

    item.addEventListener("click", function () { openLightbox(idx); });
    gallery.appendChild(item);
  });

  // Lengkapi slot kosong sampai minimal 6 supaya grid 3x2 tetap seimbang
  for (var i = karya.length; i < 6; i++) {
    var empty = document.createElement("div");
    empty.className = "gallery-item gallery-empty reveal";
    empty.innerHTML = "<span>render slot #" + String(i + 1).padStart(2, "0") + "</span>";
    gallery.appendChild(empty);
  }

  /* ---------------- Lightbox ---------------- */
  var lightbox = document.getElementById("lightbox");
  var lbContent = document.getElementById("lightboxContent");
  var lbCaption = document.getElementById("lightboxCaption");

  function openLightbox(idx) {
    var k = karya[idx];
    lbContent.innerHTML = "";
    var el;
    if (isVideo(k.file)) {
      el = document.createElement("video");
      el.src = k.file;
      el.controls = true;
      el.autoplay = true;
      el.loop = true;
    } else {
      el = document.createElement("img");
      el.src = k.file;
      el.alt = k.judul || "";
    }
    lbContent.appendChild(el);
    lbCaption.textContent = [k.judul, k.deskripsi, k.tahun].filter(Boolean).join(" · ");
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    setTimeout(function () { lbContent.innerHTML = ""; }, 300);
  }

  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLightbox(); });

  /* ---------------- Animasi muncul saat scroll ---------------- */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !body.classList.contains("is-loading")) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  function observeReveals() {
    document.querySelectorAll(".reveal:not(.visible)").forEach(function (el, i) {
      el.style.transitionDelay = (el.closest(".hero") ? i * 90 : 0) + "ms";
      revealObserver.observe(el);
    });
  }

  // Setelah loader hilang, munculkan isi hero dan mulai mengamati sisanya
  function revealHeroNow() {
    revealObserver.disconnect();
    observeReveals();
  }

  /* ---------------- Copy username Discord ---------------- */
  var copyDiscord = document.getElementById("copyDiscord");
  if (copyDiscord) {
    var discordHint = document.getElementById("discordHint");
    var discordIcon = document.getElementById("discordIcon");
    var copyTimer = null;

    copyDiscord.addEventListener("click", function () {
      var username = copyDiscord.getAttribute("data-copy") || "dinohere_";
      var done = function () {
        copyDiscord.classList.add("copied");
        discordHint.textContent = "Copied to clipboard!";
        discordIcon.textContent = "✓";
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyDiscord.classList.remove("copied");
          discordHint.textContent = "Discord · click to copy";
          discordIcon.textContent = "⧉";
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(username).then(done, function () {
          window.prompt("Copy Discord username:", username);
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = username;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------------- Tahun di footer ---------------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
