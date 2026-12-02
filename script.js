// Portfolio Hugo Diniz — animations.
// Optimisé : un seul rAF par frame pour le défilement et la souris, boucle du radar
// et animations continues mises en pause hors écran. Tout est coupé si l'utilisateur
// a demandé de réduire les animations.
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let epoch = 0; // change à chaque défilement : invalide les rectangles en cache
  addEventListener('scroll', () => { epoch++; }, { passive: true });
  const raf = fn => { let q = false, a; return (...args) => { a = args; if (q) return; q = true; requestAnimationFrame(() => { q = false; fn(...a); }); }; };

  /* ---------- Barre de progression ---------- */
  const top = $('.top');
  const bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  $$('.top nav a').forEach((a, i) => a.style.setProperty('--n', i));

  /* ---------- Outils texte ---------- */
  const split = el => {
    let n = 0;
    const walk = node => {
      for (const c of [...node.childNodes]) {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('i'); i.textContent = part; i.style.setProperty('--d', n++);
            w.appendChild(i); frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && !c.hasAttribute('data-scramble') && c.tagName !== 'SUP') walk(c);
      }
    };
    walk(el);
  };
  const scramble = el => {
    const final = el.textContent, glyphs = '01<>/#%ABCDEF·';
    const t0 = performance.now(), dur = 1100;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), k = Math.floor(final.length * p);
      el.textContent = final.slice(0, k) + [...final.slice(k)].map(ch => ch === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0]).join('');
      if (p < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  };
  const count = el => {
    const end = parseFloat(el.dataset.count), t0 = performance.now(), dur = 1300;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------- Préparation ---------- */
  const heroSub = $('.hero h1 > .sub');
  if (!reduce) {
    if (heroSub) heroSub.setAttribute('data-scramble', '');
    $$('main h1, main h2').forEach(split);
    const heroH1 = $('.hero h1');
    if (heroH1) setTimeout(() => heroH1.classList.add('split-in'), 120);
    if (heroSub) setTimeout(() => scramble(heroSub), 450);
    $$('.kv').forEach(k => $$('li', k).forEach((li, i) => li.style.setProperty('--k', i)));
    $$('.chips').forEach(c => $$('.chip', c).forEach((ch, i) => ch.style.setProperty('--c', i)));
    $$('.score b').forEach(b => { b.dataset.count = b.textContent; });
    $$('main .label').forEach(l => l.classList.add('lbl'));
    $$('.feature, .ph, .g2 > article.card, .g3 > article.card, a.card.row').forEach(c => c.classList.add('tilt'));
  }

  /* ---------- Apparitions au défilement ---------- */
  const watch = $$('.rv:not(.ph), .gallery, .log, .lines, main h1:not(.hero h1), main h2, .kv, .chips, .label, .foot-logo, [data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target;
        el.classList.add('in');
        if (el.matches('h1, h2')) el.classList.add('split-in');
        if (el.dataset.count) count(el);
        if (el.classList.contains('gallery')) $$('.ph', el).forEach(ph => ph.classList.add('in'));
        io.unobserve(el);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    watch.forEach(el => io.observe(el));
  } else {
    watch.forEach(el => el.classList.add('in', 'split-in'));
    $$('.ph').forEach(ph => ph.classList.add('in'));
  }

  /* ---------- Héros : visibilité (pause hors écran) ---------- */
  const hero = $('.sky.hero'), radar = $('.radar'), sweep = $('.sweep'), marquee = $('.marquee');
  let heroVisible = true;
  if ('IntersectionObserver' in window) {
    const vis = new IntersectionObserver(es => es.forEach(e => {
      e.target.classList.toggle('paused', !e.isIntersecting);
      if (e.target === hero) { heroVisible = e.isIntersecting; if (heroVisible) startSweep(); }
    }));
    if (hero) vis.observe(hero);
    if (marquee) vis.observe(marquee);
  }

  /* ---------- Radar : balayage synchronisé avec les échos ---------- */
  const blips = $$('.blip').map(b => {
    const x = +b.getAttribute('cx') - 260, y = +b.getAttribute('cy') - 260;
    return { el: b, a: (Math.atan2(y, x) * 180 / Math.PI + 360) % 360 };
  });
  let prev = 0, angle = 0, last = 0, running = false;
  const spin = t => {
    if (!heroVisible || document.hidden) { running = false; return; }
    const dt = last ? Math.min(64, t - last) : 16; last = t;
    angle = (angle + dt * 0.06) % 360; // un tour en 6 s
    sweep.setAttribute('transform', `rotate(${angle.toFixed(2)} 260 260)`);
    for (const b of blips) {
      const passed = prev <= angle ? (b.a > prev && b.a <= angle) : (b.a > prev || b.a <= angle);
      if (passed) { b.el.classList.remove('hit'); void b.el.getBBox(); b.el.classList.add('hit'); }
    }
    prev = angle;
    requestAnimationFrame(spin);
  };
  function startSweep() {
    if (reduce || !sweep || running) return;
    running = true; last = 0;
    requestAnimationFrame(spin);
  }
  startSweep();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) startSweep(); });

  /* ---------- Radar : inclinaison souris + parallaxe au défilement ---------- */
  let tiltX = 0, tiltY = 0, mx = 0, my = 0, scrollShift = 0;
  const paintRadar = () => {
    if (!radar || reduce) return;
    radar.style.transform = `translate3d(${mx}px, ${my + scrollShift}px, 0) perspective(1000px) rotateY(${tiltY}deg) rotateX(${tiltX}deg)`;
  };

  /* ---------- Valeurs épinglées + domaines (bande bleue) ---------- */
  const values = $('.values'), vTrack = $('.values-track'), vItems = $$('.val');
  const domains = $$('.domains li');
  const onValues = () => {
    if (!values || reduce) return;
    const r = values.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    const dist = vTrack.scrollWidth - innerWidth * 0.45;
    vTrack.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
    const cx = innerWidth * 0.5;
    let best = null, bd = Infinity;
    for (const v of vItems) {
      const b = v.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - cx);
      if (d < bd) { bd = d; best = v; }
    }
    let past = true;
    for (const v of vItems) { if (v === best) past = false; v.classList.toggle('on', v === best); v.classList.toggle('past', past && v !== best); }
  };
  const onDomains = () => {
    if (!domains.length) return;
    const mid = innerHeight * 0.5;
    let best = null, bd = Infinity;
    for (const li of domains) {
      const b = li.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid);
      if (d < bd) { bd = d; best = li; }
    }
    domains.forEach(li => li.classList.toggle('on', li === best));
  };

  /* ---------- Défilement (un seul passage par frame) ---------- */
  const logs = $$('.log').map(log => ({ log, fill: $('.fill', log), ranks: $$('.rank', log) }));
  const onScroll = raf(() => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (top) top.classList.toggle('solid', y > 24);
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    if (heroVisible && radar && !reduce) { scrollShift = Math.min(y, 600) * 0.18; paintRadar(); }
    onValues(); onDomains();
    const mid = innerHeight * 0.62;
    for (const { log, fill, ranks } of logs) {
      const r = log.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) continue;
      const p = reduce ? 1 : Math.max(0, Math.min(1, (mid - r.top) / r.height));
      if (fill) fill.style.height = `calc((100% - 20px) * ${p.toFixed(3)})`;
      for (const rk of ranks) rk.classList.toggle('lit', reduce || rk.getBoundingClientRect().top + 12 < mid);
    }
  });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- Souris (écrans avec souris uniquement) ---------- */
  if (fine && !reduce) {
    if (hero) {
      let hr, he = -1;
      hero.addEventListener('pointermove', raf(e => {
        if (!hr || he !== epoch) { hr = hero.getBoundingClientRect(); he = epoch; }
        const x = (e.clientX - hr.left) / hr.width, y = (e.clientY - hr.top) / hr.height;
        hero.style.setProperty('--hx', `${(x * 100).toFixed(1)}%`);
        hero.style.setProperty('--hy', `${(y * 100).toFixed(1)}%`);
        tiltY = (x - .5) * 10; tiltX = (.5 - y) * 8; mx = (x - .5) * 14; my = (y - .5) * 10;
        paintRadar();
      }));
      hero.addEventListener('pointerleave', () => { tiltX = tiltY = mx = my = 0; hr = null; paintRadar(); });
    }

    $$('.card').forEach(c => {
      let r, re = -1;
      c.addEventListener('pointermove', raf(e => {
        if (!r || re !== epoch) { r = c.getBoundingClientRect(); re = epoch; }
        const x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--mx', `${x | 0}px`); c.style.setProperty('--my', `${y | 0}px`);
        if (c.classList.contains('tilt')) {
          c.style.setProperty('--ry', `${((x / r.width - .5) * 5).toFixed(2)}deg`);
          c.style.setProperty('--rx', `${((.5 - y / r.height) * 5).toFixed(2)}deg`);
        }
      }));
      c.addEventListener('pointerleave', () => { r = null; c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });

    $$('.btn').forEach(b => {
      let r, re = -1;
      b.addEventListener('pointermove', raf(e => {
        if (!r || re !== epoch) { r = b.getBoundingClientRect(); re = epoch; }
        b.style.setProperty('--bx', `${((e.clientX - r.left - r.width / 2) * .18).toFixed(1)}px`);
        b.style.setProperty('--by', `${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`);
      }));
      b.addEventListener('pointerleave', () => { r = null; b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
  }

  /* ---------- Onde au clic sur les boutons ---------- */
  if (!reduce) $$('.btn').forEach(b => b.addEventListener('pointerdown', e => {
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2;
    const d = document.createElement('span');
    d.className = 'ripple';
    d.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(d);
    d.addEventListener('animationend', () => d.remove());
  }));

  /* ---------- Galerie : agrandissement au clic ---------- */
  const phs = $$('.ph');
  if (phs.length && typeof HTMLDialogElement === 'function') {
    const dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.innerHTML = '<button type="button" aria-label="Fermer">×</button><img alt=""><p></p>';
    document.body.appendChild(dlg);
    const img = $('img', dlg), cap = $('p', dlg);
    phs.forEach(b => b.addEventListener('click', () => {
      const i = $('img', b);
      img.src = b.dataset.full; img.alt = i.alt; cap.textContent = i.alt + ' — © Hugo Diniz';
      dlg.showModal();
    }));
    $('button', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }
}
