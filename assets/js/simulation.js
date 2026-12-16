// Paper, p. 5, Figs. 6–7 (website Figs. 4–5). Cumulative task counts
// including round zero. Positive deltas are rounds saved with guidance.
// The paper reports sorted differences, not individual task identities.
(() => {
  const results = [
    {
      id: "sim-libero", total: 40,
      guided: [0, 13, 23, 26, 30, 32, 33, 35, 36],
      baseline: [0, 3, 9, 15, 24, 27, 32, 32, 33],
      saved: [5,5,5, 3,3,3,3,3,3,3,3, 2,2,2, 1,1,1,1,1,1,1],
      extra: [1,1,3,4], same: 7
    },
    {
      id: "sim-robotwin", total: 50,
      guided: [0, 6, 20, 23, 25, 29, 33, 37, 42],
      baseline: [0, 1, 8, 14, 19, 24, 30, 32, 38],
      saved: [7,4, 3,3,3, 2,2,2,2,2,2, 1,1,1,1,1,1],
      extra: [1,1,1,2,2,3], same: 12
    }
  ];
  const root = document.querySelector(".sim-results");
  const slider = root.querySelector("input");
  const play = root.querySelector("#sim-play");
  const number = root.querySelector("#sim-number");
  const x = i => 44 + 43 * i;
  const ticks = Array.from({ length: 9 }, (_, i) => i);

  function distribution(values) {
    return [...new Set(values)].sort((a, b) => a - b).map(n => {
      const count = values.filter(v => v === n).length;
      return `${count} × ${n} round${n === 1 ? "" : "s"}`;
    }).join("   /   ");
  }

  function mount({ id, total, guided, baseline, saved, extra, same }) {
    const fig = document.getElementById(id);
    const outcomes = document.getElementById(id + "-outcomes");
    const pct = n => (100 * n / total).toFixed(1);
    const y = n => 188 - 172 * n / total;
    const both = saved.length + same + extra.length;
    const onlyMeta = guided[8] - both;
    const onlyBase = baseline[8] - both;
    const neither = total - both - onlyMeta - onlyBase;
    const groups = [
      ["Faster or Meta only", saved.length + onlyMeta,
        `With Meta, ${saved.length} tasks took fewer rounds and ${onlyMeta} were solved only with guidance.`, distribution(saved)],
      ["Same round", same, `Both agents first succeeded in the same round on ${same} tasks.`],
      ["Slower or baseline only", extra.length + onlyBase,
        `With Meta, ${extra.length} tasks took more rounds. Only the unguided agent succeeded on ${onlyBase} additional task${onlyBase === 1 ? "" : "s"}.`, distribution(extra)],
      ["Neither solved", neither, `Neither agent solved these ${neither} tasks within eight rounds.`]
    ];

    function curve(data, dashed) {
      return `<g class="${dashed ? "base" : "meta"}">
        <polyline points="${data.map((v, i) => x(i) + "," + y(v)).join(" ")}"/>
        ${data.map((v, i) => dashed
          ? `<rect x="${x(i)-3}" y="${y(v)-3}" width="6" height="6"/>`
          : `<circle cx="${x(i)}" cy="${y(v)}" r="3.6"/>`).join("")}
      </g>`;
    }
    // Keep every segment's inner radius fixed. Longer bars mean more rounds.
    const tasks = [
      ...Array(onlyMeta).fill("Meta only"), ...saved,
      ...Array(same).fill(0), ...extra.map(n => -n),
      ...Array(onlyBase).fill("Base only"), ...Array(neither).fill("Unsolved")
    ];
    let index = 0;
    const arcs = groups.map(([, count], g) => {
      const lines = Array.from({length: count}, () => {
        const delta = tasks[index];
        const width = typeof delta === "number" ? 12 + 3 * Math.abs(delta) : 33;
        const angle = (index++ * 360 / total) - 90;
        return `<circle cx="80" cy="80" r="${44 + width / 2}" stroke-width="${width}" data-task="${index - 1}" pathLength="${total}" stroke-dasharray="0.9 ${total}" transform="rotate(${angle} 80 80)"/>`;
      });
      return `<g data-group="${g}">${lines.join("")}</g>`;
    });
    fig.insertAdjacentHTML("beforeend", `
      <div class="sim-stats" aria-live="polite" aria-atomic="true">
        <div><span>With Meta</span><b></b><small></small></div>
        <div><span>Without Meta</span><b></b><small></small></div>
        <div><span>Gain</span><b></b><small></small></div>
      </div>
      <svg class="sim-plot" viewBox="0 0 404 225" role="img" aria-label="Cumulative solve rate by learning round. Use the round slider to inspect values.">
        ${[0,25,50,75,100].map(n => `<path d="M44 ${188-1.72*n}h344"/><text x="35" y="${192-1.72*n}" text-anchor="end">${n}%</text>`).join("")}
        <g class="sim-cursor"><rect x="-15" y="10" width="30" height="187" rx="7"/><path d="M0 10V197"/></g>
        ${curve(baseline,true)}${curve(guided,false)}
        ${ticks.map(i => `<text x="${x(i)}" y="216" text-anchor="middle">${i}</text>`).join("")}
      </svg>
      <div class="sim-axis">Learning round</div>
    `);
    outcomes.insertAdjacentHTML("beforeend", `
      <div class="sim-outcomes">
        <div class="sim-wheel">
          <svg viewBox="0 0 160 160" aria-hidden="true">${arcs.join("")}</svg>
          <div><b>${total}</b> tasks</div>
        </div>
        <div class="sim-list">${groups.map(([name,count], g) =>
          `<button type="button" data-group="${g}">${name}<b>${count}</b><span>${pct(count)}%</span></button>`).join("")}
        </div>
      </div>
      <div class="sim-detail" aria-live="polite"></div>
    `);

    const buttons = outcomes.querySelectorAll("button");
    function select(g) {
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === g));
      const [, , summary, breakdown] = groups[g];
      outcomes.querySelector(".sim-detail").innerHTML = summary + (breakdown ? `<small>${g === 0 ? "Tasks × rounds saved" : "Tasks × extra rounds"}<br>${breakdown}</small>` : "");
    }
    buttons.forEach((button, g) => button.onclick = () => select(g));
    const wheel = outcomes.querySelector(".sim-wheel");
    const center = wheel.querySelector("div");
    const reset = () => { center.innerHTML = `<b>${total}</b> tasks`; };
    wheel.onpointerover = e => {
      const delta = tasks[e.target.dataset.task];
      if (delta === undefined) return reset();
      center.innerHTML = typeof delta === "string" ? delta : delta === 0 ? "Same round"
        : `<b>${Math.abs(delta)}</b>${delta > 0 ? "saved" : "extra"}`;
    };
    wheel.onpointerleave = reset;
    outcomes.querySelector(".sim-wheel svg").onclick = e => {
      const arc = e.target.closest("g");
      if (arc) select(+arc.dataset.group);
    };
    select(0);
    const plot = fig.querySelector(".sim-plot");
    function inspect(e) {
      const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(plot.getScreenCTM().inverse());
      stop(); hands = true;
      show(Math.max(0, Math.min(8, Math.round((point.x - x(0)) / 43))));
    }
    plot.onpointerdown = inspect;
    plot.onpointermove = e => { if (e.buttons || (!timer && e.pointerType === "mouse")) inspect(e); };
    const fields = fig.querySelectorAll(".sim-stats div");
    return round => {
      const a = guided[round], b = baseline[round];
      [a, b, a-b].forEach((v,i) => {
        fields[i].querySelector("b").textContent = i === 2 ? "+" + pct(v) + " pp" : pct(v) + "%";
        fields[i].querySelector("small").textContent = i === 2 ? "Round " + round : v + " / " + total + " tasks";
      });
      plot.querySelector(".sim-cursor").style.transform = "translateX(" + x(round) + "px)";
      plot.querySelectorAll(".meta circle,.base rect").forEach((node,i) => node.classList.toggle("current", i % 9 === round));
    };
  }

  let timer, hands = false;          // hands: the viewer has taken the controls
  const charts = results.map(mount);
  function show(round) {
    slider.value = number.textContent = round;
    charts.forEach(draw => draw(round));
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = "Play";
  }
  slider.oninput = () => { hands = true; stop(); show(+slider.value); };
  play.onclick = () => {
    hands = true;
    if (timer) return stop();
    if (+slider.value === 8) show(0);
    play.textContent = "Pause";
    timer = setInterval(() => {
      show(+slider.value + 1);
      if (+slider.value === 8) stop();
    }, 1100);
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  show(2);
  root.hidden = false;
  // the first time the curves are on screen, sweep the rounds once and come
  // back to round two, the comparison the heading states; after that, or as
  // soon as the viewer touches anything, the controls are theirs
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    new IntersectionObserver((entries, obs) => {
      if (!entries.some(e => e.isIntersecting)) return;
      obs.disconnect();
      if (hands || timer) return;
      show(0);
      play.textContent = "Pause";
      timer = setInterval(() => {
        show(+slider.value + 1);
        if (+slider.value < 8) return;
        stop();
        setTimeout(() => { if (!hands && !timer) show(2); }, 1500);
      }, 850);
    }, { threshold: 0.45 }).observe(root.querySelector(".sim-grid"));
  }
})();
