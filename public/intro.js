// Page reveal: on every page load the main blocks blur + fade in one by one
// (no loading screen). On the first visit and on a refresh (is-enter-full) the sidebar
// and the language switch blur in too: after the main blocks on desktop, before them
// (header first) on mobile.
(function () {
  var root = document.documentElement;
  var main = document.querySelector(".main");

  var ITEM_MS = 600;
  var MAIN_STEP = ITEM_MS * 0.1; // each block starts when the one above is 10% through
  var BLUR_EASE = "cubic-bezier(0.25, 0.46, 0.45, 0.94)"; // gentle ease-out, so the overlap reads as one flow
  var BLUR = "blur(10px)"; // each block starts soft and sharpens in place

  var ENTER_DELAY = 120; // lets the previous page's content fade out first
  var SIDE_GAP = 60; // pause between the last main block and the first sidebar item
  var SIDE_STEP = 50; // gap between sidebar items

  // Main blocks in reading order. Wrappers are expanded so each block appears on its own:
  // the Index/About intro into its paragraphs, the Index "built" list into its title and
  // videos, the Works and Moments grids into their images.
  function mainItems() {
    var items = [];
    Array.prototype.forEach.call(main.children, function (el) {
      if (el.classList.contains("intro")) {
        items.push.apply(items, el.children);
      } else if (el.classList.contains("built")) {
        items.push(el.querySelector(".page-title"));
        items.push.apply(items, el.querySelectorAll(".built__item"));
      } else if (el.classList.contains("works")) {
        items.push.apply(items, el.children);
      } else if (el.classList.contains("moments")) {
        var photos = Array.prototype.slice.call(el.querySelectorAll(".moments__image"));
        photos.sort(function (a, b) {
          var ra = a.getBoundingClientRect();
          var rb = b.getBoundingClientRect();
          return ra.top - rb.top || ra.left - rb.left;
        });
        items.push.apply(items, photos);
      } else {
        items.push(el);
      }
    });
    // Only stagger what can be seen; anything further down is simply shown.
    // On iPhone the translucent Safari toolbar shows content below innerHeight,
    // so the limit reaches the full screen height plus a little margin.
    var limit = Math.max(window.innerHeight, window.screen ? window.screen.height : 0) + 120;
    return items.filter(function (el) {
      var r = el.getBoundingClientRect();
      return r.top < limit && r.bottom > 0;
    });
  }

  function rise(el, delay) {
    return el.animate(
      [{ opacity: 0, filter: BLUR }, { opacity: 1, filter: "blur(0px)" }],
      // "backwards": hidden while waiting, and the effect simply ends once the block is sharp.
      // Holding the end state and cancelling it later made iOS Safari flash the blur again.
      { duration: ITEM_MS, delay: delay, easing: BLUR_EASE, fill: "backwards" }
    );
  }

  function settle(anims, total, cb) {
    var done = false;
    var end = function () {
      if (done) return;
      done = true;
      cb();
    };
    Promise.all(anims.map(function (a) { return a.finished; })).then(end, end);
    // Fallback in case the animation timeline is paused (e.g. background tab). It counts from
    // when the animations actually start: on a slow first load the first frame can come late,
    // and a timer counted from here cut the reveal short (blocks popped in at the end).
    var arm = function () { setTimeout(end, total + 300); };
    Promise.all(anims.map(function (a) { return a.ready; })).then(arm, arm);
  }

  function clear(els) {
    els.forEach(function (el) {
      el.getAnimations().forEach(function (a) { a.cancel(); });
      el.style.transform = "";
      el.style.opacity = "";
      el.style.filter = "";
    });
  }

  // order: "side-first" puts the sidebar (or mobile header) before the main blocks.
  // skipLogo: the 3D logo intro has already landed the logo in its place.
  function reveal(sideFirst, skipLogo) {
    var items = mainItems();
    var side = [];
    if (root.classList.contains("is-enter-full")) {
      try { sessionStorage.setItem("site-seen", "1"); } catch (e) {}
      // Desktop: logo, menu links, language switch. Mobile: the menu is collapsed, so
      // the header's logo, toggle and divider.
      var mobile = window.matchMedia("(max-width: 1000px)").matches;
      var q = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
      side = mobile
        ? q(".left__content .logo, .menu-toggle, .left__divider")
        : q(".left__content .logo, .menu > .link, .lang-switch--desktop");
      if (skipLogo) side = side.filter(function (el) { return !el.classList.contains("logo"); });
    }
    var entering = items.concat(side);
    entering.forEach(function (el) { el.style.opacity = "0"; });
    root.classList.add("is-enter-ready");
    root.classList.remove("is-logo-intro");
    // Desktop: the main blocks first, then the sidebar and language switch.
    // Mobile, and after the logo intro: the header / sidebar first, then the main blocks.
    var headerFirst = side.length && (sideFirst || window.matchMedia("(max-width: 1000px)").matches);
    var delay = skipLogo ? 0 : ENTER_DELAY;
    var mainSpan = Math.max(items.length - 1, 0) * MAIN_STEP;
    var sideSpan = Math.max(side.length - 1, 0) * SIDE_STEP;
    var mainStart = headerFirst ? delay + sideSpan + SIDE_GAP : delay;
    var sideStart = headerFirst ? delay : delay + mainSpan + SIDE_GAP;
    var anims = [];
    items.forEach(function (el, i) {
      anims.push(rise(el, mainStart + i * MAIN_STEP));
      el.style.opacity = "";
    });
    side.forEach(function (el, i) {
      anims.push(rise(el, sideStart + i * SIDE_STEP));
      el.style.opacity = "";
    });
    var total = Math.max(mainStart + mainSpan, side.length ? sideStart + sideSpan : 0) + ITEM_MS;
    settle(anims, total, function () {
      root.classList.remove("is-enter", "is-enter-ready", "is-enter-full", "is-logo-intro");
      clear(entering);
      var logo = document.querySelector(".left__content .logo");
      if (logo) logo.style.opacity = "";
    });
  }

  if (root.classList.contains("is-enter")) {
    if (!main) {
      root.classList.remove("is-enter", "is-enter-ready", "is-enter-full", "is-logo-intro");
      return;
    }
    if (root.classList.contains("is-logo-intro")) {
      // logo-intro.js plays first and says when the logo has landed (ok) or that it could
      // not run (no WebGL, three.js failed to load): then this is the normal reveal.
      var started = false;
      var go = function (ok) {
        if (started) return;
        started = true;
        reveal(true, ok);
      };
      if (window.__logoIntro) go(window.__logoIntro.ok);
      else {
        window.addEventListener("logo-intro:done", function (e) { go(e.detail && e.detail.ok); });
        setTimeout(function () { go(false); }, 5000);
      }
      return;
    }
    reveal(false, false);
  }
})();
