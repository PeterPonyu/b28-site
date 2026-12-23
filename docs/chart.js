/* Six invented cohorts and a reliability diagram. The curve is logit(share) = a + b * logit(stated), nothing else. */
(() => {
  const $ = (s) => document.querySelector(s), hold = $('#diagram'); if (!hold) return;
  const { min, max, round, floor, log, exp } = Math, clamp = (v, lo, hi) => max(lo, min(hi, v));
  const logit = (x) => log(x / (1 - x)), sig = (x) => 1 / (1 + exp(-x)), share = (x) => sig(a + b * logit(x));
  const span = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), dot = (x, y, r, full, c) => full ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>` : `<circle cx="${x}" cy="${y}" r="${r - 1.2}" fill="var(--paper)" stroke="${c}" stroke-width="2.4"/>`;
  let a = 0, b = 1, p = .3, out = 'C';

  /* ---- the cohorts: twelve pairs each, all alike on purpose */
  const names = [...'ABCDEF'], strip = `<svg width="288" height="52" viewBox="0 0 288 52" aria-hidden="true">${span(12, (i) => { const x = 14 + i * 24; return `<path d="M${x} 13v26" stroke="currentColor" stroke-width="1.6"/>${dot(x, 13, 6.5, 1, 'currentColor')}${dot(x, 39, 6.6, 0, 'currentColor')}`; })}</svg>`;
  $('#cohorts').insertAdjacentHTML('beforeend', names.map((n) => `<label><input type="radio" name="cohort" value="${n}"${n === out ? ' checked' : ''}><b><span class="sr">Cohort </span>${n}</b>${strip}<span></span></label>`).join(''));
  function cohorts() {
    const y = (i) => 32 + i * 64, o = names.indexOf(out), X = 456, line = (d, c, w) => `<path d="${d}" stroke="var(--${c})" stroke-width="${w}" fill="none"/>`;
    document.querySelectorAll('#cohorts label').forEach((l, i) => { l.lastElementChild.textContent = i === o ? 'tested' : 'trains'; });
    $('#bus').innerHTML = names.map((_, i) => i === o ? '' : line(`M408 ${y(i)}H${X}`, 'train', 2.5)).join('') + line(`M${X} ${y(0) - 1.2}V${y(5) + 1.2}`, 'train', 2.5) + line(`M432 ${y(o)}H536`, 'test', 3.5)
      + `<path d="M546 ${y(o)}l-13-7v14z" fill="var(--test)"/><circle cx="${X}" cy="${y(o)}" r="11" fill="var(--paper)" stroke="var(--train)" stroke-width="4"/><text class="halo" x="${X + 14}" y="${y(o) + 21}">classifier</text>`;
  }
  $('#cohorts').addEventListener('change', (e) => { out = e.target.value; cohorts(); });

  /* ---- the diagram. At full size 10 % is 40 px, the unit of the paper */
  let geo = null, drag = false, talk = 0, wake = 0, quiet = true;
  function draw() {
    const W = hold.clientWidth; if (!W) return;
    const L = 40, big = W >= 653, R = big ? 400 : W >= 590 ? 360 : min(400, floor((W - L - 12) / 10) * 10), F = L + R + 26, wide = W >= F + 163, g = wide ? min(24, floor((W - F - 48) / 9)) : min(24, (W - 12) / 20), u = R / 10;
    const X = (v) => L + v * R, Y = (v) => (1 - v) * R, q = share(p), n = round(q * 100), m = round(p * 100); geo = { L, R };
    const curve = `M${X(0)} ${Y(0)}${span(121, (i) => { const t = (i - 60) / 5; return `L${X(sig(t)).toFixed(1)} ${Y(sig(a + b * t)).toFixed(1)}`; })}L${X(1)} ${Y(1)}`;
    const grid = (k, c) => `<path d="${span(k - 1, (i) => `M${X((i + 1) / k)} 0v${R}M${L} ${Y((i + 1) / k)}h${R}`)}" stroke="var(--${c})"/>`;
    let s = `<path d="M${L} 0h${R}v${R}h${-R}z" fill="var(--paper)"/>${grid(50, 'fine')}${grid(10, 'bold')}<path d="${curve}z" fill="var(--test)" fill-opacity=".17"/>`;
    s += span(6, (i) => `<text class="num" x="${L - 7}" y="${Y(i / 5) + 5}" text-anchor="end">${i * 20}</text><text class="num" x="${X(i / 5)}" y="${R + 20}" text-anchor="middle">${i * 20}</text>`);
    s += `<path d="M${L} ${R}L${X(1)} 0M${L} 0h${R}v${R}h${-R}z" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
    /* the word keeps away from the point and from the curve */
    const at = p > .5 ? .28 : .72, k = (share(at) >= at ? 19 : -9) / 1.414; s += `<text class="ax on" text-anchor="middle" transform="translate(${X(at) + k} ${Y(at) + k}) rotate(-45)">calibrated</text><text class="ax on" x="${L + 9}" y="21">Share that are tumours, %</text><text class="ax" x="${L}" y="${R + 44}">Probability the classifier states, %</text>`;
    const end = wide ? F : X(p);
    s += `<path d="M${X(p)} ${R}V${min(Y(q), Y(p))}M${X(p)} ${Y(p)}H${end}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/><path d="M${X(p)} ${Y(q)}H${end}" stroke="var(--test)" stroke-width="2.5"/><path d="${curve}" fill="none" stroke="var(--test)" stroke-width="4.5"/><circle cx="${X(p)}" cy="${Y(p)}" r="5" fill="var(--ink)"/>`;
    /* 100 samples with this probability. Wide: ten in a row, a row is 10 % of the axis beside it */
    const box = (d) => `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2"/>`, words = [`${n} of 100 are tumours,`, `${m} if calibrated (frame)`]; let H = R + 56;
    if (wide) {
      const r = min(8.5, g * .37), xr = F + 28 + 9 * g, f = floor(m / 10), rest = m % 10;
      s += span(100, (i) => dot(F + 14 + (i % 10) * g, R - u / 2 - floor(i / 10) * u, r, i < n, 'var(--test)')) + box(`M${F} ${R}V${R - (f + (rest ? 1 : 0)) * u}${rest ? `H${F + 14 + (rest - .5) * g}V${R - f * u}` : ''}H${xr}V${R}z`) + words.map((t, i) => `<text class="ax" x="${F}" y="${R + 24 + i * 20}">${t}</text>`).join('');
    } else {
      const y = R + 60, f = floor(m / 20), rest = m % 20, two = W < 350;
      s += span(100, (i) => dot(6 + (i % 20 + .5) * g, y + (floor(i / 20) + .5) * g, g * .38, i < n, 'var(--test)')) + box(`M6 ${y}H${6 + 20 * g}V${y + f * g}${rest ? `H${6 + rest * g}V${y + (f + 1) * g}` : ''}H6z`); H = y + 5 * g + 24;
      s += (two ? words : [words.join(' ')]).map((t, i) => `<text class="ax" x="6" y="${H - 2 + i * 20}">${t}</text>`).join(''); H += two ? 28 : 8;
    }
    s += `<g class="handle"><circle cx="${X(p)}" cy="${Y(q)}" r="24" fill="transparent"/><circle cx="${X(p)}" cy="${Y(q)}" r="12" fill="var(--test)" stroke="var(--paper)" stroke-width="3.5"/><circle cx="${X(p)}" cy="${Y(q)}" r="14" fill="none" stroke="var(--ink)" stroke-width="1.5"/></g>`;
    hold.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Reliability diagram. At a stated probability of ${m} percent the share of tumours is ${n} percent.">${s}</svg>`;
    const say = `of 100 samples given ${m} %, ${n} are tumours`; $('#msg').textContent = `Example: ${say}`; clearTimeout(talk); if (!quiet) talk = setTimeout(() => { $('#live').textContent = `O${say.slice(1)}`; }, 700);
    for (const [id, v] of [['p', p], ['a', a], ['b', b]]) { $('#' + id).value = v; $(`#${id}-n`).textContent = id === 'p' ? `${m} %` : v.toFixed(2).replace('-', '−'); }
  }
  const still = () => { cancelAnimationFrame(wake); };
  for (const id of ['p', 'a', 'b']) $('#' + id).addEventListener('input', (e) => { still(); quiet = false; const v = +e.target.value; if (id === 'p') p = v; else if (id === 'a') a = v; else b = v; draw(); });
  /* go to another level and spread in half a second */
  function go(a1, b1, ms) {
    still(); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { a = a1; b = b1; draw(); return; }
    const a0 = a, b0 = b, t0 = performance.now(); (function step(t) { const x = clamp((t - t0) / ms, 0, 1), e = x * x * (3 - 2 * x); a = a0 + (a1 - a0) * e; b = b0 + (b1 - b0) * e; draw(); if (x < 1) wake = requestAnimationFrame(step); })(t0);
  }
  $('#reset').addEventListener('click', () => { quiet = false; go(0, 1, 450); });
  /* the point: sideways another probability, up and down another level */
  hold.addEventListener('pointerdown', (e) => { if (!e.target.closest('.handle')) return; still(); quiet = false; drag = true; hold.setPointerCapture(e.pointerId); e.preventDefault(); });
  hold.addEventListener('pointermove', (e) => { if (!drag) return; const r = hold.getBoundingClientRect(); p = clamp(round((e.clientX - r.left - geo.L) / geo.R * 100) / 100, .02, .98); a = clamp(logit(clamp(1 - (e.clientY - r.top) / geo.R, .01, .99)) - b * logit(p), -3, 3); draw(); });
  for (const t of ['pointerup', 'pointercancel']) hold.addEventListener(t, () => { drag = false; });

  /* opens on the diagonal and moves off it once, when it comes into view */
  p = +$('#p').value; const a1 = +$('#a').value, b1 = +$('#b').value; cohorts(); draw(); new ResizeObserver(draw).observe(hold);
  const seen = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { seen.disconnect(); if (a === 0 && b === 1) go(a1, b1, 1100); } }, { threshold: .5 }); seen.observe(hold);
  window.chart = { set(v) { still(); seen.disconnect(); ({ a = a, b = b, p = p } = v); draw(); }, share: (x, u, v) => sig(u + v * logit(x)), state: () => ({ a, b, p, out }) };
})();
