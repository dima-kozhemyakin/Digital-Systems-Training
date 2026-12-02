/* makeI18n(doc, opts): translates page text in place and keeps the originals so the language can be switched back */
function makeI18n(doc, opts) {
  var orig = new WeakMap(),
    last = new WeakMap(),
    oattr = new WeakMap(),
    lang = 'src',
    keys = {},
    ATTRS = ['title', 'placeholder', 'aria-label'];
  Object.keys(opts.dicts).forEach(function (l) {
    keys[l] = Object.keys(opts.dicts[l]).sort(function (a, b) {
      return b.length - a.length;
    });
  });
  function tr(s) {
    var D = opts.dicts[lang];
    if (!D) return s;
    if (opts.mode === 'sub') {
      if (!opts.test.test(s)) return s;
      var o = s;
      keys[lang].forEach(function (k) {
        if (o.indexOf(k) >= 0) o = o.split(k).join(D[k]);
      });
      return o;
    }
    var t = s.trim();
    if (!t) return s;
    var r = D[t];
    if (r === undefined) {
      var rx = (opts.rx && opts.rx[lang]) || [];
      for (var i = 0; i < rx.length; i++) {
        var m = new RegExp(rx[i][0]).exec(t);
        if (m) {
          r = rx[i][1].replace(/\$(\d)/g, function (_, j) {
            return m[j];
          });
          break;
        }
      }
    }
    return r === undefined ? s : s.replace(t, r);
  }
  function skip(n) {
    var e = n.nodeType === 1 ? n : n.parentElement;
    return !e || !!e.closest(opts.skip);
  }
  function text(n) {
    if (skip(n)) return;
    var cur = n.nodeValue,
      o = orig.get(n);
    if (o === undefined || cur !== last.get(n)) {
      o = cur;
      orig.set(n, o);
    }
    var t = tr(o);
    last.set(n, t);
    if (cur !== t) n.nodeValue = t;
  }
  function el(e) {
    if (skip(e)) return;
    var m = oattr.get(e);
    if (!m) {
      m = {};
      oattr.set(e, m);
    }
    ATTRS.forEach(function (a) {
      if (!e.hasAttribute(a)) return;
      var cur = e.getAttribute(a);
      if (m[a] === undefined || cur !== m['_' + a]) m[a] = cur;
      var t = tr(m[a]);
      m['_' + a] = t;
      if (cur !== t) e.setAttribute(a, t);
    });
  }
  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    el(root);
    var w = doc.createTreeWalker(root, 5),
      n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) text(n);
      else el(n);
    }
  }
  var busy = false,
    mo = new MutationObserver(function (ms) {
      if (busy) return;
      busy = true;
      ms.forEach(function (m) {
        if (m.type === 'characterData') text(m.target);
        else if (m.type === 'attributes') el(m.target);
        else m.addedNodes.forEach(walk);
      });
      mo.takeRecords();
      busy = false;
    });
  mo.observe(doc.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS,
  });
  var title0 = doc.title;
  return {
    set: function (l) {
      lang = opts.dicts[l] ? l : 'src';
      busy = true;
      walk(doc.body);
      mo.takeRecords();
      busy = false;
      if (opts.mode === 'sub') doc.title = tr(title0);
    },
    get: function () {
      return lang;
    },
  };
}
