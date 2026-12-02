/* Gate Lab, reverse direction: draw gates on a canvas and get SystemVerilog back */

{
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const SNAP = 10;
  const snap = (v) => Math.round(v / SNAP) * SNAP;

  /* ---------- part types ---------- */
  // ins: input pins [x, y, label]; out: output pin [x, y] (null for OUT)
  const TYPES = {
    IN: { ins: [], label: 'input' },
    OUT: { ins: [[0, 15, '']], label: 'output' },
    AND: {
      w: 60,
      h: 40,
      ins: [
        [0, 10],
        [0, 30],
      ],
      out: [60, 20],
      op: '&',
    },
    OR: {
      w: 60,
      h: 40,
      ins: [
        [0, 10],
        [0, 30],
      ],
      out: [60, 20],
      op: '|',
    },
    XOR: {
      w: 60,
      h: 40,
      ins: [
        [0, 10],
        [0, 30],
      ],
      out: [60, 20],
      op: '^',
    },
    NAND: {
      w: 60,
      h: 40,
      ins: [
        [0, 10],
        [0, 30],
      ],
      out: [60, 20],
      op: '&',
      inv: true,
    },
    NOR: {
      w: 60,
      h: 40,
      ins: [
        [0, 10],
        [0, 30],
      ],
      out: [60, 20],
      op: '|',
      inv: true,
    },
    NOT: { w: 50, h: 30, ins: [[0, 15]], out: [50, 15] },
    MUX: {
      w: 50,
      h: 70,
      ins: [
        [0, 15, '0'],
        [0, 35, '1'],
        [0, 55, 's'],
      ],
      out: [50, 35],
    },
    DFF: {
      w: 60,
      h: 50,
      ins: [
        [0, 15, 'D'],
        [0, 35, ''],
      ],
      out: [60, 15],
    },
  };
  const ioWidth = (p) => Math.max(70, 40 + 8.5 * (p.name || '').length);
  function geom(p) {
    const T = TYPES[p.t];
    if (p.t === 'IN') {
      const w = ioWidth(p);
      return { w, h: 30, ins: [], out: [w, 15] };
    }
    if (p.t === 'OUT') return { w: ioWidth(p), h: 30, ins: T.ins, out: null };
    return T;
  }
  const pinXY = (p, i) => {
    const g = geom(p),
      q = i < 0 ? g.out : g.ins[i];
    return [p.x + q[0], p.y + q[1]];
  };

  /* ---------- state ---------- */
  let parts = [],
    wires = [],
    nextId = 1,
    sel = null, // {kind:'part'|'wire', id}
    pending = null, // pin picked by tap, waiting for the second pin
    drag = null,
    vals = {};

  const svg = $('dSvg');
  const stage = $('dStage');

  /* ---------- examples ---------- */
  const EXAMPLES = {
    half: {
      mod: 'half_adder',
      parts: [
        ['IN', 40, 60, 'a'],
        ['IN', 40, 160, 'b'],
        ['XOR', 240, 60],
        ['AND', 240, 160],
        ['OUT', 400, 70, 'sum'],
        ['OUT', 400, 170, 'carry'],
      ],
      wires: [
        [1, 3, 0],
        [2, 3, 1],
        [1, 4, 0],
        [2, 4, 1],
        [3, 5, 0],
        [4, 6, 0],
      ],
    },
    mux: {
      mod: 'mux2_gates',
      parts: [
        ['IN', 40, 50, 'a'],
        ['IN', 40, 150, 'b'],
        ['IN', 40, 290, 's'],
        ['NOT', 160, 290],
        ['AND', 300, 50],
        ['AND', 300, 160],
        ['OR', 440, 100],
        ['OUT', 580, 110, 'y'],
      ],
      wires: [
        [3, 4, 0],
        [1, 5, 0],
        [4, 5, 1],
        [2, 6, 0],
        [3, 6, 1],
        [5, 7, 0],
        [6, 7, 1],
        [7, 8, 0],
      ],
    },
    toggle: {
      mod: 'toggle',
      parts: [
        ['IN', 40, 110, 'clk'],
        ['DFF', 260, 70],
        ['NOT', 150, 200],
        ['OUT', 420, 70, 'q'],
      ],
      wires: [
        [1, 2, 1],
        [3, 2, 0],
        [2, 3, 0],
        [2, 4, 0],
      ],
    },
  };
  function loadExample(key) {
    parts = [];
    wires = [];
    nextId = 1;
    sel = pending = null;
    const E = EXAMPLES[key];
    if (E) {
      E.parts.forEach(([t, x, y, name]) => parts.push({ id: nextId++, t, x, y, name, v: 0, q: 0 }));
      E.wires.forEach(([from, to, pin]) => wires.push({ id: nextId++, from, to, pin }));
      $('dMod').value = E.mod;
    } else $('dMod').value = 'my_circuit';
    changed();
  }

  /* ---------- naming ---------- */
  const KW = new Set(
    'module endmodule input output inout logic wire reg assign always always_ff always_comb posedge negedge begin end if else case endcase default for int bit and or not xor nand nor xnor buf'.split(
      ' ',
    ),
  );
  const clean = (s) => {
    s = String(s || '')
      .trim()
      .replace(/[^A-Za-z0-9_]/g, '_');
    if (/^[0-9]/.test(s)) s = '_' + s;
    return s;
  };
  function freshName(t) {
    const have = new Set(parts.map((p) => p.name));
    if (t === 'CLK') return have.has('clk') ? freshName('IN') : 'clk';
    const base = t === 'OUT' ? ['y', 'z', 'w', 'u', 'v'] : 'abcdefgh'.split('');
    for (const n of base) if (!have.has(n)) return n;
    for (let i = 2; ; i++) {
      const n = (t === 'OUT' ? 'y' : 'in') + i;
      if (!have.has(n)) return n;
    }
  }

  /* ---------- adding / removing ---------- */
  function addPart(t) {
    const kind = t === 'CLK' ? 'IN' : t;
    // place it in the visible part of the canvas, a little lower each time
    const n = parts.length;
    const x = snap(
      stage.scrollLeft + (kind === 'IN' ? 40 : kind === 'OUT' ? 520 : 200 + (n % 4) * 30),
    );
    const y = snap(stage.scrollTop + 40 + ((n * 50) % 360));
    const p = { id: nextId++, t: kind, x, y, v: 0, q: 0 };
    if (kind === 'IN' || kind === 'OUT') p.name = freshName(t);
    parts.push(p);
    sel = { kind: 'part', id: p.id };
    changed();
  }
  function del() {
    if (!sel) return;
    if (sel.kind === 'wire') wires = wires.filter((w) => w.id !== sel.id);
    else {
      parts = parts.filter((p) => p.id !== sel.id);
      wires = wires.filter((w) => w.from !== sel.id && w.to !== sel.id);
    }
    sel = null;
    changed();
  }
  function connect(a, b) {
    // a, b: {id, pin} where pin -1 is the output
    if (a.pin >= 0 && b.pin < 0) [a, b] = [b, a];
    if (!(a.pin < 0 && b.pin >= 0) || a.id === b.id) return false;
    // an input pin can have only one driver: the new wire replaces the old one
    wires = wires.filter((w) => !(w.to === b.id && w.pin === b.pin));
    wires.push({ id: nextId++, from: a.id, to: b.id, pin: b.pin });
    return true;
  }
  const byId = (id) => parts.find((p) => p.id === id);
  const driver = (id, pin) => wires.find((w) => w.to === id && w.pin === pin);

  /* ---------- simulation (inputs flip on click, Clock tick updates flip-flops) ---------- */
  function evaluate() {
    vals = {};
    parts.forEach((p) => (vals[p.id] = p.t === 'IN' ? p.v : p.t === 'DFF' ? p.q : 0));
    const inp = (p, i) => {
      const w = driver(p.id, i);
      return w ? vals[w.from] || 0 : 0;
    };
    for (let k = 0; k < 60; k++) {
      let moved = false;
      parts.forEach((p) => {
        const T = TYPES[p.t];
        let v;
        if (p.t === 'IN' || p.t === 'DFF' || p.t === 'OUT') return;
        if (p.t === 'NOT') v = 1 - inp(p, 0);
        else if (p.t === 'MUX') v = inp(p, 2) ? inp(p, 1) : inp(p, 0);
        else {
          const a = inp(p, 0),
            b = inp(p, 1);
          v = T.op === '&' ? a & b : T.op === '|' ? a | b : a ^ b;
          if (T.inv) v = 1 - v;
        }
        if (vals[p.id] !== v) {
          vals[p.id] = v;
          moved = true;
        }
      });
      if (!moved) break;
    }
    parts.forEach((p) => {
      if (p.t === 'OUT') vals[p.id] = inp(p, 0);
    });
  }
  function tick() {
    const next = {};
    parts.forEach((p) => {
      if (p.t === 'DFF') {
        const w = driver(p.id, 0);
        next[p.id] = w ? vals[w.from] || 0 : 0;
      }
    });
    parts.forEach((p) => {
      if (p.t === 'DFF') p.q = next[p.id];
    });
    evaluate();
    render();
  }

  /* ---------- drawing ---------- */
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function body(p, g) {
    const B = { class: 'body' };
    const line = (x1, y1, x2, y2) => el('path', { class: 'stub', d: `M${x1} ${y1}H${x2}` }, g);
    const bubble = (cx, cy) => el('circle', { class: 'body', cx, cy, r: 4 }, g);
    const G = geom(p);
    // input and output stubs first, so the body covers their inner ends
    G.ins.forEach(([x, y]) => line(x, y, p.t === 'OUT' ? 0 : 14));
    if (G.out) line(G.out[0] - 12, G.out[1], G.out[0], G.out[1]);
    switch (p.t) {
      case 'AND':
        el('path', { ...B, d: 'M8 0H32A20 20 0 0 1 32 40H8Z' }, g);
        break;
      case 'NAND':
        el('path', { ...B, d: 'M8 0H28A20 20 0 0 1 28 40H8Z' }, g);
        bubble(52, 20);
        break;
      case 'OR':
        el('path', { ...B, d: 'M6 0Q30 0 52 20Q30 40 6 40Q16 20 6 0Z' }, g);
        break;
      case 'NOR':
        el('path', { ...B, d: 'M6 0Q28 0 47 20Q28 40 6 40Q16 20 6 0Z' }, g);
        bubble(51, 20);
        break;
      case 'XOR':
        el('path', { ...B, d: 'M12 0Q34 0 52 20Q34 40 12 40Q22 20 12 0Z' }, g);
        el('path', { class: 'body nofill', d: 'M5 0Q15 20 5 40' }, g);
        break;
      case 'NOT':
        el('path', { ...B, d: 'M8 0L40 15L8 30Z' }, g);
        bubble(44, 15);
        break;
      case 'MUX':
        el('path', { ...B, d: 'M8 0L42 12V58L8 70Z' }, g);
        [
          ['0', 19],
          ['1', 39],
          ['s', 59],
        ].forEach(([t, y]) => (el('text', { x: 12, y, class: 'pl' }, g).textContent = t));
        break;
      case 'DFF':
        el('rect', { ...B, x: 8, y: 0, width: 44, height: 50, rx: 3 }, g);
        el('path', { class: 'body nofill', d: 'M8 29L16 35L8 41' }, g);
        el('text', { x: 12, y: 19, class: 'pl' }, g).textContent = 'D';
        el('text', { x: 40, y: 19, class: 'pl' }, g).textContent = 'Q';
        el('text', { x: 30, y: 46, class: 'pl', 'text-anchor': 'middle' }, g).textContent = p.q
          ? '1'
          : '0';
        break;
      case 'IN': {
        const w = G.w - 12;
        el('rect', { ...B, x: 0, y: 0, width: w, height: 30, rx: 15 }, g);
        el('text', { x: 12, y: 20, class: 'nm' }, g).textContent = p.name;
        const t = el('g', { class: 'tog' + (p.v ? ' on' : ''), 'data-toggle': p.id }, g);
        el('rect', { x: w - 26, y: 5, width: 20, height: 20, rx: 4 }, t);
        el('text', { x: w - 16, y: 20, 'text-anchor': 'middle' }, t).textContent = p.v ? '1' : '0';
        break;
      }
      case 'OUT': {
        const on = vals[p.id] ? ' on' : '';
        el('path', { class: 'body' + on, d: `M0 0H${G.w - 15}L${G.w} 15L${G.w - 15} 30H0Z` }, g);
        el('text', { x: 12, y: 20, class: 'nm' }, g).textContent = p.name;
        break;
      }
    }
  }
  function route(a, b, pa, pb) {
    const [x1, y1] = a,
      [x2, y2] = b;
    if (x2 >= x1 + 20) {
      const mid = snap((x1 + x2) / 2);
      return `M${x1} ${y1}H${mid}V${y2}H${x2}`;
    }
    // wire goes backwards (feedback): run underneath both parts
    const low = Math.max(pa.y + geom(pa).h, pb.y + geom(pb).h) + 20;
    return `M${x1} ${y1}H${x1 + 15}V${low}H${x2 - 15}V${y2}H${x2}`;
  }
  function render() {
    svg.textContent = '';
    const gw = el('g', {}, svg);
    wires.forEach((w) => {
      const a = byId(w.from),
        b = byId(w.to);
      if (!a || !b) return;
      const d = route(pinXY(a, -1), pinXY(b, w.pin), a, b);
      const g = el('g', { class: 'wire', 'data-wire': w.id }, gw);
      el('path', { class: 'hit', d }, g);
      el(
        'path',
        {
          class:
            'line' +
            (vals[w.from] ? ' on' : '') +
            (sel && sel.kind === 'wire' && sel.id === w.id ? ' sel' : ''),
          d,
        },
        g,
      );
    });
    parts.forEach((p) => {
      const G = geom(p);
      const g = el(
        'g',
        {
          class: 'part' + (sel && sel.kind === 'part' && sel.id === p.id ? ' sel' : ''),
          transform: `translate(${p.x} ${p.y})`,
          'data-part': p.id,
        },
        svg,
      );
      el('rect', { class: 'halo', x: -6, y: -6, width: G.w + 12, height: G.h + 12, rx: 6 }, g);
      body(p, g);
      const pin = (x, y, i) => {
        const on =
          i < 0
            ? vals[p.id]
            : (() => {
                const w = driver(p.id, i);
                return w && vals[w.from];
              })();
        const isPend = pending && pending.id === p.id && pending.pin === i;
        const c = el('g', { class: 'pin', 'data-pid': p.id, 'data-pin': i }, g);
        el('circle', { class: 'phit', cx: x, cy: y, r: 11 }, c);
        el(
          'circle',
          { class: 'pdot' + (on ? ' on' : '') + (isPend ? ' pend' : ''), cx: x, cy: y, r: 4 },
          c,
        );
      };
      G.ins.forEach(([x, y], i) => pin(x, y, i));
      if (G.out) pin(G.out[0], G.out[1], -1);
    });
    $('dEmpty').hidden = parts.length > 0;
    // side controls for the selected part
    const sp = sel && sel.kind === 'part' ? byId(sel.id) : null;
    $('dDel').disabled = !sel;
    const named = sp && (sp.t === 'IN' || sp.t === 'OUT');
    $('dNameWrap').hidden = !named;
    if (named && document.activeElement !== $('dName')) $('dName').value = sp.name;
    $('dTick').hidden = !parts.some((p) => p.t === 'DFF');
  }

  /* ---------- Verilog generation ---------- */
  function generate() {
    const warn = [];
    const used = new Set(KW);
    const uniq = (base) => {
      let n = base,
        i = 2;
      while (used.has(n)) n = base + '_' + i++;
      used.add(n);
      return n;
    };
    const byPos = (a, b) => a.y - b.y || a.x - b.x;
    const order = (a, b) => a.x - b.x || a.y - b.y;
    const ins = parts.filter((p) => p.t === 'IN').sort(byPos);
    const outs = parts.filter((p) => p.t === 'OUT').sort(byPos);
    const logic = parts.filter((p) => TYPES[p.t].out).sort(order);
    const net = {};
    const modName = uniq(clean($('dMod').value) || 'my_circuit');

    ins.forEach((p) => {
      const n = uniq(clean(p.name) || 'in');
      if (n !== p.name) warn.push(`input "${p.name}" is named ${n} in the code`);
      net[p.id] = n;
    });
    const outName = {};
    outs.forEach((p) => {
      const n = uniq(clean(p.name) || 'out');
      if (n !== p.name) warn.push(`output "${p.name}" is named ${n} in the code`);
      outName[p.id] = n;
    });
    // a gate that drives an output takes the output's name, so we get "assign y = a & b;"
    const viaOut = new Set();
    logic.forEach((p) => {
      const o = outs.find((q) => {
        const w = driver(q.id, 0);
        return w && w.from === p.id;
      });
      if (o && !Object.values(net).includes(outName[o.id])) {
        net[p.id] = outName[o.id];
        viaOut.add(o.id);
      }
    });
    let gi = 0,
      fi = 0;
    logic.forEach((p) => {
      if (!net[p.id]) net[p.id] = uniq(p.t === 'DFF' ? 'q' + ++fi : 'n' + ++gi);
    });

    const label = (p) => (p.t === 'DFF' ? 'flip-flop ' : p.t + ' gate ') + net[p.id];
    const src = (p, i, what) => {
      const w = driver(p.id, i);
      if (w && net[w.from]) return net[w.from];
      warn.push(`${label(p)}: ${what} is not connected, using 0`);
      return "1'b0";
    };
    const PIN = ['a', 'b'];

    // clock: a DFF with no clock wire uses an input called clk
    let needClk = false;
    const clkOf = (p) => {
      const w = driver(p.id, 1);
      if (w && net[w.from]) return net[w.from];
      needClk = true;
      return 'clk';
    };

    const body = [];
    logic.forEach((p) => {
      const n = net[p.id];
      const T = TYPES[p.t];
      if (p.t === 'DFF') return;
      let e;
      if (p.t === 'NOT') e = `~${src(p, 0, 'input')}`;
      else if (p.t === 'MUX')
        e = `${src(p, 2, 'select s')} ? ${src(p, 1, 'input 1')} : ${src(p, 0, 'input 0')}`;
      else {
        e = `${src(p, 0, 'input ' + PIN[0])} ${T.op} ${src(p, 1, 'input ' + PIN[1])}`;
        if (T.inv) e = `~(${e})`;
      }
      body.push(`  assign ${n} = ${e};`);
    });
    const ff = [];
    logic.forEach((p) => {
      if (p.t !== 'DFF') return;
      const clk = clkOf(p);
      ff.push(`  always_ff @(posedge ${clk}) ${net[p.id]} <= ${src(p, 0, 'input D')};`);
    });
    const tail = [];
    outs.forEach((p) => {
      if (viaOut.has(p.id)) return;
      const w = driver(p.id, 0);
      if (w && net[w.from]) tail.push(`  assign ${outName[p.id]} = ${net[w.from]};`);
      else {
        warn.push(`output ${outName[p.id]} is not connected, using 0`);
        tail.push(`  assign ${outName[p.id]} = 1'b0;`);
      }
    });
    if (needClk) {
      if (Object.values(net).includes('clk') && ins.some((p) => net[p.id] === 'clk'))
        warn.push('a flip-flop clock is not wired, using input clk');
      else {
        warn.push('a flip-flop clock is not wired, so an input clk was added');
        used.add('clk');
      }
    }
    // a loop through gates only (no flip-flop) is not a proper circuit
    const loop = findLoop();
    if (loop) warn.push(`loop with no flip-flop through ${loop.map((p) => net[p.id]).join(' → ')}`);

    const ports = [];
    if (needClk && !ins.some((p) => net[p.id] === 'clk')) ports.push('  input  logic clk');
    ins.forEach((p) => ports.push(`  input  logic ${net[p.id]}`));
    outs.forEach((p) => ports.push(`  output logic ${outName[p.id]}`));
    const internal = logic.map((p) => net[p.id]).filter((n) => !Object.values(outName).includes(n));

    const L = [];
    L.push('// Generated by Gate Lab from your drawing');
    warn.forEach((w) => L.push('// warning: ' + w));
    L.push(`module ${modName} (`);
    L.push(ports.join(',\n'));
    L.push(');');
    if (internal.length) L.push('', `  logic ${internal.join(', ')};`);
    if (body.length) L.push('', ...body);
    if (ff.length) L.push('', ...ff);
    if (tail.length) L.push('', ...tail);
    L.push('endmodule', '');
    return { code: L.join('\n').replace('(\n\n)', '()'), warn };
  }
  function findLoop() {
    const comb = (p) => p && TYPES[p.t].out && p.t !== 'DFF' && p.t !== 'IN';
    const state = {};
    let found = null;
    const stack = [];
    const visit = (p) => {
      if (found) return;
      state[p.id] = 1;
      stack.push(p);
      TYPES[p.t].ins.forEach((_, i) => {
        const w = driver(p.id, i);
        const q = w && byId(w.from);
        if (!comb(q) || found) return;
        if (state[q.id] === 1) found = stack.slice(stack.indexOf(q)).reverse();
        else if (!state[q.id]) visit(q);
      });
      stack.pop();
      state[p.id] = 2;
    };
    parts.filter(comb).forEach((p) => !state[p.id] && visit(p));
    return found;
  }

  /* ---------- code view ---------- */
  const escH = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const KWH = /^(module|endmodule|input|output|assign|always_ff|posedge)$/;
  function highlight(code) {
    return code
      .split('\n')
      .map((line) => {
        const ci = line.indexOf('//');
        const head = ci >= 0 ? line.slice(0, ci) : line;
        const tail = ci >= 0 ? `<span class="c">${escH(line.slice(ci))}</span>` : '';
        return (
          escH(head).replace(/\b[A-Za-z_]\w*\b|\b\d+'b[01]+\b/g, (w) =>
            KWH.test(w)
              ? `<span class="k">${w}</span>`
              : w === 'logic'
                ? `<span class="t">${w}</span>`
                : /'b/.test(w)
                  ? `<span class="n">${w}</span>`
                  : w,
          ) + tail
        );
      })
      .join('\n');
  }
  let last = '';
  function changed() {
    evaluate();
    render();
    const { code, warn } = generate();
    last = code;
    $('dCode').innerHTML = highlight(code);
    $('dWarn').textContent = warn.length
      ? warn.length === 1
        ? '1 warning, see the comments'
        : `${warn.length} warnings, see the comments`
      : 'No warnings';
    $('dWarn').classList.toggle('warn', warn.length > 0);
    save();
  }
  function save() {
    try {
      localStorage.setItem(
        'gatelab.draw',
        JSON.stringify({ parts, wires, nextId, mod: $('dMod').value }),
      );
    } catch (e) {}
  }

  /* ---------- pointer input (mouse, pen and touch) ---------- */
  function toSvg(e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  const pinOf = (t) => {
    const g = t && t.closest && t.closest('.pin');
    return g ? { id: +g.dataset.pid, pin: +g.dataset.pin } : null;
  };
  // stop the page from scrolling when a finger starts on a part or a pin
  svg.addEventListener(
    'touchstart',
    (e) => {
      if (e.target.closest('.part')) e.preventDefault();
    },
    { passive: false },
  );
  svg.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const t = e.target;
    const at = toSvg(e);
    const pin = pinOf(t);
    const tog = t.closest('[data-toggle]');
    const partG = t.closest('[data-part]');
    const wireG = t.closest('[data-wire]');
    if (pin) {
      e.preventDefault();
      if (pending && (pending.id !== pin.id || pending.pin !== pin.pin)) {
        connect(pending, pin);
        pending = null;
        changed();
        return;
      }
      drag = { mode: 'wire', from: pin, sx: at.x, sy: at.y, moved: false };
      return;
    }
    pending = null;
    if (tog) {
      e.preventDefault();
      const p = byId(+tog.dataset.toggle);
      p.v = p.v ? 0 : 1;
      evaluate();
      render();
      return;
    }
    if (partG) {
      e.preventDefault();
      const p = byId(+partG.dataset.part);
      sel = { kind: 'part', id: p.id };
      drag = { mode: 'move', p, dx: at.x - p.x, dy: at.y - p.y, moved: false };
      render();
      return;
    }
    if (wireG) {
      sel = { kind: 'wire', id: +wireG.dataset.wire };
      render();
      return;
    }
    sel = null;
    render();
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const at = toSvg(e);
    if (drag.mode === 'move') {
      const x = Math.max(0, snap(at.x - drag.dx)),
        y = Math.max(0, snap(at.y - drag.dy));
      if (x !== drag.p.x || y !== drag.p.y) {
        drag.p.x = x;
        drag.p.y = y;
        drag.moved = true;
        render();
      }
    } else {
      if (Math.hypot(at.x - drag.sx, at.y - drag.sy) > 4) drag.moved = true;
      let tmp = svg.querySelector('.tmpwire');
      if (!tmp) tmp = el('path', { class: 'tmpwire' }, svg);
      const p = byId(drag.from.id);
      const [x1, y1] = pinXY(p, drag.from.pin);
      tmp.setAttribute('d', `M${x1} ${y1}L${at.x} ${at.y}`);
    }
  });
  window.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.mode === 'move') {
      if (d.moved) changed();
      return;
    }
    const tmp = svg.querySelector('.tmpwire');
    if (tmp) tmp.remove();
    const target = pinOf(document.elementFromPoint(e.clientX, e.clientY));
    if (target && (target.id !== d.from.id || target.pin !== d.from.pin)) {
      connect(d.from, target);
      changed();
    } else if (!d.moved) {
      // a tap on a pin: remember it and wait for a tap on the second pin
      pending = d.from;
      render();
    } else render();
  });
  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) {
      e.preventDefault();
      del();
    }
    if (e.key === 'Escape' && (pending || sel)) {
      pending = sel = null;
      render();
    }
  });

  /* ---------- buttons ---------- */
  document
    .querySelectorAll('[data-add]')
    .forEach((b) => (b.onclick = () => addPart(b.dataset.add)));
  $('dDel').onclick = del;
  $('dClear').onclick = () => {
    $('dEx').value = '';
    loadExample('');
  };
  $('dEx').onchange = () => loadExample($('dEx').value);
  $('dTick').onclick = tick;
  $('dName').addEventListener('input', () => {
    const p = sel && byId(sel.id);
    if (!p) return;
    p.name = $('dName').value.replace(/\s/g, '_');
    changed();
  });
  $('dMod').addEventListener('input', changed);
  $('dCopy').onclick = () => {
    const done = () => {
      $('dCopy').textContent = 'Copied';
      setTimeout(() => ($('dCopy').textContent = 'Copy'), 1200);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(last).then(done, () => {});
  };
  /* ---------- switch between "Code → Gates" and "Gates → Code" ---------- */
  function setMode(m) {
    document.body.classList.toggle('mode-draw', m === 'draw');
    document.body.classList.toggle('mode-code', m !== 'draw');
    $('mCode').setAttribute('aria-pressed', m !== 'draw');
    $('mDraw').setAttribute('aria-pressed', m === 'draw');
    try {
      localStorage.setItem('gatelab.mode', m);
    } catch (e) {}
  }
  $('mCode').onclick = () => setMode('code');
  $('mDraw').onclick = () => setMode('draw');
  let mode0 = 'code';
  try {
    mode0 = localStorage.getItem('gatelab.mode') || 'code';
  } catch (e) {}
  setMode(mode0);

  $('dSend').onclick = () => {
    // switch to Code → Gates and hand the code to the editor; its Synthesize turns it back into gates
    setMode('code');
    const code = $('code');
    $('ex').value = '';
    code.value = last;
    code.dispatchEvent(new Event('input'));
    $('run').click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ---------- start ---------- */
  let restored = false;
  try {
    const s = JSON.parse(localStorage.getItem('gatelab.draw') || 'null');
    if (s && Array.isArray(s.parts) && s.parts.length) {
      parts = s.parts;
      wires = s.wires || [];
      nextId = s.nextId || 1;
      $('dMod').value = s.mod || 'my_circuit';
      restored = true;
    }
  } catch (e) {}
  if (restored) changed();
  else {
    $('dEx').value = 'half';
    loadExample('half');
  }
}
