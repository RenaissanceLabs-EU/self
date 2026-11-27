// Renaissance Labs · Psychology: theme toggle, the loop figure, practice tools, notebook. No dependencies.
// Everything a person writes stays in this browser (localStorage). Nothing is sent anywhere.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var menu = document.querySelector('.menu-toggle'), nav = document.getElementById('main-nav');
  if (menu && nav) {
    function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
    menu.addEventListener('click', function () {
      var open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  }
  var tbtn = document.getElementById('theme');
  if (tbtn) tbtn.addEventListener('click', function () {
    var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- small helpers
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
  function svg(tag, attrs) {
    var n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    return n;
  }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('psy:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('psy:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem('psy:' + k); } catch (e) {} },
    keys: function () { var out = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('psy:') === 0) out.push(k.slice(4)); } } catch (e) {} return out; }
  };
  function addEntry(slug, data) { var a = store.get('log:' + slug, []); a.push({ t: Date.now(), d: data }); store.set('log:' + slug, a); }
  function fmtDate(t) { return new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function mmss(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function btn(label, cls, fn) { return el('button', { type: 'button', class: 'btn ' + (cls || ''), text: label, on: { click: fn } }); }

  // ---------- the loop figure
  document.querySelectorAll('[data-loop]').forEach(function (fig) {
    var data = JSON.parse(fig.querySelector('script').textContent);
    var keys = Object.keys(data), cur = keys[0], step = 0, timer = null, touched = false;
    fig.querySelector('.nojs').remove();
    var chips = null;
    if (keys.length > 1) {
      chips = el('div', { class: 'chips loopchips', role: 'group', 'aria-label': 'Choose what to look at' });
      keys.forEach(function (k) { chips.appendChild(el('button', { type: 'button', class: 'chip', 'data-k': k, 'aria-pressed': 'false', text: data[k].title, on: { click: function () { cur = k; step = 0; touched = true; draw(); } } })); });
      fig.parentNode.insertBefore(chips, fig);
    }
    var S = svg('svg', { viewBox: '-250 -215 500 430', role: 'img' });
    var side = el('div', { class: 'loopside' });
    fig.appendChild(S); fig.appendChild(side);
    function pt(i, n, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [r * Math.cos(a), r * Math.sin(a)]; }
    function draw() {
      var L = data[cur], n = L.loop.length, R = 128;
      if (chips) chips.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.k === cur ? 'true' : 'false'); });
      while (S.firstChild) S.removeChild(S.firstChild);
      S.setAttribute('aria-label', 'The cycle that keeps ' + L.title.toLowerCase() + ' going: ' + L.loop.map(function (x) { return x.label; }).join(', then ') + ', and back to the start.');
      S.appendChild(svg('circle', { class: 'ring', r: R, cx: 0, cy: 0 }));
      L.loop.forEach(function (x, i) {
        var a0 = -Math.PI / 2 + i * 2 * Math.PI / n + 0.2, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / n - 0.2;
        var p0 = [R * Math.cos(a0), R * Math.sin(a0)], p1 = [R * Math.cos(a1), R * Math.sin(a1)];
        S.appendChild(svg('path', { class: 'arc' + (i === step ? ' on' : ''), d: 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + R + ' ' + R + ' 0 0 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) }));
        // arrow head at the end of the active arc
        if (i === step) { var t = a1 + Math.PI / 2; S.appendChild(svg('path', { class: 'arc on', d: 'M' + (p1[0] - 8 * Math.cos(t - 0.5)).toFixed(1) + ' ' + (p1[1] - 8 * Math.sin(t - 0.5)).toFixed(1) + ' L' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' L' + (p1[0] - 8 * Math.cos(t + 0.5)).toFixed(1) + ' ' + (p1[1] - 8 * Math.sin(t + 0.5)).toFixed(1) })); }
      });
      L.loop.forEach(function (x, i) {
        var p = pt(i, n, R), lp = pt(i, n, R + 30);
        var g = svg('g', { class: 'nd' + (i === step ? ' on' : '') + (x.practice ? ' brk' : ''), tabindex: 0, role: 'button', 'aria-label': 'Step ' + (i + 1) + ': ' + x.label });
        g.appendChild(svg('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: i === step ? 19 : 15 }));
        g.appendChild(svg('text', { class: 'num', x: p[0].toFixed(1), y: p[1].toFixed(1), text: i + 1 }));
        var anchor = Math.abs(lp[0]) < 12 ? 'middle' : lp[0] > 0 ? 'start' : 'end';
        var words = x.label.split(' '), lines = [''];
        words.forEach(function (w) { if ((lines[lines.length - 1] + ' ' + w).trim().length > 15 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); });
        var y0 = lp[1] - (lines.length - 1) * 8 + (lp[1] < -R ? -4 - (lines.length - 1) * 8 : lp[1] > R ? 8 + (lines.length - 1) * 8 : 0);
        lines.forEach(function (ln, j) { g.appendChild(svg('text', { class: 'lab', x: lp[0].toFixed(1), y: (y0 + j * 16).toFixed(1), 'text-anchor': anchor, 'dominant-baseline': 'central', text: ln })); });
        function pick() { step = i; touched = true; draw(); }
        g.addEventListener('click', pick);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
        S.appendChild(g);
      });
      S.appendChild(svg('text', { class: 'mid', x: 0, y: -4, text: 'round and' })); S.appendChild(svg('text', { class: 'mid', x: 0, y: 20, text: 'round' }));
      var x = L.loop[step];
      side.innerHTML = '';
      side.appendChild(el('span', { class: 'eyebrow', text: L.title + ' · step ' + (step + 1) + ' of ' + n }));
      side.appendChild(el('h3', { text: x.label }));
      side.appendChild(el('p', { class: 'steptext', text: x.text }));
      if (x.practice) side.appendChild(el('div', { class: 'cut' }, [el('b', { text: 'You can step out here' }), el('a', { href: '/practices/' + x.practice + '/', text: x.practice_title + ' →' })]));
      else side.appendChild(el('p', { class: 'nocut', text: 'Green rings mark the steps where a practice can interrupt the cycle.' }));
      var row = el('div', { class: 'row more' }, [btn('Next step', 'small', function () { step = (step + 1) % n; touched = true; draw(); })]);
      if (keys.length > 1) row.appendChild(el('a', { class: 'btn small primary', href: '/heal/' + cur + '/', text: 'Open ' + L.title.toLowerCase() }));
      side.appendChild(row);
    }
    draw();
    if (!reduced && keys.length > 1) timer = setInterval(function () { if (touched) { clearInterval(timer); return; } step = (step + 1) % data[cur].loop.length; draw(); }, 3200);
  });

  // ---------- the trace figure: a sentence followed down to the need under it
  document.querySelectorAll('[data-trace]').forEach(function (fig) {
    var data = JSON.parse(fig.querySelector('script').textContent), cur = 0, timers = [];
    fig.innerHTML = '';
    var says = el('div', { class: 'says', role: 'group', 'aria-label': 'Things people say' }), down = el('div', { class: 'down', 'aria-live': 'polite' });
    data.forEach(function (t, i) { says.appendChild(el('button', { type: 'button', 'aria-pressed': 'false', text: '\u201c' + t.say + '\u201d', on: { click: function () { show(i); if (matchMedia('(max-width: 820px)').matches) { down.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); } } } })); });
    fig.appendChild(says); fig.appendChild(down);
    function show(i) {
      cur = i; timers.forEach(clearTimeout); timers = [];
      says.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      var t = data[i]; down.innerHTML = '';
      down.appendChild(el('p', { class: 'trace-context', text: 'One possible pattern. Yours may be different.' }));
      var chips = el('div', { class: 'chips' }); t.parts.forEach(function (p) { chips.appendChild(el('a', { class: 'chip pchip ' + p.hue, href: '/mind/' + p.slug + '/', text: p.name })); });
      var rows = [
        el('div', { class: 'lv' }, [el('small', { text: 'You say' }), el('p', { text: t.say })]),
        el('div', { class: 'lv' }, [el('small', { text: 'A thought that might show up' }), el('p', { text: t.think })]),
        el('div', { class: 'lv' }, [el('small', { text: 'A feeling you might notice' }), el('p', { text: t.feel })]),
        el('div', { class: 'lv need' }, [el('small', { text: 'A need worth considering' }), el('p', { text: t.need_name }), el('span', { text: t.need_line })]),
        el('div', { class: 'lv' }, [el('small', { text: 'Explore what may be involved' }), chips, el('a', { class: 'btn small go', href: t.go, text: 'Understand this pattern' })])
      ];
      rows.forEach(function (r, k) { down.appendChild(r); if (reduced) r.classList.add('in'); else timers.push(setTimeout(function () { r.classList.add('in'); }, 30 + k * 70)); });
      var again = btn('Choose another example', 'trace-again ghost small', function () {
        says.querySelectorAll('button')[cur].focus({ preventScroll: true });
        says.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
      down.appendChild(again);
    }
    show(0);
    // Stay on the chosen example while the visitor reads.
  });

  // ---------- try-it-yourself demos on part pages
  var DM = {};
  DM.stroop = function (box) {
    var cols = [['Red', '#d1493f'], ['Blue', '#3f7fd1'], ['Green', '#2f9a63'], ['Yellow', '#c9a012']], N = 8;
    var word = el('div', { class: 'big', style: 'font-size:54px;min-height:1.6em;justify-items:center;font-weight:600' }), info = el('p', { class: 'dim', 'aria-live': 'polite' });
    var btns = el('div', { class: 'chips', style: 'justify-content:center' }), start = btn('Start', 'primary', function () { run(0); });
    var res = [[], []], round = 0, k = 0, ink = 0, t0 = 0, live = false;
    cols.forEach(function (c, i) { btns.appendChild(el('button', { type: 'button', class: 'chip', text: c[0], on: { click: function () { if (!live) return; if (i !== ink) { info.textContent = 'Not that one. Name the color of the ink.'; return; } res[round].push(performance.now() - t0); k++; next(); } } })); });
    box.appendChild(info); box.appendChild(word); box.appendChild(btns); box.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [start]));
    info.textContent = 'Press the button that names the color of the ink, as fast as you can. Ignore what the word says.'; btns.hidden = true;
    function run(r) { round = r; k = 0; res[r] = []; live = true; btns.hidden = false; start.hidden = true; next(); }
    function next() {
      if (k >= N) { live = false; word.textContent = ''; if (round === 0) { info.textContent = 'That was the easy round. Now the words and the ink disagree.'; start.textContent = 'Second round'; start.hidden = false; btns.hidden = true; start.onclick = null; start.replaceWith(start = btn('Second round', 'primary', function () { run(1); })); return; } done(); return; }
      ink = Math.floor(Math.random() * 4); var w = ink; if (round === 1) { do { w = Math.floor(Math.random() * 4); } while (w === ink); }
      word.textContent = cols[w][0].toUpperCase(); word.style.color = cols[ink][1]; info.textContent = (round ? 'Round 2' : 'Round 1') + ' · ' + (k + 1) + ' of ' + N; t0 = performance.now();
    }
    function avg(a) { return Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length); }
    function done() { btns.hidden = true; var a = avg(res[0]), b = avg(res[1]); word.style.color = ''; word.style.fontSize = ''; word.style.fontWeight = ''; word.textContent = 'Matching: ' + a + ' ms. Clashing: ' + b + ' ms.'; info.textContent = b > a ? 'The extra ' + (b - a) + ' milliseconds is what it cost you to stop reading. Reading is automatic, and attention had to hold it back each time.' : 'You were as fast when they clashed, which is unusual. Most people slow down, since reading starts by itself and has to be held back.'; }
  };
  DM.drm = function (box) {
    var list = ['bed', 'rest', 'awake', 'tired', 'dream', 'wake', 'snooze', 'blanket', 'doze', 'slumber', 'snore', 'nap'], test = ['dream', 'chair', 'sleep', 'blanket', 'river', 'nap'];
    var big = el('div', { class: 'big', style: 'justify-items:center;font-size:40px;min-height:2.2em' }), info = el('p', { class: 'dim', text: 'Twelve words will appear, one at a time. Just read them. There is a question afterwards.' });
    var area = el('div'), go = btn('Start', 'primary', function () { go.hidden = true; var i = 0; info.textContent = ''; big.textContent = list[0]; var t = setInterval(function () { i++; if (i >= list.length) { clearInterval(t); ask(); return; } big.textContent = list[i]; }, 1300); });
    box.appendChild(info); box.appendChild(big); box.appendChild(area); box.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [go]));
    function ask() {
      big.textContent = ''; big.style.minHeight = '0'; info.textContent = 'Which of these words were on the list? Pick every one you remember seeing.';
      var chips = el('div', { class: 'chips', style: 'justify-content:center;margin:14px 0' });
      test.forEach(function (w) { chips.appendChild(el('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', text: w, on: { click: function (e) { e.target.setAttribute('aria-pressed', e.target.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); } } })); });
      area.appendChild(chips);
      area.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [btn('Check', 'primary', function () {
        var picked = [].slice.call(chips.querySelectorAll('[aria-pressed="true"]')).map(function (c) { return c.textContent; });
        var lure = picked.indexOf('sleep') >= 0; area.innerHTML = '';
        area.appendChild(el('p', { class: 'closing', text: lure ? 'The word sleep was never shown. Every word on the list was related to it, so your memory stored the gist and filled in the word that belonged there. It feels the same as a real memory.' : 'You did not pick sleep, which was never shown. Many people do: every word on the list is related to it, and memory stores the gist and fills in the word that belongs there.' }));
        info.textContent = 'The list was: ' + list.join(', ') + '.';
      })]));
    }
  };
  DM.contrast = function (box) {
    var on = true, stage = el('div', { style: 'position:relative;height:190px;border-radius:14px;overflow:hidden;background:linear-gradient(90deg,#1c1c1c,#f2f2f2);transition:background .6s' });
    [18, 68].forEach(function (x) { stage.appendChild(el('div', { style: 'position:absolute;top:60px;left:' + x + '%;width:14%;height:70px;background:#8a8a8a' })); });
    var info = el('p', { class: 'dim', style: 'margin-top:12px', 'aria-live': 'polite', text: 'Which of the two gray squares is lighter?' });
    box.appendChild(stage); box.appendChild(info);
    box.appendChild(el('div', { class: 'row' }, [btn('Remove the background', 'primary', function (e) { on = !on; stage.style.background = on ? 'linear-gradient(90deg,#1c1c1c,#f2f2f2)' : '#8a8a8a00'; stage.style.outline = on ? '' : '1px dashed var(--rule-strong)'; e.target.textContent = on ? 'Remove the background' : 'Put it back'; info.textContent = on ? 'Which of the two gray squares is lighter?' : 'They are the same gray. Your visual system reports each square relative to what surrounds it, and you cannot switch that off by knowing about it.'; })]));
  };
  DM.crt = function (box) {
    var qs = [['A bat and a ball cost 1.10 in total. The bat costs 1.00 more than the ball. How much does the ball cost, in cents?', 5, 10], ['In a lake there is a patch of lily pads. Every day the patch doubles in size. If it takes 48 days to cover the whole lake, how many days does it take to cover half of it?', 47, 24], ['If it takes 5 machines 5 minutes to make 5 widgets, how many minutes does it take 100 machines to make 100 widgets?', 5, 100]];
    var inputs = [];
    box.appendChild(el('p', { class: 'dim', style: 'margin-bottom:14px', text: 'Answer quickly, with the first number that comes to mind.' }));
    qs.forEach(function (q, i) { var inp = el('input', { type: 'number', id: 'crt' + i, inputmode: 'numeric' }), out = el('small'); inputs.push([inp, out]); box.appendChild(el('div', { class: 'field' }, [el('label', { for: 'crt' + i, text: q[0] }), inp, out])); });
    var sum = el('p', { class: 'closing', hidden: true, 'aria-live': 'polite' });
    box.appendChild(el('div', { class: 'row' }, [btn('Check', 'primary', function () {
      var pulled = 0, right = 0;
      qs.forEach(function (q, i) { var v = parseFloat(inputs[i][0].value), o = inputs[i][1]; if (v === q[1]) { right++; o.textContent = 'Correct: ' + q[1] + '.'; } else if (v === q[2]) { pulled++; o.textContent = q[2] + ' is the answer that comes to mind first. The right answer is ' + q[1] + '.'; } else o.textContent = 'The right answer is ' + q[1] + '. The answer most people feel first is ' + q[2] + '.'; });
      sum.hidden = false; sum.textContent = pulled ? 'On ' + pulled + ' of 3 the fast answer got out before the slow check ran. That is normal: in the original study most students at good universities missed at least one.' : right === 3 ? 'All three right. You probably still felt the wrong answer arrive first on each one.' : 'Each question has an answer that arrives by itself and is wrong. Getting it right takes noticing that pull and checking.';
    })]));
    box.appendChild(sum);
  };
  DM.span = function (box) {
    var len = 4, fails = 0, best = 0, seq = '';
    var big = el('div', { class: 'big', style: 'justify-items:center;font-size:60px;min-height:1.7em;font-family:var(--mono)' }), info = el('p', { class: 'dim', 'aria-live': 'polite', text: 'Digits will appear one at a time. When they stop, type them in order.' });
    var inp = el('input', { type: 'text', inputmode: 'numeric', 'aria-label': 'The digits, in order', autocomplete: 'off' }), field = el('div', { class: 'field', hidden: true }, [inp]);
    var go = btn('Start', 'primary', function () { show(); }), ok = btn('Enter', 'primary', function () { check(); }); ok.hidden = true;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    box.appendChild(info); box.appendChild(big); box.appendChild(field); box.appendChild(el('div', { class: 'row', style: 'justify-content:center' }, [go, ok]));
    function show() { go.hidden = true; ok.hidden = true; field.hidden = true; seq = ''; for (var i = 0; i < len; i++) seq += Math.floor(Math.random() * 10); var k = 0; info.textContent = len + ' digits'; big.textContent = seq[0]; var t = setInterval(function () { k++; if (k >= len) { clearInterval(t); big.textContent = ''; field.hidden = false; ok.hidden = false; inp.value = ''; inp.focus(); return; } big.textContent = ''; setTimeout(function () { big.textContent = seq[k]; }, 120); }, 950); }
    function check() { if (field.hidden) return; var v = inp.value.replace(/\D/g, ''); if (v === seq) { best = len; len++; fails = 0; } else fails++; if (fails >= 2 || len > 12) { field.hidden = true; ok.hidden = true; big.style.fontSize = ''; big.style.fontFamily = ''; big.textContent = 'You held ' + best + ' digits.'; info.textContent = 'Most adults manage about seven, by rehearsing them under their breath. That small space is where the chooser keeps a plan while you carry it out, which is why an interruption can wipe out what you were about to do.'; go.textContent = 'Try again'; go.hidden = false; len = 4; fails = 0; best = 0; return; } show(); }
  };
  DM.twoprocess = function (box) {
    var W = 640, H = 240, S = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', style: 'width:100%;height:auto' });
    var wake = el('input', { type: 'range', min: 5, max: 11, step: 0.5, value: 7, 'aria-label': 'Wake-up time' }), bed = el('input', { type: 'range', min: 21, max: 27, step: 0.5, value: 23, 'aria-label': 'Bedtime' });
    var out = el('p', { class: 'closing', 'aria-live': 'polite' });
    function hh(h) { h = ((h % 24) + 24) % 24; return ('0' + Math.floor(h)).slice(-2) + ':' + (h % 1 ? '30' : '00'); }
    box.appendChild(S);
    var wl = el('output'), bl = el('output');
    box.appendChild(el('div', { class: 'field', style: 'margin-top:12px' }, [el('span', { class: 'lbl', text: 'You get up at' }), el('div', { class: 'rng' }, [wake, wl])]));
    box.appendChild(el('div', { class: 'field' }, [el('span', { class: 'lbl', text: 'You go to bed at' }), el('div', { class: 'rng' }, [bed, bl])]));
    box.appendChild(out);
    function draw() {
      var w = +wake.value, b = +bed.value; wl.textContent = hh(w); bl.textContent = hh(b);
      while (S.firstChild) S.removeChild(S.firstChild);
      var x = function (t) { return 30 + (t - 4) / 26 * (W - 40); }, y = function (v) { return H - 30 - v * (H - 60); };
      // settle pressure over a few days, then trace 04:00 to 06:00 next day
      var s = 0.3, t; for (var d = 0; d < 4; d++) { s = 1 - (1 - s) * Math.exp(-(b - w) / 18.2); s = s * Math.exp(-(24 - (b - w)) / 4.2); }
      var ps = [], pc = [], sb = 0, cur = s * Math.exp((w - 4) / 4.2); if (cur > 1) cur = 1;
      for (t = 4; t <= 30; t += 0.25) { var v; if (t < w) v = cur * Math.exp(-(t - 4) / 4.2); else if (t <= b) { v = 1 - (1 - s) * Math.exp(-(t - w) / 18.2); if (Math.abs(t - b) < 0.13) sb = v; } else v = sb * Math.exp(-(t - b) / 4.2); ps.push([x(t), y(v)]); var c = 0.42 + 0.2 * Math.cos(2 * Math.PI * (t - 19) / 24); pc.push([x(t), y(c)]); }
      S.appendChild(svg('rect', { x: x(4), y: 14, width: x(w) - x(4), height: H - 44, fill: 'var(--paper-deep)' })); S.appendChild(svg('rect', { x: x(b), y: 14, width: x(30) - x(b), height: H - 44, fill: 'var(--paper-deep)' }));
      [6, 12, 18, 24, 30].forEach(function (h) { S.appendChild(svg('text', { x: x(h), y: H - 8, 'text-anchor': 'middle', style: 'font:500 11px var(--mono);fill:var(--ink-faint)', text: hh(h) })); });
      function path(p, col, dash) { S.appendChild(svg('path', { d: p.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' '), fill: 'none', stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': dash || '' })); }
      path(pc, 'var(--gold-bright)', '5 5'); path(ps, 'var(--accent)');
      S.appendChild(svg('text', { x: x(13), y: y(0.42 + 0.2 * Math.cos(2 * Math.PI * (13 - 19) / 24)) + 18, style: 'font:600 12px var(--sans);fill:var(--gold)', text: 'body clock: alerting signal' }));
      S.appendChild(svg('text', { x: x(w) + 8, y: y(s) + 4, style: 'font:600 12px var(--sans);fill:var(--accent)', text: 'sleep pressure' }));
      S.appendChild(svg('circle', { cx: x(b), cy: y(sb), r: 5, fill: 'var(--accent)' }));
      S.setAttribute('aria-label', 'Sleep pressure rises from ' + hh(w) + ' to ' + hh(b) + ' and falls during sleep, drawn against the body clock.');
      var hrs = b - w; out.textContent = 'Awake for ' + hrs + ' hours. Sleep pressure at bedtime is ' + Math.round(sb * 100) + ' on a scale of 100. ' + (hrs < 15 ? 'That is a short day. With this little pressure, falling asleep at this bedtime will be slow, which is what happens after a long lie-in.' : hrs > 18 ? 'That is a long day. Pressure is high, and the short night that follows will not clear all of it.' : 'Enough pressure has built to fall asleep, and the body clock is turning down at about the same time.');
    }
    wake.addEventListener('input', draw); bed.addEventListener('input', draw); draw();
  };
  document.querySelectorAll('[data-demo]').forEach(function (box) { var f = DM[box.dataset.demo]; if (f) { box.innerHTML = ''; f(box); } });

  // ---------- practice tools
  var T = {};

  T.breath = function (box, w, slug) {
    var mins = w.minutes || 5, running = false, t0 = 0, raf = null;
    var phases = [['Breathe in', w.inhale, 1], ['Hold', w.hold || 0, 1], ['Breathe out', w.exhale, 0], ['Rest', w.hold2 || 0, 0]].filter(function (p) { return p[1] > 0; });
    var cycle = phases.reduce(function (s, p) { return s + p[1]; }, 0);
    var orb = el('div', { class: 'orb' }), phase = el('div', { class: 'phase', 'aria-live': 'polite', text: 'Ready' });
    var left = el('span', { class: 'dim', text: mins + ' min · in ' + w.inhale + ', out ' + w.exhale });
    var sel = el('select', { 'aria-label': 'Length' }); [2, 5, 10].forEach(function (m) { var o = el('option', { value: m, text: m + ' minutes' }); if (m === mins) o.selected = true; sel.appendChild(o); });
    sel.addEventListener('change', function () { mins = +sel.value; left.textContent = mins + ' min · in ' + w.inhale + ', out ' + w.exhale; });
    var go = btn('Start', 'primary', function () { running ? stop(false) : start(); });
    box.appendChild(el('div', { class: 'breath' }, [el('div', { class: 'orb-wrap' }, [orb, phase]), left]));
    box.appendChild(el('div', { class: 'row' }, [go, sel]));
    var last = '';
    function frame(now) {
      var s = (now - t0) / 1000;
      if (s >= mins * 60) { stop(true); return; }
      var c = s % cycle, acc = 0, sc = .45, name = '';
      for (var i = 0; i < phases.length; i++) {
        var p = phases[i];
        if (c < acc + p[1]) { var f = (c - acc) / p[1]; f = .5 - Math.cos(Math.PI * f) / 2; name = p[0]; sc = p[0] === 'Breathe in' ? .45 + .55 * f : p[0] === 'Breathe out' ? 1 - .55 * f : (p[2] ? 1 : .45); break; }
        acc += p[1];
      }
      if (!reduced) orb.style.transform = 'scale(' + sc.toFixed(3) + ')';
      if (name !== last) { phase.textContent = name; last = name; }
      left.textContent = mmss(mins * 60 - s) + ' left';
      raf = requestAnimationFrame(frame);
    }
    function start() { running = true; go.textContent = 'Stop'; t0 = performance.now(); last = ''; raf = requestAnimationFrame(frame); }
    function stop(done) { running = false; cancelAnimationFrame(raf); go.textContent = 'Start'; orb.style.transform = ''; phase.textContent = done ? 'Done' : 'Ready'; left.textContent = done ? 'Notice how your body feels now.' : mins + ' min · in ' + w.inhale + ', out ' + w.exhale; if (done) addEntry(slug, { minutes: mins }); }
  };

  T.guided = function (box, w, slug) {
    var i = -1, tick = null, remain = 0, paused = false;
    var dots = el('div', { class: 'dots' }); w.steps.forEach(function () { dots.appendChild(el('i')); });
    var big = el('div', { class: 'big', 'aria-live': 'polite' });
    var bar = el('i'), barw = el('div', { class: 'bar2' }, [bar]);
    var info = el('span', { class: 'dim' });
    var back = btn('Back', 'ghost small', function () { show(Math.max(0, i - 1)); });
    var pause = btn('Pause', 'ghost small', function () { paused = !paused; pause.textContent = paused ? 'Resume' : 'Pause'; });
    var next = btn('Begin', 'primary', function () { show(i + 1); });
    box.appendChild(dots); box.appendChild(big); box.appendChild(barw); box.appendChild(el('div', { class: 'row' }, [next, pause, back, info]));
    var total = w.steps.reduce(function (s, x) { return s + (x.seconds || 0); }, 0);
    function intro() { big.textContent = 'Find a place where you can be undisturbed for a few minutes.'; info.textContent = w.steps.length + ' steps' + (total ? ' · about ' + Math.max(1, Math.round(total / 60)) + ' min' : ' · at your own pace'); pause.hidden = back.hidden = true; barw.hidden = true; }
    function show(k) {
      clearInterval(tick); paused = false; pause.textContent = 'Pause';
      if (k >= w.steps.length) { big.textContent = 'That is the whole practice. Take a moment before you move on.'; next.textContent = 'Start again'; i = -1; pause.hidden = true; back.hidden = true; barw.hidden = true; info.textContent = ''; dots.querySelectorAll('i').forEach(function (d) { d.className = 'on'; }); addEntry(slug, { done: true }); return; }
      i = k; var st = w.steps[i];
      dots.querySelectorAll('i').forEach(function (d, j) { d.className = j <= i ? 'on' : ''; });
      big.textContent = st.text; back.hidden = i === 0; next.textContent = st.seconds ? 'Skip' : 'Next';
      if (st.seconds) {
        remain = st.seconds; barw.hidden = false; pause.hidden = false; bar.style.width = '0%'; info.textContent = mmss(remain);
        tick = setInterval(function () { if (paused) return; remain -= .25; bar.style.width = (100 * (1 - remain / st.seconds)).toFixed(1) + '%'; info.textContent = mmss(remain); if (remain <= 0) show(i + 1); }, 250);
      } else { barw.hidden = true; pause.hidden = true; info.textContent = 'Step ' + (i + 1) + ' of ' + w.steps.length; }
    }
    intro();
  };

  function fieldNode(f) {
    var id = 'f-' + f.id, input, wrap;
    if (f.type === 'textarea') input = el('textarea', { id: id, rows: 3 });
    else if (f.type === 'scale') {
      var mid = Math.round((f.min + f.max) / 2), out = el('output', { text: mid });
      input = el('input', { id: id, type: 'range', min: f.min, max: f.max, value: mid });
      input.addEventListener('input', function () { out.textContent = input.value; });
      wrap = el('div', { class: 'rng' }, [input, out]);
    } else if (f.type === 'choice') {
      input = el('div', { class: 'chips', role: 'radiogroup', id: id });
      f.options.forEach(function (o) { input.appendChild(el('button', { type: 'button', class: 'chip', role: 'radio', 'aria-checked': 'false', 'aria-pressed': 'false', text: o, on: { click: function (e) { input.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); c.setAttribute('aria-checked', 'false'); }); e.target.setAttribute('aria-pressed', 'true'); e.target.setAttribute('aria-checked', 'true'); input.dataset.value = o; } } })); });
    } else input = el('input', { id: id, type: 'text' });
    var node = el('div', { class: 'field' }, [f.type === 'choice' ? el('span', { class: 'lbl', text: f.label }) : el('label', { for: id, text: f.label }), f.hint ? el('small', { text: f.hint }) : null, wrap || input]);
    node.read = function () { return f.type === 'choice' ? (input.dataset.value || '') : input.value; };
    node.clear = function () { if (f.type === 'choice') { delete input.dataset.value; input.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); }); } else if (f.type !== 'scale') input.value = ''; };
    return node;
  }
  function pastList(slug, labels, host) {
    host.innerHTML = '';
    var a = store.get('log:' + slug, []).filter(function (e) { return e.d && typeof e.d === 'object' && !e.d.done && !e.d.minutes; });
    if (!a.length) return;
    host.appendChild(el('h3', { text: 'Saved in this browser (' + a.length + ')' }));
    a.slice().reverse().slice(0, 30).forEach(function (e) {
      var dl = el('dl');
      Object.keys(e.d).forEach(function (k) { if (e.d[k] === '' || e.d[k] === null) return; dl.appendChild(el('dt', { text: labels[k] || k })); dl.appendChild(el('dd', { text: String(e.d[k]) })); });
      host.appendChild(el('div', { class: 'entry' }, [el('button', { type: 'button', text: 'Delete', on: { click: function () { store.set('log:' + slug, store.get('log:' + slug, []).filter(function (x) { return x.t !== e.t; })); pastList(slug, labels, host); } } }), el('time', { text: fmtDate(e.t) }), dl]));
    });
  }

  T.worksheet = function (box, w, slug, past) {
    var nodes = w.fields.map(fieldNode), labels = {};
    w.fields.forEach(function (f) { labels[f.id] = f.label; });
    nodes.forEach(function (n) { box.appendChild(n); });
    var closing = el('p', { class: 'closing', hidden: true, 'aria-live': 'polite' });
    box.appendChild(el('div', { class: 'row' }, [btn(w.save === false ? 'Done' : 'Save', 'primary', function () {
      var d = {}, any = false; w.fields.forEach(function (f, i) { d[f.id] = nodes[i].read(); if (f.type !== 'scale' && d[f.id]) any = true; });
      if (!any) { closing.hidden = false; closing.textContent = 'Write something in at least one field first.'; return; }
      if (w.save !== false) addEntry(slug, d);
      nodes.forEach(function (n) { n.clear(); });
      closing.hidden = false; closing.textContent = w.closing || 'Saved in this browser.';
      pastList(slug, labels, past);
    }), el('span', { class: 'dim', text: 'Stays in this browser. Nothing is sent anywhere.' })]));
    box.appendChild(closing);
    pastList(slug, labels, past);
  };

  T.writing = function (box, w, slug, past) {
    var remain = w.minutes * 60, tick = null;
    box.appendChild(el('p', { class: 'big', style: 'min-height:0;margin-bottom:16px', text: w.prompt }));
    var ta = el('textarea', { class: 'free', 'aria-label': 'Your writing', placeholder: 'Start anywhere. Spelling does not matter.' });
    var info = el('span', { class: 'dim', text: w.minutes + ' minutes' });
    var go = btn('Start the timer', 'primary', function () {
      if (tick) return; ta.focus(); go.hidden = true;
      tick = setInterval(function () { remain -= 1; info.textContent = remain > 0 ? mmss(remain) + ' left · ' + (ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0) + ' words' : 'Time is up. Finish your sentence.'; if (remain <= 0) { clearInterval(tick); } }, 1000);
    });
    var msg = el('p', { class: 'closing', hidden: true, 'aria-live': 'polite' });
    var row = el('div', { class: 'row' }, [go, info]);
    if (w.save) row.appendChild(btn('Save', '', function () { if (!ta.value.trim()) return; addEntry(slug, { text: ta.value }); ta.value = ''; msg.hidden = false; msg.textContent = 'Saved in this browser.'; pastList(slug, { text: 'What you wrote' }, past); }));
    else row.appendChild(btn('Let it go', '', function () { ta.value = ''; msg.hidden = false; msg.textContent = 'Cleared. Nothing was saved.'; addEntry(slug, { done: true }); }));
    box.appendChild(ta); box.appendChild(row); box.appendChild(msg);
    if (!w.save) box.appendChild(el('p', { class: 'dim', style: 'margin-top:10px', text: 'This text is never saved. It disappears when you leave the page.' }));
    else pastList(slug, { text: 'What you wrote' }, past);
  };

  T.ladder = function (box, w, slug) {
    var state = store.get('state:' + slug, []);
    var what = fieldNode({ id: 'what', label: 'A situation you avoid', hint: 'Be specific: where, with whom, for how long.', type: 'text' });
    var fear = fieldNode({ id: 'fear', label: 'How much fear do you expect, 0 to 100?', type: 'scale', min: 0, max: 100 });
    var list = el('div', { class: 'rungs' });
    box.appendChild(what); box.appendChild(fear);
    box.appendChild(el('div', { class: 'row' }, [btn('Add to the ladder', 'primary', function () { var t = what.read().trim(); if (!t) return; state.push({ id: Date.now(), text: t, fear: +fear.read(), done: false }); what.clear(); save(); }), el('span', { class: 'dim', text: 'Aim for 8 to 12 steps, from easy to hardest.' })]));
    box.appendChild(list);
    function save() { store.set('state:' + slug, state); draw(); }
    function draw() {
      list.innerHTML = '';
      state.sort(function (a, b) { return a.fear - b.fear; }).forEach(function (r) {
        var cb = el('input', { type: 'checkbox', 'aria-label': 'Done: ' + r.text }); cb.checked = r.done;
        cb.addEventListener('change', function () { r.done = cb.checked; save(); });
        list.appendChild(el('div', { class: 'rung' + (r.done ? ' done' : '') }, [cb, el('span', { text: r.text }), el('b', { text: r.fear }), el('button', { type: 'button', 'aria-label': 'Remove', text: '✕', on: { click: function () { state = state.filter(function (x) { return x.id !== r.id; }); save(); } } })]));
      });
      if (state.length) { var nx = state.filter(function (r) { return !r.done; })[0]; list.appendChild(el('p', { class: 'closing', text: nx ? 'Next step: ' + nx.text + '. Stay in it until the fear has dropped or you have learned what you came to learn, and repeat it before moving up.' : 'Every step is done.' })); }
    }
    draw();
  };

  T.values = function (box, w, slug, past) {
    var rows = [], out = el('div', { class: 'result', hidden: true });
    box.appendChild(el('div', { class: 'vrow vhead' }, [el('span', { text: 'Area of life' }), el('span', { text: 'How much it matters' }), el('span', { text: 'How much I live it now' })]));
    w.domains.forEach(function (d) {
      var a = el('input', { type: 'range', min: 0, max: 10, value: 5, 'aria-label': d + ': how much it matters' }), b = el('input', { type: 'range', min: 0, max: 10, value: 5, 'aria-label': d + ': how much I live it now' });
      rows.push([d, a, b]); a.addEventListener('input', draw); b.addEventListener('input', draw);
      box.appendChild(el('div', { class: 'vrow' }, [el('span', { text: d }), a, b]));
    });
    var act = fieldNode({ id: 'act', label: 'One small thing you could do this week in the area with the widest gap', type: 'text' });
    box.appendChild(out); box.appendChild(el('div', { style: 'margin-top:18px' }, [act]));
    box.appendChild(el('div', { class: 'row' }, [btn('Save', 'primary', function () { var d = {}; rows.forEach(function (r) { d[r[0]] = 'matters ' + r[1].value + ', living ' + r[2].value; }); d['This week'] = act.read(); addEntry(slug, d); act.clear(); pastList(slug, {}, past); })]));
    function draw() {
      var gaps = rows.map(function (r) { return [r[0], +r[1].value - +r[2].value]; }).filter(function (g) { return g[1] > 0; }).sort(function (x, y) { return y[1] - x[1]; });
      out.hidden = false; out.innerHTML = '';
      out.appendChild(el('p', { class: 'dim', style: 'margin-bottom:8px', text: gaps.length ? 'Where what matters and how you live are furthest apart:' : 'No gaps right now.' }));
      gaps.slice(0, 5).forEach(function (g) { var bar = el('i'); bar.style.width = (g[1] * 10) + '%'; out.appendChild(el('div', { class: 'gap' }, [el('span', { text: g[0] }), el('div', {}, [bar]), el('span', { text: g[1] })])); });
    }
    pastList(slug, {}, past);
  };

  T.sleep = function (box, w, slug) {
    function f(id, label, type, val, hint) { var i = el('input', { id: id, type: type, value: val, step: type === 'number' ? '0.25' : null, min: type === 'number' ? '0' : null, max: type === 'number' ? '14' : null }); box.appendChild(el('div', { class: 'field' }, [el('label', { for: id, text: label }), hint ? el('small', { text: hint }) : null, i])); return i; }
    var bed = f('s-bed', 'When do you usually go to bed?', 'time', '23:00'), up = f('s-up', 'When do you need to get up?', 'time', '07:00', 'Pick one time and keep it every day, weekends too.'), asleep = f('s-asleep', 'How many hours do you actually sleep on an average night?', 'number', '6', 'Your honest estimate over the last week or two.');
    var out = el('div', { class: 'result', 'aria-live': 'polite' }); box.appendChild(out);
    function mins(v) { var p = v.split(':'); return (+p[0]) * 60 + (+p[1]); }
    function hhmm(m) { m = ((m % 1440) + 1440) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + Math.round(m % 60)).slice(-2); }
    function draw() {
      if (!bed.value || !up.value || !asleep.value) return;
      var inbed = ((mins(up.value) - mins(bed.value)) + 1440) % 1440, sl = Math.min(+asleep.value * 60, inbed || 1440);
      var eff = inbed ? Math.round(100 * sl / inbed) : 0, win = Math.max(330, Math.round(sl / 15) * 15), newbed = mins(up.value) - win;
      out.innerHTML = '';
      out.appendChild(el('span', { class: 'eyebrow', text: 'Your sleep window for the next week' }));
      out.appendChild(el('b', { class: 't', text: hhmm(newbed) + ' to ' + hhmm(mins(up.value)) }));
      out.appendChild(el('p', { text: 'You are in bed about ' + (inbed / 60).toFixed(1) + ' hours and asleep about ' + (sl / 60).toFixed(1) + '. That is a sleep efficiency of ' + eff + '%. Good sleepers are around 85 to 90%.' }));
      out.appendChild(el('p', { class: 'dim', style: 'margin-top:8px', text: 'The window is ' + (win / 60).toFixed(2).replace(/\.?0+$/, '') + ' hours, never less than 5.5. Keep it for a week. If you then sleep through most of it, go to bed 15 minutes earlier and repeat.' }));
    }
    [bed, up, asleep].forEach(function (i) { i.addEventListener('input', draw); }); draw();
  };

  T.mood = function (box, w, slug) {
    var val = null, btns = el('div', { class: 'moodbtns', role: 'radiogroup', 'aria-label': 'Mood from 1 to 10' });
    for (var k = 1; k <= 10; k++) (function (k) { btns.appendChild(el('button', { type: 'button', role: 'radio', 'aria-checked': 'false', text: k, on: { click: function (e) { val = k; btns.querySelectorAll('button').forEach(function (b) { b.className = ''; b.setAttribute('aria-checked', 'false'); }); e.target.className = 'on'; e.target.setAttribute('aria-checked', 'true'); } } })); })(k);
    var note = fieldNode({ id: 'note', label: 'What is going on?', hint: 'A few words: what you did, who you were with, how you slept.', type: 'text' });
    var chart = el('div');
    box.appendChild(el('div', { class: 'field' }, [el('span', { class: 'lbl', text: 'How is your mood right now?' }), el('small', { text: '1 is the worst you get, 10 is the best.' }), btns]));
    box.appendChild(note);
    box.appendChild(el('div', { class: 'row' }, [btn('Save', 'primary', function () { if (!val) return; addEntry(slug, { mood: val, note: note.read() }); note.clear(); draw(); })]));
    box.appendChild(chart);
    function draw() {
      var a = store.get('log:' + slug, []).slice(-30); chart.innerHTML = '';
      if (!a.length) return;
      var W = 600, H = 130, S = svg('svg', { class: 'spark', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Your last ' + a.length + ' mood ratings: ' + a.map(function (e) { return e.d.mood; }).join(', ') });
      [1, 5, 10].forEach(function (v) { var y = H - 12 - (v - 1) / 9 * (H - 24); S.appendChild(svg('line', { x1: 0, x2: W, y1: y, y2: y })); });
      var pts = a.map(function (e, i) { return [a.length === 1 ? W / 2 : 10 + i * (W - 20) / (a.length - 1), H - 12 - (e.d.mood - 1) / 9 * (H - 24)]; });
      S.appendChild(svg('path', { d: pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ') }));
      pts.forEach(function (p) { S.appendChild(svg('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 3.5 })); });
      chart.appendChild(S);
      var lastE = a[a.length - 1];
      chart.appendChild(el('p', { class: 'dim', text: a.length + ' check-in' + (a.length > 1 ? 's' : '') + '. Last: ' + lastE.d.mood + (lastE.d.note ? ' · ' + lastE.d.note : '') + ' · ' + fmtDate(lastE.t) }));
    }
    draw();
  };

  T.feelings = function (box, w, slug, past) {
    var picked = [], out = el('p', { class: 'big', style: 'min-height:2.6em', 'aria-live': 'polite', text: 'Pick every word that fits right now.' });
    w.families.forEach(function (f) {
      var chips = el('div', { class: 'chips' });
      f.words.forEach(function (word) { chips.appendChild(el('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', text: word, on: { click: function (e) { var on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on ? 'true' : 'false'); if (on) picked.push(word); else picked = picked.filter(function (x) { return x !== word; }); out.textContent = picked.length ? 'Right now I feel ' + picked.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' : 'Pick every word that fits right now.'; } } })); });
      box.appendChild(el('div', { class: 'fam' }, [el('b', { text: f.name }), chips]));
    });
    var about = fieldNode({ id: 'about', label: 'What is it about?', hint: 'One sentence is enough.', type: 'text' });
    box.appendChild(out); box.appendChild(about);
    box.appendChild(el('div', { class: 'row' }, [btn('Save', 'primary', function () { if (!picked.length) return; addEntry(slug, { feelings: picked.join(', '), about: about.read() }); about.clear(); pastList(slug, { feelings: 'I felt', about: 'About' }, past); })]));
    pastList(slug, { feelings: 'I felt', about: 'About' }, past);
  };

  document.querySelectorAll('[data-tool]').forEach(function (box) {
    var w = JSON.parse(box.querySelector('script').textContent), slug = box.dataset.tool;
    var past = document.getElementById('past');
    box.innerHTML = '';
    if (T[w.type]) T[w.type](box, w, slug, past);
  });

  // mark practices the person has done
  document.querySelectorAll('[data-done]').forEach(function (c) { if (store.get('log:' + c.dataset.done, []).length) c.classList.add('done'); });

  // ---------- notebook
  var nb = document.getElementById('notebook');
  if (nb) {
    var titles = JSON.parse(document.getElementById('titles').textContent);
    function drawNb() {
      nb.innerHTML = '';
      var keys = store.keys().filter(function (k) { return k.indexOf('log:') === 0 || k.indexOf('state:') === 0; }).sort();
      if (!keys.length) { nb.appendChild(el('p', { class: 'lede', text: 'Nothing here yet. When you save something in a practice, it shows up on this page.' })); return; }
      keys.forEach(function (k) {
        var slug = k.split(':')[1], a = store.get(k, []);
        if (!a.length) return;
        var sec = el('section', { class: 'part' }, [el('h2', {}, [el('a', { href: '/practices/' + slug + '/', style: 'text-decoration:none', text: titles[slug] || slug })])]);
        if (k.indexOf('state:') === 0) a.forEach(function (r) { sec.appendChild(el('div', { class: 'entry', text: (r.done ? '✓ ' : '') + r.text + ' (' + r.fear + ')' })); });
        else {
          var real = a.filter(function (e) { return !(e.d.done || e.d.minutes); });
          sec.appendChild(el('p', { class: 'dim', style: 'margin-bottom:10px', text: 'Done ' + a.length + ' time' + (a.length > 1 ? 's' : '') + ', last ' + fmtDate(a[a.length - 1].t) }));
          real.slice().reverse().forEach(function (e) { var dl = el('dl'); Object.keys(e.d).forEach(function (f) { if (e.d[f] === '') return; dl.appendChild(el('dt', { text: f })); dl.appendChild(el('dd', { text: String(e.d[f]) })); }); sec.appendChild(el('div', { class: 'entry' }, [el('time', { text: fmtDate(e.t) }), dl])); });
        }
        nb.appendChild(sec);
      });
    }
    drawNb();
    document.getElementById('nb-export').addEventListener('click', function () {
      var all = {}; store.keys().forEach(function (k) { all[k] = store.get(k); });
      var a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' })), download: 'psychology-notebook.json' });
      document.body.appendChild(a); a.click(); a.remove();
    });
    document.getElementById('nb-clear').addEventListener('click', function () {
      if (!confirm('Delete everything you have saved on this site from this browser? This cannot be undone.')) return;
      store.keys().forEach(function (k) { store.del(k); }); drawNb();
    });
  }

  // ---------- evidence filter
  var ev = document.getElementById('ev');
  if (ev) {
    var items = Array.prototype.slice.call(ev.querySelectorAll('.item')), q = document.getElementById('ev-q'), cnt = document.getElementById('ev-n'), stf = '';
    function filt() { var s = q.value.trim().toLowerCase(), n = 0; items.forEach(function (it) { var ok = (!stf || it.dataset.st === stf) && (!s || it.textContent.toLowerCase().indexOf(s) >= 0); it.hidden = !ok; if (ok) n++; }); cnt.textContent = n + ' of ' + items.length; }
    q.addEventListener('input', filt);
    document.querySelectorAll('[data-st-btn]').forEach(function (b) { b.addEventListener('click', function () { stf = b.dataset.stBtn; document.querySelectorAll('[data-st-btn]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); filt(); }); });
    filt();
  }

  // ---------- search
  var sq = document.getElementById('sq');
  if (sq) fetch('/search.json').then(function (r) { return r.json(); }).then(function (idx) {
    var sr = document.getElementById('sr');
    function run() {
      var words = sq.value.toLowerCase().split(/\s+/).filter(Boolean); sr.innerHTML = '';
      if (!words.length) return;
      var hits = idx.map(function (p) { var t = p.t.toLowerCase(), d = p.d.toLowerCase(), x = p.x.toLowerCase(), sc = 0; for (var i = 0; i < words.length; i++) { var w = words[i]; if (t.indexOf(w) >= 0) sc += 5; else if (d.indexOf(w) >= 0) sc += 2; else if (x.indexOf(w) >= 0) sc += 1; else return null; } return [sc, p]; }).filter(Boolean).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 30);
      if (!hits.length) { sr.appendChild(el('p', { class: 'dim', text: 'Nothing found. Try a simpler word.' })); return; }
      hits.forEach(function (h) { var p = h[1]; sr.appendChild(el('a', { class: 'item', href: p.u, style: 'text-decoration:none;display:block' }, [el('span', { class: 'eyebrow', text: p.k }), el('h3', { style: 'margin-top:8px', text: p.t }), el('p', { text: p.d })])); });
    }
    sq.addEventListener('input', run);
    if (location.hash.length > 1) { sq.value = decodeURIComponent(location.hash.slice(1)); run(); }
  });

  // ---------- films
  var player = document.getElementById('player');
  if (player) {
    function load(id, title, auto) {
      player.innerHTML = '';
      if (auto) player.appendChild(el('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0', title: title, allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: '' }));
      else { player.appendChild(el('img', { src: 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg', alt: '' })); var b = el('button', { type: 'button', 'aria-label': 'Play ' + title, on: { click: function () { load(id, title, true); } } }); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; player.appendChild(b); }
      document.getElementById('now').textContent = title;
    }
    var tiles = document.querySelectorAll('.ft');
    tiles.forEach(function (t) { t.addEventListener('click', function () { tiles.forEach(function (x) { x.classList.remove('on'); }); t.classList.add('on'); load(t.dataset.yt, t.dataset.title, true); player.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); }); });
    var want = location.hash.slice(1), first = null; tiles.forEach(function (t) { if (t.dataset.slug === want) first = t; });
    first = first || tiles[0]; if (first) { first.classList.add('on'); load(first.dataset.yt, first.dataset.title, false); }
  }
})();
