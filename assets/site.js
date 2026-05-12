/* ========================================================================== */
/* Kungsleden Field Journal · Shared nav + tweaks + reveal                    */
/* ========================================================================== */

(function () {
  // -------- Scroll reveal --------
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "-8% 0px -6% 0px" });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  // -------- Tweaks --------
  const TWEAK_DEFAULTS = window.__TWEAK_DEFAULTS || {
    accent: "rust", display: "fraunces", paper: "warm", grain: 0.12
  };
  const ACCENTS = { rust:"#A6502E", amber:"#E89F3B", moss:"#5C6B4A", ice:"#6B8FA3" };
  const DISPLAY_FONTS = {
    fraunces:   '"Fraunces", "Songti TC", "Noto Serif TC", serif',
    cormorant:  '"Cormorant Garamond", "Fraunces", "Songti TC", serif',
    instrument: '"Instrument Serif", "Fraunces", "Songti TC", serif',
  };
  const DISPLAY_LINKS = {
    cormorant:  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&display=swap",
    instrument: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap",
  };
  const PAPERS = {
    warm: { paper:"#F5F0E4", paperAlt:"#ECE5D2" },
    cool: { paper:"#EEF0EE", paperAlt:"#DEE3DE" },
    bone: { paper:"#F8F4ED", paperAlt:"#EDE6D8" },
  };

  // Try to restore from localStorage (per-browser persistence across pages)
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("kungsleden-tweaks") || "{}"); } catch (e) {}
  const TWEAKS = Object.assign({}, TWEAK_DEFAULTS, saved);

  function applyTweaks() {
    const r = document.documentElement.style;
    r.setProperty("--rust", ACCENTS[TWEAKS.accent] || ACCENTS.rust);
    r.setProperty("--grain-opacity", TWEAKS.grain);
    const p = PAPERS[TWEAKS.paper] || PAPERS.warm;
    r.setProperty("--paper", p.paper);
    r.setProperty("--paper-alt", p.paperAlt);
    r.setProperty("--font-display", DISPLAY_FONTS[TWEAKS.display] || DISPLAY_FONTS.fraunces);

    if (DISPLAY_LINKS[TWEAKS.display] && !document.querySelector(`link[data-tweak="${TWEAKS.display}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = DISPLAY_LINKS[TWEAKS.display];
      link.dataset.tweak = TWEAKS.display;
      document.head.appendChild(link);
    }

    document.querySelectorAll("#tweaks-panel .tw-radio").forEach(g => {
      const key = g.dataset.key;
      g.querySelectorAll("button").forEach(b => {
        b.classList.toggle("on", b.dataset.val === TWEAKS[key]);
      });
    });
    const gv = document.getElementById("tw-grain-val");
    if (gv) gv.textContent = Number(TWEAKS.grain).toFixed(2);
    const gi = document.getElementById("tw-grain");
    if (gi && document.activeElement !== gi) gi.value = TWEAKS.grain;
  }
  applyTweaks();
  window.__applyTweaks = applyTweaks;

  function setTweak(key, val) {
    TWEAKS[key] = val;
    applyTweaks();
    try { localStorage.setItem("kungsleden-tweaks", JSON.stringify(TWEAKS)); } catch (e) {}
    try { window.parent.postMessage({ type: "__edit_mode_set_keys", edits: { [key]: val } }, "*"); } catch (e) {}
  }
  window.__setTweak = setTweak;

  // Wire up panel after DOM
  function wirePanel() {
    document.querySelectorAll("#tweaks-panel .tw-radio").forEach(g => {
      const key = g.dataset.key;
      g.querySelectorAll("button").forEach(b => {
        b.addEventListener("click", () => setTweak(key, b.dataset.val));
      });
    });
    const grain = document.getElementById("tw-grain");
    if (grain) {
      grain.addEventListener("input", (e) => setTweak("grain", parseFloat(e.target.value)));
    }
    const close = document.getElementById("tw-close");
    if (close) close.addEventListener("click", () => {
      document.getElementById("tweaks-panel").classList.remove("open");
      try { window.parent.postMessage({ type: "__edit_mode_dismissed" }, "*"); } catch (e) {}
    });
    window.addEventListener("message", (e) => {
      const d = e.data || {};
      if (d.type === "__activate_edit_mode") {
        document.getElementById("tweaks-panel").classList.add("open");
      } else if (d.type === "__deactivate_edit_mode") {
        document.getElementById("tweaks-panel").classList.remove("open");
      }
    });
    try { window.parent.postMessage({ type: "__edit_mode_available" }, "*"); } catch (e) {}
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wirePanel);
  } else { wirePanel(); }
})();
