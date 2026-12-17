/* L² project page — 4 behaviours, no dependencies.
   1. nav reveal (hidden during the opening film) + gold progress line + current-section mark
   2. section reveal on first entry
   3. one playback rule for every video below the hero: muted, starts when it
      scrolls into view, pauses when it leaves, stays paused once the viewer
      pauses it (the hardware gallery applies the same rule in gallery.js)
   4. custom minimal player for any .player that contains a <video>
   Everything degrades to a readable static page without JS. */
(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── nav ─────────────────────────────────────────────────────── */
  const nav = document.getElementById("nav");
  const bar = document.getElementById("nav-bar");
  const hero = document.getElementById("hero");
  const toggle = nav && nav.querySelector(".nav__toggle");
  const links = Array.from(document.querySelectorAll(".nav__links a"));

  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.forEach(a => a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  /* hero stage — --p runs 0 → 1 across the extra pinned viewport. It drives
     the radial mask, the title layer and the film's slow push-in, all in CSS. */
  let heroLast = -1;
  const heroStage = () => {
    if (!hero || reduced) return;
    const span = hero.offsetHeight - window.innerHeight;
    let p = span > 0 ? -hero.getBoundingClientRect().top / span : 0;
    p = p < 0 ? 0 : p > 1 ? 1 : p;
    p = p * p * (3 - 2 * p);              // smoothstep: gentler at both ends
    if (Math.abs(p - heroLast) < 0.0008) return;
    heroLast = p;
    hero.style.setProperty("--p", p.toFixed(4));
  };

  const scrollState = () => {
    const y = window.scrollY;
    const heroH = hero ? hero.offsetHeight : window.innerHeight;
    nav.classList.toggle("is-visible", y > heroH - 120);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";

    heroStage();
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { scrollState(); ticking = false; });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  scrollState();

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.dataset.nav || e.target.id;   // method sections mark "Method"
        links.forEach(a => a.classList.toggle("is-current", a.hash === "#" + id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(s => io.observe(s));
  }

  /* ── reveal ──────────────────────────────────────────────────── */
  if (!reduced && "IntersectionObserver" in window) {
    const targets = document.querySelectorAll(
      ".sec__head, .sec__body, .abstract .prose, .stats, .media, .split > *, .tile, " +
      ".idea__claim, .idea__sub, .film .player, .how .wrap > *"
    );
    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        obs.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });

    targets.forEach((el, i) => {
      el.classList.add("reveal");
      if (el.parentElement && el.parentElement.classList.contains("gallery")) {
        el.setAttribute("data-delay", String(i % 3));
      }
      ro.observe(el);
    });
  }

  /* ── hero film ───────────────────────────────────────────────── */
  const heroVideo = hero && hero.querySelector("video.hero__media");
  if (heroVideo) {
    const ready = () => hero.classList.add("is-ready");
    const go = () => { const p = heroVideo.play(); if (p && p.catch) p.catch(() => {}); }; // may be refused; poster stays

    /* The opening film holds the page: <head> sets .hero-wait on a fresh load
       at the top, and the hold is lifted as soon as the film can play (or has
       failed, or the backstop timer fires), so nobody scrolls away from a
       poster that is still loading. The scrollbar stays where it is; wheel,
       touch, scroll keys and anchor jumps are simply refused. */
    const doc = document.documentElement;
    const scrollKeys = new Set([" ", "Spacebar", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "End", "Home"]);
    const onKey = e => {
      if (!e.metaKey && !e.ctrlKey && !e.altKey && scrollKeys.has(e.key) && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) held(e);
    };
    const held = e => {
      if (!doc.classList.contains("hero-wait")) { release(); return; }
      e.preventDefault();
    };
    const snapBack = () => {
      if (!doc.classList.contains("hero-wait")) { release(); return; }
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    const onShow = () => { if (window.scrollY !== 0) release(); };
    const release = () => {
      doc.classList.remove("hero-wait");
      window.removeEventListener("wheel", held);
      window.removeEventListener("touchmove", held);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", snapBack);
      window.removeEventListener("pageshow", onShow);
    };
    if (doc.classList.contains("hero-wait")) {
      if (window.scrollY !== 0) release();
      else {
        window.addEventListener("wheel", held, { passive: false });
        window.addEventListener("touchmove", held, { passive: false });
        window.addEventListener("keydown", onKey);
        window.addEventListener("scroll", snapBack, { passive: true });
        window.addEventListener("pageshow", onShow);
        heroVideo.addEventListener("canplay", release, { once: true });
        heroVideo.addEventListener("playing", release, { once: true });
        heroVideo.addEventListener("error", release, { once: true });
        setTimeout(release, 20000);
      }
    }

    if (heroVideo.readyState >= 2) ready();
    else heroVideo.addEventListener("canplay", ready, { once: true });
    go();
    // the opening film rests while it is off screen, like every other clip
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) go(); else heroVideo.pause(); });
      }, { threshold: 0.02 }).observe(hero);
    }
  }

  /* ── playback ────────────────────────────────────────────────── */
  /* Every video below the hero follows one rule. Nothing is fetched until a
     clip is within a viewport of the screen; it plays while at least 40% of
     it is visible and pauses when it is not. data-held (set by the player
     below when the viewer pauses, and when a one-shot film ends) keeps it
     from starting again on its own. With reduced motion nothing autoplays. */
  const clips = Array.from(document.querySelectorAll("main video")).filter(v => v !== heroVideo);
  clips.forEach(v => {
    v.muted = true;
    v.setAttribute("playsinline", "");
    v.loop = !v.closest("[data-once]");
  });
  if (clips.length && "IntersectionObserver" in window) {
    const warm = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.preload = "auto";
        obs.unobserve(e.target);
      });
    }, { rootMargin: "100% 0px" });
    clips.forEach(v => warm.observe(v));

    if (!reduced) {
      const vo = new IntersectionObserver(entries => {
        entries.forEach(e => {
          const v = e.target;
          if (e.isIntersecting) {
            if (v.dataset.held) return;
            const p = v.play();
            if (p && p.catch) p.catch(() => {});
          } else {
            v.pause();
          }
        });
      }, { threshold: 0.4 });
      clips.forEach(v => vo.observe(v));
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) clips.forEach(v => v.pause());
      });
    }
  }

  /* ── minimal player ──────────────────────────────────────────── */
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2-3.7v7.4a4.5 4.5 0 0 0 2-3.7z"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm13.6 3 2.4-2.4-1.2-1.2L16.4 10.8 14 8.4l-1.2 1.2 2.4 2.4-2.4 2.4 1.2 1.2 2.4-2.4 2.4 2.4 1.2-1.2z"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5v2H6v3H4zm11-5h5v5h-2V6h-3V4zM4 15h2v3h3v2H4v-5zm14 0h2v5h-5v-2h3v-3z"/></svg>',
    big: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M26 21v22l16-11z" fill="currentColor" stroke="none"/></svg>'
  };

  const fmt = s => {
    if (!isFinite(s) || s < 0) s = 0;
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return m + ":" + String(r).padStart(2, "0");
  };

  document.querySelectorAll(".player").forEach(player => {
    const video = player.querySelector("video");
    if (!video) return; // placeholder state: leave it alone

    const silent = player.hasAttribute("data-silent");
    player.classList.add("is-paused");
    player.insertAdjacentHTML("beforeend",
      '<button class="player__badge" type="button" aria-label="Play">' + ICON.big + "</button>" +
      '<div class="player__ui">' +
        '<button class="player__btn" type="button" data-act="play" aria-label="Play">' + ICON.play + "</button>" +
        '<div class="player__track" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
          '<div class="player__fill"></div>' +
        "</div>" +
        '<span class="player__time">0:00 / 0:00</span>' +
        (silent ? "" : '<button class="player__btn" type="button" data-act="mute" aria-label="Mute">' + ICON.sound + "</button>") +
        '<button class="player__btn" type="button" data-act="full" aria-label="Fullscreen">' + ICON.full + "</button>" +
      "</div>"
    );

    const btn = player.querySelector('[data-act="play"]');
    const muteBtn = player.querySelector('[data-act="mute"]');
    const fsBtn = player.querySelector('[data-act="full"]');
    const badge = player.querySelector(".player__badge");
    const track = player.querySelector(".player__track");
    const fill = player.querySelector(".player__fill");
    const time = player.querySelector(".player__time");

    const paint = () => {
      const d = video.duration || 0;
      const pct = d ? (video.currentTime / d) * 100 : 0;
      fill.style.width = pct + "%";
      track.setAttribute("aria-valuenow", String(Math.round(pct)));
      time.textContent = fmt(video.currentTime) + " / " + fmt(d);
    };

    const togglePlay = () => {
      if (video.paused) {
        delete video.dataset.held;
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        video.dataset.held = "1";
        video.pause();
      }
    };

    const sync = () => {
      const playing = !video.paused;
      player.classList.toggle("is-playing", playing);
      player.classList.toggle("is-paused", !playing);
      btn.innerHTML = playing ? ICON.pause : ICON.play;
      btn.setAttribute("aria-label", playing ? "Pause" : "Play");
    };

    badge.addEventListener("click", togglePlay);
    btn.addEventListener("click", togglePlay);
    video.addEventListener("click", togglePlay);
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    video.addEventListener("timeupdate", paint);
    video.addEventListener("loadedmetadata", paint);
    video.addEventListener("ended", () => {
      video.dataset.held = "1";            // a film that ran to its end waits for the viewer
      player.classList.add("is-paused");
    });

    if (muteBtn) muteBtn.addEventListener("click", () => {
      video.muted = !video.muted;
      muteBtn.innerHTML = video.muted ? ICON.mute : ICON.sound;
      muteBtn.setAttribute("aria-label", video.muted ? "Unmute" : "Mute");
    });

    fsBtn.addEventListener("click", () => {
      const box = player;
      if (document.fullscreenElement) document.exitFullscreen();
      else if (box.requestFullscreen) box.requestFullscreen();
    });

    const seek = e => {
      const r = track.getBoundingClientRect();
      const x = Math.min(Math.max(e.clientX - r.left, 0), r.width);
      if (video.duration) video.currentTime = (x / r.width) * video.duration;
    };
    let dragging = false;
    track.addEventListener("pointerdown", e => { dragging = true; track.setPointerCapture(e.pointerId); seek(e); });
    track.addEventListener("pointermove", e => { if (dragging) seek(e); });
    track.addEventListener("pointerup", e => { dragging = false; track.releasePointerCapture(e.pointerId); });
    track.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") video.currentTime = Math.min(video.currentTime + 5, video.duration || 0);
      if (e.key === "ArrowLeft") video.currentTime = Math.max(video.currentTime - 5, 0);
    });

    paint();
    sync();
  });

})();
