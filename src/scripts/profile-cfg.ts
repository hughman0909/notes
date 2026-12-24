/**
 * プロフィールページの制御フローグラフ。
 * 本文は Astro が静的に出力済みで、このスクリプトは動きとターミナルだけを足す（JS が無効でも全文読める）。
 * 文字列は必ず textContent / Text ノードで書き込む。innerHTML と eval は使わない。
 */
import { name, intro, now, activities, contact, email, links, crackmeUrl, type Lang, type Text } from '../data/profile';

const root = document.querySelector<HTMLElement>('.cfg');
if (root) boot(root);

function boot(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  /* ---------- 言語 ---------- */
  const lang = () => root.dataset.lang as Lang;
  const onLang: (() => void)[] = [];
  const langButtons = root.querySelectorAll<HTMLButtonElement>('[data-set-lang]');
  function setLang(l: string | null | undefined, save = true) {
    if (l !== 'en' && l !== 'ja') return;
    root.dataset.lang = l;
    langButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLang === l)));
    if (save) try { localStorage.setItem('profile-lang', l); } catch { /* 保存できない環境では何もしない */ }
    onLang.forEach(f => f());
  }
  try { setLang(localStorage.getItem('profile-lang'), false); } catch { /* 同上 */ }
  langButtons.forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)));

  /* ---------- 文字の暗号化と復号 ---------- */
  const HEX = '0123456789abcdef', KANJI = '解析難読化脅威逆算暗号復元仮想命令実行';
  const plain = new WeakMap<Text_, string>(), jobs = new WeakMap<Element, number>();
  type Text_ = globalThis.Text;
  const pick = (s: string) => s[Math.floor(Math.random() * s.length)];
  const cipher = (c: string) => /\s/.test(c) ? c : c.charCodeAt(0) > 255 ? pick(KANJI) : pick(HEX);
  function textNodes(el: Element) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), out: Text_[] = [];
    for (let n = walker.nextNode() as Text_ | null; n; n = walker.nextNode() as Text_ | null) {
      if (!n.data.trim()) continue;
      if (!plain.has(n)) plain.set(n, n.data);
      out.push(n);
    }
    return out;
  }
  const cancel = (el: Element) => { const id = (jobs.get(el) ?? 0) + 1; jobs.set(el, id); return id; };
  const restore = (el: Element) => { cancel(el); textNodes(el).forEach(n => { n.data = plain.get(n)!; }); };
  const encrypt = (el: Element) => { cancel(el); textNodes(el).forEach(n => { n.data = [...plain.get(n)!].map(cipher).join(''); }); };
  function decrypt(el: Element, ms = 900) {
    const id = cancel(el), nodes = textNodes(el), t0 = performance.now();
    const step = (t: number) => {
      if (jobs.get(el) !== id) return;
      const k = clamp((t - t0) / ms);
      nodes.forEach(n => { const s = plain.get(n)!, c = Math.floor(s.length * k); n.data = s.slice(0, c) + [...s.slice(c)].map(cipher).join(''); });
      if (k < 1) requestAnimationFrame(step);
    };
    step(t0);
  }

  /* ---------- グラフ ---------- */
  type Node_ = { el: HTMLElement; id: string; fake: boolean; dispatcher: boolean; index: number; slot: number; drift: number; hx: number; hy: number; ox: number; oy: number; w: number; h: number; x: number; y: number; s: number; o: number; a: number; vx: number; vy: number; vs: number; dx: number; dy: number };
  type Edge = [Node_, Node_, string];
  type Point = [number, number];
  const JADE = '#5fd6c2', CORAL = '#ff8b6e', PEACH = '#ffcfae';
  const graph = $('.cfg-graph'), canvas = $<HTMLCanvasElement>('.cfg-wires'), ctx = canvas.getContext('2d');
  const obfButton = $<HTMLButtonElement>('.cfg-obf');
  $('#n-sh').hidden = false;

  function addFake(title: string, code: string, cls = '') {
    const el = document.createElement('div'), b = document.createElement('b'), d = document.createElement('div');
    el.className = `n fake ${cls}`; el.setAttribute('aria-hidden', 'true'); b.textContent = title; d.textContent = code; el.append(b, d); graph.append(el);
  }
  const junk = ['mov eax, [state]\nimul eax, eax\nand eax, 1', 'x*(x+1) % 2 == 0\njnz short bogus', 'xor ecx, 5A17h\nror ecx, 7', 'push rbx\npop rbx\nnop', 'state = 0x9E3779B9\njmp dispatcher', 'sub eax, -0x41\nxor eax, 0x41', 'cmp eax, eax\njne dead_code', 'not edx\nneg edx\ndec edx'];
  if (!reduced) {
    for (let i = 0; i < 26; i++) addFake(`${['bogus', 'junk', 'dead'][i % 3]}_${((i * 40503 + 9973) & 0xffff).toString(16).padStart(4, '0')}`, junk[i % junk.length]);
    addFake('dead_c0de', 'db 2e 63 72 61\ndb 63 6b 6d 65', 'hint');
    addFake('dispatcher', 'switch (state ^ key)\n// flattened', 'dispatcher');
  }
  const nodes: Node_[] = [...graph.querySelectorAll<HTMLElement>('.n')].map((el, index) => ({ el, id: el.id, index, fake: el.classList.contains('fake'), dispatcher: el.classList.contains('dispatcher'), slot: 0, drift: Math.random(), hx: 0, hy: 0, ox: 0, oy: 0, w: 0, h: 0, x: 0, y: 0, s: 1, o: 1, a: 0, vx: 0, vy: 0, vs: 0, dx: 0, dy: 0 }));
  const byId = new Map(nodes.filter(n => n.id).map(n => [n.id, n]));
  const real = nodes.filter(n => !n.fake), hub = nodes.find(n => n.dispatcher), ring = nodes.filter(n => !n.dispatcher);
  [...ring].sort((a, b) => (a.index * 7919) % 101 - (b.index * 7919) % 101).forEach((n, i) => { n.slot = i; });

  let W = 0, H = 0, gx = 0, gy = 0, obf = false, switched = 0, edges: Edge[] = [], walkers: { e: Edge; t: number }[] = [];
  function measure() {
    W = document.documentElement.clientWidth; H = innerHeight;
    const g = graph.getBoundingClientRect(); gx = g.left; gy = g.top + scrollY;
    nodes.forEach(n => {
      if (n.fake && n.w) return;
      let e: HTMLElement | null = n.el, x = 0, y = 0;
      while (e && e !== graph) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; }
      n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; n.ox = x; n.oy = y; n.hx = gx + x + n.w / 2; n.hy = gy + y + n.h / 2;
    });
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = `${W}px`; canvas.style.height = `${H}px`; ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function wire() {
    const pair = (a: string, b: string, c: string): Edge => [byId.get(a)!, byId.get(b)!, c];
    if (obf && hub) edges = [...ring.map((n, i): Edge => [hub, n, i % 2 ? CORAL : JADE]), ...ring.filter(n => n.fake).map((n, i): Edge => [n, ring[(i * 7 + 3) % ring.length], PEACH])];
    else if (W <= 800) edges = real.slice(1).map((n, i): Edge => [real[i], n, PEACH]);
    else edges = [pair('n-start', 'n-intro', JADE), pair('n-start', 'n-now', CORAL), pair('n-intro', 'n-switch', PEACH), pair('n-now', 'n-switch', PEACH),
      ...activities.map((_, i) => pair('n-switch', `n-case-${i}`, JADE)), ...activities.map((_, i) => pair(`n-case-${i}`, 'n-contact', PEACH)),
      ...links.map((_, i) => pair('n-contact', `n-link-${i}`, PEACH)), pair('n-link-2', 'n-sh', JADE)];
    walkers = reduced ? [] : Array.from({ length: obf ? 12 : 5 }, () => ({ e: edges[Math.floor(Math.random() * edges.length)], t: Math.random() }));
  }
  let auto = 0;
  function setObfuscated(v: boolean) {
    clearTimeout(auto);
    if (reduced || v === obf) return;
    obf = v; switched = performance.now(); wire();
    obfButton.textContent = v ? 'Deobfuscate' : 'Obfuscate'; obfButton.classList.toggle('on', v); root.classList.toggle('live', !v);
    if (v) real.forEach(n => encrypt(n.el));
    else real.forEach((n, i) => setTimeout(() => { if (!obf) decrypt(n.el); }, 250 + i * 70));
  }
  const obfuscate = () => { setObfuscated(true); if (scrollY) scrollTo({ top: 0, behavior: 'smooth' }); };
  obfButton.addEventListener('click', () => obf ? setObfuscated(false) : obfuscate());
  onLang.push(() => { if (!obf) real.forEach(n => restore(n.el)); measure(); });

  // ブロックをつかんで動かす。離すとバネで戻る
  let grab: { n: Node_; x: number; y: number } | null = null, moved = 0;
  graph.addEventListener('pointerdown', e => {
    moved = 0; if (reduced || obf) return;
    const el = (e.target as Element).closest('.n'), n = nodes.find(n => n.el === el && !n.fake); if (n) grab = { n, x: e.clientX, y: e.clientY };
  });
  addEventListener('pointermove', e => { if (!grab) return; grab.n.dx = e.clientX - grab.x; grab.n.dy = e.clientY - grab.y; moved = Math.max(moved, Math.hypot(grab.n.dx, grab.n.dy)); });
  const drop = () => { if (grab) { grab.n.dx = grab.n.dy = 0; grab = null; } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  graph.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  graph.addEventListener('dragstart', e => e.preventDefault());

  // IDA 風の直交配線
  function route(a: Node_, b: Node_): Point[] {
    if (obf) { const m = (a.y + b.y) / 2; return [[a.x, a.y], [a.x, m], [b.x, m], [b.x, b.y]]; }
    const y1 = a.y + a.h * a.s / 2, y2 = b.y - b.h * b.s / 2 - 5, isCase = b.id.startsWith('n-case'), far = y2 - y1 > 170;
    const m = far && isCase ? y1 + 30 : far && b.id === 'n-contact' ? y2 - 30 : (y1 + y2) / 2;
    return [[a.x, y1], [a.x, m], [b.x, m], [b.x, y2]];
  }
  const lengths = (p: Point[]) => p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  function along(p: Point[], len: number[], d: number): Point {
    for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const k = len[i] ? clamp(d / len[i]) : 0; return [lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k)]; } d -= len[i]; }
    return p[0];
  }
  function draw(dt: number) {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H); ctx.save(); ctx.translate(0, -scrollY);
    ctx.fillStyle = '#1b4b52'; for (let y = Math.floor(scrollY / 28) * 28; y < scrollY + H; y += 28) for (let x = 14; x < W; x += 28) ctx.fillRect(x, y, 2, 2);
    for (const [a, b, color] of edges) {
      const p = route(a, b), q = p[3], r = Math.min(12, Math.abs(p[1][0] - p[2][0]) / 2, Math.abs(p[0][1] - p[1][1]), Math.abs(p[2][1] - p[3][1]));
      ctx.strokeStyle = color; ctx.globalAlpha = obf ? .55 : 1; ctx.lineWidth = obf ? 1.5 : 2.2;
      ctx.beginPath(); ctx.moveTo(...p[0]); ctx.arcTo(...p[1], ...p[2], r); ctx.arcTo(...p[2], ...p[3], r); ctx.lineTo(...q); ctx.stroke();
      if (!obf) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(q[0] - 7, q[1] - 7); ctx.lineTo(q[0] + 7, q[1] - 7); ctx.lineTo(q[0], q[1] + 5); ctx.fill(); }
    }
    for (const w of walkers) {
      const p = route(w.e[0], w.e[1]), len = lengths(p), L = Math.max(60, len.reduce((a, b) => a + b, 0)); w.t += dt * (obf ? 900 : 430) / L; ctx.fillStyle = w.e[2];
      for (let k = 0; k < 7; k++) { const q = along(p, len, clamp(w.t - k * 9 / L) * L), z = 11 - k; ctx.globalAlpha = 1 - k / 8; ctx.fillRect(q[0] - z / 2, q[1] - z / 2, z, z); }
      if (w.t < 1) continue;
      const n = w.e[1], next = edges.filter(e => e[0] === n); n.el.classList.add('hit'); setTimeout(() => n.el.classList.remove('hit'), 90);
      const from = next.length ? next : obf ? edges : edges.slice(0, 2); w.e = from[Math.floor(Math.random() * from.length)]; w.t = 0;
    }
    ctx.restore();
  }
  let last = performance.now();
  function frame(t: number) {
    const dt = clamp((t - last) / 1000, 0, .033); last = t;
    const age = (t - switched) / 1000, cx = W / 2, top = Math.min(gy, H * .3), cy = (top + H) / 2, ry = (H - top) / 2 * .8;
    for (const n of nodes) {
      let tx = n.x, ty = n.y, ts = n.s, to = 1;
      if (obf) {
        const a = n.slot / ring.length * Math.PI * 6 + t / 1000 * (n.slot % 2 ? .22 : -.17), r = .42 + .58 * (n.slot % 3) / 2; n.a = 0;
        tx = n.dispatcher ? cx : cx + Math.cos(a) * W * .42 * r; ty = n.dispatcher ? cy : cy + Math.sin(a) * ry * r; ts = n.dispatcher ? 1.15 : n.fake ? .95 : Math.min(.6, 240 / n.w);
      } else if (n.fake) { ty = n.y + (n.drift - .3) * 90; ts = 0; to = 0; n.a += dt * (n.drift - .5) * 280; }
      else if (age > .15 + Math.min(n.index, 16) * .06) { tx = n.hx + n.dx; ty = n.hy + n.dy; ts = 1; }
      const held = grab?.n === n, k = held ? 420 : obf ? 26 : 95, c = held ? 26 : obf ? 7 : 11.5;
      n.vx += ((tx - n.x) * k - n.vx * c) * dt; n.vy += ((ty - n.y) * k - n.vy * c) * dt; n.vs += ((ts - n.s) * 90 - n.vs * (n.fake ? 18 : 13)) * dt;
      n.x += n.vx * dt; n.y += n.vy * dt; n.s = Math.max(0, n.s + n.vs * dt); n.o = lerp(n.o, to, 1 - Math.exp(-dt * 7));
      const st = n.el.style;
      st.transform = `translate(${(n.x - gx - n.ox - n.w / 2).toFixed(1)}px,${(n.y - gy - n.oy - n.h / 2).toFixed(1)}px) rotate(${(clamp(n.vx * .006, -9, 9) + n.a).toFixed(2)}deg) scale(${n.s.toFixed(3)})`;
      st.zIndex = held ? '9' : n.el.classList.contains('hint') ? '4' : n.dispatcher ? '3' : n.fake ? '1' : '2';
      if (n.fake) { st.opacity = n.o.toFixed(2); st.display = n.o < .03 ? 'none' : ''; }
    }
    draw(dt); requestAnimationFrame(frame);
  }

  measure(); nodes.forEach(n => { n.x = n.fake ? W / 2 : n.hx; n.y = n.fake ? H / 2 : n.hy; if (n.fake) n.s = n.o = 0; }); wire();
  if (reduced) {
    // 動きを減らす設定: グラフは静止したまま、配線だけ描く
    const still = () => { measure(); real.forEach(n => { n.x = n.hx; n.y = n.hy; }); wire(); draw(0); };
    still(); addEventListener('scroll', () => draw(0), { passive: true }); new ResizeObserver(still).observe(graph); addEventListener('resize', still); onLang.push(still);
  } else {
    root.classList.add('live'); obfButton.hidden = false;
    addEventListener('resize', () => { measure(); wire(); }); document.fonts?.ready.then(measure); new ResizeObserver(measure).observe(graph);
    if (scrollY < 200) { setObfuscated(true); auto = window.setTimeout(() => setObfuscated(false), 2900); }
    requestAnimationFrame(frame);
  }

  /* ---------- ターミナル ---------- */
  const term = $('.cfg-term'), toggle = $<HTMLButtonElement>('.cfg-term-toggle'), shell = $('.cfg-shell'), out = $('.cfg-shell .out'), form = $<HTMLFormElement>('.cfg-shell form'), input = $<HTMLInputElement>('#cfg-cmd');
  toggle.hidden = false;
  const say = (text: string, prompt = false) => {
    const d = document.createElement('div'); if (prompt) { const b = document.createElement('b'); b.textContent = '$ '; d.append(b); }
    d.append(document.createTextNode(text)); out.append(d); while (out.childNodes.length > 60) out.firstChild!.remove(); shell.scrollTop = shell.scrollHeight; return d;
  };
  const sayLink = (href: string) => { const a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = href; say('').append(a); };
  const tr = (t: Text) => t[lang()], ui = (en: string, ja: string) => lang() === 'ja' ? ja : en;
  const files = new Map<string, () => string>([
    ['intro.txt', () => `${tr(name)}\n${tr(intro)}`], ['now.txt', () => now.map(tr).join('\n')],
    ['activities.txt', () => activities.map(a => `- ${tr(a)}`).join('\n')], ['contact.txt', () => `${tr(contact)}\n${email}`]]);
  const secret = () => { say(ui('You found the hidden file.', '隠しファイルを見つけたね。')); if (crackmeUrl) sayLink(crackmeUrl); else say(ui('crackme: coming soon.', 'crackme: 準備中。')); };
  const commands = new Map<string, (arg: string) => void>([
    ['help', () => { say([...commands.keys()].join('  ')); }],
    ['ls', a => { say([...(/^-\w*a/.test(a) ? ['.', '..', '.crackme'] : []), ...files.keys()].join('  ')); }],
    ['cat', f => { const file = files.get(f); if (/^(\.\/)?\.crackme$/.test(f)) secret(); else say(file ? file() : `cat: ${f}: No such file`); }],
    ['whoami', () => { say(files.get('intro.txt')!()); }], ['id', () => { say('uid=1000(hinata) gid=1000(hinata)'); }],
    ['links', () => links.forEach(l => sayLink(l.href))], ...links.map((l): [string, () => void] => [l.label.toLowerCase(), () => sayLink(l.href)]),
    ['obfuscate', () => { say(ui('flattening control flow...', '制御フローを平坦化中...')); obfuscate(); }],
    ['deobfuscate', () => { say(ui('recovering CFG...', 'CFGを復元中...')); setObfuscated(false); }],
    ['ja', () => setLang('ja')], ['en', () => setLang('en')], ['clear', () => out.replaceChildren()]]);
  const history: string[] = []; let at = 0;
  form.addEventListener('submit', e => {
    e.preventDefault(); const line = input.value.trim(); input.value = ''; say(line, true); if (!line) return;
    history.push(line); at = history.length; const [cmd, ...args] = line.split(/\s+/), run = commands.get(cmd.toLowerCase());
    if (/^(\.\/)?\.?crackme$/.test(cmd)) secret(); else if (run) run(args.join(' ')); else say(`sh: ${cmd}: not found${ui(' (try help)', '（help で一覧）')}`);
    shell.scrollTop = shell.scrollHeight;
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey && input.value) {
      e.preventDefault(); const words = input.value.split(' '), part = words.pop()!, hits = [...(words.length ? files : commands).keys()].filter(k => k.startsWith(part));
      if (hits.length === 1) input.value = [...words, hits[0]].join(' '); else if (hits.length) say(hits.join('  '));
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); at = clamp(at + (e.key === 'ArrowUp' ? -1 : 1), 0, history.length); input.value = history[at] ?? ''; }
  });
  shell.addEventListener('click', e => { if (!(e.target as Element).closest('a') && !String(getSelection())) input.focus({ preventScroll: true }); });
  let started = false;
  async function intro_() {
    const wait = (ms: number) => new Promise<void>(r => setTimeout(r, reduced ? 0 : ms));
    const type = async (s: string) => { const d = say('', true), n = document.createTextNode(''); d.append(n); for (const c of s) { n.data += c; await wait(45); } await wait(240); };
    await type('./exploit.py'); say('[+] Starting local process: pid 1337'); await wait(170); say('[*] Switching to interactive mode'); await wait(170);
    await type('id'); say('uid=1000(hinata) gid=1000(hinata)'); say(ui('help lists the commands, Tab completes', 'help でコマンド一覧、Tab で補完'));
    form.hidden = false; if (!term.classList.contains('off')) input.focus({ preventScroll: true });
  }
  function setTerm(open: boolean) {
    if (!open && term.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    term.classList.toggle('off', !open); toggle.setAttribute('aria-expanded', String(open));
    if (!open) return; if (!started) { started = true; void intro_(); } else setTimeout(() => input.focus({ preventScroll: true }), 60);
  }
  const isOpen = () => !term.classList.contains('off');
  toggle.addEventListener('click', () => setTerm(!isOpen())); $('.cfg-term-close').addEventListener('click', () => setTerm(false)); $('.cfg-term-open').addEventListener('click', () => setTerm(true));
  document.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || e.isComposing) return;
    const typing = e.target instanceof Element && e.target.matches('input,textarea,select') && !(e.target === input && !input.value);
    if (e.key === '`' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); setTerm(!isOpen()); }
    if (e.key === 'Escape' && isOpen()) setTerm(false);
  });
}
