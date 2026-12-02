/* Hebrew translation for Gate Lab; the language comes from the main page via postMessage */

{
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
      var t0 = s.trim(),
        t = t0.replace(/\s+/g, ' ');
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
      return r === undefined ? s : s.replace(t0, r);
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

  const GL_HE = {
    'Write SystemVerilog, get the logic gates. Synthesis runs inside your browser, nothing is sent to a server.':
      'כתוב SystemVerilog וקבל את השערים הלוגיים. הסינתזה רצה בתוך הדפדפן, ושום דבר לא נשלח לשרת.',
    Example: 'דוגמה',
    Gates: 'שערים',
    Blocks: 'בלוקים',
    'Gate set': 'סט שערים',
    'AND, OR, NOT only': 'רק AND, OR, NOT',
    'NAND + NOT only': 'רק NAND + NOT',
    Auto: 'אוטומטי',
    Synthesize: 'סנתז',
    Schematic: 'שרטוט',
    'Gate schematic': 'שרטוט שערים',
    'Block schematic': 'שרטוט בלוקים',
    Ready: 'מוכן',
    'Change history': 'היסטוריית שינויים',
    'Every working version is saved here as you type. Click one to go back to it.':
      'כל גרסה תקינה נשמרת כאן בזמן ההקלדה. לחץ על אחת כדי לחזור אליה.',
    'first version': 'גרסה ראשונה',
    'same circuit': 'אותו מעגל',
    'Empty (write your own)': 'ריק (כתוב בעצמך)',
    'Nothing here yet': 'עדיין אין כאן כלום',
    'Write a module in the editor, or choose an example from the menu above.':
      'כתוב מודול בעורך, או בחר דוגמה מהתפריט למעלה.',
    'Write your SystemVerilog module here…': 'כתוב כאן את מודול ה-SystemVerilog שלך…',
    'Synthesize a design to try its inputs here.': 'סנתז תכנון כדי לנסות כאן את הכניסות שלו.',
    'Synthesizing…': 'מסנתז…',
    Error: 'שגיאה',
    'Pinch to zoom · two fingers to move': 'צביטה לזום · שתי אצבעות להזזה',
    'Click the schematic to move and zoom': 'לחץ על השרטוט כדי להזיז ולהגדיל',
    'Pinch to zoom · two fingers to move · Esc to stop':
      'צביטה לזום · שתי אצבעות להזזה · Esc לעצירה',
    Fit: 'התאם',
    'Try it': 'נסה',
    'Flip the inputs. Wires carrying a 1 turn magenta on the schematic.':
      'שנה את הכניסות. חוטים שנושאים 1 נצבעים בוורוד בשרטוט.',
    'Set the inputs, then press Clock tick. Async reset acts immediately. Wires carrying a 1 turn magenta.':
      'קבע את הכניסות ואז לחץ על פעימת שעון. איפוס אסינכרוני פועל מיד. חוטים שנושאים 1 נצבעים בוורוד.',
    'The simulator runs on the gate netlist. Switch to Gates view to try inputs.':
      'הסימולטור עובד על רשת השערים. עבור לתצוגת שערים כדי לנסות כניסות.',
    'Clock tick ↑': 'פעימת שעון ↑',
    'Clear history': 'נקה היסטוריה',
    Circuit: 'המעגל',
    gates: 'שערים',
    blocks: 'בלוקים',
    'flip-flops': 'דלגלגים',
    'logic levels': 'רמות לוגיקה',
    'D flip-flop': 'דלגלג D',
    'D flip-flop, async reset': 'דלגלג D, איפוס אסינכרוני',
    Adder: 'מחבר',
    Subtractor: 'מחסר',
    Multiplexer: 'מרבב',
    Register: 'רגיסטר',
    'Register, async reset': 'רגיסטר, איפוס אסינכרוני',
    'Equal (==)': 'שוויון (==)',
    'Less than': 'קטן מ-',
    Latch: 'Latch',
    Messages: 'הודעות',
    'Full synthesis log': 'יומן סינתזה מלא',
    'Truth table': 'טבלת אמת',
    'Computed from the gates above. Click a row to load it into the inputs.':
      'מחושבת מהשערים שלמעלה. לחץ על שורה כדי לטעון אותה לכניסות.',
    'How it works': 'איך זה עובד',
    'Works well': 'עובד טוב',
    'Not supported': 'לא נתמך',
    'your code': 'הקוד שלך',
    'Loading the schematic renderer…': 'טוען את מצייר השרטוטים…',
    'Yosys could not load here, using the Light engine': 'Yosys לא נטען כאן, משתמשים במנוע Light',
    'Blocks view needs the Yosys engine. Showing gates.':
      'תצוגת בלוקים דורשת את מנוע Yosys. מוצגים שערים.',
    '2:1 multiplexer': 'מרבב 2:1',
    '4:1 multiplexer (case)': 'מרבב 4:1 (case)',
    'Full adder': 'מחבר מלא',
    '4-bit ripple-carry adder': 'מחבר ripple-carry של 4 ביט',
    '2-to-4 decoder': 'מפענח 2 ל-4',
    'Priority encoder (casez)': 'מקודד עדיפויות (casez)',
    '4-bit ALU': 'ALU של 4 ביט',
    'D flip-flop, async reset ': 'דלגלג D, איפוס אסינכרוני',
    '4-bit counter': 'מונה 4 ביט',
    'FSM: detect 101': 'FSM: זיהוי 101',
    'Mistake: latch': 'טעות: latch',
    'Code → Gates': 'מקוד לשערים',
    'Gates → Code': 'משערים לקוד',
    '⇄ Switch direction': '⇄ החלף כיוון',
    'Write SystemVerilog, see the gates.': 'כתוב SystemVerilog, ראה את השערים.',
    'Draw gates, get the SystemVerilog.': 'צייר שערים, קבל את ה-SystemVerilog.',
    'Draw gates, get Verilog': 'צייר שערים, קבל Verilog',
    'The other direction: place gates, wire them up, and the SystemVerilog is written for you.':
      'הכיוון ההפוך: הנח שערים, חבר אותם בחוטים, וקוד ה-SystemVerilog נכתב בשבילך.',
    '+ Input': '+ כניסה',
    '+ Clock': '+ שעון',
    '+ Output': '+ יציאה',
    Drawing: 'ציור',
    Name: 'שם',
    Delete: 'מחק',
    '↶ Undo': '↶ בטל',
    '↷ Redo': '↷ בצע שוב',
    'Undo (Ctrl+Z)': 'ביטול (Ctrl+Z)',
    'Redo (Ctrl+Shift+Z)': 'ביצוע חוזר (Ctrl+Shift+Z)',
    'Empty drawing': 'ציור ריק',
    'Add inputs, gates and outputs with the buttons above.':
      'הוסף כניסות, שערים ויציאות בעזרת הכפתורים למעלה.',
    'Start from': 'התחל מ',
    'Half adder': 'חצי מחבר',
    '2:1 multiplexer from gates': 'מרבב 2:1 משערים',
    'Toggle flip-flop': 'דלגלג T (היפוך)',
    '2-bit ripple-carry adder': 'מחבר ripple-carry של 2 ביט',
    '4:1 multiplexer from 2:1 muxes': 'מרבב 4:1 ממרבבי 2:1',
    'Majority of 3': 'רוב מתוך 3',
    'XOR from NAND gates only': 'XOR משערי NAND בלבד',
    'D flip-flop register': 'רגיסטר דלגלג D',
    '2-bit counter': 'מונה 2 ביט',
    'FSM: detect two 1s in a row': 'FSM: זיהוי שני 1 ברצף',
    'Mistake: loop without a flip-flop (SR latch)': 'טעות: לולאה בלי דלגלג (SR latch)',
    'Drag empty space to move · Ctrl + wheel or pinch to zoom':
      'גרור שטח ריק להזזה · Ctrl + גלגלת או צביטה לזום',
    Clear: 'נקה',
    'Generated SystemVerilog': 'SystemVerilog שנוצר',
    'No warnings': 'אין אזהרות',
    '1 warning, see the comments': 'אזהרה אחת, ראה בהערות',
    'Module name': 'שם המודול',
    Copy: 'העתק',
    Copied: 'הועתק',
    'Synthesize this code ↑': 'סנתז את הקוד הזה ↑',
    'Drag from one pin to another to draw a wire, or tap one pin and then the other. Drag a part to move it. Click the 0/1 on an input to flip it: wires carrying a 1 turn magenta. Select a part or wire and press Delete to remove it.':
      'גרור מפין לפין כדי למתוח חוט, או הקש על פין אחד ואז על השני. גרור רכיב כדי להזיז אותו. לחץ על ה-0/1 של כניסה כדי להפוך אותו: חוטים שנושאים 1 נצבעים בוורוד. בחר רכיב או חוט ולחץ Delete כדי למחוק.',
  };
  const GL_RX = [
    [
      '^Error on line (\\d+)\\. Showing the last working circuit\\.$',
      'שגיאה בשורה $1. מוצג המעגל התקין האחרון.',
    ],
    [
      '^The code has an error\\. Showing the last working circuit\\.$',
      'יש שגיאה בקוד. מוצג המעגל התקין האחרון.',
    ],
    ['^Loading Yosys \\(WebAssembly\\)…(.*)$', 'טוען את Yosys (WebAssembly)…$1'],
    ['^Yosys (\\S*) ready$', 'Yosys $1 מוכן'],
    ['^cycle (\\d+)$', 'מחזור $1'],
    ['^(\\d+) warnings, see the comments$', '$1 אזהרות, ראה בהערות'],
    ['^line (\\d+)$', 'שורה $1'],
    ['^Light engine · (\\d+) ms$', 'מנוע Light · $1 ms'],
    ["^Synthesized '(.+)' with no warnings\\.$", "'$1' סונתז בלי אזהרות."],
  ];
  const i18n = makeI18n(document, {
    mode: 'exact',
    dicts: { he: GL_HE },
    rx: { he: GL_RX },
    skip: 'script,style,pre,textarea,.lines,#log,.tt,svg,.wave,code',
  });
  const apply = (l) => {
    i18n.set(l);
    document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr';
    document.documentElement.lang = l === 'he' ? 'he' : 'en';
  };
  let l0 = 'en';
  try {
    l0 = localStorage.getItem('site.lang') || 'en';
  } catch (e) {}
  if (l0 === 'he') apply('he');
  window.addEventListener('message', (e) => {
    if (e.data && e.data.siteLang) apply(e.data.siteLang);
  });
}
