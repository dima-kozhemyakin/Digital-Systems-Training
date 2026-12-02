/* Gate Lab light synthesizer: a small SystemVerilog subset -> bit-level gates, Yosys-JSON output.
   Used when the Yosys WebAssembly engine cannot load. */
(function (G) {
  'use strict';
  class SynErr extends Error {
    constructor(msg, line) {
      super(msg);
      this.line = line;
    }
  }

  /* ---------- lexer ---------- */
  const KW = new Set(
    'module endmodule input output inout logic wire reg bit int integer signed unsigned assign always always_comb always_ff always_latch posedge negedge or if else case casez casex endcase default begin end parameter localparam typedef enum unique priority unique0 for generate endgenerate genvar initial function endfunction struct packed'.split(
      ' ',
    ),
  );
  const OPS = [
    '<<<',
    '>>>',
    '===',
    '!==',
    '<<',
    '>>',
    '<=',
    '>=',
    '==',
    '!=',
    '&&',
    '||',
    '~&',
    '~|',
    '~^',
    '^~',
    '++',
    '+=',
    '-=',
    '-:',
    '+:',
    '::',
  ];
  function lex(src) {
    const t = [];
    let i = 0,
      line = 1;
    const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === '\n') {
        line++;
        i++;
        continue;
      }
      if (/\s/.test(c)) {
        i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '/') {
        while (i < n && src[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        i += 2;
        while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
          if (src[i] === '\n') line++;
          i++;
        }
        i += 2;
        continue;
      }
      if (c === '`') {
        while (i < n && src[i] !== '\n') i++;
        continue;
      }
      if (c === '"') {
        let j = i + 1;
        while (j < n && src[j] !== '"') j++;
        t.push({ k: 'str', v: src.slice(i + 1, j), line });
        i = j + 1;
        continue;
      }
      let m = /^(\d[\d_]*)?\s*'\s*([sS])?([bBoOdDhH])\s*([0-9a-fA-FxXzZ?_]+)/.exec(
        src.slice(i, i + 80),
      );
      if (m) {
        t.push({
          k: 'num',
          size: m[1] ? parseInt(m[1].replace(/_/g, ''), 10) : 0,
          base: m[3].toLowerCase(),
          digits: m[4].replace(/_/g, ''),
          line,
        });
        i += m[0].length;
        continue;
      }
      m = /^'([01xXzZ])/.exec(src.slice(i, i + 3));
      if (m) {
        t.push({ k: 'num', fill: m[1].toLowerCase(), line });
        i += 2;
        continue;
      }
      m = /^\d[\d_]*/.exec(src.slice(i, i + 40));
      if (m) {
        t.push({
          k: 'num',
          size: 0,
          base: 'd',
          digits: m[0].replace(/_/g, ''),
          unsized: true,
          line,
        });
        i += m[0].length;
        continue;
      }
      m = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(src.slice(i, i + 200));
      if (m) {
        t.push({ k: KW.has(m[0]) ? 'kw' : 'id', v: m[0], line });
        i += m[0].length;
        continue;
      }
      const op = OPS.find((o) => src.startsWith(o, i));
      if (op) {
        t.push({ k: 'op', v: op, line });
        i += op.length;
        continue;
      }
      if ('()[]{};:,.=<>+-*/%&|^~!?@#'.includes(c)) {
        t.push({ k: 'op', v: c, line });
        i++;
        continue;
      }
      throw new SynErr(`unexpected character '${c}'`, line);
    }
    t.push({ k: 'eof', v: 'end of file', line });
    return t;
  }

  /* ---------- parser ---------- */
  function parse(src) {
    const T = lex(src);
    let p = 0;
    const peek = (o = 0) => T[p + o];
    const is = (v, o = 0) => {
      const x = T[p + o];
      return (x.k === 'op' || x.k === 'kw') && x.v === v;
    };
    const show = (x) => (x.k === 'num' ? 'a number' : x.k === 'eof' ? 'end of file' : `'${x.v}'`);
    const err = (msg, x = peek()) => {
      throw new SynErr(msg, x.line);
    };
    const eat = (v) => {
      if (!is(v) && v === ';' && p > 0 && T[p - 1].line < peek().line)
        throw new SynErr("missing ';' at the end of this line", T[p - 1].line);
      if (!is(v)) err(`expected '${v}' but found ${show(peek())}`);
      return T[p++];
    };
    const opt = (v) => {
      if (is(v)) {
        p++;
        return true;
      }
      return false;
    };
    const ident = () => {
      const x = peek();
      if (x.k !== 'id') err(`expected a name but found ${show(x)}`);
      p++;
      return x.v;
    };
    const unsupported = (what, x = peek()) =>
      err(`${what} is not supported by the light engine`, x);

    function range() {
      if (!is('[')) return null;
      eat('[');
      const h = expr();
      eat(':');
      const l = expr();
      eat(']');
      return { h, l };
    }
    function dataType(typedefs) {
      // returns {range, enumT} or null when no type keyword present
      let ty = null;
      if (is('logic') || is('wire') || is('reg') || is('bit')) {
        p++;
        ty = {};
        if (is('logic')) p++;
      } else if (is('int') || is('integer')) {
        p++;
        return { range: { h: num(31), l: num(0) } };
      } else if (is('enum')) return { enumT: enumBody() };
      else if (is('struct')) unsupported('struct');
      else if (peek().k === 'id' && typedefs[peek().v] && peek(1).k === 'id') {
        const td = typedefs[ident()];
        return { enumT: td };
      }
      if (opt('signed') || opt('unsigned')) ty = ty || {};
      if (is('[')) {
        ty = ty || {};
        ty.range = range();
        if (is('[')) unsupported('multi-dimensional packed array');
      }
      return ty;
    }
    function enumBody() {
      eat('enum');
      let base = null;
      if (is('logic') || is('bit') || is('reg')) {
        p++;
        base = range();
      } else if (is('int')) {
        p++;
        base = { h: num(31), l: num(0) };
      }
      eat('{');
      const items = [];
      do {
        const line = peek().line;
        const name = ident();
        let val = null;
        if (opt('=')) val = expr();
        items.push({ name, val, line });
      } while (opt(','));
      eat('}');
      return { base, items };
    }
    const num = (v) => ({ t: 'num', size: 0, base: 'd', digits: String(v), unsized: true });

    function parseModule() {
      const line = eat('module').line;
      const name = ident();
      const m = { name, line, params: [], ports: [], items: [], typedefs: {} };
      if (opt('#')) {
        eat('(');
        if (!is(')'))
          do {
            opt('parameter');
            dataType(m.typedefs);
            const pl = peek().line;
            const pn = ident();
            eat('=');
            m.params.push({ name: pn, val: expr(), line: pl });
          } while (opt(','));
        eat(')');
      }
      if (opt('(')) {
        let dir = null,
          ty = null;
        if (!is(')'))
          do {
            if (is('input') || is('output') || is('inout')) {
              dir = T[p++].v;
              if (dir === 'inout') unsupported('inout');
              ty = dataType(m.typedefs) || {};
            } else if (dir && (is('logic') || is('wire') || is('reg') || is('[') || is('signed')))
              ty = dataType(m.typedefs) || {};
            const pl = peek().line;
            const pn = ident();
            m.ports.push({ name: pn, dir, ty, line: pl });
          } while (opt(','));
        eat(')');
      }
      eat(';');
      while (!is('endmodule')) {
        if (peek().k === 'eof') err(`module '${name}' is missing 'endmodule'`);
        item(m);
      }
      eat('endmodule');
      if (opt(':')) ident();
      return m;
    }
    function item(m) {
      const x = peek(),
        line = x.line;
      if (is('input') || is('output') || is('inout')) {
        const dir = T[p++].v;
        const ty = dataType(m.typedefs) || {};
        do {
          const n = ident();
          const pt = m.ports.find((q) => q.name === n);
          if (!pt) err(`'${n}' is not in the port list`);
          pt.dir = dir;
          pt.ty = ty;
        } while (opt(','));
        eat(';');
        return;
      }
      if (is('parameter') || is('localparam')) {
        const kind = T[p++].v;
        dataType(m.typedefs);
        do {
          const pl = peek().line;
          const n = ident();
          eat('=');
          const v = expr();
          m.items.push({ t: 'param', name: n, val: v, line: pl, local: kind === 'localparam' });
        } while (opt(','));
        eat(';');
        return;
      }
      if (is('typedef')) {
        p++;
        if (!is('enum')) unsupported('typedef of this kind');
        const e = enumBody();
        const n = ident();
        eat(';');
        m.typedefs[n] = e;
        m.items.push({ t: 'enumdecl', e, line });
        return;
      }
      if (is('assign')) {
        p++;
        do {
          const l = lvalue();
          eat('=');
          const r = expr();
          m.items.push({ t: 'assign', l, r, line });
        } while (opt(','));
        eat(';');
        return;
      }
      if (is('always_comb') || is('always_latch')) {
        if (is('always_latch')) unsupported('always_latch');
        p++;
        m.items.push({ t: 'comb', body: stmt(), line });
        return;
      }
      if (is('always_ff') || is('always')) {
        const kw = T[p++].v;
        eat('@');
        if (opt('*')) {
          m.items.push({ t: 'comb', body: stmt(), line });
          return;
        }
        eat('(');
        if (opt('*')) {
          eat(')');
          m.items.push({ t: 'comb', body: stmt(), line });
          return;
        }
        const sens = [];
        do {
          let edge = null;
          if (is('posedge') || is('negedge')) edge = T[p++].v;
          const n = ident();
          sens.push({ edge, name: n });
        } while (opt('or') || opt(','));
        eat(')');
        if (sens.every((s) => !s.edge)) {
          m.items.push({ t: 'comb', body: stmt(), line });
          return;
        }
        if (sens.some((s) => !s.edge)) err('mixing edge and level signals in one sensitivity list');
        if (sens.length > 2) unsupported('more than two edges in a sensitivity list');
        m.items.push({ t: 'ff', sens, body: stmt(), line, kw });
        return;
      }
      if (is('initial')) {
        p++;
        stmt();
        m.items.push({ t: 'ignored', what: 'initial block', line });
        return;
      }
      if (is('generate') || is('genvar') || is('function')) unsupported(`'${x.v}'`);
      if (
        is('enum') ||
        is('logic') ||
        is('wire') ||
        is('reg') ||
        is('bit') ||
        is('int') ||
        is('integer') ||
        (x.k === 'id' && m.typedefs[x.v] && peek(1).k === 'id')
      ) {
        const isWire = is('wire');
        const ty = dataType(m.typedefs);
        if (ty.enumT && !m.typedefs.__anon) m.items.push({ t: 'enumdecl', e: ty.enumT, line });
        do {
          const l2 = peek().line;
          const n = ident();
          if (is('[')) unsupported('memory / unpacked array', peek());
          m.items.push({ t: 'decl', name: n, ty, line: l2 });
          if (opt('=')) {
            const r = expr();
            if (isWire)
              m.items.push({ t: 'assign', l: { t: 'id', name: n, line: l2 }, r, line: l2 });
            else m.items.push({ t: 'ignored', what: 'initial value on a variable', line: l2 });
          }
        } while (opt(','));
        eat(';');
        return;
      }
      if (x.k === 'id' && (peek(1).k === 'id' || is('#', 1))) {
        // module instance
        const mod = ident();
        const pov = [];
        if (opt('#')) {
          eat('(');
          if (!is(')'))
            do {
              if (opt('.')) {
                const n = ident();
                eat('(');
                pov.push({ name: n, val: expr() });
                eat(')');
              } else pov.push({ name: null, val: expr() });
            } while (opt(','));
          eat(')');
        }
        do {
          const inst = ident();
          eat('(');
          const conns = [];
          if (!is(')'))
            do {
              if (opt('.')) {
                if (opt('*')) unsupported('.* port connection');
                const n = ident();
                let e = null;
                if (opt('(')) {
                  if (!is(')')) e = expr();
                  eat(')');
                } else e = { t: 'id', name: n, line: peek().line };
                conns.push({ name: n, e });
              } else conns.push({ name: null, e: expr() });
            } while (opt(','));
          eat(')');
          m.items.push({ t: 'inst', mod, inst, pov, conns, line });
        } while (opt(','));
        eat(';');
        return;
      }
      err(`unexpected ${show(x)}`);
    }
    function lvalue() {
      const line = peek().line;
      if (is('{')) {
        p++;
        const parts = [];
        do parts.push(lvalue());
        while (opt(','));
        eat('}');
        return { t: 'concat', parts, line };
      }
      return postfix({ t: 'id', name: ident(), line });
    }
    function postfix(e) {
      while (is('[')) {
        const line = peek().line;
        p++;
        const a = expr();
        if (opt(':')) {
          const b = expr();
          eat(']');
          e = { t: 'range', e, h: a, l: b, line };
        } else if (is('+:') || is('-:')) {
          const d = T[p++].v;
          const w = expr();
          eat(']');
          e = { t: 'ipart', e, base: a, w, dir: d, line };
        } else {
          eat(']');
          e = { t: 'index', e, i: a, line };
        }
      }
      return e;
    }
    function stmt() {
      const x = peek(),
        line = x.line;
      if (opt('begin')) {
        if (opt(':')) ident();
        const body = [];
        while (!is('end')) {
          if (peek().k === 'eof') err("missing 'end' for this 'begin'", x);
          body.push(stmt());
        }
        eat('end');
        if (opt(':')) ident();
        return { t: 'block', body, line };
      }
      if (opt('unique') || opt('priority') || opt('unique0')) return stmt();
      if (opt('if')) {
        eat('(');
        const c = expr();
        eat(')');
        const a = stmt();
        let b = null;
        if (opt('else')) b = stmt();
        return { t: 'if', c, a, b, line };
      }
      if (is('case') || is('casez') || is('casex')) {
        const kind = T[p++].v;
        eat('(');
        const s = expr();
        eat(')');
        const items = [];
        let def = null;
        while (!is('endcase')) {
          if (peek().k === 'eof') err("missing 'endcase'", x);
          if (opt('default')) {
            opt(':');
            def = stmt();
            continue;
          }
          const labels = [];
          do labels.push(expr());
          while (opt(','));
          eat(':');
          items.push({ labels, body: stmt() });
        }
        eat('endcase');
        return { t: 'case', kind, s, items, def, line };
      }
      if (opt('for')) {
        eat('(');
        opt('int');
        opt('integer');
        opt('genvar');
        const v = ident();
        eat('=');
        const init = expr();
        eat(';');
        const cond = expr();
        eat(';');
        const sv = ident();
        let step;
        if (opt('++')) step = { t: 'bin', op: '+', a: { t: 'id', name: sv }, b: num(1) };
        else if (opt('+=')) step = { t: 'bin', op: '+', a: { t: 'id', name: sv }, b: expr() };
        else {
          eat('=');
          step = expr();
        }
        eat(')');
        return { t: 'for', v, init, cond, step, body: stmt(), line };
      }
      if (opt(';')) return { t: 'block', body: [], line };
      if (x.k === 'id' && x.v[0] === '$') {
        while (!is(';')) p++;
        eat(';');
        return { t: 'block', body: [], line };
      }
      if (is('#')) unsupported('delay (#)');
      const l = lvalue();
      let nb = false;
      if (opt('<=')) nb = true;
      else if (is('++')) {
        p++;
        eat(';');
        return { t: 'asg', l, r: { t: 'bin', op: '+', a: l, b: num(1) }, nb, line };
      } else eat('=');
      const r = expr();
      eat(';');
      return { t: 'asg', l, r, nb, line };
    }
    // expressions, precedence climbing
    const BIN = [
      ['||'],
      ['&&'],
      ['|'],
      ['^', '~^', '^~'],
      ['&'],
      ['==', '!=', '===', '!=='],
      ['<', '<=', '>', '>='],
      ['<<', '>>', '<<<', '>>>'],
      ['+', '-'],
      ['*', '/', '%'],
    ];
    function expr() {
      const c = binary(0);
      if (is('?')) {
        const line = peek().line;
        p++;
        const a = expr();
        eat(':');
        const b = expr();
        return { t: 'tern', c, a, b, line };
      }
      return c;
    }
    function binary(lv) {
      if (lv >= BIN.length) return unary();
      let a = binary(lv + 1);
      while (peek().k === 'op' && BIN[lv].includes(peek().v)) {
        const x = T[p++];
        const b = binary(lv + 1);
        a = { t: 'bin', op: x.v, a, b, line: x.line };
      }
      return a;
    }
    function unary() {
      const x = peek();
      if (
        x.k === 'op' &&
        ['~', '!', '-', '+', '&', '|', '^', '~&', '~|', '~^', '^~'].includes(x.v)
      ) {
        p++;
        return { t: 'un', op: x.v, a: unary(), line: x.line };
      }
      return primary();
    }
    function primary() {
      const x = peek(),
        line = x.line;
      if (x.k === 'num') {
        p++;
        return Object.assign({ t: 'num', line }, x);
      }
      if (opt('(')) {
        const e = expr();
        eat(')');
        return postfix(e);
      }
      if (opt('{')) {
        const first = expr();
        if (is('{')) {
          p++;
          const parts = [];
          do parts.push(expr());
          while (opt(','));
          eat('}');
          eat('}');
          return { t: 'rep', n: first, parts, line };
        }
        const parts = [first];
        while (opt(',')) parts.push(expr());
        eat('}');
        return { t: 'concat', parts, line };
      }
      if (x.k === 'id') {
        p++;
        if (x.v === '$clog2') {
          eat('(');
          const a = expr();
          eat(')');
          return { t: 'clog2', a, line };
        }
        if (x.v[0] === '$') err(`system function '${x.v}' is not supported here`, x);
        if (is('(')) err(`function call '${x.v}()' is not supported by the light engine`, x);
        if (is('::')) unsupported('package scope (::)');
        return postfix({ t: 'id', name: x.v, line });
      }
      err(`expected an expression but found ${show(x)}`);
    }
    const mods = [];
    while (peek().k !== 'eof') {
      if (!is('module')) err(`expected 'module' but found ${show(peek())}`);
      mods.push(parseModule());
    }
    if (!mods.length) throw new SynErr('no module found', 1);
    return mods;
  }

  /* ---------- gate graph ---------- */
  function synth(src, opts = {}) {
    const mode = opts.gates || 'std';
    const warnings = [];
    let latchSeen = false;
    const warn = (msg, line) => {
      if (!warnings.some((w) => w.msg === msg)) warnings.push({ msg, line });
    };
    const mods = parse(src);
    const byName = {};
    mods.forEach((m) => {
      if (byName[m.name]) throw new SynErr(`module '${m.name}' is defined twice`, m.line);
      byName[m.name] = m;
    });
    const used = new Set();
    mods.forEach((m) =>
      m.items.forEach((i) => {
        if (i.t === 'inst') used.add(i.mod);
      }),
    );
    const tops = mods.filter((m) => !used.has(m.name));
    const top = opts.top ? byName[opts.top] : tops[tops.length - 1] || mods[mods.length - 1];
    if (!top) throw new SynErr(`top module '${opts.top}' not found`, 1);

    const N = [{ k: 'c0' }, { k: 'c1' }];
    const H = new Map();
    const mk = (k, a, b, s) => {
      const key = k + ',' + a + ',' + b + ',' + s;
      let id = H.get(key);
      if (id === undefined) {
        id = N.length;
        N.push({ k, a, b, s });
        H.set(key, id);
      }
      return id;
    };
    const NOT = (a) => (a === 0 ? 1 : a === 1 ? 0 : N[a].k === 'not' ? N[a].a : mk('not', a));
    const isNotOf = (a, b) =>
      (N[a].k === 'not' && N[a].a === b) || (N[b].k === 'not' && N[b].a === a);
    const AND = (a, b) => {
      if (a === 0 || b === 0) return 0;
      if (a === 1) return b;
      if (b === 1) return a;
      if (a === b) return a;
      if (isNotOf(a, b)) return 0;
      return a < b ? mk('and', a, b) : mk('and', b, a);
    };
    const OR = (a, b) => {
      if (a === 1 || b === 1) return 1;
      if (a === 0) return b;
      if (b === 0) return a;
      if (a === b) return a;
      if (isNotOf(a, b)) return 1;
      return a < b ? mk('or', a, b) : mk('or', b, a);
    };
    const XOR = (a, b) => {
      if (a === 0) return b;
      if (b === 0) return a;
      if (a === 1) return NOT(b);
      if (b === 1) return NOT(a);
      if (a === b) return 0;
      if (isNotOf(a, b)) return 1;
      return a < b ? mk('xor', a, b) : mk('xor', b, a);
    };
    const MUX = (s, a, b) => {
      // s ? b : a
      if (a === b) return a;
      if (s === 1) return b;
      if (s === 0) return a;
      if (a === 0 && b === 1) return s;
      if (a === 1 && b === 0) return NOT(s);
      if (a === 0) return AND(s, b);
      if (b === 0) return AND(NOT(s), a);
      if (b === 1) return OR(s, a);
      if (a === 1) return OR(NOT(s), b);
      return mk('mux', a, b, s);
    };
    const wire = (name, bit) => {
      N.push({ k: 'wire', name, bit, drv: null });
      return N.length - 1;
    };
    const redOr = (bits) => bits.reduce(OR, 0),
      redAnd = (bits) => bits.reduce(AND, 1),
      redXor = (bits) => bits.reduce(XOR, 0);
    const ext = (bits, w) => {
      const r = bits.slice(0, w);
      while (r.length < w) r.push(0);
      return r;
    };
    const constBits = (v, w) => {
      const r = [];
      let x = BigInt.asUintN(Math.max(w, 1), BigInt(v));
      for (let i = 0; i < w; i++) {
        r.push(Number(x & 1n));
        x >>= 1n;
      }
      return r;
    };
    function add(a, b, cin) {
      const s = [];
      let c = cin;
      for (let i = 0; i < a.length; i++) {
        const t = XOR(a[i], b[i]);
        s.push(XOR(t, c));
        c = OR(AND(a[i], b[i]), AND(c, t));
      }
      return { s, c };
    }
    function eqBits(a, b) {
      return redAnd(a.map((x, i) => NOT(XOR(x, b[i]))));
    }
    function ltBits(a, b) {
      return NOT(add(a, b.map(NOT), 1).c);
    } // unsigned a < b

    let instCount = 0;
    function elab(mod, pvals, prefix, depth) {
      if (depth > 20) throw new SynErr('module instances nest too deeply (recursion?)', mod.line);
      const consts = {};
      const sig = {};
      const scopeWarn = (m, l) => warn(prefix ? `${prefix}: ${m}` : m, prefix ? undefined : l);
      const cev = (e) => constEval(e, consts);
      mod.params.forEach((pp, i) => {
        consts[pp.name] = pvals[pp.name] !== undefined ? pvals[pp.name] : cev(pp.val);
      });
      const widthOf = (ty) => {
        if (!ty) return 1;
        if (ty.enumT) return enumWidth(ty.enumT);
        if (!ty.range) return 1;
        const h = cev(ty.range.h),
          l = cev(ty.range.l);
        if (l !== 0 && h !== 0) {
          if (h < l)
            throw new SynErr(
              'ascending ranges like [0:7] are not supported by the light engine',
              mod.line,
            );
        }
        return Math.abs(h - l) + 1;
      };
      const lowOf = (ty) =>
        ty && ty.range && !ty.enumT ? Math.min(cev(ty.range.h), cev(ty.range.l)) : 0;
      function enumWidth(e) {
        if (e.base) return Math.abs(cev(e.base.h) - cev(e.base.l)) + 1;
        return Math.max(1, Math.ceil(Math.log2(e.items.length)));
      }
      function declare(name, ty, line, dir) {
        if (sig[name]) {
          if (dir || sig[name].dir) return sig[name];
          throw new SynErr(`'${name}' is declared twice`, line);
        }
        const w = widthOf(ty);
        const s = { name, w, low: lowOf(ty), dir, bits: [], line };
        for (let i = 0; i < w; i++)
          s.bits.push(dir === 'input' && !prefix ? mk('in', name, i) : wire(prefix + name, i));
        sig[name] = s;
        return s;
      }
      function defineEnum(e) {
        let v = 0;
        e.items.forEach((it) => {
          if (it.val) v = cev(it.val);
          consts[it.name] = v;
          v++;
        });
      }
      mod.ports.forEach((pt) => {
        if (!pt.dir) throw new SynErr(`port '${pt.name}' has no direction`, pt.line);
        if (pt.ty && pt.ty.enumT) defineEnum(pt.ty.enumT);
        declare(pt.name, pt.ty, pt.line, pt.dir);
      });
      for (const it of mod.items) {
        if (it.t === 'param') {
          if (it.local || pvals[it.name] === undefined) consts[it.name] = cev(it.val);
          else consts[it.name] = pvals[it.name];
        } else if (it.t === 'enumdecl') defineEnum(it.e);
        else if (it.t === 'decl') declare(it.name, it.ty, it.line);
        else if (it.t === 'ignored') scopeWarn(`${it.what} ignored (not synthesizable)`, it.line);
      }
      // read a signal or constant
      function look(name, line) {
        if (sig[name]) return sig[name];
        if (consts[name] !== undefined) return null;
        throw new SynErr(`'${name}' is not declared`, line);
      }
      function natW(e, env) {
        switch (e.t) {
          case 'num':
            return e.fill ? 1 : e.size || (e.unsized ? 32 : 32);
          case 'id': {
            const s = look(e.name, e.line);
            return s ? s.w : 32;
          }
          case 'index':
            return 1;
          case 'range':
            return Math.abs(cev(e.h) - cev(e.l)) + 1;
          case 'ipart':
            return cev(e.w);
          case 'concat':
            return e.parts.reduce((a, x) => a + natW(x, env), 0);
          case 'rep':
            return cev(e.n) * e.parts.reduce((a, x) => a + natW(x, env), 0);
          case 'un':
            return ['~', '-', '+'].includes(e.op) ? natW(e.a, env) : 1;
          case 'bin':
            if (['==', '!=', '===', '!==', '<', '<=', '>', '>=', '&&', '||'].includes(e.op))
              return 1;
            if (['<<', '>>', '<<<', '>>>'].includes(e.op)) return natW(e.a, env);
            return Math.max(natW(e.a, env), natW(e.b, env));
          case 'tern':
            return Math.max(natW(e.a, env), natW(e.b, env));
          case 'clog2':
            return 32;
        }
        return 1;
      }
      const rd = (env, s) => (env && env.vals[s.name] ? env.vals[s.name] : s.bits);
      function ev(e, w, env) {
        switch (e.t) {
          case 'num': {
            if (e.fill) return Array(w).fill(e.fill === '1' ? 1 : 0);
            const v = numValue(e, scopeWarn);
            return ext(constBits(v.val, Math.max(w, e.size || 32)), w);
          }
          case 'clog2':
            return constBits(cev(e), w);
          case 'id': {
            const s = look(e.name, e.line);
            if (!s) return constBits(consts[e.name], w);
            return ext(rd(env, s), w);
          }
          case 'index': {
            const base = ev(e.e, natW(e.e, env), env);
            const low = e.e.t === 'id' && sig[e.e.name] ? sig[e.e.name].low : 0;
            if (isConst(e.i)) {
              const k = cev(e.i) - low;
              if (k < 0 || k >= base.length) {
                scopeWarn(`index ${k + low} is out of range`, e.line);
                return ext([0], w);
              }
              return ext([base[k]], w);
            }
            const sel = ev(e.i, natW(e.i, env), env);
            let r = 0;
            base.forEach((b, k) => {
              r = MUX(eqBits(sel, constBits(k + low, sel.length)), r, b);
            });
            return ext([r], w);
          }
          case 'range': {
            const base = ev(e.e, natW(e.e, env), env);
            const low = e.e.t === 'id' && sig[e.e.name] ? sig[e.e.name].low : 0;
            const h = cev(e.h) - low,
              l = cev(e.l) - low;
            return ext(base.slice(Math.min(h, l), Math.max(h, l) + 1), w);
          }
          case 'ipart': {
            if (!isConst(e.base))
              throw new SynErr('variable part-select is not supported by the light engine', e.line);
            const base = ev(e.e, natW(e.e, env), env);
            const b = cev(e.base),
              ww = cev(e.w);
            const l = e.dir === '+:' ? b : b - ww + 1;
            return ext(base.slice(l, l + ww), w);
          }
          case 'concat': {
            let r = [];
            for (let i = e.parts.length - 1; i >= 0; i--)
              r = r.concat(ev(e.parts[i], natW(e.parts[i], env), env));
            return ext(r, w);
          }
          case 'rep': {
            let one = [];
            for (let i = e.parts.length - 1; i >= 0; i--)
              one = one.concat(ev(e.parts[i], natW(e.parts[i], env), env));
            let r = [];
            for (let k = 0; k < cev(e.n); k++) r = r.concat(one);
            return ext(r, w);
          }
          case 'un': {
            if (e.op === '~') return ev(e.a, w, env).map(NOT);
            if (e.op === '+') return ev(e.a, w, env);
            if (e.op === '-') return add(ev(e.a, w, env).map(NOT), Array(w).fill(0), 1).s;
            const a = ev(e.a, natW(e.a, env), env);
            const r = {
              '!': NOT(redOr(a)),
              '&': redAnd(a),
              '|': redOr(a),
              '^': redXor(a),
              '~&': NOT(redAnd(a)),
              '~|': NOT(redOr(a)),
              '~^': NOT(redXor(a)),
              '^~': NOT(redXor(a)),
            }[e.op];
            return ext([r], w);
          }
          case 'bin': {
            const op = e.op;
            if (op === '&&' || op === '||') {
              const a = redOr(ev(e.a, natW(e.a, env), env)),
                b = redOr(ev(e.b, natW(e.b, env), env));
              return ext([op === '&&' ? AND(a, b) : OR(a, b)], w);
            }
            if (['==', '!=', '===', '!==', '<', '<=', '>', '>='].includes(op)) {
              const ww = Math.max(natW(e.a, env), natW(e.b, env));
              const a = ev(e.a, ww, env),
                b = ev(e.b, ww, env);
              let r;
              if (op === '==' || op === '===') r = eqBits(a, b);
              else if (op === '!=' || op === '!==') r = NOT(eqBits(a, b));
              else if (op === '<') r = ltBits(a, b);
              else if (op === '>') r = ltBits(b, a);
              else if (op === '<=') r = NOT(ltBits(b, a));
              else r = NOT(ltBits(a, b));
              return ext([r], w);
            }
            if (['<<', '>>', '<<<', '>>>'].includes(op)) {
              const a = ev(e.a, w, env);
              const left = op[0] === '<';
              const shiftBy = (bits, k) =>
                left
                  ? Array(Math.min(k, w)).fill(0).concat(bits).slice(0, w)
                  : bits
                      .slice(k)
                      .concat(Array(Math.min(k, w)).fill(0))
                      .slice(0, w);
              if (isConst(e.b)) return shiftBy(a, cev(e.b));
              const s = ev(e.b, natW(e.b, env), env);
              let cur = a;
              s.forEach((sb, k) => {
                if (k > 12) return;
                const sh = shiftBy(cur, 2 ** k);
                cur = cur.map((x, i) => MUX(sb, x, sh[i]));
              });
              return cur;
            }
            if (op === '*' || op === '/' || op === '%') {
              if (isConst(e.a) && isConst(e.b)) return constBits(cev(e), w);
              if (op === '*' && (isConst(e.b) || isConst(e.a))) {
                // shift-and-add by a constant
                const k = isConst(e.b) ? cev(e.b) : cev(e.a);
                const x = ev(isConst(e.b) ? e.a : e.b, w, env);
                let acc = Array(w).fill(0);
                for (let i = 0; i < w && i < 31; i++)
                  if ((k >> i) & 1) acc = add(acc, Array(i).fill(0).concat(x).slice(0, w), 0).s;
                return acc;
              }
              throw new SynErr(
                `'${op}' between two signals is not supported by the light engine (switch to Yosys)`,
                e.line,
              );
            }
            const a = ev(e.a, w, env),
              b = ev(e.b, w, env);
            if (op === '+') return add(a, b, 0).s;
            if (op === '-') return add(a, b.map(NOT), 1).s;
            if (op === '&') return a.map((x, i) => AND(x, b[i]));
            if (op === '|') return a.map((x, i) => OR(x, b[i]));
            if (op === '^') return a.map((x, i) => XOR(x, b[i]));
            return a.map((x, i) => NOT(XOR(x, b[i])));
          }
          case 'tern': {
            const c = redOr(ev(e.c, natW(e.c, env), env));
            const a = ev(e.a, w, env),
              b = ev(e.b, w, env);
            return a.map((x, i) => MUX(c, b[i], x));
          }
        }
        throw new SynErr('unsupported expression', e.line);
      }
      function isConst(e) {
        switch (e.t) {
          case 'num':
          case 'clog2':
            return true;
          case 'id':
            return !sig[e.name] && consts[e.name] !== undefined;
          case 'un':
            return isConst(e.a);
          case 'bin':
            return isConst(e.a) && isConst(e.b);
          case 'tern':
            return isConst(e.c) && isConst(e.a) && isConst(e.b);
        }
        return false;
      }
      // lvalue -> list of {s, k} bit targets (LSB first) or dynamic
      function targets(l, env) {
        if (l.t === 'concat') {
          let r = [];
          for (let i = l.parts.length - 1; i >= 0; i--) r = r.concat(targets(l.parts[i], env));
          return r;
        }
        if (l.t === 'id') {
          const s = look(l.name, l.line);
          if (!s) throw new SynErr(`cannot assign to constant '${l.name}'`, l.line);
          return s.bits.map((_, k) => ({ s, k }));
        }
        if (l.t === 'index' && l.e.t === 'id') {
          const s = look(l.e.name, l.line);
          if (isConst(l.i)) {
            const k = cev(l.i) - s.low;
            if (k < 0 || k >= s.w) throw new SynErr(`index out of range for '${s.name}'`, l.line);
            return [{ s, k }];
          }
          if (!env)
            throw new SynErr('variable index on the left side of assign is not supported', l.line);
          return [{ s, dyn: ev(l.i, natW(l.i, env), env) }];
        }
        if (l.t === 'range' && l.e.t === 'id') {
          const s = look(l.e.name, l.line);
          const h = cev(l.h) - s.low,
            lo = cev(l.l) - s.low;
          const r = [];
          for (let k = Math.min(h, lo); k <= Math.max(h, lo); k++) r.push({ s, k });
          return r;
        }
        if (l.t === 'ipart' && l.e.t === 'id') {
          const s = look(l.e.name, l.line);
          const b = cev(l.base),
            ww = cev(l.w);
          const lo = (l.dir === '+:' ? b : b - ww + 1) - s.low;
          const r = [];
          for (let k = lo; k < lo + ww; k++) r.push({ s, k });
          return r;
        }
        throw new SynErr('unsupported assignment target', l.line);
      }
      const drive = (s, k, v, line) => {
        const id = s.bits[k];
        if (N[id].k !== 'wire')
          throw new SynErr(`'${s.name}' is an input and cannot be assigned`, line);
        if (N[id].drv !== null)
          throw new SynErr(
            `'${s.name}${s.w > 1 ? '[' + (k + s.low) + ']' : ''}' is driven in more than one place`,
            line,
          );
        N[id].drv = v;
      };
      // procedural execution
      function exec(st, env) {
        switch (st.t) {
          case 'block':
            st.body.forEach((x) => exec(x, env));
            return;
          case 'asg': {
            const tg = targets(st.l, env);
            let w = 0;
            tg.forEach((t) => (w += t.dyn ? 1 : 1));
            const v = ev(st.r, Math.max(w, natW(st.r, env)), env);
            tg.forEach((t, i) => {
              const cur = env.vals[t.s.name] ? env.vals[t.s.name].slice() : t.s.bits.slice();
              if (t.dyn)
                cur.forEach((b, k) => {
                  cur[k] = MUX(eqBits(t.dyn, constBits(k + t.s.low, t.dyn.length)), b, v[i]);
                });
              else cur[t.k] = v[i];
              env.vals[t.s.name] = cur;
              env.assigned.add(t.s.name);
              if (st.nb) env.nb.add(t.s.name);
              else env.bl.add(t.s.name);
            });
            return;
          }
          case 'if': {
            if (isConst(st.c)) {
              if (cev(st.c)) exec(st.a, env);
              else if (st.b) exec(st.b, env);
              return;
            }
            const c = redOr(ev(st.c, natW(st.c, env), env));
            const ea = forkEnv(env),
              eb = forkEnv(env);
            exec(st.a, ea);
            if (st.b) exec(st.b, eb);
            joinEnv(env, c, ea, eb);
            return;
          }
          case 'case': {
            const sw = natW(st.s, env);
            const chain = [];
            st.items.forEach((it) => chain.push({ conds: it.labels, body: it.body }));
            const run = (i, en) => {
              if (i >= chain.length) {
                if (st.def) exec(st.def, en);
                return;
              }
              let c = 0;
              chain[i].conds.forEach((lb) => {
                const ww = Math.max(sw, natW(lb, en));
                const a = ev(st.s, ww, en);
                if (lb.t === 'num' && st.kind !== 'case' && /[?zx]/i.test(lb.digits || '')) {
                  const { val, mask } = numValue(lb, scopeWarn, true);
                  const b = constBits(val, ww),
                    mk2 = constBits(mask, ww);
                  c = OR(c, redAnd(a.map((x, k) => (mk2[k] ? NOT(XOR(x, b[k])) : 1))));
                } else c = OR(c, eqBits(a, ev(lb, ww, en)));
              });
              if (c === 1) {
                exec(chain[i].body, en);
                return;
              }
              if (c === 0) {
                run(i + 1, en);
                return;
              }
              const ea = forkEnv(en),
                eb = forkEnv(en);
              exec(chain[i].body, ea);
              run(i + 1, eb);
              joinEnv(en, c, ea, eb);
            };
            if (!st.def && sw <= 8 && st.items.length) {
              // full case without default: last item acts as default
              const vals = new Set();
              let ok = true;
              st.items.forEach((it) =>
                it.labels.forEach((lb) => {
                  if (!isConst(lb) || (lb.t === 'num' && /[?zx]/i.test(lb.digits || '')))
                    ok = false;
                  else vals.add(cev(lb));
                }),
              );
              if (ok && vals.size === 2 ** sw) {
                const last = chain.pop();
                st = Object.assign({}, st, { def: last.body });
              }
            }
            run(0, env);
            return;
          }
          case 'for': {
            const saved = consts[st.v];
            consts[st.v] = cev(st.init);
            let guard = 0;
            while (cev(st.cond)) {
              if (++guard > 256) throw new SynErr('for loop runs more than 256 times', st.line);
              exec(st.body, env);
              consts[st.v] = cev(st.step);
            }
            if (saved === undefined) delete consts[st.v];
            else consts[st.v] = saved;
            return;
          }
        }
      }
      const forkEnv = (env) => ({
        vals: Object.assign({}, env.vals),
        assigned: new Set(env.assigned),
        nb: env.nb,
        bl: env.bl,
      });
      function joinEnv(env, c, ea, eb) {
        const names = new Set([...ea.assigned, ...eb.assigned]);
        names.forEach((n) => {
          const s = sig[n];
          const a = ea.vals[n] || rd(env, s),
            b = eb.vals[n] || rd(env, s);
          env.vals[n] = a.map((x, i) => MUX(c, b[i], x));
          env.assigned.add(n);
        });
      }
      function reaches(root, target, limit = 4000) {
        const seen = new Set();
        const st = [root];
        while (st.length && seen.size < limit) {
          const x = st.pop();
          if (x === target) return true;
          if (x < 2 || seen.has(x)) continue;
          seen.add(x);
          const n = N[x];
          if (n.k === 'dff' || n.k === 'in') continue;
          if (n.k === 'wire') {
            if (n.drv !== null) st.push(n.drv);
            continue;
          }
          [n.a, n.b, n.s].forEach((y) => {
            if (typeof y === 'number') st.push(y);
          });
        }
        return false;
      }
      const newEnv = () => ({ vals: {}, assigned: new Set(), nb: new Set(), bl: new Set() });
      // continuous assigns, always blocks, instances
      for (const it of mod.items) {
        if (it.t === 'assign') {
          const tg = targets(it.l, null);
          const v = ev(it.r, Math.max(tg.length, natW(it.r, null)), null);
          tg.forEach((t, i) => drive(t.s, t.k, v[i], it.line));
        } else if (it.t === 'comb') {
          const env = newEnv();
          exec(it.body, env);
          if (env.nb.size)
            scopeWarn(`use '=' (blocking) in always_comb, not '<=' (line ${it.line})`, it.line);
          env.assigned.forEach((n) => {
            const s = sig[n];
            env.vals[n].forEach((v, k) => {
              if (reaches(v, s.bits[k]))
                (latchSeen = true),
                  scopeWarn(
                    `latch: '${n}' is not assigned on every path of the always_comb block, so it has to remember its old value. Add a default assignment at the top of the block or an else/default branch.`,
                    it.line,
                  );
              drive(s, k, v, it.line);
            });
          });
        } else if (it.t === 'ff') {
          let clk = it.sens[0],
            rst = null,
            body = it.body;
          while (body.t === 'block' && body.body.length === 1) body = body.body[0];
          if (it.sens.length === 2) {
            if (body.t !== 'if')
              throw new SynErr(
                'with an async reset, the always_ff body must start with if (reset)',
                it.line,
              );
            const c = body.c;
            let rn = null,
              active;
            if (c.t === 'id') {
              rn = c.name;
              active = 1;
            } else if (c.t === 'un' && (c.op === '!' || c.op === '~') && c.a.t === 'id') {
              rn = c.a.name;
              active = 0;
            } else if (c.t === 'bin' && c.op === '==' && c.a.t === 'id' && isConst(c.b)) {
              rn = c.a.name;
              active = cev(c.b) ? 1 : 0;
            }
            const rs = it.sens.find((s) => s.name === rn);
            if (!rs)
              throw new SynErr(
                'the if condition must test the reset signal from the sensitivity list',
                body.line,
              );
            clk = it.sens.find((s) => s !== rs);
            rst = { name: rn, active };
            if ((rs.edge === 'negedge') !== (active === 0))
              scopeWarn(`reset '${rn}' edge does not match the if condition`, it.line);
          }
          const cs = look(clk.name, it.line);
          const ck = cs.bits[0];
          const nenv = newEnv();
          exec(rst ? body.b || { t: 'block', body: [] } : body, nenv);
          let renv = null;
          if (rst) {
            renv = newEnv();
            exec(body.a, renv);
          }
          if (nenv.bl.size)
            scopeWarn(`use '<=' (non-blocking) in always_ff, not '=' (line ${it.line})`, it.line);
          const names = new Set([...nenv.assigned, ...(renv ? renv.assigned : [])]);
          names.forEach((n) => {
            const s = sig[n];
            s.bits.forEach((q, k) => {
              const d = nenv.vals[n] ? nenv.vals[n][k] : q;
              let rv = null;
              if (renv && renv.vals[n]) {
                rv = renv.vals[n][k];
                if (rv > 1) throw new SynErr(`reset value of '${n}' must be a constant`, body.line);
              }
              N.push({
                k: 'dff',
                d,
                clk: ck,
                neg: clk.edge === 'negedge',
                rst: rv === null ? null : look(rst.name).bits[0],
                ract: rst ? rst.active : 1,
                rv,
                name: prefix + n,
                bit: k,
              });
              drive(s, k, N.length - 1, it.line);
            });
          });
        } else if (it.t === 'inst') {
          const sub = byName[it.mod];
          if (!sub) throw new SynErr(`module '${it.mod}' is not defined`, it.line);
          const pv = {};
          it.pov.forEach((o, i) => {
            const nm = o.name || (sub.params[i] || {}).name;
            if (!nm) throw new SynErr('too many parameter overrides', it.line);
            pv[nm] = cev(o.val);
          });
          const pre = `${prefix}${it.inst}.`;
          instCount++;
          const child = elab(sub, pv, pre, depth + 1);
          it.conns.forEach((cn, i) => {
            const pt = cn.name ? sub.ports.find((q) => q.name === cn.name) : sub.ports[i];
            if (!pt)
              throw new SynErr(
                cn.name
                  ? `module '${sub.name}' has no port '${cn.name}'`
                  : 'too many port connections',
                it.line,
              );
            if (!cn.e) return;
            const cs2 = child[pt.name];
            if (pt.dir === 'input') {
              const v = ev(cn.e, cs2.w, null);
              cs2.bits.forEach((b, k) => {
                N[b].drv = v[k];
              });
            } else {
              const tg = targets(cn.e, null);
              tg.forEach((t, k) => {
                if (k < cs2.w) drive(t.s, t.k, cs2.bits[k], it.line);
              });
            }
          });
          sub.ports.forEach((pt) => {
            if (
              pt.dir === 'input' &&
              !it.conns.some((c, i) => (c.name ? c.name === pt.name : sub.ports[i] === pt))
            )
              scopeWarn(`input '${pt.name}' of ${it.inst} is not connected`, it.line);
          });
        }
      }
      Object.values(sig).forEach((s) => {
        if (
          s.dir !== 'input' &&
          s.bits.every((b) => N[b].k === 'wire' && N[b].drv === null) &&
          depth === 0 &&
          s.dir === 'output'
        )
          scopeWarn(`output '${s.name}' is never assigned`, s.line);
      });
      return sig;
    }
    function constEval(e, consts) {
      switch (e.t) {
        case 'num':
          if (e.fill) return e.fill === '1' ? 1 : 0;
          return Number(numValue(e).val);
        case 'id':
          if (consts[e.name] === undefined)
            throw new SynErr(`'${e.name}' must be a constant here`, e.line);
          return consts[e.name];
        case 'clog2': {
          const v = constEval(e.a, consts);
          return v <= 1 ? 0 : Math.ceil(Math.log2(v));
        }
        case 'un': {
          const a = constEval(e.a, consts);
          return (
            { '-': -a, '+': a, '!': a ? 0 : 1, '~': ~a }[e.op] ??
            (() => {
              throw new SynErr('unsupported constant operator', e.line);
            })()
          );
        }
        case 'tern':
          return constEval(e.c, consts) ? constEval(e.a, consts) : constEval(e.b, consts);
        case 'bin': {
          const a = constEval(e.a, consts),
            b = constEval(e.b, consts);
          switch (e.op) {
            case '+':
              return a + b;
            case '-':
              return a - b;
            case '*':
              return a * b;
            case '/':
              return Math.trunc(a / b);
            case '%':
              return a % b;
            case '<<':
              return a << b;
            case '>>':
              return a >>> b;
            case '==':
              return +(a === b);
            case '!=':
              return +(a !== b);
            case '<':
              return +(a < b);
            case '<=':
              return +(a <= b);
            case '>':
              return +(a > b);
            case '>=':
              return +(a >= b);
            case '&&':
              return +(a && b);
            case '||':
              return +(a || b);
            case '&':
              return a & b;
            case '|':
              return a | b;
            case '^':
              return a ^ b;
          }
        }
      }
      throw new SynErr('expected a constant expression', e.line);
    }
    const topSig = elab(top, {}, '', 0);

    /* rebuild: resolve wires, re-simplify, lower to the chosen gate set */
    const ffq = [],
      memo = new Map(),
      onStack = new Set(),
      fb = new Map();
    let loopWarned = false;
    const L = {
      // lowering
      not: (a) => NOT(a),
      and: (a, b) => (mode === 'nand' ? NOT(nand(a, b)) : AND(a, b)),
      or: (a, b) => (mode === 'nand' ? nand(NOT(a), NOT(b)) : OR(a, b)),
      xor: (a, b) => (mode === 'std' ? XOR(a, b) : L.or(L.and(a, NOT(b)), L.and(NOT(a), b))),
      mux: (a, b, s) => (mode === 'std' ? MUX(s, a, b) : L.or(L.and(s, b), L.and(NOT(s), a))),
    };
    function nand(a, b) {
      if (a === 0 || b === 0) return 1;
      if (a === 1) return NOT(b);
      if (b === 1) return NOT(a);
      if (a === b) return NOT(a);
      return a < b ? mk('nand', a, b) : mk('nand', b, a);
    }
    function rb(id) {
      if (id < 2) return id;
      if (memo.has(id)) return memo.get(id);
      const n = N[id];
      if (n.k === 'in') {
        memo.set(id, id);
        return id;
      }
      if (onStack.has(id)) {
        if (!loopWarned && !latchSeen) {
          loopWarned = true;
          warn('combinational loop: a signal depends on itself without a flip-flop in between');
        }
        let ph = fb.get(id);
        if (ph === undefined) {
          N.push({ k: 'wire', name: n.name, drv: null });
          ph = N.length - 1;
          fb.set(id, ph);
        }
        return ph;
      }
      let r;
      if (n.k === 'dff') {
        N.push({ k: 'dffo', src: n });
        r = N.length - 1;
        memo.set(id, r);
        ffq.push(r);
        return r;
      }
      if (n.k === 'wire') {
        let t = id,
          g = 0;
        while (t >= 2 && N[t].k === 'wire' && N[t].drv !== null && g++ < 10000) t = N[t].drv;
        if (t >= 2 && N[t].k === 'wire') {
          warn(`'${N[t].name}' is used but never assigned; treated as 0`);
          t = 0;
        }
        r = rb(t);
        memo.set(id, r);
        return r;
      }
      onStack.add(id);
      if (n.k === 'not') r = L.not(rb(n.a));
      else if (n.k === 'mux') r = L.mux(rb(n.a), rb(n.b), rb(n.s));
      else r = L[n.k](rb(n.a), rb(n.b));
      onStack.delete(id);
      memo.set(id, r);
      if (fb.has(id)) N[fb.get(id)].drv = r;
      return r;
    }
    const outs = {};
    Object.values(topSig).forEach((s) => {
      if (s.dir === 'output') outs[s.name] = s.bits.map(rb);
    });
    for (let i = 0; i < ffq.length; i++) {
      const r = ffq[i],
        n = N[r].src;
      N[r].d = rb(n.d);
      N[r].clk = rb(n.clk);
      N[r].rst = n.rst === null ? null : rb(n.rst);
    }

    /* export Yosys-style JSON */
    let netId = 2;
    const netOf = new Map();
    const cells = {};
    let cn = 0;
    const ins = {};
    Object.values(topSig).forEach((s) => {
      if (s.dir === 'input')
        ins[s.name] = s.bits.map((b) => {
          const x = netId++;
          netOf.set(b, x);
          return x;
        });
    });
    const cellFor = {
      not: '$_NOT_',
      and: '$_AND_',
      or: '$_OR_',
      xor: '$_XOR_',
      mux: '$_MUX_',
      nand: '$_NAND_',
    };
    function net(id) {
      if (id === 0) return '0';
      if (id === 1) return '1';
      let guard = 0;
      while (N[id].k === 'wire') {
        if (N[id].drv === null || ++guard > 1000) return '0';
        id = N[id].drv;
        if (id < 2) return String(id);
      }
      if (netOf.has(id)) return netOf.get(id);
      const n = N[id];
      const y = netId++;
      netOf.set(id, y);
      if (n.k === 'dffo') {
        const s = n.src;
        let type = `$_DFF_${s.neg ? 'N' : 'P'}_`;
        const conn = { C: [net(n.clk)], D: [net(n.d)], Q: [y] };
        const dir = { C: 'input', D: 'input', Q: 'output' };
        if (n.rst !== null) {
          type = `$_DFF_${s.neg ? 'N' : 'P'}${s.ract ? 'P' : 'N'}${s.rv}_`;
          conn.R = [net(n.rst)];
          dir.R = 'input';
        }
        cells[`ff${cn++}`] = {
          type,
          hide_name: 1,
          port_directions: dir,
          connections: conn,
          attributes: { src: s.name + (topSigW(s.name) > 1 ? `[${s.bit}]` : '') },
        };
      } else {
        const conn = { A: [net(n.a)], Y: [y] };
        const dir = { A: 'input', Y: 'output' };
        if (n.k !== 'not') {
          conn.B = [net(n.b)];
          dir.B = 'input';
        }
        if (n.k === 'mux') {
          conn.S = [net(n.s)];
          dir.S = 'input';
        }
        cells[`g${cn++}`] = {
          type: cellFor[n.k],
          hide_name: 1,
          port_directions: dir,
          connections: conn,
          attributes: {},
        };
      }
      return y;
    }
    function topSigW(nm) {
      const s = topSig[nm.split('.').pop()];
      return s ? s.w : 1;
    }
    const ports = {};
    Object.entries(ins).forEach(([k, bits]) => {
      ports[k] = { direction: 'input', bits };
    });
    Object.entries(outs).forEach(([k, bits]) => {
      ports[k] = { direction: 'output', bits: bits.map(net) };
    });
    const json = {
      creator: 'Gate Lab light engine',
      modules: {
        [top.name]: {
          attributes: { top: '00000000000000000000000000000001' },
          ports,
          cells,
          netnames: {},
        },
      },
    };
    return { json, warnings, top: top.name, modules: mods.map((m) => m.name) };
  }
  function numValue(e, warnFn, wantMask) {
    const bits = { b: 1, o: 3, h: 4 }[e.base];
    let val = 0n,
      mask = 0n;
    if (e.base === 'd') {
      if (/[xz?]/i.test(e.digits)) {
        warnFn && warnFn('x/z values are treated as 0');
        return { val: 0n, mask: 0n };
      }
      val = BigInt(e.digits);
      mask = -1n;
    } else
      for (const ch of e.digits.toLowerCase()) {
        val <<= BigInt(bits);
        mask <<= BigInt(bits);
        if ('xz?'.includes(ch)) {
          if (!wantMask && warnFn) warnFn('x/z values are treated as 0');
          continue;
        }
        val |= BigInt(parseInt(ch, 16));
        mask |= (1n << BigInt(bits)) - 1n;
      }
    if (e.size) {
      val = BigInt.asUintN(e.size, val);
      mask = BigInt.asUintN(e.size, mask);
    }
    return { val, mask };
  }
  G.LiteSynth = { synth, SynErr };
})(typeof window !== 'undefined' ? window : globalThis);
