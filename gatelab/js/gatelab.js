/* Gate Lab: SystemVerilog editor, synthesis (Yosys or Light engine), schematic, simulator */

{
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const EX = [
    [
      '2:1 multiplexer',
      `// 2:1 multiplexer: y = s ? b : a
module mux2 (
  input  logic a, b,   // data inputs
  input  logic s,      // select
  output logic y
);
  assign y = s ? b : a;
endmodule
`,
    ],
    [
      '4:1 multiplexer (case)',
      `// 4:1 multiplexer written with always_comb + case
module mux4 (
  input  logic [3:0] d,
  input  logic [1:0] sel,
  output logic       y
);
  always_comb begin
    case (sel)
      2'd0:    y = d[0];
      2'd1:    y = d[1];
      2'd2:    y = d[2];
      default: y = d[3];
    endcase
  end
endmodule
`,
    ],
    [
      'Full adder',
      `// 1-bit full adder
module full_adder (
  input  logic a, b, cin,
  output logic s, cout
);
  assign s    = a ^ b ^ cin;
  assign cout = (a & b) | (cin & (a ^ b));
endmodule
`,
    ],
    [
      '4-bit ripple-carry adder',
      `// 4-bit ripple-carry adder built from full adders.
// Gates view flattens the hierarchy; Blocks view keeps each full_adder as a box.
module full_adder (
  input  logic a, b, cin,
  output logic s, cout
);
  assign s    = a ^ b ^ cin;
  assign cout = (a & b) | (cin & (a ^ b));
endmodule

module adder4 (
  input  logic [3:0] a, b,
  input  logic       cin,
  output logic [3:0] sum,
  output logic       cout
);
  logic [4:0] c;
  assign c[0] = cin;

  full_adder fa0 (.a(a[0]), .b(b[0]), .cin(c[0]), .s(sum[0]), .cout(c[1]));
  full_adder fa1 (.a(a[1]), .b(b[1]), .cin(c[1]), .s(sum[1]), .cout(c[2]));
  full_adder fa2 (.a(a[2]), .b(b[2]), .cin(c[2]), .s(sum[2]), .cout(c[3]));
  full_adder fa3 (.a(a[3]), .b(b[3]), .cin(c[3]), .s(sum[3]), .cout(c[4]));

  assign cout = c[4];
endmodule
`,
    ],
    [
      '2-to-4 decoder',
      `// 2-to-4 decoder with enable
module decoder2to4 (
  input  logic [1:0] a,
  input  logic       en,
  output logic [3:0] y
);
  always_comb begin
    y = 4'b0000;          // default first: no latch
    if (en) y[a] = 1'b1;
  end
endmodule
`,
    ],
    [
      'Priority encoder (casez)',
      `// 4-input priority encoder: highest request wins
module prio_enc (
  input  logic [3:0] req,
  output logic [1:0] idx,
  output logic       valid
);
  always_comb begin
    valid = 1'b1;
    casez (req)
      4'b1???: idx = 2'd3;
      4'b01??: idx = 2'd2;
      4'b001?: idx = 2'd1;
      4'b0001: idx = 2'd0;
      default: begin idx = 2'd0; valid = 1'b0; end
    endcase
  end
endmodule
`,
    ],
    [
      '4-bit ALU',
      `// Tiny ALU: add, subtract, AND, OR, with a zero flag
module alu4 (
  input  logic [3:0] a, b,
  input  logic [1:0] op,
  output logic [3:0] y,
  output logic       zero
);
  always_comb begin
    case (op)
      2'b00:   y = a + b;
      2'b01:   y = a - b;
      2'b10:   y = a & b;
      default: y = a | b;
    endcase
  end
  assign zero = (y == 4'd0);
endmodule
`,
    ],
    [
      'D flip-flop, async reset',
      `// D flip-flop with active-low asynchronous reset
module dff_r (
  input  logic clk, rst_n, d,
  output logic q
);
  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n) q <= 1'b0;
    else        q <= d;
endmodule
`,
    ],
    [
      '4-bit counter',
      `// 4-bit up counter with enable and async reset
module counter4 (
  input  logic       clk, rst_n, en,
  output logic [3:0] q
);
  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n)  q <= 4'd0;
    else if (en) q <= q + 4'd1;
endmodule
`,
    ],
    [
      'FSM: detect 101',
      `// Moore FSM: found = 1 after the input sequence 1, 0, 1
module detect101 (
  input  logic clk, rst_n, x,
  output logic found
);
  typedef enum logic [1:0] {IDLE, GOT1, GOT10, FOUND} state_t;
  state_t state, next;

  // state register
  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n) state <= IDLE;
    else        state <= next;

  // next-state logic
  always_comb begin
    next = state;
    case (state)
      IDLE:  if (x)  next = GOT1;
      GOT1:  if (!x) next = GOT10;
      GOT10: next = x ? FOUND : IDLE;
      FOUND: next = x ? GOT1  : GOT10;
    endcase
  end

  // Moore output: depends on the state only
  assign found = (state == FOUND);
endmodule
`,
    ],
    [
      'Mistake: latch',
      `// Common mistake: y is not assigned when en = 0,
// so the hardware would need a latch to remember it.
// Fix: add "else y = 1'b0;" or a default at the top.
module oops (
  input  logic a, en,
  output logic y
);
  always_comb begin
    if (en) y = a;
  end
endmodule
`,
    ],
  ];

  /* ---------- state ---------- */
  const S = {
    engine: 'lite',
    yosys: null,
    yosysState: 'loading',
    view: 'gates',
    gates: 'std',
    running: false,
    again: false,
    net: null,
    sim: null,
    userPickedEngine: false,
  };
  const code = $('code'),
    hl = $('hl'),
    lines = $('lines');
  EX.forEach((e, i) => {
    const o = document.createElement('option');
    o.value = i;
    o.textContent = e[0];
    $('ex').appendChild(o);
  });
  let saved = null;
  try {
    saved = localStorage.getItem('gatelab.src');
  } catch (e) {}
  code.value = '';
  $('ex').value = '';

  /* ---------- editor ---------- */
  const KW =
    /^(module|endmodule|input|output|inout|assign|always|always_comb|always_ff|always_latch|posedge|negedge|or|if|else|case|casez|casex|endcase|default|begin|end|parameter|localparam|typedef|enum|unique|priority|for|generate|endgenerate|genvar|initial|function|endfunction|return|struct|packed|interface|endinterface|modport|package|endpackage|import)$/;
  const TY = /^(logic|wire|reg|bit|int|integer|signed|unsigned|byte|shortint|longint)$/;
  let errLines = new Set();
  function highlight() {
    const src = code.value;
    let out = '',
      inC = false;
    src.split('\n').forEach((ln, i) => {
      let h = '',
        j = 0;
      while (j < ln.length) {
        if (inC) {
          const e = ln.indexOf('*/', j);
          const k = e < 0 ? ln.length : e + 2;
          h += `<span class="c">${esc(ln.slice(j, k))}</span>`;
          j = k;
          if (e >= 0) inC = false;
          continue;
        }
        const r = ln.slice(j);
        let m;
        if (r.startsWith('//')) {
          h += `<span class="c">${esc(r)}</span>`;
          break;
        }
        if (r.startsWith('/*')) {
          inC = true;
          continue;
        }
        if ((m = /^"[^"]*"?/.exec(r))) {
          h += `<span class="s">${esc(m[0])}</span>`;
          j += m[0].length;
          continue;
        }
        if ((m = /^(\d+\s*)?'[sS]?[bBoOdDhH][0-9a-fA-FxXzZ?_]+|^'[01xXzZ]|^\d[\d_]*/.exec(r))) {
          h += `<span class="n">${esc(m[0])}</span>`;
          j += m[0].length;
          continue;
        }
        if ((m = /^[$A-Za-z_][\w$]*/.exec(r))) {
          const w = m[0];
          h += KW.test(w)
            ? `<span class="k">${w}</span>`
            : TY.test(w)
              ? `<span class="t">${w}</span>`
              : w[0] === '$'
                ? `<span class="f">${esc(w)}</span>`
                : esc(w);
          j += w.length;
          continue;
        }
        h += esc(ln[j]);
        j++;
      }
      out += errLines.has(i + 1) ? `<span class="el">${h || ' '}</span>\n` : h + '\n';
    });
    hl.innerHTML = out + ' ';
    const n = src.split('\n').length;
    let g = '';
    for (let i = 1; i <= n; i++) g += `<div${errLines.has(i) ? ' class="err"' : ''}>${i}</div>`;
    lines.innerHTML = g;
    syncScroll();
  }
  function syncScroll() {
    hl.scrollTop = code.scrollTop;
    hl.scrollLeft = code.scrollLeft;
    lines.scrollTop = code.scrollTop;
  }
  code.addEventListener('scroll', syncScroll);
  let autoT = null;
  code.addEventListener('input', () => {
    errLines = new Set();
    highlight();
    try {
      localStorage.setItem('gatelab.src', code.value);
    } catch (e) {}
    if ($('auto').checked) {
      clearTimeout(autoT);
      autoT = setTimeout(synth, 350);
    }
  });
  code.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      synth();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const a = code.selectionStart,
        b = code.selectionEnd;
      code.setRangeText('  ', a, b, 'end');
      code.dispatchEvent(new Event('input'));
    }
  });
  const showCursor = () => {
    const ln = code.value.slice(0, code.selectionStart).split('\n').length;
    $('cursor').textContent = `line ${ln}`;
  };
  code.addEventListener('keyup', showCursor);
  code.addEventListener('click', showCursor);
  function gotoLine(n) {
    const ls = code.value.split('\n');
    let pos = 0;
    for (let i = 0; i < n - 1 && i < ls.length; i++) pos += ls[i].length + 1;
    code.focus();
    code.setSelectionRange(pos, pos + (ls[n - 1] || '').length);
    code.scrollTop = Math.max(0, (n - 4) * 22);
    syncScroll();
    showCursor();
  }
  $('ex').addEventListener('change', () => {
    code.value = $('ex').value === '' ? '' : EX[$('ex').value][1];
    errLines = new Set();
    highlight();
    try {
      localStorage.setItem('gatelab.src', code.value);
    } catch (e) {}
    synth();
  });

  /* ---------- toolbar ---------- */
  function setPressed(a, b, on) {
    $(a).setAttribute('aria-pressed', on);
    $(b).setAttribute('aria-pressed', !on);
  }
  $('vGates').onclick = () => {
    S.view = 'gates';
    setPressed('vGates', 'vRtl', true);
    synth();
  };
  $('vRtl').onclick = () => {
    S.view = 'rtl';
    setPressed('vGates', 'vRtl', false);
    synth();
  };
  $('gs').onchange = () => {
    S.gates = $('gs').value;
    synth();
  };
  $('run').onclick = () => synth();
  $('engYosys').onclick = () => {
    if (S.yosysState !== 'ready') return;
    S.engine = 'yosys';
    S.userPickedEngine = true;
    setPressed('engYosys', 'engLite', true);
    synth();
  };
  $('engLite').onclick = () => {
    S.engine = 'lite';
    S.userPickedEngine = true;
    setPressed('engYosys', 'engLite', false);
    synth();
  };

  /* ---------- Yosys loader (WebAssembly) ---------- */
  const CDN = 'https://cdn.jsdelivr.net/npm/@yowasp/yosys@0.70.1258/gen/';
  const LOCAL = {
    'yosys.core.wasm': ['yosys/core.wasm.gz.0.wasm', 'yosys/core.wasm.gz.1.wasm'],
    'yosys-resources.0.tar': ['yosys/resources.tar.gz.wasm'],
    'yosys.core2.wasm': ['yosys/core2.wasm.gz.wasm'],
    'yosys.core3.wasm': ['yosys/core3.wasm.gz.wasm'],
    'yosys.core4.wasm': ['yosys/core4.wasm.gz.wasm'],
  };
  const realFetch = window.fetch.bind(window);
  function localResponse(name) {
    const parts = LOCAL[name];
    let i = 0,
      reader = null;
    const first = realFetch(parts[0]);
    return first.then((r0) => {
      if (!r0.ok) throw new Error('missing ' + parts[0]);
      reader = r0.body.getReader();
      const joined = new ReadableStream({
        async pull(ctl) {
          for (;;) {
            const { done, value } = await reader.read();
            if (!done) {
              ctl.enqueue(value);
              return;
            }
            if (++i >= parts.length) {
              ctl.close();
              return;
            }
            const r = await realFetch(parts[i]);
            if (!r.ok) {
              ctl.error(new Error('missing ' + parts[i]));
              return;
            }
            reader = r.body.getReader();
          }
        },
      });
      const body = joined.pipeThrough(new DecompressionStream('gzip'));
      return new Response(body, {
        headers: {
          'content-type': name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream',
        },
      });
    });
  }
  window.fetch = function (input, init) {
    const url = String(input && input.url ? input.url : input);
    const name = url.split('?')[0].split('/').pop();
    if (LOCAL[name] && /yosys/.test(url) && /^https?:/.test(document.baseURI))
      return localResponse(name).catch(() => realFetch(CDN + name, init));
    return realFetch(input, init);
  };
  function engNote(t) {
    $('engNote').textContent = t;
  }
  async function loadYosys() {
    let mod = null;
    for (const src of /^https?:/.test(document.baseURI)
      ? [new URL('yosys/bundle.js', document.baseURI).href, CDN + 'bundle.js']
      : [CDN + 'bundle.js']) {
      try {
        mod = await import(src);
        break;
      } catch (e) {
        console.warn('yosys import failed', src, e);
      }
    }
    if (!mod) throw new Error('could not load the Yosys module');
    let last = 0;
    const prog = ({ totalLength, doneLength }) => {
      const p = Math.min(100, Math.round((100 * doneLength) / totalLength));
      if (p !== last) {
        last = p;
        $('engBar').firstElementChild.style.width = p + '%';
        engNote(`Loading Yosys (WebAssembly)… ${p}%`);
      }
    };
    await mod.runYosys(['-V'], {}, { stdout: () => {}, stderr: () => {}, fetchProgress: prog });
    return mod;
  }
  loadYosys()
    .then((mod) => {
      S.yosys = mod;
      S.yosysState = 'ready';
      $('engYosys').disabled = false;
      $('engBar').hidden = true;
      engNote(`Yosys ${mod.version || ''} ready`);
      if (!S.userPickedEngine) {
        S.engine = 'yosys';
        setPressed('engYosys', 'engLite', true);
        if (S.rendererReady) synth();
      }
    })
    .catch((e) => {
      console.warn(e);
      S.yosysState = 'failed';
      $('engBar').hidden = true;
      engNote('Yosys could not load here, using the Light engine');
    });

  /* ---------- synthesis ---------- */
  const GSET = { std: 'AND,OR,XOR,MUX', aon: 'AND,OR', nand: 'NAND' };
  const ANSI = /\x1b\[[0-9;]*m/g;
  function yosysScript() {
    const head = 'read_verilog -sv design.sv; hierarchy -check -auto-top; proc;';
    if (S.view === 'rtl')
      return head + ' opt -nodffe -nosdff; opt_clean -purge; stat; write_json out.json';
    return (
      head +
      ` flatten; opt -nodffe -nosdff; techmap; opt -nodffe -nosdff -fast; abc -g ${GSET[S.gates]}; opt_clean -purge; stat; write_json out.json`
    );
  }
  async function runYosys(src) {
    let log = '';
    const dec = new TextDecoder();
    const sink = (b) => {
      if (b) log += dec.decode(b, { stream: true });
    };
    let files = null,
      failed = false;
    try {
      files = await S.yosys.runYosys(
        ['-p', yosysScript()],
        { 'design.sv': src },
        { stdout: sink, stderr: sink },
      );
    } catch (e) {
      if ((e && e.files !== undefined) || e.code !== undefined) failed = true;
      else throw e;
    }
    log = log.replace(ANSI, '');
    const msgs = parseYosysLog(log, src);
    if (failed || !files || !files['out.json']) {
      if (!msgs.some((m) => m.kind === 'err'))
        msgs.unshift({ kind: 'err', text: 'Synthesis failed. See the full log below.' });
      return { json: null, msgs, log };
    }
    return { json: JSON.parse(files['out.json']), msgs, log };
  }
  const TOK = {
    TOK_ASSIGN: "'assign'",
    TOK_END: "'end'",
    TOK_ENDMODULE: "'endmodule'",
    TOK_ID: 'a name',
    TOK_CONSTVAL: 'a number',
    TOK_BEGIN: "'begin'",
    TOK_ALWAYS_FF: "'always_ff'",
    TOK_ALWAYS_COMB: "'always_comb'",
    TOK_ALWAYS: "'always'",
    TOK_INPUT: "'input'",
    TOK_OUTPUT: "'output'",
    TOK_LOGIC: "'logic'",
    TOK_ELSE: "'else'",
    TOK_IF: "'if'",
    TOK_ENDCASE: "'endcase'",
    TOK_CASE: "'case'",
    TOK_MODULE: "'module'",
    TOK_WIRE: "'wire'",
    TOK_REG: "'reg'",
  };
  function prevCodeLine(src, n) {
    const ls = src.split('\n');
    for (let i = n - 2; i >= 0; i--) if (ls[i].replace(/\/\/.*$/, '').trim()) return i + 1;
    return n;
  }
  function parseYosysLog(log, src) {
    const out = [];
    const seen = new Set();
    log.split('\n').forEach((l) => {
      const m = /^(?:(?:design\.sv):(\d+):\s*)?(ERROR|Warning):\s*(.*)$/.exec(l.trim());
      if (!m) return;
      let line = m[1] ? +m[1] : null,
        text = m[3].trim(),
        hint = '';
      const kind = m[2] === 'ERROR' ? 'err' : 'warn';
      const pl = /Parser error in line design\.sv:(\d+)/.exec(text);
      if (pl) line = +pl[1];
      text = text
        .replace(/TOK_[A-Z_]+/g, (t) => TOK[t] || t.replace('TOK_', '').toLowerCase())
        .replace(/\\(\w+)/g, '$1');
      let mm;
      if (
        /expecting ';'|unexpected .*expecting.*';'/.test(text) ||
        (/syntax error/.test(text) &&
          line > 1 &&
          /unexpected '(assign|always|always_ff|always_comb|logic|end|endmodule|input|output)'/.test(
            text,
          ))
      ) {
        const p = prevCodeLine(src, line);
        hint = `Probably a missing ';' at the end of line ${p}. Yosys only notices on the next line.`;
      } else if ((mm = /Latch inferred for signal `[^`]*?\.?(\w+)'/.exec(text))) {
        text = `Latch inferred for '${mm[1]}'.`;
        hint = `always_comb must give '${mm[1]}' a value on every path. Add a default assignment at the top of the block, or an else / default branch.`;
      } else if ((mm = /Identifier `(\w+)' is implicitly declared/.exec(text))) {
        text = `'${mm[1]}' is used but never declared.`;
        hint = 'Yosys guessed a 1-bit wire. Check the spelling or declare it with logic.';
      } else if (
        (mm = /Module `(\w+)' referenced in module `(\w+)'.*is not part of the design/.exec(text))
      ) {
        text = `Module '${mm[1]}' is used inside '${mm[2]}' but never defined.`;
      } else if (/is not part of the design|Can't find object/.test(text)) {
      } else if (/syntax error/.test(text))
        hint =
          'Check this line and the one above for a typo, a missing begin/end, or an unmatched parenthesis.';
      else if (/unsupported|not supported/i.test(text))
        hint = 'This SystemVerilog feature is not supported by the Yosys built-in parser.';
      const key = kind + line + text;
      if (seen.has(key)) return;
      seen.add(key);
      if (
        /^Warnings: \d+ unique/.test(text) ||
        (/Ignoring|Replacing existing blackbox/.test(text) && kind === 'warn')
      )
        return;
      out.push({ kind, line, text, hint });
    });
    return out;
  }
  function runLite(src) {
    try {
      const r = LiteSynth.synth(src, { gates: S.gates });
      const msgs = r.warnings.map((w) => ({
        kind: w.msg.startsWith('latch') ? 'warn' : 'warn',
        line: w.line || null,
        text: w.msg,
      }));
      if (S.view === 'rtl')
        msgs.unshift({ kind: 'note', text: 'Blocks view needs the Yosys engine. Showing gates.' });
      return {
        json: r.json,
        msgs,
        log: `Light engine: top module ${r.top}\nModules: ${r.modules.join(', ')}`,
      };
    } catch (e) {
      if (e instanceof LiteSynth.SynErr)
        return {
          json: null,
          msgs: [
            {
              kind: 'err',
              line: e.line,
              text: e.message,
              hint:
                /not supported by the light engine/.test(e.message) && S.yosysState !== 'failed'
                  ? 'Switch the engine to Yosys at the top right once it has loaded.'
                  : '',
            },
          ],
          log: '',
        };
      return {
        json: null,
        msgs: [{ kind: 'err', text: 'Light engine crashed: ' + e.message }],
        log: String(e.stack),
      };
    }
  }
  const HIST = [];
  let histCur = -1;
  function cellCounts(json) {
    const top =
      Object.values(json.modules).find(
        (m) => m.attributes && parseInt(m.attributes.top, 2) === 1,
      ) || Object.values(json.modules)[0];
    const c = {};
    for (const x of Object.values(top.cells || {})) {
      const t = x.type
        .replace(/^\$_?/, '')
        .replace(/_$/, '')
        .replace(/^paramod.*\\/, '')
        .toUpperCase();
      c[t] = (c[t] || 0) + 1;
    }
    return c;
  }
  function histAdd(src, json, eng, isGates) {
    const same = HIST.findIndex((h) => h.src === src && h.isGates === isGates);
    if (same >= 0) {
      histCur = same;
      renderHist();
      return;
    }
    const counts = cellCounts(json),
      prev = HIST.length ? HIST[HIST.length - 1].counts : null;
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    let diff = [];
    if (prev) {
      const ks = new Set([...Object.keys(prev), ...Object.keys(counts)]);
      ks.forEach((k) => {
        const d = (counts[k] || 0) - (prev[k] || 0);
        if (d) diff.push([k, d]);
      });
    }
    const d = new Date(),
      t = d.toTimeString().slice(0, 8);
    HIST.push({
      src,
      counts,
      total,
      diff,
      t,
      top: S.net ? S.net.top : '',
      isGates,
      n: HIST.length + 1,
    });
    if (HIST.length > 40) HIST.shift();
    histCur = HIST.length - 1;
    renderHist();
  }
  function renderHist() {
    $('histWrap').hidden = !HIST.length;
    $('hlist').innerHTML = HIST.map((h, i) => {
      const dd = !h.diff.length
        ? i === 0 || HIST[i - 1] === undefined
          ? 'first version'
          : 'same circuit'
        : h.diff
            .map(([k, v]) => (v > 0 ? `<i>+${v} ${esc(k)}</i>` : `<s>${v} ${esc(k)}</s>`))
            .join(' ');
      return `<button class="hitem${i === histCur ? ' cur' : ''}" data-i="${i}"><b>v${h.n} · ${h.t}</b><span class="d">${esc(h.top)} · ${h.total} ${h.isGates ? (h.total === 1 ? 'cell' : 'cells') : h.total === 1 ? 'block' : 'blocks'}</span><br><span class="d">${dd}</span></button>`;
    }).join('');
    $('hlist')
      .querySelectorAll('.hitem')
      .forEach(
        (b) =>
          (b.onclick = () => {
            const h = HIST[+b.dataset.i];
            code.value = h.src;
            $('ex').value = '';
            errLines = new Set();
            highlight();
            synth();
          }),
      );
    const L = $('hlist'),
      cur = L.querySelector('.cur');
    if (cur) {
      const l = cur.offsetLeft - L.offsetLeft;
      if (l < L.scrollLeft || l + cur.offsetWidth > L.scrollLeft + L.clientWidth)
        L.scrollLeft = l - 8;
    }
  }
  $('histClr').onclick = () => {
    HIST.length = 0;
    histCur = -1;
    renderHist();
  };
  function emptyState() {
    $('staleNote').hidden = true;
    view.user = false;
    overlay(null);
    $('empty').hidden = false;
    $('canvas').innerHTML = '';
    $('canvas').classList.remove('stale');
    S.net = null;
    errLines = new Set();
    highlight();
    ['simIn', 'simOut', 'wave', 'stats', 'tally', 'msgs'].forEach((id) => {
      $(id).innerHTML = '';
    });
    $('simBtns').hidden = true;
    $('ttWrap').hidden = true;
    $('log').textContent = '';
    $('simSub').textContent = 'Synthesize a design to try its inputs here.';
    $('schTitle').textContent = 'Schematic';
    status('', 'Ready');
  }
  function status(kind, text) {
    $('stDot').className = 'dot ' + kind;
    $('stText').textContent = text;
  }
  async function synth() {
    if (S.running) {
      S.again = true;
      return;
    }
    if (!code.value.trim()) {
      emptyState();
      return;
    }
    $('empty').hidden = true;
    S.running = true;
    status('busy', 'Synthesizing…');
    await new Promise((r) => setTimeout(r, 16));
    const src = code.value;
    let res;
    const eng = S.engine === 'yosys' && S.yosys ? 'yosys' : 'lite';
    const t0 = performance.now();
    try {
      res = eng === 'yosys' ? await runYosys(src) : runLite(src);
    } catch (e) {
      res = {
        json: null,
        msgs: [{ kind: 'err', text: 'Engine error: ' + e.message }],
        log: String(e.stack || e),
      };
    }
    const ms = Math.round(performance.now() - t0);
    errLines = new Set(res.msgs.filter((m) => m.kind === 'err' && m.line).map((m) => m.line));
    highlight();
    $('log').textContent = res.log || '(no log)';
    if (res.json) {
      const isGates = eng === 'lite' || S.view === 'gates';
      $('schTitle').textContent = isGates ? 'Gate schematic' : 'Block schematic';
      await draw(res.json, isGates);
      S.net = analyze(res.json, isGates);
      renderStats(S.net, isGates);
      setupSim(S.net, isGates);
      status('ok', `${eng === 'yosys' ? 'Yosys' : 'Light engine'} · ${ms} ms`);
      if (!res.msgs.some((m) => m.kind !== 'note'))
        res.msgs.push({ kind: 'ok', text: `Synthesized '${S.net.top}' with no warnings.` });
      $('canvas').classList.remove('stale');
      $('staleNote').hidden = true;
      histAdd(src, res.json, eng, isGates);
    } else {
      status('bad', 'Error');
      const hasOld = !!$('canvas').querySelector('svg');
      $('canvas').classList.toggle('stale', hasOld);
      const e1 = res.msgs.find((m) => m.kind === 'err');
      $('staleNote').hidden = !hasOld;
      $('staleNote').textContent =
        (e1 && e1.line ? `Error on line ${e1.line}. ` : 'The code has an error. ') +
        'Showing the last working circuit.';
    }
    renderMsgs(res.msgs);
    S.running = false;
    if (S.again) {
      S.again = false;
      synth();
    }
  }

  /* ---------- schematic ---------- */
  let skin = null;
  function getSkin() {
    if (skin) return skin;
    let s = netlistsvg.digitalSkin;
    s = s.replace(
      /<style>[\s\S]*?<\/style>/,
      '<style>.canvas .nodelabel{text-anchor:middle}.canvas .inputPortLabel{text-anchor:end}.canvas .splitjoinBody{fill:var(--wire)}</style>',
    );
    const extra = `
  <g s:type="dffr" transform="translate(0,0)" s:width="30" s:height="50">
    <s:alias val="$_DFF_PN0_"/><s:alias val="$_DFF_PN1_"/><s:alias val="$_DFF_PP0_"/><s:alias val="$_DFF_PP1_"/>
    <s:alias val="$_DFF_NN0_"/><s:alias val="$_DFF_NN1_"/><s:alias val="$_DFF_NP0_"/><s:alias val="$_DFF_NP1_"/><s:alias val="$adff"/>
    <rect width="30" height="50" x="0" y="0" class="$cell_id"/>
    <path d="M0,35 L5,30 L0,25" class="$cell_id"/>
    <text x="15" y="47" class="nodelabel" style="font-size:8px;text-anchor:middle">R</text>
    <g s:x="30" s:y="10" s:pid="Q"/><g s:x="0" s:y="30" s:pid="C"/><g s:x="0" s:y="30" s:pid="CLK"/><g s:x="0" s:y="10" s:pid="D"/>
    <g s:x="15" s:y="50" s:pid="R"/><g s:x="15" s:y="50" s:pid="ARST"/>
  </g>
  <g s:type="latch" transform="translate(0,0)" s:width="30" s:height="40">
    <s:alias val="$_DLATCH_P_"/><s:alias val="$_DLATCH_N_"/><s:alias val="$dlatch"/>
    <rect width="30" height="40" x="0" y="0" class="$cell_id"/>
    <text x="15" y="24" class="nodelabel" style="font-size:8px;text-anchor:middle">L</text>
    <g s:x="30" s:y="10" s:pid="Q"/><g s:x="0" s:y="10" s:pid="D"/><g s:x="0" s:y="30" s:pid="E"/><g s:x="0" s:y="30" s:pid="EN"/>
  </g>
</svg>`;
    skin = s.replace(/<\/svg>\s*$/, extra);
    return skin;
  }
  const view = { k: 1, x: 0, y: 0, w: 0, h: 0 };
  function applyView() {
    $('canvas').style.transform = `translate(${view.x}px,${view.y}px) scale(${view.k})`;
  }
  function fit() {
    const st = $('stage');
    if (!view.w) return;
    const W = st.clientWidth,
      H = st.clientHeight;
    const k = Math.min((W - 40) / view.w, (H - 110) / view.h, 2.4);
    view.k = Math.max(k, 0.05);
    view.x = (W - view.w * view.k) / 2;
    view.y = (H - view.h * view.k) / 2;
    applyView();
  }
  function overlay(title, text) {
    const o = $('overlay');
    if (!title) {
      o.hidden = true;
      return;
    }
    o.innerHTML = `<div><b>${esc(title)}</b>${esc(text || '')}</div>`;
    o.hidden = false;
  }
  let netEls = new Map();
  function forDraw(json) {
    const mods = {};
    for (const [k, m] of Object.entries(json.modules)) {
      const cells = {};
      for (const [n, c] of Object.entries(m.cells || {}))
        cells[n] = {
          type: c.type,
          port_directions: c.port_directions || {},
          connections: c.connections,
        };
      mods[k] = {
        attributes: { top: m.attributes && parseInt(m.attributes.top, 2) === 1 ? 1 : 0 },
        ports: m.ports || {},
        cells,
        netnames: {},
      };
    }
    return { modules: mods };
  }
  async function draw(json, isGates) {
    if (typeof netlistsvg === 'undefined') {
      overlay(
        'Schematic renderer did not load',
        'The netlistsvg script was blocked. The circuit statistics and simulator below still work.',
      );
      $('canvas').innerHTML = '';
      return;
    }
    const top =
      Object.values(json.modules).find(
        (m) => m.attributes && parseInt(m.attributes.top, 2) === 1,
      ) || Object.values(json.modules)[0];
    const n = Object.keys(top.cells).length;
    if (n > 1200) {
      $('canvas').innerHTML = '';
      overlay(`${n} cells is too many to draw`, 'Try the Blocks view, or a narrower bus width.');
      return;
    }
    overlay(null);
    try {
      const svg = await netlistsvg.render(getSkin(), forDraw(json));
      const c = $('canvas');
      c.innerHTML = svg;
      const el = c.querySelector('svg');
      view.w = +el.getAttribute('width');
      view.h = +el.getAttribute('height');
      netEls = new Map();
      el.querySelectorAll('[class^="net_"]').forEach((x) => {
        const id = x.getAttribute('class').slice(4);
        if (!/^\d+$/.test(id)) return;
        if (!netEls.has(id)) netEls.set(id, []);
        netEls.get(id).push(x);
      });
      if (!top.cells || !n) overlay(null);
      view.user = false;
      fit();
    } catch (e) {
      console.warn(e);
      $('canvas').innerHTML = '';
      overlay('Could not draw this netlist', String(e.message || e).slice(0, 200));
    }
  }
  // pan & zoom
  {
    const st = $('stage');
    const pts = new Map();
    let drag = null,
      pinch = null;
    const zoomAt = (f, cx, cy) => {
      view.user = true;
      const k2 = Math.min(8, Math.max(0.05, view.k * f));
      view.x = cx - ((cx - view.x) * k2) / view.k;
      view.y = cy - ((cy - view.y) * k2) / view.k;
      view.k = k2;
      applyView();
    };
    const rel = (e) => {
      const r = st.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    // mouse drag pans; two fingers on a touch screen pinch-zoom
    // the schematic only moves after you click it; clicking outside or Esc releases it
    const setActive = (on) => {
      st.classList.toggle('active', on);
      const h = $('zhint');
      h.classList.toggle('on', on);
      h.textContent = on
        ? 'Pinch to zoom · two fingers to move · Esc to stop'
        : 'Click the schematic to move and zoom';
    };
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!st.contains(e.target)) setActive(false);
      },
      true,
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setActive(false);
    });
    window.addEventListener('blur', () => setActive(false));
    st.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.zoom')) return;
      if (!st.classList.contains('active')) {
        setActive(true);
        if (e.pointerType !== 'mouse') return;
      }
      st.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, rel(e));
      if (pts.size === 1) {
        drag = { x: e.clientX - view.x, y: e.clientY - view.y };
        st.classList.add('drag');
      }
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) };
        drag = null;
      }
    });
    st.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, rel(e));
      if (pinch && pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        zoomAt(d / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        pinch.d = d;
        return;
      }
      if (drag) {
        view.user = true;
        view.x = e.clientX - drag.x;
        view.y = e.clientY - drag.y;
        applyView();
      }
    });
    const end = (e) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (!pts.size) {
        drag = null;
        st.classList.remove('drag');
      }
    };
    st.addEventListener('pointerup', end);
    st.addEventListener('pointercancel', end);
    // Mac trackpad: pinch zooms (arrives as ctrl+wheel), two-finger swipe pans; ctrl/cmd + mouse wheel zooms too
    st.addEventListener(
      'wheel',
      (e) => {
        if (!st.classList.contains('active')) return;
        e.preventDefault();
        const [cx, cy] = rel(e);
        if (e.ctrlKey || e.metaKey) {
          zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.01)), cx, cy);
          return;
        }
        view.user = true;
        const m = e.deltaMode === 1 ? 16 : 1;
        view.x -= e.deltaX * m;
        view.y -= e.deltaY * m;
        applyView();
      },
      { passive: false },
    );
    // Safari pinch gestures
    let gs = 1;
    st.addEventListener('gesturestart', (e) => {
      if (!st.classList.contains('active')) return;
      e.preventDefault();
      gs = 1;
    });
    st.addEventListener('gesturechange', (e) => {
      if (!st.classList.contains('active')) return;
      e.preventDefault();
      const [cx, cy] = rel(e);
      zoomAt(e.scale / gs, cx, cy);
      gs = e.scale;
    });
    st.addEventListener('gestureend', (e) => {
      if (st.classList.contains('active')) e.preventDefault();
    });
    $('zIn').onclick = () => zoomAt(1.25, st.clientWidth / 2, st.clientHeight / 2);
    $('zOut').onclick = () => zoomAt(0.8, st.clientWidth / 2, st.clientHeight / 2);
    $('zFit').onclick = () => {
      view.user = false;
      fit();
    };
    const ro = new ResizeObserver(() => fit());
    ro.observe(st);
  }

  /* ---------- netlist analysis & simulation ---------- */
  const NAMES = {
    $_AND_: 'AND',
    $_OR_: 'OR',
    $_NOT_: 'NOT',
    $_XOR_: 'XOR',
    $_XNOR_: 'XNOR',
    $_NAND_: 'NAND',
    $_NOR_: 'NOR',
    $_MUX_: 'MUX 2:1',
    $_ANDNOT_: 'AND-NOT',
    $_ORNOT_: 'OR-NOT',
    $add: 'Adder',
    $sub: 'Subtractor',
    $mul: 'Multiplier',
    $eq: 'Equal (==)',
    $ne: 'Not equal',
    $lt: 'Less than',
    $le: 'Less or equal',
    $gt: 'Greater than',
    $ge: 'Greater or equal',
    $mux: 'Multiplexer',
    $pmux: 'Parallel mux',
    $dff: 'Register',
    $adff: 'Register, async reset',
    $not: 'NOT (bus)',
    $and: 'AND (bus)',
    $or: 'OR (bus)',
    $xor: 'XOR (bus)',
    $logic_not: 'Logical NOT',
    $logic_and: 'Logical AND',
    $logic_or: 'Logical OR',
    $reduce_or: 'OR reduce',
    $reduce_and: 'AND reduce',
    $reduce_xor: 'XOR reduce',
    $reduce_bool: 'OR reduce',
    $shl: 'Shift left',
    $shr: 'Shift right',
    $dlatch: 'Latch',
  };
  const nice = (t) =>
    NAMES[t] ||
    (/^\$_DFF_/.test(t)
      ? t.length > 8
        ? 'D flip-flop, async reset'
        : 'D flip-flop'
      : /DLATCH/.test(t)
        ? 'Latch'
        : t[0] === '$'
          ? t.slice(1)
          : `${t} (sub-module)`);
  const isFF = (t) => /^\$_DFF_/.test(t) || t === '$dff' || t === '$adff';
  function analyze(json, isGates) {
    const mods = json.modules;
    const topName =
      Object.keys(mods).find(
        (k) => mods[k].attributes && parseInt(mods[k].attributes.top, 2) === 1,
      ) || Object.keys(mods)[0];
    const top = mods[topName];
    const cells = Object.entries(top.cells).map(([k, c]) => ({ k, ...c }));
    const tally = {};
    cells.forEach((c) => {
      const n = nice(c.type);
      tally[n] = (tally[n] || 0) + 1;
    });
    const ffs = cells.filter((c) => isFF(c.type));
    const ins = Object.entries(top.ports)
      .filter(([, p]) => p.direction === 'input')
      .map(([n, p]) => ({ n, bits: p.bits }));
    const outs = Object.entries(top.ports)
      .filter(([, p]) => p.direction === 'output')
      .map(([n, p]) => ({ n, bits: p.bits }));
    const driver = new Map();
    let simOk = isGates;
    cells.forEach((c) => {
      if (!c.port_directions) return;
      Object.entries(c.port_directions).forEach(([p, d]) => {
        if (d === 'output') c.connections[p].forEach((b) => driver.set(b, c));
      });
      if (!/^\$_/.test(c.type)) simOk = false;
    });
    // logic depth (gates between registers / ports)
    let depth = 0;
    if (isGates) {
      const memo = new Map();
      const lv = (b, stack = new Set()) => {
        if (typeof b === 'string') return 0;
        const c = driver.get(b);
        if (!c || isFF(c.type) || /DLATCH/.test(c.type)) return 0;
        if (memo.has(c.k)) return memo.get(c.k);
        if (stack.has(c.k)) return 0;
        stack.add(c.k);
        let m = 0;
        Object.entries(c.port_directions).forEach(([p, d]) => {
          if (d === 'input')
            c.connections[p].forEach((x) => {
              m = Math.max(m, lv(x, stack));
            });
        });
        stack.delete(c.k);
        memo.set(c.k, m + 1);
        return m + 1;
      };
      outs.forEach((o) =>
        o.bits.forEach((b) => {
          depth = Math.max(depth, lv(b));
        }),
      );
      ffs.forEach((f) =>
        (f.connections.D || []).forEach((b) => {
          depth = Math.max(depth, lv(b));
        }),
      );
    }
    return {
      top: topName,
      cells,
      tally,
      ffs,
      ins,
      outs,
      driver,
      simOk,
      depth,
      gateCount: cells.length - ffs.length,
    };
  }
  function renderStats(net, isGates) {
    const st = [
      [net.gateCount, isGates ? 'gates' : 'blocks'],
      [
        net.ffs.reduce((a, f) => a + (f.connections.Q ? f.connections.Q.length : 1), 0),
        'flip-flops',
      ],
    ];
    if (isGates) st.push([net.depth, 'logic levels']);
    $('stats').innerHTML = st
      .map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`)
      .join('');
    $('tally').innerHTML =
      Object.entries(net.tally)
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`)
        .join('') ||
      '<tr><td>No cells: outputs are wired straight to inputs or constants</td><td></td></tr>';
  }
  const GATE = {
    $_AND_: (a, b) => a & b,
    $_OR_: (a, b) => a | b,
    $_XOR_: (a, b) => a ^ b,
    $_NAND_: (a, b) => 1 - (a & b),
    $_NOR_: (a, b) => 1 - (a | b),
    $_XNOR_: (a, b) => 1 - (a ^ b),
    $_ANDNOT_: (a, b) => a & (1 - b),
    $_ORNOT_: (a, b) => a | (1 - b),
  };
  function evaluate(net, inVals, state) {
    const val = new Map();
    const visiting = new Set();
    net.ins.forEach((p) => p.bits.forEach((b, i) => val.set(b, (inVals[p.n] >> i) & 1)));
    const ffRst = (c) => {
      const t = c.type;
      if (!c.connections.R) return null;
      const act = t[7] === 'P' ? 1 : 0;
      return get(c.connections.R[0]) === act ? +t[8] : null;
    };
    function get(b) {
      if (b === '0' || b === 'x' || b === 'z') return 0;
      if (b === '1') return 1;
      if (val.has(b)) return val.get(b);
      const c = net.driver.get(b);
      if (!c) return 0;
      if (visiting.has(b)) return state.loop.get(b) || 0;
      visiting.add(b);
      let v = 0;
      const C = c.connections,
        t = c.type;
      if (isFF(t)) {
        const r = ffRst(c);
        v = r !== null ? r : state.ff.get(c.k) || 0;
      } else if (/DLATCH/.test(t)) {
        const en = get(C.E[0]) === (t.endsWith('P_') ? 1 : 0);
        v = en ? get(C.D[0]) : state.ff.get(c.k) || 0;
        if (en) state.ff.set(c.k, v);
      } else if (t === '$_NOT_') v = 1 - get(C.A[0]);
      else if (t === '$_MUX_') v = get(C.S[0]) ? get(C.B[0]) : get(C.A[0]);
      else if (GATE[t]) v = GATE[t](get(C.A[0]), get(C.B[0]));
      visiting.delete(b);
      val.set(b, v);
      state.loop.set(b, v);
      return v;
    }
    const outs = {};
    net.outs.forEach((p) => {
      outs[p.n] = p.bits.reduce((a, b, i) => a | (get(b) << i), 0);
    });
    return { outs, get, val, ffRst };
  }
  let SIM = null;
  const isClk = (n, net) => net.ffs.length && /^(clk|clock|ck)$/i.test(n);
  function setupSim(net, isGates) {
    const prev = SIM && SIM.top === net.top ? SIM.inVals : {};
    SIM = {
      top: net.top,
      net,
      inVals: {},
      state: { ff: new Map(), loop: new Map() },
      hist: [],
      cycle: 0,
    };
    net.ins.forEach((p) => {
      SIM.inVals[p.n] =
        prev[p.n] !== undefined
          ? prev[p.n]
          : /^(rst_n|reset_n|rstn|resetn|nrst)$/i.test(p.n)
            ? 1
            : 0;
    });
    if (!net.simOk) {
      $('simSub').textContent =
        'The simulator runs on the gate netlist. Switch to Gates view to try inputs.';
      $('simIn').innerHTML = '';
      $('simOut').innerHTML = '';
      $('simBtns').hidden = true;
      $('wave').innerHTML = '';
      $('ttWrap').hidden = true;
      return;
    }
    const seq = net.ffs.length > 0;
    $('simSub').textContent = seq
      ? 'Set the inputs, then press Clock tick. Async reset acts immediately. Wires carrying a 1 turn magenta.'
      : 'Flip the inputs. Wires carrying a 1 turn magenta on the schematic.';
    $('simBtns').hidden = !seq;
    const bitsHtml = (p, out) => {
      const w = p.bits.length;
      let h = '';
      for (let i = w - 1; i >= 0; i--)
        h += `<button class="bit" data-p="${esc(p.n)}" data-i="${i}" ${out ? 'disabled' : ''} aria-label="${esc(p.n)} bit ${i}">0</button>`;
      return h;
    };
    $('simIn').innerHTML = net.ins
      .filter((p) => !isClk(p.n, net))
      .map(
        (p) =>
          `<div class="sig"><span class="nm">${esc(p.n)}${p.bits.length > 1 ? `[${p.bits.length - 1}:0]` : ''}</span><span class="bits">${bitsHtml(p)}</span><span class="val" data-v="${esc(p.n)}"></span></div>`,
      )
      .join('');
    $('simOut').innerHTML = net.outs
      .map(
        (p) =>
          `<div class="sig"><span class="nm">→ ${esc(p.n)}${p.bits.length > 1 ? `[${p.bits.length - 1}:0]` : ''}</span><span class="bits" data-o="${esc(p.n)}">${bitsHtml(p, true)}</span><span class="val" data-ov="${esc(p.n)}"></span></div>`,
      )
      .join('');
    $('simIn')
      .querySelectorAll('.bit')
      .forEach(
        (b) =>
          (b.onclick = () => {
            const p = b.dataset.p,
              i = +b.dataset.i;
            SIM.inVals[p] ^= 1 << i;
            refresh();
          }),
      );
    SIM.hist = [];
    refresh();
    if (seq) record();
    buildTruthTable(net, seq);
  }
  function refresh() {
    const net = SIM.net;
    const r = evaluate(net, SIM.inVals, SIM.state);
    SIM.last = r;
    // keep async-reset flip-flops at their reset value
    net.ffs.forEach((c) => {
      const v = r.ffRst(c);
      if (v !== null) SIM.state.ff.set(c.k, v);
    });
    const paint = (sel, v, w) => {
      document.querySelectorAll(sel).forEach((b) => {
        const on = (v >> +b.dataset.i) & 1;
        b.classList.toggle('one', !!on);
        b.textContent = on;
      });
    };
    net.ins.forEach((p) => {
      if (isClk(p.n, net)) return;
      paint(`#simIn .bit[data-p="${CSS.escape(p.n)}"]`, SIM.inVals[p.n]);
      const v = document.querySelector(`[data-v="${CSS.escape(p.n)}"]`);
      if (v) v.textContent = p.bits.length > 1 ? `= ${SIM.inVals[p.n]}` : '';
    });
    net.outs.forEach((p) => {
      paint(`#simOut [data-o="${CSS.escape(p.n)}"] .bit`, r.outs[p.n]);
      const v = document.querySelector(`[data-ov="${CSS.escape(p.n)}"]`);
      if (v) v.textContent = p.bits.length > 1 ? `= ${r.outs[p.n]}` : '';
    });
    netEls.forEach((els, id) => {
      const on = r.get(+id) === 1;
      els.forEach((e) => e.classList.toggle('on', on));
    });
    $('cyc').textContent = `cycle ${SIM.cycle}`;
    document
      .querySelectorAll('#tt tbody tr')
      .forEach((tr) => tr.classList.toggle('cur', tr.dataset.k === inKey()));
  }
  const inKey = () =>
    SIM.net.ins
      .filter((p) => !isClk(p.n, SIM.net))
      .map((p) => SIM.inVals[p.n])
      .join(',');
  function tick() {
    const net = SIM.net;
    const r = evaluate(net, SIM.inVals, SIM.state);
    const next = new Map();
    net.ffs.forEach((c) => {
      const rv = r.ffRst(c);
      next.set(c.k, rv !== null ? rv : r.get(c.connections.D[0]));
    });
    SIM.state.ff = next;
    SIM.cycle++;
    refresh();
    record();
  }
  function record() {
    const net = SIM.net;
    const row = {};
    net.ins.forEach((p) => {
      if (!isClk(p.n, net)) row[p.n] = SIM.inVals[p.n];
    });
    net.outs.forEach((p) => {
      row['→' + p.n] = SIM.last.outs[p.n];
    });
    SIM.hist.push(row);
    if (SIM.hist.length > 24) SIM.hist.shift();
    drawWave();
  }
  function drawWave() {
    const net = SIM.net;
    const sigs = [
      ...net.ins.filter((p) => !isClk(p.n, net)).map((p) => ({ k: p.n, w: p.bits.length })),
      ...net.outs.map((p) => ({ k: '→' + p.n, w: p.bits.length })),
    ];
    const H = SIM.hist;
    if (!H.length) {
      $('wave').innerHTML = '';
      return;
    }
    const cw = 34,
      rh = 26,
      lw = 96,
      W = lw + cw * Math.max(H.length, 8) + 4,
      Ht = rh * sigs.length + 18;
    let g = `<svg width="${W}" height="${Ht}" role="img" aria-label="Waveform of the last ${H.length} cycles">`;
    H.forEach((_, i) => {
      g += `<line x1="${lw + i * cw}" y1="0" x2="${lw + i * cw}" y2="${Ht - 16}" style="stroke:var(--grid)"/><text x="${lw + i * cw + cw / 2}" y="${Ht - 4}" font-size="10" text-anchor="middle" style="fill:var(--soft)" font-family="Red Hat Mono">${SIM.cycle - H.length + 1 + i}</text>`;
    });
    sigs.forEach((s, j) => {
      const y0 = j * rh + 4,
        yh = y0 + 3,
        yl = y0 + rh - 7;
      g += `<text x="0" y="${y0 + rh / 2 + 1}" font-size="12" style="fill:var(--ink)" font-family="Red Hat Mono" dominant-baseline="middle">${esc(s.k)}</text>`;
      if (s.w === 1) {
        let d = '';
        H.forEach((r, i) => {
          const y = r[s.k] ? yh : yl;
          const x = lw + i * cw;
          d += (i ? `L${x},${y}` : `M${x},${y}`) + `L${x + cw},${y}`;
        });
        g += `<path d="${d}" fill="none" style="stroke:${s.k[0] === '→' ? 'var(--hot)' : 'var(--ink)'}" stroke-width="2"/>`;
      } else
        H.forEach((r, i) => {
          const x = lw + i * cw;
          const ch = i && H[i - 1][s.k] !== r[s.k];
          g += `<path d="M${x + (ch ? 4 : 0)},${yh}L${x + cw},${yh}M${x + (ch ? 4 : 0)},${yl}L${x + cw},${yl}${ch ? `M${x},${(yh + yl) / 2}L${x + 4},${yh}M${x},${(yh + yl) / 2}L${x + 4},${yl}` : ''}" fill="none" style="stroke:var(--soft)" stroke-width="1.4"/>`;
          if (!i || ch)
            g += `<text x="${x + 7}" y="${(yh + yl) / 2 + 1}" font-size="11" style="fill:var(--ink)" font-family="Red Hat Mono" dominant-baseline="middle">${r[s.k]}</text>`;
        });
    });
    $('wave').innerHTML = g + '</svg>';
    const w = $('wave');
    w.scrollLeft = w.scrollWidth;
  }
  $('tick').onclick = tick;
  $('clr').onclick = () => {
    SIM.hist = [];
    SIM.cycle = 0;
    record();
  };
  function buildTruthTable(net, seq) {
    const ins = net.ins.filter((p) => !isClk(p.n, net));
    const nb = ins.reduce((a, p) => a + p.bits.length, 0);
    if (seq || nb === 0 || nb > 8 || !net.outs.length) {
      $('ttWrap').hidden = true;
      return;
    }
    const st = { ff: new Map(), loop: new Map() };
    let h =
      '<table><thead><tr>' +
      ins.map((p) => `<th>${esc(p.n)}</th>`).join('') +
      net.outs.map((p, i) => `<th class="${i ? '' : 'sep'}">${esc(p.n)}</th>`).join('') +
      '</tr></thead><tbody>';
    for (let k = 0; k < 2 ** nb; k++) {
      const iv = {};
      let off = nb;
      ins.forEach((p) => {
        off -= p.bits.length;
        iv[p.n] = (k >> off) & ((1 << p.bits.length) - 1);
      });
      const r = evaluate(net, iv, st);
      const bin = (v, w) => v.toString(2).padStart(w, '0');
      h +=
        `<tr data-k="${ins.map((p) => iv[p.n]).join(',')}">` +
        ins.map((p) => `<td>${bin(iv[p.n], p.bits.length)}</td>`).join('') +
        net.outs
          .map((p, i) => `<td class="o ${i ? '' : 'sep'}">${bin(r.outs[p.n], p.bits.length)}</td>`)
          .join('') +
        '</tr>';
    }
    $('tt').innerHTML = h + '</tbody></table>';
    $('ttWrap').hidden = false;
    $('tt')
      .querySelectorAll('tbody tr')
      .forEach(
        (tr) =>
          (tr.onclick = () => {
            tr.dataset.k.split(',').forEach((v, i) => {
              SIM.inVals[ins[i].n] = +v;
            });
            refresh();
          }),
      );
    refresh();
  }

  /* ---------- messages ---------- */
  function renderMsgs(msgs) {
    $('msgs').innerHTML = msgs
      .map(
        (m) =>
          `<div class="msg ${m.kind}" ${m.line ? `data-line="${m.line}"` : ''}>${m.line ? `<span class="ln">line ${m.line}</span>` : ''}${esc(m.text)}${m.hint ? `<span class="hint">${esc(m.hint)}</span>` : ''}</div>`,
      )
      .join('');
    $('msgs')
      .querySelectorAll('[data-line]')
      .forEach((d) => (d.onclick = () => gotoLine(+d.dataset.line)));
  }

  highlight();
  // elk and netlistsvg are loaded by <script> tags before this file
  S.rendererReady = true;
  synth();
}
