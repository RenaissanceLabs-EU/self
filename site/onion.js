// Renaissance Labs · Self: the onion. Six rings of parts around a core of needs.
// Click a part, follow a sentence inward, or answer the questions and the rings fill with your own answers.
// Answers live in this browser (localStorage) and are never sent anywhere.
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'psy:portrait';
  var SCALES = {
    state: ['Not at all true', 'A little true', 'Somewhat true', 'Mostly true', 'Completely true'],
    action: ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost always'],
    need: ['Not at all', 'A little', 'Somewhat', 'Mostly', 'Fully']
  };
  var WORDS = { state: ['not at all true', 'a little true', 'somewhat true', 'mostly true', 'completely true'], action: ['never', 'rarely', 'sometimes', 'often', 'almost always'], need: ['not at all met', 'a little met', 'somewhat met', 'mostly met', 'fully met'] };

  function readStore() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  var P = readStore();
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} document.dispatchEvent(new CustomEvent('portrait-change')); }
  function setAns(k, v) { if (v == null) delete P[k]; else P[k] = v; persist(); }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'on') Object.keys(attrs.on).forEach(function (ev) { n.addEventListener(ev, attrs.on[ev]); });
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function sv(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    return n;
  }
  function scaleEl(type, key, after) {
    var wrap = el('div', { class: 'scale', role: 'radiogroup', 'aria-label': 'Your answer' });
    function paint() { [].forEach.call(wrap.children, function (b, i) { b.setAttribute('aria-checked', P[key] === i + 1 ? 'true' : 'false'); }); }
    SCALES[type].forEach(function (lab, i) {
      wrap.appendChild(el('button', { type: 'button', class: 'sc', role: 'radio', 'aria-checked': 'false', on: { click: function () { var v = i + 1; setAns(key, P[key] === v ? null : v); paint(); if (after) after(P[key]); } } }, [el('b', { text: i + 1 }), el('span', { text: lab })]));
    });
    paint();
    return wrap;
  }

  // ---------- questions on a part page
  document.querySelectorAll('[data-qpair]').forEach(function (box) {
    var d = JSON.parse(box.dataset.qpair);
    function block(type, label, text) {
      return el('div', { class: 'qb' }, [el('p', { class: 'qlabel', text: label }), el('p', { class: 'qtext', text: text }), scaleEl(type, 'p:' + d.slug + ':' + type)]);
    }
    box.appendChild(block('state', 'What you believe', d.state));
    box.appendChild(block('action', 'What you do', d.action));
    box.appendChild(el('p', { class: 'qnote' }, ['Saved in this browser only. ', el('a', { href: '/portrait/', text: 'See all of your onion' })]));
  });

  // ---------- a small onion on a part page, showing where the part sits
  document.querySelectorAll('[data-locator]').forEach(function (box) {
    var d = JSON.parse(box.dataset.locator), n = d.counts.length, C = 500, CORE = 84, HOLE = 30, RW = 58, GP = 6, R0 = 92;
    function pl(r, a) { return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
    function ff(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    function sec(r0, r1, a0, a1) { var big = (a1 - a0) > Math.PI ? 1 : 0; return 'M' + ff(pl(r1, a0)) + ' A' + r1 + ' ' + r1 + ' 0 ' + big + ' 1 ' + ff(pl(r1, a1)) + ' L' + ff(pl(r0, a1)) + ' A' + r0 + ' ' + r0 + ' 0 ' + big + ' 0 ' + ff(pl(r0, a0)) + ' Z'; }
    var m = sv('svg', { viewBox: '0 0 1000 1000', role: 'img', 'aria-label': 'An onion with the layer and the part marked' });
    d.counts.forEach(function (cnt, li) {
      var k = n - 1 - li, ri = R0 + k * (RW + GP), ro = ri + RW, rm = ri + RW / 2, span = 2 * Math.PI / cnt, base = -Math.PI / 2 + k * 0.55, gap = GP / rm;
      for (var i = 0; i < cnt; i++) {
        var on = li === d.li && i === d.idx, same = li === d.li;
        m.appendChild(sv('path', { d: sec(ri, ro, base + i * span + gap / 2, base + (i + 1) * span - gap / 2), style: 'fill:var(--' + d.hues[li] + ');fill-opacity:' + (on ? '.95' : same ? '.32' : '.1') + ';stroke:var(--' + d.hues[li] + ');stroke-opacity:' + (on ? '1' : '.45') + ';stroke-width:' + (on ? 5 : 2) }));
      }
    });
    for (var j = 0; j < 7; j++) m.appendChild(sv('path', { d: sec(HOLE, CORE, -Math.PI / 2 + j * 2 * Math.PI / 7 + 0.045, -Math.PI / 2 + (j + 1) * 2 * Math.PI / 7 - 0.045), style: 'fill:var(--accent);fill-opacity:.2' }));
    box.appendChild(m);
  });

  var root = document.querySelector('[data-onion]');
  if (!root) return;
  var mode = root.dataset.onion;
  var data = JSON.parse(root.querySelector('script[type="application/json"]').textContent);

  // ---------- geometry
  var CX = 500, CY = 500, CORE = 84, HOLE = 30, RW = 58, GP = 6, R0 = 92;
  var nL = data.layers.length;
  function rIn(k) { return R0 + k * (RW + GP); }
  function pol(r, a) { return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
  function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function sector(r0, r1, a0, a1) {
    var big = (a1 - a0) > Math.PI ? 1 : 0;
    return 'M' + f(pol(r1, a0)) + ' A' + r1 + ' ' + r1 + ' 0 ' + big + ' 1 ' + f(pol(r1, a1)) + ' L' + f(pol(r0, a1)) + ' A' + r0 + ' ' + r0 + ' 0 ' + big + ' 0 ' + f(pol(r0, a0)) + ' Z';
  }
  function diamond(r, a, s) { var c = pol(r, a); return 'M' + (c[0]) .toFixed(1) + ' ' + (c[1] - s).toFixed(1) + ' L' + (c[0] + s).toFixed(1) + ' ' + c[1].toFixed(1) + ' L' + c[0].toFixed(1) + ' ' + (c[1] + s).toFixed(1) + ' L' + (c[0] - s).toFixed(1) + ' ' + c[1].toFixed(1) + ' Z'; }
  var partBy = {}, needBy = {}, layerBy = {};
  data.parts.forEach(function (p) { partBy[p.slug] = p; });
  data.needs.forEach(function (n) { needBy[n.slug] = n; });
  data.layers.forEach(function (l, i) { layerBy[l.id] = l; l.li = i; });

  // ---------- build
  root.classList.add('onion-ready');
  var copy = root.querySelector('.onion-copy');
  var dyn = el('div', { class: 'onion-dyn', 'aria-live': 'polite' });
  root.appendChild(dyn);
  var stage = el('div', { class: 'onion-stage' });
  var tip = el('div', { class: 'otip', hidden: '' });
  var svg = sv('svg', { viewBox: '0 0 1000 1000', role: 'group', 'aria-label': 'A human drawn as an onion: six rings of parts around a core of seven needs. Each part can be opened.' });
  stage.appendChild(el('span', { class: 'cap top', text: 'What you say' }));
  svg.appendChild(sv('circle', { cx: CX, cy: CY, r: 487, class: 'skin' }));
  var zoom = 1, zoomG = sv('g', { class: 'zoom' }); svg.appendChild(zoomG);
  var rings = [], arcs = {}, needEls = {};
  var labelG = sv('g', { class: 'olabelg ring-in', style: '--d:.9' });
  data.layers.forEach(function (L, li) {
    var k = nL - 1 - li, parts = data.parts.filter(function (p) { return p.layer === L.id; }), n = parts.length;
    var base = -Math.PI / 2 + k * 0.55, span = 2 * Math.PI / n, ro = rIn(k) + RW, rm = rIn(k) + RW / 2;
    var ring = { li: li, k: k, base: base, ang: 0, target: null, speed: (k % 2 ? 1 : -1) * (1.2 + 0.35 * k), g: sv('g', { class: 'ring' }), parts: [] };
    var wrapG = sv('g', { class: 'ring-in', style: '--d:' + (0.08 * k).toFixed(2) });
    parts.forEach(function (p, i) {
      var gap = GP / rm, a0 = base + i * span + gap / 2, a1 = base + (i + 1) * span - gap / 2, mid = (a0 + a1) / 2;
      var g = sv('g', { class: 'arc', style: '--hue:var(--' + L.hue + ')', tabindex: 0, role: 'button', 'data-slug': p.slug });
      var hit = sv('path', { class: 'hit', d: sector(rIn(k), ro, a0, a1) });
      var st = sv('path', { class: 'half hs', d: sector(rIn(k), rm - 1, a0, a1) });
      var ac = sv('path', { class: 'half ha', d: sector(rm + 1, ro, a0, a1) });
      var gm = sv('path', { class: 'gapmark', d: diamond(rm, mid, 6.5), visibility: 'hidden' });
      [hit, st, ac, gm].forEach(function (x) { g.appendChild(x); });
      wrapG.appendChild(g);
      var lab = sv('text', { class: 'olabel', 'text-anchor': 'middle', 'dominant-baseline': 'central', text: p.name }); labelG.appendChild(lab);
      var o = { p: p, g: g, st: st, ac: ac, gm: gm, mid: mid, rm: rm, ring: ring, label: lab };
      arcs[p.slug] = o; ring.parts.push(o);
      g.addEventListener('click', function (e) { e.stopPropagation(); onPart(p.slug); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPart(p.slug); } });
      g.addEventListener('pointerenter', function () { showTip(o, true); });
      g.addEventListener('pointermove', function (e) { moveTip(e); });
      g.addEventListener('pointerleave', hideTip);
      g.addEventListener('focus', function () { showTip(o, false); });
      g.addEventListener('blur', hideTip);
    });
    ring.g.appendChild(wrapG); ring.wrap = wrapG;
    zoomG.appendChild(ring.g); rings.push(ring);
  });
  // the core: seven needs
  var coreG = sv('g', { class: 'core ring-in', style: '--d:0' });
  var nspan = 2 * Math.PI / data.needs.length;
  data.needs.forEach(function (n, i) {
    var a0 = -Math.PI / 2 + i * nspan + 0.045, a1 = -Math.PI / 2 + (i + 1) * nspan - 0.045;
    var g = sv('g', { class: 'need', tabindex: 0, role: 'button', 'data-need': n.slug });
    g.appendChild(sv('path', { class: 'nhit', d: sector(HOLE, CORE, a0, a1) }));
    var o = { n: n, g: g, mid: (a0 + a1) / 2, path: g.firstChild };
    needEls[n.slug] = o;
    g.addEventListener('click', function (e) { e.stopPropagation(); onNeed(n.slug); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNeed(n.slug); } });
    g.addEventListener('pointerenter', function () { showTip({ tip: n.name, c: pol((HOLE + CORE) / 2, o.mid) }, true); });
    g.addEventListener('pointermove', function (e) { moveTip(e); });
    g.addEventListener('pointerleave', hideTip);
    g.addEventListener('focus', function () { showTip({ tip: n.name, c: pol((HOLE + CORE) / 2, o.mid) }, false); });
    g.addEventListener('blur', hideTip);
    coreG.appendChild(g);
  });
  zoomG.appendChild(coreG);
  zoomG.appendChild(labelG);
  zoomG.appendChild(sv('text', { class: 'core-label', x: CX, y: CY + 1, 'text-anchor': 'middle', 'dominant-baseline': 'central', text: 'you' }));
  var thread = sv('path', { class: 'thread', pathLength: 1, d: 'M0 0' });
  var spark = sv('circle', { class: 'odot', r: 7, cx: -50, cy: -50 });
  var loopG = sv('g', { class: 'loopg' }), loopLine = sv('path', { class: 'loopline', d: 'M0 0' }); loopG.appendChild(loopLine);
  zoomG.appendChild(loopG); zoomG.appendChild(thread); zoomG.appendChild(spark);
  var loopOn = false, loopLen = 0;
  stage.appendChild(svg); stage.appendChild(tip); stage.appendChild(el('span', { class: 'cap bottom', text: 'What you need' }));
  root.appendChild(stage);
  svg.addEventListener('click', function () { if (peelStep > 0) peelView(); else clearAll(); });

  function sizeLabels() {
    var w = svg.getBoundingClientRect().width || 1, sc = w / 1000, fs = Math.max(13, Math.min(19, 11.5 / sc));
    labelG.style.fontSize = (fs / zoom).toFixed(1) + 'px'; labelG.style.setProperty('--sw', (4 / zoom).toFixed(2) + 'px');
    root.classList.toggle('nolabels', sc * fs < 8.4);
  }
  if ('ResizeObserver' in window) new ResizeObserver(sizeLabels).observe(stage); else window.addEventListener('resize', sizeLabels);
  sizeLabels();

  // ---------- tooltip
  function stagePt(c) { c = [CX + (c[0] - CX) * zoom, CY + (c[1] - CY) * zoom]; var r = svg.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left + c[0] / 1000 * r.width, r.top - s.top + c[1] / 1000 * r.height]; }
  function showTip(o, fromPointer) {
    tip.textContent = o.tip || o.p.name; tip.hidden = false; tip.dataset.pointer = fromPointer ? '1' : '';
    if (!fromPointer) {
      var c = o.c || pol(o.rm, o.mid + (o.ring ? o.ring.ang * Math.PI / 180 : 0)), p = stagePt(c); tip.style.left = p[0] + 'px'; tip.style.top = (p[1] - 18) + 'px';
    }
    hovering = true;
  }
  function moveTip(e) { var s = stage.getBoundingClientRect(); tip.style.left = (e.clientX - s.left) + 'px'; tip.style.top = (e.clientY - s.top - 18) + 'px'; }
  function hideTip() { tip.hidden = true; hovering = false; }

  // ---------- motion: the rings drift slowly; they hold still while you look
  var hovering = false, held = false, visible = true, last = 0;
  function frame(t) {
    var dt = Math.min(0.1, (t - last) / 1000 || 0); last = t;
    rings.forEach(function (r) {
      if (r.target !== null) {
        var d = r.target - r.ang; r.ang += d * Math.min(1, dt * 5);
        if (Math.abs(d) < 0.04) { r.ang = r.target; }
      } else if (!hovering && !held && !reduced && visible) r.ang += r.speed * dt;
      r.g.setAttribute('transform', 'rotate(' + r.ang.toFixed(3) + ' ' + CX + ' ' + CY + ')');
      r.parts.forEach(function (o) {
        var a = o.mid + r.ang * Math.PI / 180, c = pol(o.rm, a), rot = a * 180 / Math.PI + 90;
        rot = ((rot % 360) + 360) % 360; if (rot > 90 && rot < 270) rot += 180;
        o.label.setAttribute('transform', 'translate(' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ') rotate(' + rot.toFixed(1) + ')');
      });
    });
    if (loopOn && !reduced) { var q = loopLine.getPointAtLength(((t / 1000 / 10) % 1) * loopLen); spark.setAttribute('cx', q.x.toFixed(1)); spark.setAttribute('cy', q.y.toFixed(1)); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);
  function settleRings(cb) {
    rings.forEach(function (r) { r.target = Math.round(r.ang / 360) * 360; });
    setTimeout(function () { rings.forEach(function (r) { r.ang = r.ang % 360; r.target = r.ang; }); if (cb) cb(); }, reduced ? 20 : 950);
  }
  function releaseRings() { rings.forEach(function (r) { r.target = null; }); held = false; }

  // ---------- paint the portrait onto the rings
  function norm(v) { return (v - 1) / 4; }
  function paint() {
    data.parts.forEach(function (p) {
      var o = arcs[p.slug], s = P['p:' + p.slug + ':state'], a = P['p:' + p.slug + ':action'];
      o.st.style.setProperty('--o', s ? (0.2 + 0.72 * norm(s)).toFixed(2) : '.15');
      o.ac.style.setProperty('--o', a ? (0.2 + 0.72 * norm(a)).toFixed(2) : '.15');
      o.g.setAttribute('aria-label', p.name + ', ' + layerBy[p.layer].name + '. Belief: ' + (s ? WORDS.state[s - 1] : 'not answered') + '. Action: ' + (a ? WORDS.action[a - 1] : 'not answered') + '.');
      o.gm.setAttribute('visibility', s && a && Math.abs(s - a) >= 2 ? 'visible' : 'hidden');
    });
    data.needs.forEach(function (n) {
      var v = P['n:' + n.slug], o = needEls[n.slug];
      o.path.style.setProperty('--o', v ? (0.2 + 0.72 * norm(v)).toFixed(2) : '.15');
      o.g.setAttribute('aria-label', 'Need: ' + n.name + '. ' + (v ? WORDS.need[v - 1] : 'not answered') + '.');
    });
  }
  function counts() {
    var total = data.parts.length * 2 + data.needs.length, n = 0;
    data.parts.forEach(function (p) { if (P['p:' + p.slug + ':state']) n++; if (P['p:' + p.slug + ':action']) n++; });
    data.needs.forEach(function (x) { if (P['n:' + x.slug]) n++; });
    return [n, total];
  }
  document.addEventListener('portrait-change', function () { paint(); });
  paint();

  // ---------- lighting
  function lit(slugs, needSlugs) {
    root.classList.toggle('focus', !!(slugs.length || needSlugs.length));
    Object.keys(arcs).forEach(function (s) { var on = slugs.indexOf(s) >= 0; arcs[s].g.classList.toggle('lit', on); arcs[s].label.classList.toggle('lit', on); });
    Object.keys(needEls).forEach(function (s) { needEls[s].g.classList.toggle('lit', needSlugs.indexOf(s) >= 0); });
  }
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function stopTimers() { timers.forEach(clearTimeout); timers = []; }
  function clearLoop() { loopOn = false; while (loopG.children.length > 1) loopG.removeChild(loopG.lastChild); loopLine.setAttribute('d', 'M0 0'); loopLine.style.opacity = 0; }
  function clearThread() { thread.style.transition = 'none'; thread.style.strokeDashoffset = 1; thread.style.opacity = 0; spark.style.opacity = 0; clearLoop(); }
  var view = { name: 'idle' };
  function setHash(h) { try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (e) {} }
  function clearAll() {
    if (mode === 'home') setHash('');
    applyPeel(0);
    stopTimers(); clearThread(); lit([], []); releaseRings(); view = { name: 'idle' };
    if (mode === 'portrait') { deck(); } else idle();
  }
  function scrollToPanel() { if (matchMedia('(max-width: 900px)').matches) dyn.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' }); }

  // ---------- panels
  function layerList() {
    var ol = el('ol', { class: 'layer-list' });
    data.layers.forEach(function (L) {
      ol.appendChild(el('li', {}, [el('button', { type: 'button', style: '--hue:var(--' + L.hue + ')', title: L.sub, on: { click: function () { onLayer(L.id); }, pointerenter: function () { rings[L.li].parts.forEach(function (o) { o.g.classList.add('peek'); }); }, pointerleave: function () { rings[L.li].parts.forEach(function (o) { o.g.classList.remove('peek'); }); } } }, [el('i', { class: 'sw' }), el('span', {}, [el('b', { text: L.name }), el('small', { text: L.sub })])])]));
    });
    return ol;
  }
  function portraitPill() {
    var c = counts(), n = c[0];
    var a = el('a', { class: 'btn small ' + (n ? '' : 'primary'), href: '/portrait/', text: n ? 'Continue your portrait' : 'Make it yours' });
    return el('div', { class: 'pill' }, [el('p', { text: n ? n + ' of ' + c[1] + ' answered. The rings you have answered are filled in.' : 'Answer ' + c[1] + ' short questions and the rings fill with you: what you believe in the inner half, what you do in the outer.' }), a]);
  }
  function idle() {
    dyn.innerHTML = '';
    dyn.appendChild(el('p', { class: 'eyebrow', text: 'Six layers and a core' }));
    dyn.appendChild(layerList());
    dyn.appendChild(el('div', { class: 'row peelrow' }, [el('button', { type: 'button', class: 'btn small primary', text: 'Peel the onion', on: { click: function () { applyPeel(0); peelView(); } } }), el('span', { class: 'dim small', text: 'One layer at a time, from the skin to the core.' })]));
    var tabs = el('div', { class: 'chips tabs', role: 'group', 'aria-label': 'Ways to explore' }), body = el('div');
    var tSay = el('button', { type: 'button', class: 'chip', 'aria-pressed': 'true', text: 'Follow a sentence inward' }), tLoop = el('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', text: 'See how it gets stuck' });
    tabs.appendChild(tSay); tabs.appendChild(tLoop); dyn.appendChild(tabs); dyn.appendChild(body);
    function showSay() {
      tSay.setAttribute('aria-pressed', 'true'); tLoop.setAttribute('aria-pressed', 'false'); body.innerHTML = '';
      var ul = el('ul', { class: 'says' });
      var lis = data.traces.map(function (t, i) { var li = el('li', i >= 8 ? { class: 'more-li', hidden: '' } : {}, [el('button', { type: 'button', text: '\u201c' + t.say + '\u201d', on: { click: function () { runTrace(i); } } })]); ul.appendChild(li); return li; });
      body.appendChild(ul);
      if (lis.length > 8) { var mb = el('button', { type: 'button', class: 'backlink', style: 'margin:8px 10px 0', text: 'More sentences \u2193', on: { click: function () { lis.forEach(function (l) { l.hidden = false; }); mb.remove(); } } }); body.appendChild(mb); }
    }
    function showLoops() {
      tSay.setAttribute('aria-pressed', 'false'); tLoop.setAttribute('aria-pressed', 'true'); body.innerHTML = '';
      body.appendChild(el('p', { class: 'dim small', style: 'margin:10px 10px 6px', text: 'Distress usually runs in a circle. Pick one and see which parts of you it passes through.' }));
      var ul = el('ul', { class: 'says' });
      data.loops.forEach(function (lp) { ul.appendChild(el('li', {}, [el('button', { type: 'button', text: lp.title, on: { click: function () { runLoop(lp.slug); } } })])); });
      body.appendChild(ul);
    }
    tSay.addEventListener('click', showSay); tLoop.addEventListener('click', showLoops);
    showSay();
    dyn.appendChild(portraitPill());
  }
  function back(label, fn) { return el('button', { type: 'button', class: 'backlink', text: '← ' + (label || 'All layers'), on: { click: fn || clearAll } }); }
  function chipsFor(slugs, cls) {
    var c = el('div', { class: 'chips' });
    slugs.forEach(function (s) { var p = partBy[s]; c.appendChild(el('button', { type: 'button', class: 'chip pchip', style: '--hue:var(--' + layerBy[p.layer].hue + ')', text: p.name, on: { click: function () { onPart(s); } } })); });
    return c;
  }
  function onLayer(id) {
    stopTimers(); clearThread(); held = true;
    var L = layerBy[id], slugs = data.parts.filter(function (p) { return p.layer === id; }).map(function (p) { return p.slug; });
    lit(slugs, []); view = { name: 'layer', id: id };
    dyn.innerHTML = '';
    dyn.appendChild(back());
    dyn.appendChild(el('p', { class: 'eyebrow', style: 'color:var(--' + L.hue + ')', text: 'Layer ' + (nL - L.li) + ' of ' + nL }));
    dyn.appendChild(el('h2', { class: 'ph', text: L.name }));
    dyn.appendChild(el('p', { class: 'psub', text: L.sub }));
    dyn.appendChild(chipsFor(slugs));
    scrollToPanel();
  }
  function onPart(slug) {
    if (mode === 'portrait' && view.name !== 'results') { deckJump(slug); return; }
    var fromPeel = view.name === 'peel';
    stopTimers(); clearThread(); held = true;
    var p = partBy[slug], L = layerBy[p.layer];
    lit([slug], p.serves); view = { name: 'part', slug: slug }; if (mode === 'home') setHash(slug);
    dyn.innerHTML = '';
    dyn.appendChild(fromPeel ? back('Back to peeling', peelView) : back());
    dyn.appendChild(el('p', { class: 'eyebrow', style: 'color:var(--' + L.hue + ')', text: L.name }));
    dyn.appendChild(el('h2', { class: 'ph', text: p.name }));
    dyn.appendChild(el('p', { class: 'psub', text: p.short }));
    dyn.appendChild(el('div', { class: 'quotes small' }, p.sounds.map(function (q) { return el('blockquote', { text: q }); })));
    dyn.appendChild(el('p', { class: 'needs-line' }, [el('small', { text: 'It needs' }), ' ' + p.needs]));
    var qb = el('div', { class: 'qpanel' });
    [['state', 'What you believe', p.q.state], ['action', 'What you do', p.q.action]].forEach(function (x) {
      qb.appendChild(el('div', { class: 'qb' }, [el('p', { class: 'qlabel', text: x[1] }), el('p', { class: 'qtext', text: x[2] }), scaleEl(x[0], 'p:' + slug + ':' + x[0])]));
    });
    dyn.appendChild(qb);
    function linkRow(label, arr, base) { if (!arr || !arr.length) return null; var r = el('div', { class: 'linkrow' }, [el('small', { text: label })]); arr.forEach(function (x) { r.appendChild(el('a', { class: 'chip', href: base + x.slug + '/', text: x.title })); }); return r; }
    dyn.appendChild(linkRow('Where it gets stuck', p.stuck, '/heal/'));
    dyn.appendChild(linkRow('Try', p.practices, '/practices/'));
    dyn.appendChild(el('div', { class: 'row' }, [el('a', { class: 'btn small primary', href: '/mind/' + slug + '/', text: 'Open ' + p.name.toLowerCase() })]));
    scrollToPanel();
  }
  function onNeed(slug) {
    if (mode === 'portrait' && view.name !== 'results') { deckJump('n:' + slug); return; }
    var fromPeelN = view.name === 'peel';
    stopTimers(); clearThread(); held = true;
    var n = needBy[slug];
    lit(n.parts, [slug]); view = { name: 'need', slug: slug };
    dyn.innerHTML = '';
    dyn.appendChild(fromPeelN ? back('Back to peeling', peelView) : back());
    dyn.appendChild(el('p', { class: 'eyebrow', text: 'A need, at the core' }));
    dyn.appendChild(el('h2', { class: 'ph', text: n.name }));
    dyn.appendChild(el('p', { class: 'psub', text: n.line }));
    dyn.appendChild(el('div', { class: 'qb' }, [el('p', { class: 'qlabel', text: 'Right now' }), el('p', { class: 'qtext', text: n.q }), scaleEl('need', 'n:' + slug)]));
    dyn.appendChild(el('p', { class: 'eyebrow', style: 'margin:18px 0 8px', text: 'Parts that work on it' }));
    dyn.appendChild(chipsFor(n.parts));
    scrollToPanel();
  }

  // ---------- peel the onion, one layer at a time
  var peelStep = 0;
  function applyPeel(step) {
    peelStep = step;
    var R = step < nL ? rIn(nL - 1 - step) + RW : CORE + 8; zoom = step ? Math.max(1, 474 / R) : 1;
    zoomG.style.transform = 'scale(' + zoom.toFixed(3) + ')'; sizeLabels();
    rings.forEach(function (r) { var off = r.li < step; r.wrap.classList.toggle('peeled', off); r.parts.forEach(function (o) { o.label.classList.toggle('peeled', off); }); });
  }
  function peelView() {
    stopTimers(); clearThread(); lit([], []); releaseRings(); view = { name: 'peel' };
    if (mode === 'home') setHash('');
    var st = peelStep;
    dyn.innerHTML = '';
    dyn.appendChild(back('Stop peeling', function () { clearAll(); }));
    if (st < nL) {
      var L = data.layers[st], parts = data.parts.filter(function (p) { return p.layer === L.id; });
      dyn.appendChild(el('p', { class: 'eyebrow', style: 'color:var(--' + L.hue + ')', text: (st === 0 ? 'The skin' : 'Layer ' + (nL - st) + ' of ' + nL) + ' \u00b7 ' + st + ' of ' + nL + ' peeled' }));
      dyn.appendChild(el('h2', { class: 'ph', text: L.name }));
      dyn.appendChild(el('p', { class: 'psub', text: L.sub }));
      var list = el('div', { class: 'partrows' });
      parts.forEach(function (p) { list.appendChild(el('button', { type: 'button', class: 'partrow', style: '--hue:var(--' + L.hue + ')', on: { click: function () { onPart(p.slug); } } }, [el('b', { text: p.name }), el('span', { text: p.short }), el('i', { text: '\u201c' + p.sounds[0] + '\u201d' })])); });
      dyn.appendChild(list);
    } else {
      dyn.appendChild(el('p', { class: 'eyebrow', text: 'The core \u00b7 ' + nL + ' of ' + nL + ' peeled' }));
      dyn.appendChild(el('h2', { class: 'ph', text: 'What it is all for' }));
      dyn.appendChild(el('p', { class: 'psub', text: 'Seven needs. Every ring you took off was working on one of them.' }));
      var nl = el('div', { class: 'partrows' });
      data.needs.forEach(function (n) { nl.appendChild(el('button', { type: 'button', class: 'partrow', style: '--hue:var(--accent)', on: { click: function () { onNeed(n.slug); } } }, [el('b', { text: n.name }), el('span', { text: n.line })])); });
      dyn.appendChild(nl);
    }
    dyn.appendChild(el('div', { class: 'row peelctl' }, [
      el('button', { type: 'button', class: 'btn small ghost', text: '\u2190 Put one back', disabled: st === 0 ? '' : null, on: { click: function () { applyPeel(st - 1); peelView(); } } }),
      el('button', { type: 'button', class: 'btn small primary', text: st >= nL ? 'Start over' : st === nL - 1 ? 'Peel the last layer \u2192' : 'Peel this layer \u2192', on: { click: function () { applyPeel(st >= nL ? 0 : st + 1); peelView(); } } })
    ]));
    scrollToPanel();
  }

  // ---------- how it gets stuck: a closed loop through the parts
  function closedSpline(Q) {
    var n = Q.length, d = 'M' + f(Q[0]);
    for (var i = 0; i < n; i++) {
      var p0 = Q[(i - 1 + n) % n], p1 = Q[i], p2 = Q[(i + 1) % n], p3 = Q[(i + 2) % n];
      d += ' C' + f([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' + f([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + f(p2);
    }
    return d + ' Z';
  }
  function runLoop(slug) {
    stopTimers(); clearThread(); lit([], []);
    var lp = data.loops.filter(function (x) { return x.slug === slug; })[0], parts = lp.steps.map(function (x) { return x.part; });
    held = true; view = { name: 'loop', slug: slug };
    dyn.innerHTML = '';
    dyn.appendChild(back('Choose another loop'));
    dyn.appendChild(el('p', { class: 'eyebrow', text: 'How it gets stuck' }));
    dyn.appendChild(el('h2', { class: 'ph', text: lp.title }));
    dyn.appendChild(el('p', { class: 'psub', text: lp.line }));
    var ol = el('ol', { class: 'looplist' });
    lp.steps.forEach(function (st, i) {
      var p = partBy[st.part], L = layerBy[p.layer];
      var li = el('li', { style: '--hue:var(--' + L.hue + ')' }, [el('span', { class: 'n', text: i + 1 }), el('div', {}, [el('small', { text: p.name }), el('b', { text: st.label }), el('p', { text: st.text }), st.practice ? el('a', { class: 'stepout', href: '/practices/' + st.practice + '/', text: 'Step out here: ' + st.practice_title + ' \u2192' }) : null])]);
      li.addEventListener('pointerenter', function () { lit([st.part], []); }); li.addEventListener('pointerleave', function () { lit(parts, []); });
      ol.appendChild(li);
    });
    dyn.appendChild(ol);
    dyn.appendChild(el('div', { class: 'row' }, [el('a', { class: 'btn small primary', href: lp.go, text: 'Open the full page \u2192' })]));
    scrollToPanel();
    settleRings(function () {
      if (view.name !== 'loop' || view.slug !== slug) return;
      var Q = parts.map(function (s) { var o = arcs[s]; return pol(o.rm, o.mid); });
      loopLine.setAttribute('d', closedSpline(Q)); loopLine.style.opacity = 1;
      Q.forEach(function (q, i) {
        var g = sv('g', { class: 'loopmark' }); g.appendChild(sv('circle', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: 17 })); g.appendChild(sv('text', { x: q[0].toFixed(1), y: (q[1] + 1).toFixed(1), 'text-anchor': 'middle', 'dominant-baseline': 'central', text: i + 1 }));
        loopG.appendChild(g);
      });
      loopLen = loopLine.getTotalLength(); loopOn = true; spark.style.opacity = 1;
      lit(parts, []);
    });
  }

  // ---------- a sentence travels inward
  function runTrace(i) {
    stopTimers(); clearThread(); lit([], []);
    var t = data.traces[i], order = t.parts.slice().sort(function (a, b) { return layerBy[partBy[a].layer].li - layerBy[partBy[b].layer].li; });
    held = true; view = { name: 'trace', i: i };
    dyn.innerHTML = '';
    dyn.appendChild(back('Choose another sentence'));
    var stack = el('div', { class: 'otrace' });
    var rows = [
      el('div', { class: 'lv' }, [el('small', { text: 'You say' }), el('p', { text: '“' + t.say + '”' })]),
      el('div', { class: 'lv' }, [el('small', { text: 'Underneath, you think' }), el('p', { text: t.think })]),
      el('div', { class: 'lv' }, [el('small', { text: 'You feel' }), el('p', { text: t.feel })]),
      el('div', { class: 'lv needrow' }, [el('small', { text: 'What you need' }), el('p', { text: t.need_name }), el('span', { text: t.need_line })]),
      el('div', { class: 'lv' }, [el('small', { text: 'The parts that are speaking' }), chipsFor(order), el('a', { class: 'btn small primary go', href: t.go, text: 'What to do with it →' })])
    ];
    rows.forEach(function (r) { stack.appendChild(r); if (reduced) r.classList.add('in'); });
    dyn.appendChild(stack);
    scrollToPanel();
    settleRings(function () {
      var pts = [], first = arcs[order[0]];
      pts.push([492, first.mid + first.ring.base * 0]);
      order.forEach(function (s) { var o = arcs[s]; pts.push([o.rm, o.mid]); });
      var no = needEls[t.need]; pts.push([(HOLE + CORE) / 2, no.mid]);
      var d = 'M' + f(pol(pts[0][0], pts[0][1]));
      for (var j = 1; j < pts.length; j++) {
        var A = pts[j - 1], B = pts[j], dr = A[0] - B[0], c1, c2;
        if (Math.abs(dr) < 1) { c1 = pol(A[0] - 30, A[1]); c2 = pol(B[0] - 30, B[1]); }
        else { c1 = pol(A[0] - 0.45 * dr, A[1]); c2 = pol(B[0] + 0.45 * dr, B[1]); }
        d += ' C' + f(c1) + ' ' + f(c2) + ' ' + f(pol(B[0], B[1]));
      }
      thread.setAttribute('d', d);
      var total = reduced ? 0 : (pts.length * 0.75);
      var sp = pol(pts[0][0], pts[0][1]); spark.setAttribute('cx', sp[0]); spark.setAttribute('cy', sp[1]); spark.style.opacity = 1;
      void thread.getBoundingClientRect();
      thread.style.opacity = 1; thread.style.transition = reduced ? 'none' : 'stroke-dashoffset ' + total + 's linear'; thread.style.strokeDashoffset = 0;
      rows.forEach(function (r, k) { var at = reduced ? 0 : (k === 0 ? 0 : k * total / 4.2 * 1000); later(function () { r.classList.add('in'); }, at); });
      order.forEach(function (s, k) { later(function () { lit(order.slice(0, k + 1), []); }, reduced ? 0 : (k + 1) * total / (pts.length) * 1000 * 0.9); });
      later(function () { lit(order, [t.need]); spark.style.opacity = 0; }, reduced ? 0 : total * 1000);
    });
  }

  // ---------- portrait: the deck
  var items = [];
  data.layers.forEach(function (L) {
    data.parts.filter(function (p) { return p.layer === L.id; }).forEach(function (p) {
      items.push({ key: 'p:' + p.slug + ':state', type: 'state', part: p.slug, text: p.q.state, label: 'What you believe' });
      items.push({ key: 'p:' + p.slug + ':action', type: 'action', part: p.slug, text: p.q.action, label: 'What you do' });
    });
  });
  data.needs.forEach(function (n) { items.push({ key: 'n:' + n.slug, type: 'need', need: n.slug, text: n.q, label: 'Right now' }); });
  var cur = 0;
  function firstOpen() { for (var i = 0; i < items.length; i++) if (!P[items[i].key]) return i; return items.length; }
  function deckJump(key) {
    var s = key.indexOf('n:') === 0 ? key : null, i;
    for (i = 0; i < items.length; i++) { if (s ? items[i].key === s : (items[i].part === key && !P[items[i].key])) break; }
    if (i >= items.length) for (i = 0; i < items.length; i++) { if (s ? items[i].key === s : items[i].part === key) break; }
    cur = Math.min(i, items.length - 1); deck();
  }
  function deck() {
    stopTimers(); clearThread(); releaseRings();
    if (cur >= items.length) { results(); return; }
    var it = items[cur], c = counts();
    held = true; view = { name: 'deck' };
    if (it.part) lit([it.part], []); else lit([], [it.need]);
    root.classList.remove('focus');
    dyn.innerHTML = '';
    dyn.appendChild(el('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': c[1], 'aria-valuenow': c[0] }, [el('i', { style: 'width:' + (100 * c[0] / c[1]).toFixed(1) + '%' })]));
    dyn.appendChild(el('p', { class: 'dim small', text: c[0] + ' of ' + c[1] + ' answered' }));
    var who = it.part ? partBy[it.part] : needBy[it.need], L = it.part ? layerBy[who.layer] : null;
    dyn.appendChild(el('p', { class: 'eyebrow', style: 'margin-top:14px;color:' + (L ? 'var(--' + L.hue + ')' : 'var(--accent)'), text: (L ? L.name + ' · ' : 'Core · ') + who.name + ' · ' + it.label }));
    dyn.appendChild(el('p', { class: 'dq', text: it.text }));
    dyn.appendChild(scaleEl(it.type, it.key, function (v) { if (v) later(function () { cur = firstOpenAfter(cur); deck(); }, reduced ? 0 : 260); }));
    dyn.appendChild(el('div', { class: 'row deckrow' }, [
      el('button', { type: 'button', class: 'btn small ghost', text: 'Back', disabled: cur === 0 ? '' : null, on: { click: function () { cur = Math.max(0, cur - 1); deck(); } } }),
      el('button', { type: 'button', class: 'btn small ghost', text: 'Skip', on: { click: function () { cur++; deck(); } } }),
      c[0] >= 4 ? el('button', { type: 'button', class: 'btn small', text: 'See what it shows', on: { click: function () { cur = items.length; deck(); } } }) : null
    ]));
  }
  function firstOpenAfter(i) { for (var j = i + 1; j < items.length; j++) if (!P[items[j].key]) return j; return items.length; }

  // ---------- snapshots: keep a portrait, come back later, see what moved
  var SNAP = 'psy:snapshots';
  function readSnaps() { try { return JSON.parse(localStorage.getItem(SNAP) || '[]') || []; } catch (e) { return []; } }
  function writeSnaps(a) { try { localStorage.setItem(SNAP, JSON.stringify(a)); } catch (e) {} }
  function miniSvg(Pm, px) {
    var m = sv('svg', { viewBox: '0 0 1000 1000', width: px, height: px, role: 'img', 'aria-label': 'A small picture of a saved portrait' });
    function fo(v) { return v ? (0.2 + 0.72 * norm(v)).toFixed(2) : '0.1'; }
    data.layers.forEach(function (L, li) {
      var k = nL - 1 - li, ring = rings[li], n = ring.parts.length, span = 2 * Math.PI / n, ro = rIn(k) + RW, rm = rIn(k) + RW / 2, gap = GP / rm;
      ring.parts.forEach(function (o, i) {
        var a0 = ring.base + i * span + gap / 2, a1 = ring.base + (i + 1) * span - gap / 2;
        [['state', rIn(k), rm - 1], ['action', rm + 1, ro]].forEach(function (h) { m.appendChild(sv('path', { d: sector(h[1], h[2], a0, a1), style: 'fill:var(--' + L.hue + ');fill-opacity:' + fo(Pm['p:' + o.p.slug + ':' + h[0]]) })); });
      });
    });
    var ns = 2 * Math.PI / data.needs.length;
    data.needs.forEach(function (n, i) { m.appendChild(sv('path', { d: sector(HOLE, CORE, -Math.PI / 2 + i * ns + 0.045, -Math.PI / 2 + (i + 1) * ns - 0.045), style: 'fill:var(--accent);fill-opacity:' + fo(Pm['n:' + n.slug]) })); });
    return m;
  }
  function countOf(Pm) { var n = 0; Object.keys(Pm).forEach(function (k) { if (k.indexOf('p:') === 0 || k.indexOf('n:') === 0) n++; }); return n; }
  function fmtDay(t) { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); }
  function compareView(idx) {
    var snaps = readSnaps(), sn = snaps[idx]; if (!sn) { results(); return; }
    lit([], []); held = false; view = { name: 'compare' };
    dyn.innerHTML = '';
    dyn.appendChild(back('Back to your portrait', results));
    dyn.appendChild(el('p', { class: 'eyebrow', text: 'Then and now' }));
    dyn.appendChild(el('h2', { class: 'ph', text: fmtDay(sn.t) + ' and today' }));
    dyn.appendChild(el('div', { class: 'duo' }, [el('figure', {}, [miniSvg(sn.P, 170), el('figcaption', { text: 'Then' })]), el('figure', {}, [miniSvg(P, 170), el('figcaption', { text: 'Now' })])]));
    var ch = [];
    data.parts.forEach(function (p) { ['state', 'action'].forEach(function (t) { var k = 'p:' + p.slug + ':' + t, a = sn.P[k], b = P[k]; if (a && b && a !== b) ch.push({ label: p.name, kind: t === 'state' ? 'what you believe' : 'what you do', words: WORDS[t], a: a, b: b, slug: p.slug }); }); });
    data.needs.forEach(function (n) { var k = 'n:' + n.slug, a = sn.P[k], b = P[k]; if (a && b && a !== b) ch.push({ label: n.name, kind: 'need', words: WORDS.need, a: a, b: b }); });
    ch.sort(function (x, y) { return Math.abs(y.b - y.a) - Math.abs(x.b - x.a); });
    dyn.appendChild(el('h3', { class: 'rh', text: ch.length ? 'What moved' : 'Nothing moved' }));
    if (!ch.length) dyn.appendChild(el('p', { class: 'psub', text: 'Every answer you gave then, you gave again today.' }));
    ch.slice(0, 10).forEach(function (c) {
      var d = c.b - c.a;
      dyn.appendChild(el('div', { class: 'chg' }, [el('b', { text: c.label }), el('small', { text: c.kind }), el('span', { class: d > 0 ? 'up' : 'down', text: c.words[c.a - 1] + ' \u2192 ' + c.words[c.b - 1] })]));
    });
    if (ch.length > 10) dyn.appendChild(el('p', { class: 'dim small', text: (ch.length - 10) + ' smaller changes not shown.' }));
    dyn.appendChild(el('p', { class: 'dim small', style: 'margin-top:14px', text: 'Only answers given both times are compared. Moving up is not automatically better: it depends on the question.' }));
  }
  function snapshotList() {
    var snaps = readSnaps(), box = el('div', { class: 'snaps' });
    if (!snaps.length) return null;
    box.appendChild(el('h3', { class: 'rh', text: 'Earlier portraits' }));
    snaps.slice().reverse().forEach(function (sn) {
      var idx = snaps.indexOf(sn);
      box.appendChild(el('div', { class: 'snap' }, [miniSvg(sn.P, 64), el('div', {}, [el('b', { text: fmtDay(sn.t) }), el('small', { text: countOf(sn.P) + ' answers' })]), el('div', { class: 'snapbtns' }, [
        el('button', { type: 'button', class: 'btn small', text: 'Compare with now', on: { click: function () { compareView(idx); } } }),
        el('button', { type: 'button', class: 'linkbtn', text: 'Delete', on: { click: function () { var a = readSnaps(); a.splice(idx, 1); writeSnaps(a); results(); } } })])]));
    });
    return box;
  }

  function results() {
    lit([], []); held = false; view = { name: 'results' };
    dyn.innerHTML = '';
    var c = counts();
    dyn.appendChild(el('p', { class: 'eyebrow', text: 'Your portrait' }));
    dyn.appendChild(el('h2', { class: 'ph', text: c[0] + ' of ' + c[1] + ' answered' }));
    // gaps between belief and action
    var gaps = data.parts.map(function (p) { var s = P['p:' + p.slug + ':state'], a = P['p:' + p.slug + ':action']; return s && a ? { p: p, s: s, a: a, d: s - a } : null; }).filter(Boolean).filter(function (g) { return Math.abs(g.d) >= 2; }).sort(function (x, y) { return Math.abs(y.d) - Math.abs(x.d); });
    var both = data.parts.filter(function (p) { return P['p:' + p.slug + ':state'] && P['p:' + p.slug + ':action']; }).length;
    dyn.appendChild(el('h3', { class: 'rh', text: 'Where belief and action part ways' }));
    if (!both) dyn.appendChild(el('p', { class: 'psub', text: 'Answer both questions for a part and it shows here.' }));
    else if (!gaps.length) dyn.appendChild(el('p', { class: 'psub', text: 'In the ' + both + ' parts where you answered both, what you believe and what you do are within a step of each other.' }));
    gaps.slice(0, 4).forEach(function (g) {
      var more = g.d > 0;
      dyn.appendChild(el('div', { class: 'gapcard', style: '--hue:var(--' + layerBy[g.p.layer].hue + ')' }, [
        el('b', { text: g.p.name }),
        el('p', { text: more ? 'You hold this more than you act on it.' : 'You act on this more than you believe it.' }),
        el('small', { text: '“' + g.p.q.state + '”: ' + WORDS.state[g.s - 1] + '.' }),
        el('small', { text: '“' + g.p.q.action.replace('In the past few weeks, how often did you ', 'How often: ').replace(/\?$/, '') + '”: ' + WORDS.action[g.a - 1] + '.' }),
        el('div', { class: 'row' }, [el('a', { class: 'btn small', href: '/mind/' + g.p.slug + '/', text: 'Open ' + g.p.name.toLowerCase() }), g.p.practices && g.p.practices[0] ? el('a', { class: 'btn small ghost', href: '/practices/' + g.p.practices[0].slug + '/', text: 'Try ' + g.p.practices[0].title.toLowerCase() }) : null])
      ]));
    });
    // needs
    var ns = data.needs.filter(function (n) { return P['n:' + n.slug]; }).sort(function (x, y) { return P['n:' + x.slug] - P['n:' + y.slug]; });
    dyn.appendChild(el('h3', { class: 'rh', text: 'What is least met right now' }));
    if (!ns.length) dyn.appendChild(el('p', { class: 'psub', text: 'Answer the seven needs questions at the end.' }));
    ns.slice(0, 2).forEach(function (n) {
      dyn.appendChild(el('div', { class: 'gapcard', style: '--hue:var(--accent)' }, [el('b', { text: n.name + ' · ' + WORDS.need[P['n:' + n.slug] - 1] }), el('p', { text: n.line }), el('small', { text: 'Parts that work on it:' }), chipsFor(n.parts)]));
    });
    dyn.appendChild(el('h3', { class: 'rh', text: 'By layer' }));
    function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
    function lbar(label, v) { return el('div', { class: 'lbar' }, [el('small', { text: label }), el('span', {}, [el('i', { style: 'width:' + (v ? ((v - 1) / 4 * 100).toFixed(0) : 0) + '%' })])]); }
    data.layers.forEach(function (L) {
      var sa = [], aa = []; data.parts.filter(function (p) { return p.layer === L.id; }).forEach(function (p) { var s1 = P['p:' + p.slug + ':state'], a1 = P['p:' + p.slug + ':action']; if (s1) sa.push(s1); if (a1) aa.push(a1); });
      if (!sa.length && !aa.length) return;
      dyn.appendChild(el('div', { class: 'lrow', style: '--hue:var(--' + L.hue + ')' }, [el('b', { text: L.name }), lbar('believe', avg(sa)), lbar('do', avg(aa))]));
    });
    dyn.appendChild(el('p', { class: 'dim small', style: 'margin-top:18px', text: 'These are your own answers, not a measurement. The diamond on a ring marks a gap of two steps or more.' }));
    dyn.appendChild(el('div', { class: 'row' }, [
      el('button', { type: 'button', class: 'btn small', text: 'Back to the questions', on: { click: function () { cur = firstOpen(); if (cur >= items.length) cur = 0; deck(); } } }),
      el('button', { type: 'button', class: 'btn small', text: 'Save as image', on: { click: exportImage } }),
      el('button', { type: 'button', class: 'btn small', text: 'Keep a snapshot', title: 'Saves today\u2019s answers in this browser so you can compare later', on: { click: function () { var a = readSnaps(); a.push({ t: Date.now(), P: JSON.parse(JSON.stringify(P)) }); writeSnaps(a.slice(-12)); results(); } } }),
      el('button', { type: 'button', class: 'btn small ghost', text: 'Erase everything', on: { click: function () { if (confirm('Erase your answers and saved snapshots from this browser?')) { P = {}; persist(); writeSnaps([]); cur = 0; deck(); } } } })
    ]));
    var sl = snapshotList(); if (sl) dyn.appendChild(sl);
  }

  function exportImage() {
    root.classList.add('exporting'); void svg.getBoundingClientRect();
    var clone = svg.cloneNode(true), a = svg.querySelectorAll('*'), b = clone.querySelectorAll('*');
    var props = ['fill', 'fill-opacity', 'stroke', 'stroke-opacity', 'stroke-width', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'paint-order', 'stroke-linejoin', 'visibility'];
    for (var i = 0; i < a.length; i++) { var cs = getComputedStyle(a[i]); for (var j = 0; j < props.length; j++) b[i].style.setProperty(props[j], cs.getPropertyValue(props[j])); if (a[i].classList && a[i].classList.contains('ring-in')) b[i].style.setProperty('opacity', '1'); }
    root.classList.remove('exporting');
    ['thread', 'odot'].forEach(function (c) { var n = clone.querySelector('.' + c); if (n) n.remove(); });
    clone.setAttribute('xmlns', NS); clone.setAttribute('width', 1000); clone.setAttribute('height', 1000);
    var url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' }));
    var bs = getComputedStyle(document.body), img = new Image();
    img.onload = function () {
      var W = 1400, H = 1640, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var cx = cv.getContext('2d'); cx.fillStyle = bs.backgroundColor; cx.fillRect(0, 0, W, H);
      cx.drawImage(img, 100, 250, 1200, 1200);
      cx.fillStyle = bs.color; cx.textBaseline = 'alphabetic';
      cx.font = '400 64px Fraunces, Georgia, serif'; cx.fillText('Your portrait', 100, 130);
      cx.font = '400 26px ' + bs.fontFamily; cx.globalAlpha = .7;
      cx.fillText(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) + '. Inner half of each ring: what I believe. Outer half: what I did in the past few weeks.', 100, 190);
      cx.fillText('A diamond marks a gap of two steps or more.', 100, 226);
      cx.fillText('Renaissance Labs \u00b7 Self', 100, 1560); cx.globalAlpha = 1;
      cv.toBlob(function (blob) { var u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'my-portrait.png'; document.body.appendChild(l); l.click(); l.remove(); URL.revokeObjectURL(url); }, 'image/png');
    };
    img.src = url;
  }
  if (mode === 'portrait') { cur = firstOpen(); if (cur >= items.length) results(); else deck(); }
  else idle();
  var hash = location.hash.replace('#', '');
  if (mode === 'home' && hash && partBy[hash]) onPart(hash);
  window.addEventListener('hashchange', function () { var h = location.hash.replace('#', ''); if (mode === 'home' && partBy[h] && !(view.name === 'part' && view.slug === h)) onPart(h); });
})();
