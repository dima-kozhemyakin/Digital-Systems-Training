/* Single-Cycle RISC-V lab: CPU diagram, instruction simulator, exam and reference tabs */

// Vector image of the CPU block diagram
const IMAGE = 'img/riscv-diagram.svg';

const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
// CPU components: [id, short name, full name, x, y, width, height (hotspot on the diagram),
//   what it does, how it is built, inputs, outputs, example, kind]
// prettier-ignore
const P=[
['pcm','MUX PC','PC Selector',153,259,32,85,'Выбирает адрес следующей инструкции. На входе 0 — PC+4, на входе 1 — результат ALU.','Два 32-битных входа, 32 однобитных MUX 2:1.','PC+4; ALU; PCSel','Next PC','beq при выполненном условии: PCSel=1, иначе 0.','mux'],
['pc','PC','Program Counter',197,243,51,113,'Хранит адрес текущей инструкции. Обновляется на границе такта.','32-битный регистр из D-триггеров; вход D получает Next PC.','Next PC; clk','Текущий PC','PC=100 → обычная команда обновляет PC до 104.','register'],
['plus','+4','Incrementer',294,211,44,69,'Получает адрес следующей 32-битной инструкции.','32-битный сумматор с постоянным операндом 4 (может быть оптимизирован).','PC; 4','PC+4','100+4=104. Это байтовые адреса.','adder'],
['im','IMEM','Instruction Memory',286,292,86,96,'Возвращает машинный код инструкции по адресу PC.','Массив памяти, декодер адреса и логика чтения.','PC','inst[31:0]','По адресу 100 читается 32-битная команда.','memory'],
['reg','Reg[]','Register File',488,223,115,198,'Хранит 32 регистра x0–x31. Читает два операнда одновременно, записывает один при RegWEn=1. x0 всегда 0.','Два порта чтения, декодер записи, 31 изменяемый 32-битный регистр и константа x0.','AddrA=rs1; AddrB=rs2; AddrD=rd; DataD=wb; RegWEn; clk','DataA=Reg[rs1]; DataB=Reg[rs2]','add x5,x1,x2: читаем x1,x2; записываем результат в x5.','regfile'],
['imm','ImmGen','Immediate Generator',469,422,75,111,'Извлекает immediate из инструкции. Положение битов зависит от формата I/S/B/J/U.','Перестановка проводов, выбор формата, расширение знака до 32 бит; для B/J младший бит равен 0.','inst[31:7]; ImmSel','imm[31:0]','addi x5,x1,-4 → imm=0xFFFFFFFC.','imm'],
['branch','Branch Comp.','Branch Comparator',638,300,81,105,'Сравнивает значения rs1 и rs2; определяет равенство и отношение меньше. Control Unit решает, брать ли переход.','XOR/XNOR и свёртка для равенства; компаратор меньше; выбор signed/unsigned через BrUn.','Reg[rs1]; Reg[rs2]; BrUn','BrEq; BrLT','beq: нужен BrEq=1; blt: нужен BrLT=1.','compare'],
['asel','MUX A','A Selector',786,243,32,72,'Выбирает первый операнд ALU: Reg[rs1] при 0 или PC при 1.','32 параллельных однобитных MUX.','Reg[rs1]; PC; ASel','ALU A','add: ASel=0; beq/jal для адреса цели: ASel=1.','mux'],
['bsel','MUX B','B Selector',769,319,36,73,'Выбирает второй операнд ALU: Reg[rs2] при 0 или immediate при 1.','32 параллельных однобитных MUX.','Reg[rs2]; imm; BSel','ALU B','add: BSel=0; addi/lw: BSel=1.','mux'],
['alu','ALU','Arithmetic Logic Unit',828,251,58,138,'Вычисляет арифметический или логический результат, адрес памяти либо адрес перехода.','Сумматор/вычитатель, логические операции, сдвигатель, сравнение SLT и MUX результата.','A; B; ALUCtrl','32-битный результат','lw x5,8(x1): ALU вычисляет адрес x1+8, а не данные из памяти.','alu'],
['dm','DMEM','Data Memory',929,273,136,114,'Хранит данные. lw читает слово по адресу ALU, sw записывает Reg[rs2] по тому же адресу.','Массив ячеек памяти, адресный декодер, порты чтения/записи, разрешение записи.','Addr=ALU; DataW=Reg[rs2]; MemRW; clk','DataR','sw x2,8(x1): запись x2 в память по адресу x1+8.','memory'],
['wb','MUX WB','Writeback Selector',1107,251,31,106,'Выбирает источник записи в регистры: 0=DMEM, 1=ALU, 2=PC+4.','32-битный MUX 3:1 (например, сеть MUX 2:1).','mem; alu; pc+4; WBSel','wb → DataD','lw: WBSel=0; add: 1; jal: 2.','mux3'],
['aluc','ALU Ctrl','ALU Control',807,440,104,94,'Преобразует тип операции и поля funct3/funct7 в управляющий код ALU.','Комбинационный декодер, логические элементы и таблица соответствий.','ALUSel; funct3; funct7','ALUCtrl','Для add и sub различается funct7, хотя funct3 одинаково.','decode'],
['ctrl','Control Unit','Блок управления',117,558,1040,101,'Определяет управляющие сигналы для всего datapath. Использует opcode, funct3, BrEq и BrLT.','Комбинационная логика, декодеры и выбор сигналов в зависимости от инструкции.','inst[14:12,6:2]; BrEq; BrLT','PCSel; ImmSel; RegWEn; BrUn; BSel; ASel; ALUSel; MemRW; WBSel','lw: RegWEn=1, ASel=0, BSel=1, ALU=ADD, WBSel=0.','control']
].map(([id,name,full,x,y,w,h,desc,inside,input,output,example,kind])=>({id,name,full,x,y,w,h,desc,inside,input,output,example,kind}));
const get = (id) => P.find((p) => p.id === id);
const N = {
  mux: [
    'MUX 2:1',
    'Y = (~S & A) | (S & B). При S=0 проходит A, при S=1 — B. Один такой блок нужен на каждый бит.',
  ],
  mux3: [
    'MUX 3:1',
    'Два каскада MUX могут выбрать один из трёх 32-битных входов. Четвёртый код выбора не используется.',
  ],
  register: ['Регистр', 'Набор D-триггеров с общим clk; каждый хранит один бит.'],
  dff: ['D Flip-Flop', 'На активном фронте Q получает D, между фронтами хранит прежнее значение.'],
  adder: [
    'Сумматор',
    'Ripple Carry Adder соединяет перенос Cout каждого Full Adder со входом Cin следующего. Возможны ускоренные реализации (CLA).',
  ],
  fa: ['Full Adder', 'S=A⊕B⊕Cin; Cout=(A·B)+(Cin·(A⊕B)). Складывает три бита.'],
  xor: ['XOR', 'Результат 1, если ровно один из двух входов равен 1.'],
  and: ['AND', 'Результат 1 только если оба входа равны 1.'],
  or: ['OR', 'Результат 1, если хотя бы один вход равен 1.'],
  not: ['NOT', 'Инвертирует бит.'],
  sub: [
    'Вычитатель',
    'A−B = A + (~B) + 1 в дополнительном коде. Используется сумматор с инверсией B и начальным переносом 1.',
  ],
  shift: [
    'Shifter',
    'Логический сдвиг заполняет освободившиеся биты нулями; арифметический правый сдвиг копирует знаковый бит.',
  ],
  slt: [
    'SLT',
    'Возвращает 1, если signed A < signed B; знак одного лишь вычитания не всегда достаточен при overflow. SLTU сравнивает unsigned.',
  ],
  decode: [
    'Декодер',
    'Преобразует двоичный код в выбор выхода. Для записи в register file 5-битный адрес выбирает один из 32 регистров.',
  ],
  memory: [
    'Массив памяти',
    'Хранит слова или байты. Адрес выбирает место чтения/записи. Реализация может быть SRAM, ROM или иной.',
  ],
  read: [
    'Порт чтения',
    'Декодирует адрес и выбирает соответствующее значение. В Register File два независимых порта чтения.',
  ],
  write: ['Порт записи', 'При разрешении записи обновляет выбранную ячейку/регистр.'],
  sign: [
    'Sign extension',
    'Копирует старший (знаковый) бит в дополнительные старшие разряды. Например 12-битное -4: 0xFFC → 0xFFFFFFFC.',
  ],
  reorder: [
    'Перестановка битов',
    'I: inst[31:20]. S: inst[31:25] и inst[11:7]. B: inst[31],inst[7],inst[30:25],inst[11:8],0. J: inst[31],inst[19:12],inst[20],inst[30:21],0.',
  ],
  equal: [
    'Equality comparator',
    'BrEq=1, когда все пары битов равны. Например OR всех XOR даёт 0 для равенства.',
  ],
  less: [
    'Less-than comparator',
    'BrLT показывает A<B. BrUn определяет signed (0) или unsigned (1) сравнение.',
  ],
  ctrl: [
    'Логика управления',
    'Декодирование opcode и funct3, условия branch и формирование управляющих сигналов.',
  ],
  logic: ['Логический блок', 'Параллельно вычисляет AND, OR, XOR и другие побитовые функции.'],
  alu: ['ALU', 'Несколько вычислительных блоков и MUX, который выбирает один результат.'],
};
Object.assign(N, {
  regfile: [
    'Register File',
    'Два независимых порта чтения и один порт записи. Адреса rs1, rs2 и rd имеют 5 бит; данные — 32 бита.',
  ],
  imm: ['Immediate Generator', 'Извлекает и расширяет immediate согласно формату инструкции.'],
  compare: [
    'Branch Comparator',
    'Два результата: равенство и меньше. Знаковое или беззнаковое сравнение выбирает BrUn.',
  ],
  control: [
    'Control Unit',
    'Декодирует инструкцию и формирует управляющие сигналы. Результаты сравнения определяют PCSel.',
  ],
});
const layouts = {
  mux: ['and', 'and', 'or'],
  mux3: ['mux', 'mux'],
  register: ['dff', 'dff', 'dff'],
  adder: ['fa', 'fa', 'fa'],
  memory: ['decode', 'memory', 'read', 'write'],
  regfile: ['decode', 'register', 'read', 'read'],
  imm: ['reorder', 'sign', 'mux'],
  compare: ['equal', 'less', 'mux'],
  alu: ['adder', 'sub', 'logic', 'shift', 'slt', 'mux'],
  decode: ['decode', 'logic'],
  control: ['decode', 'ctrl', 'logic'],
  fa: ['xor', 'xor', 'and', 'and', 'or'],
  logic: ['and', 'or', 'xor', 'not'],
};
let selected = 'alu',
  pinned = false,
  simSelected = 'alu';
const HOT_SHAPE = {
  pcm: 'M157,265L177,277L177,323L157,334Z',
  pc: 'M199,244H244V355H199Z',
  plus: 'M298,212L330,224L330,265L298,277Z',
  im: 'M288,293H370V384H288Z',
  reg: 'M489,224H600V414H489Z',
  imm: 'M471,423L538,446L538,503L471,526Z',
  branch: 'M640,302L702,322L702,375L640,395Z',
  asel: 'M790,243L810,256L810,302L790,315Z',
  bsel: 'M771,320L791,334L791,377L771,391Z',
  alu: 'M830,252L880,274L880,358L830,382L830,333L841,322L830,311Z',
  dm: 'M930,274H1062V384H930Z',
  wb: 'M1110,252L1132,266L1132,342L1110,356Z',
  aluc: 'M820,441H896A12,12 0 0 1 908,453V520A12,12 0 0 1 896,532H820A12,12 0 0 1 808,520V453A12,12 0 0 1 820,441Z',
  ctrl: 'M118,560H1155V655H118Z',
};
function diagram(where, mode) {
  const root = $(where);
  root.innerHTML = `<svg viewBox="0 0 1280 684" xmlns="http://www.w3.org/2000/svg" aria-label="Интерактивная исходная схема RISC-V"><image href="${IMAGE}" width="1280" height="684"/><g class="wireLayer"></g>${P.map((p) => `<path class="hot" data-part="${p.id}" d="${HOT_SHAPE[p.id] || `M${p.x},${p.y}h${p.w}v${p.h}h-${p.w}Z`}" role="button" tabindex="0" aria-label="${esc(p.name)}"><title>${esc(p.full)}</title></path>`).join('')}</svg>`;
  root.querySelectorAll('.hot').forEach((e) => {
    const id = e.dataset.part;
    e.onclick = () => {
      if (mode === 'exam') {
        toggleQuiz(id);
        return;
      }
      if (mode === 'map') {
        pinned = selected === id ? !pinned : true;
        selectPart(id, mode);
      } else selectPart(id, mode);
    };
    e.onkeydown = (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        e.onclick();
      }
    };
    if (mode !== 'exam')
      e.onpointerenter = () => {
        if (mode === 'map' && !pinned) selectPart(id, mode);
        if (mode === 'sim') selectPart(id, mode);
      };
  });
  const target = $(mode + 'Parts');
  target.innerHTML = P.map((p) => `<button data-part="${p.id}">${p.name}</button>`).join('');
  target
    .querySelectorAll('button')
    .forEach(
      (b) =>
        (b.onclick = () =>
          mode === 'exam'
            ? toggleQuiz(b.dataset.part)
            : (mode === 'map' && (pinned = true), selectPart(b.dataset.part, mode))),
    );
}
function selectPart(id, mode) {
  if (mode === 'map') {
    selected = id;
    renderInfo('info', id);
  } else {
    simSelected = id;
    renderInfo('simInfo', id);
  }
  $(mode + 'Diagram')
    .querySelectorAll('.hot')
    .forEach((e) => e.classList.toggle('selected', e.dataset.part === id));
  $(mode + 'Parts')
    .querySelectorAll('button')
    .forEach((e) => e.classList.toggle('active', e.dataset.part === id));
}
function renderInfo(target, id) {
  const p = get(id);
  $(target).innerHTML =
    `<div class="eyebrow">Компонент / ${p.id.toUpperCase()}</div><h2>${p.name}</h2><div class="muted">${p.full}</div><h3>Для чего нужен?</h3><p>${esc(p.desc)}</p><h3>Что находится внутри?</h3><p>${esc(p.inside)}</p><div class="facts"><div class="fact"><b>Входы</b>${esc(p.input)}</div><div class="fact"><b>Выходы</b>${esc(p.output)}</div><div class="fact"><b>Пример</b>${esc(p.example)}</div></div><div class="between"><h3>Внутренняя структура</h3><small>учебная модель</small></div><div id="${target}Inner" class="inner"></div>`;
  drawInner(target + 'Inner', p.kind, []);
}
function schematic(kind) {
  const gate = (k, label, x, y, w = 52, h = 30) =>
    `<g data-inner="${k}" role="button" tabindex="0"><rect class="ib" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle">${label}</text></g>`;
  const svg = (h, body) => `<svg viewBox="0 0 336 ${h}" aria-label="Учебная схема">${body}</svg>`;
  if (kind === 'fa')
    return svg(
      198,
      `<g class="iw"><path d="M15 25H63 M15 53H63 M115 39H155V25H185 M15 98H170V53H185 M237 39H316 M15 25H38V135H63 M15 53H49V163H63 M115 149H250V135H266 M155 39V84H185 M170 98V112H185 M237 98H250V163H266 M318 149H332"/></g><text x="4" y="21">A</text><text x="4" y="49">B</text><text x="4" y="94">Cin</text>${gate('xor', 'XOR', 63, 24)}${gate('xor', 'XOR', 185, 24)}${gate('and', 'AND', 185, 83)}${gate('and', 'AND', 63, 134)}${gate('or', 'OR', 266, 134)}<text x="273" y="34">Sum</text><text x="275" y="185">Cout</text><text x="126" y="34">P</text></svg>`.replace(
        '</svg>',
        '',
      ),
    );
  if (kind === 'alu') {
    const a = [
      ['adder', 'ADD'],
      ['sub', 'SUB'],
      ['logic', 'Logic'],
      ['shift', 'Shift'],
      ['slt', 'SLT'],
    ];
    return svg(
      220,
      `<g class="iw"><path d="M10 15H65V184 M65 40H95 M65 76H95 M65 112H95 M65 148H95 M65 184H95 M170 40H205V81H230 M170 76H215V95H230 M170 112H230 M170 148H215V129H230 M170 184H205V143H230 M280 112H326 M255 195V153"/></g><text x="10" y="12">A, B</text>${a.map(([k, l], i) => gate(k, l, 95, 25 + i * 36, 75, 30)).join('')}${gate('mux', 'MUX', 230, 71, 50, 82)}<text x="285" y="106">Y</text><text x="226" y="209">ALUCtrl</text>`,
    );
  }
  if (kind === 'mux')
    return svg(
      154,
      `<g class="iw"><path d="M15 22H96 M15 60H96 M15 120H60V74H96 M60 120H96 M148 30H210V51H232 M148 68H210V77H232 M284 64H328"/></g><text x="3" y="18">A</text><text x="3" y="56">B</text><text x="3" y="116">S</text>${gate('and', 'AND', 96, 15)}${gate('and', 'AND', 96, 53)}${gate('not', 'NOT', 96, 105)}<path class="iw" d="M148 120H164V90H80V36H96"/>${gate('or', 'OR', 232, 49)}<text x="305" y="56">Y</text><text x="10" y="148" style="font-size:10px">Y = A·¬S + B·S</text>`,
    );
  return null;
}
function innerSVG(kind, keys) {
  const specialized = schematic(kind);
  if (specialized) return specialized;
  const boxes = keys.map((k, i) => {
    const x = 12 + (i % 3) * 108,
      y = 32 + Math.floor(i / 3) * 70;
    return { k, x, y };
  });
  let h = keys.length > 3 ? 178 : 108;
  return `<svg viewBox="0 0 336 ${h}" aria-label="Условная структура"><text x="12" y="15" fill="#a8b6cb">Внутренние функциональные блоки</text>${boxes.map((b, i) => `<g role="button" tabindex="0" data-inner="${b.k}"><rect class="ib" x="${b.x}" y="${b.y}" width="96" height="44" rx="6"/><text x="${b.x + 48}" y="${b.y + 26}" text-anchor="middle">${esc({ fa: 'Full Adder', dff: 'DFF', adder: 'Adder', sub: 'SUB', logic: 'Logic', shift: 'Shifter', slt: 'SLT', mux: 'MUX 2:1', decode: 'Decoder', register: 'Register', read: 'Read port', write: 'Write port', memory: 'Memory', reorder: 'Bit wiring', sign: 'Sign ext.', equal: 'Equality', less: 'Less than', ctrl: 'Control', xor: 'XOR', and: 'AND', or: 'OR', not: 'NOT' }[b.k] || b.k)}</text></g>`).join('')}<text x="12" y="${h - 8}" style="font-size:10px;fill:#a8b6cb">Нажми блок для углубления; это не схема соединений.</text></svg>`;
}
function drawInner(target, kind, trail) {
  let n = N[kind] || N.logic,
    keys = layouts[kind] || [];
  if (kind === 'mux3') keys = layouts.mux3;
  let el = $(target);
  el.innerHTML = `<div class="between"><b>${esc(n[0])}</b>${trail.length ? '<button class="backInner">← Назад</button>' : ''}</div><p>${esc(n[1])}</p>${keys.length ? innerSVG(kind, keys) : ''}<div class="subparts">${[
    ...new Set(keys),
  ]
    .filter((k) => k !== kind)
    .map((k) => `<button data-inner="${k}">${esc(N[k][0])}</button>`)
    .join('')}</div><div class="demoInner"></div>`;
  el.querySelector('.backInner')?.addEventListener('click', () =>
    drawInner(target, trail.at(-1), trail.slice(0, -1)),
  );
  el.querySelectorAll('[data-inner]').forEach((e) => {
    e.onclick = () => {
      if (e.dataset.inner !== kind) drawInner(target, e.dataset.inner, [...trail, kind]);
    };
    e.onkeydown = (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        e.onclick();
      }
    };
  });
  const d = el.querySelector('.demoInner');
  if (['fa', 'and', 'or', 'xor', 'not', 'mux', 'dff'].includes(kind)) gateDemo(d, kind);
  if (kind === 'adder')
    d.innerHTML =
      '<div class="note mono">A₀ B₀ → FA₀ → C₁ → FA₁ → C₂ → FA₂ → …<br>Каждый FA выдаёт свой бит суммы.</div>';
  if (kind === 'alu')
    d.innerHTML =
      '<div class="note">A и B подаются на вычислительные блоки параллельно; MUX выбирает результат по ALUCtrl. Схема выше — перечень блоков, не последовательное соединение.</div>';
}
function gateDemo(el, k) {
  let bits = { A: 0, B: 0, Cin: 0, S: 0, D: 0, Q: 0 };
  const inputs =
    k === 'fa'
      ? ['A', 'B', 'Cin']
      : k === 'mux'
        ? ['A', 'B', 'S']
        : k === 'not'
          ? ['A']
          : k === 'dff'
            ? ['D']
            : ['A', 'B'];
  const calc = (b) =>
    k === 'fa'
      ? [b.A ^ b.B ^ b.Cin, (b.A & b.B) | (b.Cin & (b.A ^ b.B))]
      : k === 'mux'
        ? [b.S ? b.B : b.A]
        : k === 'and'
          ? [b.A & b.B]
          : k === 'or'
            ? [b.A | b.B]
            : k === 'xor'
              ? [b.A ^ b.B]
              : k === 'not'
                ? [1 - b.A]
                : [b.Q];
  const paint = () => {
    let o = calc(bits);
    el.innerHTML = `<h3>Попробуй сам</h3><div class="row gatebits">${inputs.map((i) => `<button data-bit="${i}">${i} = ${bits[i]}</button>`).join('')}${k === 'dff' ? '<button data-clock="1">↑ CLK</button>' : ''}</div><p class="command">${k === 'fa' ? `Sum=${o[0]} · Cout=${o[1]}` : k === 'dff' ? `Q=${o[0]}` : `Y=${o[0]}`}</p>${
      k === 'dff'
        ? ''
        : `<table><thead><tr>${inputs.map((i) => `<th>${i}</th>`).join('')}<th>${k === 'fa' ? 'Sum' : 'Y'}</th>${k === 'fa' ? '<th>Cout</th>' : ''}</tr></thead><tbody>${Array.from(
            { length: 2 ** inputs.length },
            (_, i) => {
              let b = { ...bits };
              inputs.forEach((x, j) => (b[x] = (i >> (inputs.length - 1 - j)) & 1));
              return `<tr ${inputs.every((x) => b[x] === bits[x]) ? 'style="background:#24434b"' : ''}>${inputs.map((x) => `<td>${b[x]}</td>`).join('')}${calc(
                b,
              )
                .map((v) => `<td>${v}</td>`)
                .join('')}</tr>`;
            },
          ).join('')}</tbody></table>`
    }`;
    el.querySelectorAll('[data-bit]').forEach(
      (b) =>
        (b.onclick = () => {
          bits[b.dataset.bit] ^= 1;
          paint();
        }),
    );
    el.querySelector('[data-clock]')?.addEventListener('click', () => {
      bits.Q = bits.D;
      paint();
    });
  };
  paint();
}
const OPS = {
  add: ['R', 0, 0],
  sub: ['R', 0, 32],
  and: ['R', 7, 0],
  or: ['R', 6, 0],
  xor: ['R', 4, 0],
  slt: ['R', 2, 0],
  sltu: ['R', 3, 0],
  sll: ['R', 1, 0],
  srl: ['R', 5, 0],
  sra: ['R', 5, 32],
  addi: ['I', 0, 0],
  andi: ['I', 7, 0],
  ori: ['I', 6, 0],
  xori: ['I', 4, 0],
  lw: ['L', 2, 0],
  sw: ['S', 2, 0],
  beq: ['B', 0, 0],
  bne: ['B', 1, 0],
  blt: ['B', 4, 0],
  bge: ['B', 5, 0],
  bltu: ['B', 6, 0],
  bgeu: ['B', 7, 0],
  jal: ['J', 0, 0],
  auipc: ['U', 0, 0],
};
const u = (n) => n >>> 0,
  s = (n) => n | 0,
  hex = (n) => '0x' + u(n).toString(16).toUpperCase().padStart(8, '0'),
  bin = (n, w) => u(n).toString(2).padStart(w, '0').slice(-w),
  parse = (v) => {
    v = String(v).trim();
    if (!/^[+-]?(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+)$/.test(v))
      throw Error('Введи целое число (например, -4, 0x10, 0b101).');
    let sign = v[0] === '-' ? -1 : 1;
    let n = sign * Number(v.replace(/^[+-]/, ''));
    if (!Number.isSafeInteger(n) || n < -2147483648 || n > 4294967295)
      throw Error('Число вне диапазона 32 бит.');
    return n;
  };
let regs, mem;
function resetState() {
  regs = Array(32).fill(0);
  regs[1] = 12;
  regs[2] = 5;
  regs[3] = 12;
  mem = new Map([
    [20, 42],
    [24, 100],
  ]);
  $('pcval').value = '100';
  $('last').textContent = 'Состояние сброшено. Выполни инструкцию для обновления PC и данных.';
  renderRegs();
  renderMem();
  preview();
}
const fmt = (o) => OPS[o][0],
  usesRd = (t) => !['S', 'B'].includes(t),
  usesR1 = (t) => !['J', 'U'].includes(t),
  usesR2 = (t) => ['R', 'S', 'B'].includes(t);
function makeAsm(c) {
  let { op, rd, rs1, rs2, imm } = c,
    t = fmt(op);
  return t === 'R'
    ? `${op} x${rd}, x${rs1}, x${rs2}`
    : t === 'I'
      ? `${op} x${rd}, x${rs1}, ${imm}`
      : t === 'L'
        ? `${op} x${rd}, ${imm}(x${rs1})`
        : t === 'S'
          ? `${op} x${rs2}, ${imm}(x${rs1})`
          : t === 'B'
            ? `${op} x${rs1}, x${rs2}, ${imm}`
            : t === 'U'
              ? `${op} x${rd}, ${imm}`
              : `${op} x${rd}, ${imm}`;
}
function encode(c) {
  let { op, rd, rs1, rs2, imm: i } = c,
    [t, f, f7] = OPS[op],
    v = 0,
    fields = [];
  const pack = (n, w, name) => fields.push([name, bin(n, w)]);
  if (t === 'R') {
    v = (f7 << 25) | (rs2 << 20) | (rs1 << 15) | (f << 12) | (rd << 7) | 0x33;
    pack(f7, 7, 'funct7');
    pack(rs2, 5, 'rs2');
    pack(rs1, 5, 'rs1');
    pack(f, 3, 'funct3');
    pack(rd, 5, 'rd');
    pack(0x33, 7, 'opcode');
  } else if (t === 'I' || t === 'L') {
    let opc = t === 'I' ? 0x13 : 3;
    v = (i << 20) | (rs1 << 15) | (f << 12) | (rd << 7) | opc;
    pack(i, 12, 'imm[11:0]');
    pack(rs1, 5, 'rs1');
    pack(f, 3, 'funct3');
    pack(rd, 5, 'rd');
    pack(opc, 7, 'opcode');
  } else if (t === 'S') {
    v = (((i >> 5) & 127) << 25) | (rs2 << 20) | (rs1 << 15) | (f << 12) | ((i & 31) << 7) | 0x23;
    pack(i >> 5, 7, 'imm[11:5]');
    pack(rs2, 5, 'rs2');
    pack(rs1, 5, 'rs1');
    pack(f, 3, 'funct3');
    pack(i, 5, 'imm[4:0]');
    pack(0x23, 7, 'opcode');
  } else if (t === 'B') {
    v =
      (((i >> 12) & 1) << 31) |
      (((i >> 5) & 63) << 25) |
      (rs2 << 20) |
      (rs1 << 15) |
      (f << 12) |
      (((i >> 1) & 15) << 8) |
      (((i >> 11) & 1) << 7) |
      0x63;
    pack(i >> 12, 1, 'imm12');
    pack(i >> 5, 6, 'imm10:5');
    pack(rs2, 5, 'rs2');
    pack(rs1, 5, 'rs1');
    pack(f, 3, 'funct3');
    pack(i >> 1, 4, 'imm4:1');
    pack(i >> 11, 1, 'imm11');
    pack(0x63, 7, 'opcode');
  } else if (t === 'J') {
    v =
      (((i >> 20) & 1) << 31) |
      (((i >> 1) & 1023) << 21) |
      (((i >> 11) & 1) << 20) |
      (((i >> 12) & 255) << 12) |
      (rd << 7) |
      0x6f;
    pack(i >> 20, 1, 'imm20');
    pack(i >> 1, 10, 'imm10:1');
    pack(i >> 11, 1, 'imm11');
    pack(i >> 12, 8, 'imm19:12');
    pack(rd, 5, 'rd');
    pack(0x6f, 7, 'opcode');
  } else {
    v = (i << 12) | (rd << 7) | 0x17;
    pack(i, 20, 'imm[31:12]');
    pack(rd, 5, 'rd');
    pack(0x17, 7, 'opcode');
  }
  return { v: u(v), fields };
}
const SIGNALS = {
  PCSel: '0: PC+4; 1: ALU',
  ImmSel: 'Формат immediate',
  RegWEn: 'Разрешение записи rd',
  BrUn: '0: signed; 1: unsigned',
  BrEq: 'A == B (выход)',
  BrLT: 'A < B (выход)',
  BSel: '0: rs2; 1: imm',
  ASel: '0: rs1; 1: PC',
  ALUSel: 'Операция ALU (символически)',
  MemRW: '0: не писать; 1: запись',
  WBSel: '0: mem; 1: ALU; 2: PC+4',
};
function compute(c, r, m) {
  let { op, rd, rs1, rs2, imm, pc } = c,
    t = fmt(op);
  let ra = u(r[rs1]),
    rb = u(r[rs2]);
  if (pc % 4 !== 0) throw Error('PC должен быть кратен 4 (модель без compressed).');
  if (['I', 'L', 'S'].includes(t) && (imm < -2048 || imm > 2047))
    throw Error('Immediate должен быть от -2048 до 2047.');
  if (t === 'B' && (imm < -4096 || imm > 4094 || imm % 2))
    throw Error('Branch offset: чётное число от -4096 до 4094.');
  if (t === 'J' && (imm < -1048576 || imm > 1048574 || imm % 2))
    throw Error('JAL offset: чётное число от -1048576 до 1048574.');
  if (t === 'U' && (imm < 0 || imm > 0xfffff))
    throw Error('AUIPC: введи 20-битное поле 0…1048575.');
  let uns = ['bltu', 'bgeu'].includes(op),
    eq = ra === rb,
    lt = uns ? ra < rb : s(ra) < s(rb),
    taken =
      t === 'J' || (t === 'B' && { beq: eq, bne: !eq, blt: lt, bge: !lt, bltu: lt, bgeu: !lt }[op]);
  let a = ['B', 'J', 'U'].includes(t) ? u(pc) : ra,
    b = t === 'R' ? rb : t === 'U' ? u(imm << 12) : u(imm),
    aluop =
      {
        sub: 'SUB',
        and: 'AND',
        andi: 'AND',
        or: 'OR',
        ori: 'OR',
        xor: 'XOR',
        xori: 'XOR',
        slt: 'SLT',
        sltu: 'SLTU',
        sll: 'SLL',
        srl: 'SRL',
        sra: 'SRA',
      }[op] || 'ADD';
  let y = u(
    {
      ADD: () => a + b,
      SUB: () => a - b,
      AND: () => a & b,
      OR: () => a | b,
      XOR: () => a ^ b,
      SLT: () => +(s(a) < s(b)),
      SLTU: () => +(a < b),
      SLL: () => a << (b & 31),
      SRL: () => a >>> (b & 31),
      SRA: () => s(a) >> (b & 31),
    }[aluop](),
  );
  let next = taken ? y : u(pc + 4);
  if (next % 4)
    throw Error('Адрес перехода не кратен 4: в этой модели такая инструкция не выполняется.');
  if (['L', 'S'].includes(t) && y % 4) throw Error('lw/sw: адрес слова должен быть кратен 4.');
  let wb = t === 'L' ? u(m.get(y) || 0) : t === 'J' ? u(pc + 4) : y;
  let sig = {
    PCSel: +taken,
    ImmSel: t === 'R' ? 'X' : t === 'L' ? 'I' : t,
    RegWEn: +usesRd(t),
    BrUn: t === 'B' ? +uns : 'X',
    BrEq: t === 'B' ? +eq : 'X',
    BrLT: t === 'B' ? +lt : 'X',
    BSel: t === 'R' ? 0 : 1,
    ASel: ['B', 'J', 'U'].includes(t) ? 1 : 0,
    ALUSel: aluop,
    MemRW: +(t === 'S'),
    WBSel: t === 'L' ? 0 : t === 'J' ? 2 : usesRd(t) ? 1 : 'X',
  };
  let blocks = ['pcm', 'pc', 'im', 'ctrl', 'asel', 'bsel', 'alu', 'aluc'];
  if (!taken || t === 'J') blocks.push('plus');
  if (usesR1(t) || usesR2(t) || usesRd(t)) blocks.push('reg');
  if (t !== 'R') blocks.push('imm');
  if (t === 'B') blocks.push('branch');
  if (['L', 'S'].includes(t)) blocks.push('dm');
  if (usesRd(t)) blocks.push('wb');
  return { c, t, ra, rb, a, b, y, next, wb, sig, blocks, eq, lt, taken, aluop };
}
// Paths follow the supplied slide's wiring; highlight architectural data dependencies, not electrical activity.
const W = {
  fetch: 'M248 307H269V340H286',
  pc4: 'M269 307V245H294',
  plusNext: 'M338 245H369V184H106V324H155',
  aluNext: 'M886 319H902V197H128V280H155',
  next: 'M185 298H197',
  rd: 'M372 338H390V312H488',
  rs1: 'M390 342H488',
  rs2: 'M390 374H488',
  instrImm: 'M390 374V475H469',
  instrCtrl: 'M390 374V558',
  regA: 'M603 342H616V294H786',
  regB: 'M603 373H616V340H769',
  pcA: 'M269 307V211H741V259H786',
  immB: 'M544 478H732V367H769',
  aAlu: 'M818 279H828',
  bAlu: 'M805 355H828',
  cmpA: 'M616 342H638',
  cmpB: 'M616 373H638',
  cmpFlags: 'M670 405V558 M690 405V558',
  aluMem: 'M886 319H929',
  store: 'M603 373H616V416H901V367H929',
  aluWB: 'M902 319V197H1080V302H1107',
  memWB: 'M1065 327H1107',
  pcWB: 'M338 245H369V169H1149V274H1138',
  wbReg: 'M1138 304H1149V169H449V280H488',
  func: 'M390 374V485H807',
  controlALU: 'M860 558V534 M860 440V389',
  controlPC: 'M169 558V340',
  controlImm: 'M510 558V533',
  controlReg: 'M560 558V420',
  controlBranch: 'M650 558V405',
  controlA: 'M800 558V315',
  controlB: 'M780 558V392',
  controlMem: 'M960 558V387',
  controlWB: 'M1124 558V357',
};
function wires(res) {
  let { t, sig, taken } = res;
  let a = [
    'fetch',
    'next',
    'instrCtrl',
    'aAlu',
    'bAlu',
    'func',
    'controlALU',
    'controlPC',
    'controlA',
    'controlB',
  ];
  if (!taken || t === 'J') a.push('pc4');
  a.push(taken ? 'aluNext' : 'plusNext');
  if (usesR1(t)) a.push('rs1');
  if (usesR2(t)) a.push('rs2');
  if (t !== 'R') a.push('instrImm', 'immB', 'controlImm');
  a.push(sig.ASel ? 'pcA' : 'regA');
  if (!sig.BSel) a.push('regB');
  if (t === 'B') a.push('cmpA', 'cmpB', 'cmpFlags', 'controlBranch');
  if (['L', 'S'].includes(t)) a.push('aluMem', 'controlMem');
  if (t === 'S') a.push('store');
  if (usesRd(t)) {
    a.push(
      'rd',
      'wbReg',
      'controlReg',
      'controlWB',
      t === 'L' ? 'memWB' : t === 'J' ? 'pcWB' : 'aluWB',
    );
  }
  return a;
}
function paintPath(mode, res) {
  let root = $(mode + 'Diagram');
  root.querySelector('.wireLayer').innerHTML = res
    ? wires(res)
        .map((k) => `<path class="wire ${k.startsWith('control') ? 'control' : ''}" d="${W[k]}"/>`)
        .join('')
    : '';
  root
    .querySelectorAll('.hot')
    .forEach((e) => e.classList.toggle('onpath', !!res && res.blocks.includes(e.dataset.part)));
}
function readConfig() {
  let op = $('op').value,
    t = fmt(op);
  return {
    op,
    rd: +$('rd').value,
    rs1: +$('rs1').value,
    rs2: +$('rs2').value,
    imm: t === 'R' ? 0 : parse($('imm').value),
    pc: u(parse($('pcval').value)),
  };
}
function showFields() {
  let t = fmt($('op').value);
  for (let [id, on] of [
    ['rdWrap', usesRd(t)],
    ['rs1Wrap', usesR1(t)],
    ['rs2Wrap', usesR2(t)],
    ['immWrap', t !== 'R'],
  ])
    $(id).classList.toggle('hidden', !on);
}
function renderRegs() {
  $('regs').innerHTML = regs
    .map(
      (v, i) =>
        `<tr><td class="mono">x${i}</td><td><input aria-label="x${i}" data-reg="${i}" value="${s(v)}" ${i === 0 ? 'disabled' : ''}></td><td class="mono" id="reghex${i}">${hex(v)}</td></tr>`,
    )
    .join('');
  $('regs')
    .querySelectorAll('input')
    .forEach(
      (e) =>
        (e.onchange = () => {
          let i = +e.dataset.reg;
          try {
            regs[i] = u(parse(e.value));
            e.value = s(regs[i]);
            $('reghex' + i).textContent = hex(regs[i]);
            e.setCustomValidity('');
            preview();
          } catch (err) {
            e.setCustomValidity(err.message);
            e.reportValidity();
            e.value = s(regs[i]);
            e.setCustomValidity('');
          }
        }),
    );
}
function renderMem() {
  $('memrows').innerHTML =
    [...mem.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(
        ([a, v]) =>
          `<tr><td class="mono">${hex(a)}</td><td class="mono">${s(v)}</td><td><button data-del="${a}" aria-label="Удалить адрес ${a}">×</button></td></tr>`,
      )
      .join('') || '<tr><td colspan="3">Память пуста</td></tr>';
  $('memrows')
    .querySelectorAll('button')
    .forEach(
      (e) =>
        (e.onclick = () => {
          mem.delete(+e.dataset.del);
          renderMem();
          preview();
        }),
    );
}
function traceText(r) {
  let { c, t, ra, rb, a, b, y, next, wb, sig, aluop } = r;
  let arr = [
    `PC = ${hex(c.pc)}. IMEM выдаёт инструкцию ${hex(encode(c).v)}.`,
    `Control Unit декодирует ${c.op.toUpperCase()} (${t === 'L' ? 'I' : t}-format).`,
  ];
  if (usesR1(t) || usesR2(t))
    arr.push(
      `Reg[] читает ${usesR1(t) ? 'x' + c.rs1 + ' = ' + s(ra) : ''}${usesR2(t) ? ' · x' + c.rs2 + ' = ' + s(rb) : ''}.`,
    );
  if (t !== 'R') arr.push(`ImmGen формирует ${s(b)} (${hex(b)}).`);
  if (t === 'B')
    arr.push(
      `Branch Comparator: BrEq=${+r.eq}, BrLT=${+r.lt}; переход ${r.taken ? 'выполняется' : 'не выполняется'}.`,
    );
  arr.push(`MUX A и B → ALU: ${s(a)} ${aluop} ${s(b)} → ${s(y)} (${hex(y)}).`);
  if (t === 'L') arr.push(`DMEM[${hex(y)}] → ${s(wb)}.`);
  if (t === 'S') arr.push(`DMEM[${hex(y)}] получит x${c.rs2} = ${s(rb)}.`);
  if (usesRd(t))
    arr.push(
      c.rd === 0
        ? 'Запись в x0 игнорируется.'
        : `WBSel=${sig.WBSel}: x${c.rd} получит ${s(wb)} (${hex(wb)}).`,
    );
  arr.push(`PCSel=${sig.PCSel}: следующий PC = ${hex(next)} (${next}).`);
  return arr;
}
function preview() {
  showFields();
  try {
    let c = readConfig(),
      r = compute(c, regs, mem),
      e = encode(c);
    $('asm').textContent = makeAsm(c);
    $('machine').textContent = hex(e.v) + ' · ' + bin(e.v, 32);
    $('bits').innerHTML = e.fields
      .map(([n, v]) => `<div class="bitgroup"><small>${n}</small>${v}</div>`)
      .join('');
    $('sigGrid').innerHTML = Object.entries(r.sig)
      .map(
        ([k, v]) =>
          `<div class="signal ${v === 'X' ? 'dc' : ''}"><span>${k}</span><b>${v}</b><small>${SIGNALS[k]}</small></div>`,
      )
      .join('');
    $('trace').innerHTML = traceText(r)
      .map((x) => `<div>${esc(x)}</div>`)
      .join('');
    paintPath('sim', r);
    $('simPathLabel').textContent = 'Путь: ' + r.blocks.map((x) => get(x).name).join(' · ');
    $('simStatus').textContent = 'Готово к такту';
    $('simStatus').className = 'ok';
    $('step').disabled = false;
    return r;
  } catch (e) {
    $('simStatus').textContent = e.message;
    $('simStatus').className = 'err';
    $('step').disabled = true;
    $('asm').textContent = 'Проверь параметры';
    $('machine').textContent = '';
    $('bits').innerHTML = '';
    $('sigGrid').innerHTML = '';
    $('trace').innerHTML = '';
    paintPath('sim', null);
    $('simPathLabel').textContent = '';
    return null;
  }
}
function step() {
  let r = preview();
  if (!r) return;
  let changes = [];
  if (r.t === 'S') {
    mem.set(r.y, r.rb);
    changes.push(`DMEM[${hex(r.y)}] = ${s(r.rb)}`);
  }
  if (usesRd(r.t) && r.c.rd !== 0) {
    regs[r.c.rd] = r.wb;
    changes.push(`x${r.c.rd} = ${s(r.wb)}`);
  }
  regs[0] = 0;
  changes.push(`PC: ${r.c.pc} → ${r.next}`);
  $('pcval').value = r.next;
  $('last').innerHTML =
    `<b class="ok">Такт выполнен: ${esc(makeAsm(r.c))}</b><br>${esc(changes.join(' · '))}<br><small>Ниже/выше показан расчёт следующего такта с обновлённым состоянием.</small>`;
  renderRegs();
  renderMem();
  preview();
}
function sample() {
  let t = fmt($('op').value);
  $('rd').value = 5;
  $('rs1').value = 1;
  $('rs2').value = t === 'B' ? 3 : 2;
  $('imm').value = ['B', 'J'].includes(t) ? 16 : t === 'U' ? 1 : 8;
  $('pcval').value = 100;
  regs[1] = 12;
  regs[2] = 5;
  regs[3] = 12;
  mem.set(20, 42);
  renderRegs();
  renderMem();
  preview();
}
let quiz,
  quizChosen = new Set(),
  answered = false,
  score = 0,
  total = 0;
const qKeys = ['PCSel', 'RegWEn', 'ASel', 'BSel', 'MemRW', 'WBSel'];
function newQuiz() {
  let ops = ['add', 'sub', 'addi', 'lw', 'sw', 'beq', 'bne', 'blt', 'jal', 'auipc'];
  let op = ops[Math.floor(Math.random() * ops.length)],
    t = fmt(op),
    r = Array(32).fill(0);
  r[1] = 12;
  r[2] = Math.random() < 0.5 ? 12 : 5;
  let c = {
    op,
    rd: 5,
    rs1: 1,
    rs2: 2,
    imm: ['B', 'J'].includes(t) ? 16 : t === 'U' ? 1 : 8,
    pc: 100,
  };
  quiz = compute(c, r, new Map([[20, 42]]));
  quizChosen = new Set();
  answered = false;
  let ask =
    t === 'S'
      ? 'Что будет записано в память?'
      : t === 'B'
        ? 'Следующий PC?'
        : 'Какое значение будет записано в rd?';
  $('quizPrompt').innerHTML =
    `<div class="command">${esc(makeAsm(c))}</div><p>PC=100; x1=${r[1]}; x2=${r[2]}; DMEM[20]=42.</p><b>Выбери все функционально необходимые блоки</b> (включая PC, IMEM, блок управления и MUX; не выбирай неиспользуемый PC+4 при взятом branch; для jal он нужен). Затем заполни сигналы и результат.`;
  $('quizFields').innerHTML =
    qKeys
      .map(
        (k) =>
          `<div><label for="q_${k}">${k}</label><select id="q_${k}"><option value="">—</option>${(k === 'WBSel' ? ['0', '1', '2', 'X'] : ['0', '1', 'X']).map((x) => `<option>${x}</option>`).join('')}</select></div>`,
      )
      .join('') +
    `<div><label for="q_result">${ask}</label><input id="q_result" placeholder="число"></div>`;
  $('quizFeedback').innerHTML = '';
  $('checkQuiz').disabled = false;
  paintPath('quiz', null);
  paintChosen();
}
function paintChosen() {
  $('quizDiagram')
    .querySelectorAll('.hot')
    .forEach((e) => e.classList.toggle('chosen', quizChosen.has(e.dataset.part)));
  $('quizParts')
    .querySelectorAll('button')
    .forEach((e) => e.classList.toggle('active', quizChosen.has(e.dataset.part)));
}
function toggleQuiz(id) {
  if (answered) return;
  quizChosen.has(id) ? quizChosen.delete(id) : quizChosen.add(id);
  paintChosen();
}
function checkQuiz() {
  if (answered) return;
  let v;
  try {
    v = parse($('q_result').value);
  } catch (e) {
    $('quizFeedback').innerHTML = '<p class="err">' + esc(e.message) + '</p>';
    return;
  }
  if (qKeys.some((k) => $('q_' + k).value === '')) {
    $('quizFeedback').innerHTML = '<p class="err">Заполни все управляющие сигналы.</p>';
    return;
  }
  answered = true;
  total++;
  let expected = quiz.t === 'S' ? quiz.rb : quiz.t === 'B' ? quiz.next : quiz.wb;
  let missing = quiz.blocks.filter((x) => !quizChosen.has(x)),
    extra = [...quizChosen].filter((x) => !quiz.blocks.includes(x));
  let wrong = qKeys.filter((k) => String(quiz.sig[k]) !== $('q_' + k).value && quiz.sig[k] !== 'X');
  let correct = u(v) === expected && !missing.length && !extra.length && !wrong.length;
  if (correct) score++;
  $('score').textContent = score + ' / ' + total;
  $('checkQuiz').disabled = true;
  paintPath('quiz', quiz);
  $('quizFeedback').innerHTML =
    `<div class="note"><b class="${correct ? 'ok' : 'err'}">${correct ? 'Всё верно!' : 'Разбор ответа'}</b><p>Результат: ${s(expected)} (${hex(expected)}). ${u(v) === expected ? '✓' : 'Твой ответ отличается.'}</p><p>Пропущено: ${missing.map((x) => get(x).name).join(', ') || 'нет'}<br>Лишние: ${extra.map((x) => get(x).name).join(', ') || 'нет'}</p><p>${qKeys.map((k) => `${k}=${quiz.sig[k]}${wrong.includes(k) ? ' ✗' : ''}`).join(' · ')}</p><p>${esc(traceText(quiz).join(' '))}</p></div>`;
}
const THEORY = [
  [
    'Что хранит PC?',
    ['Данные из DMEM', 'Адрес текущей инструкции', 'Саму инструкцию'],
    1,
    'PC — регистр адреса. IMEM хранит инструкции.',
  ],
  ['Какой WBSel при lw?', ['0', '1', '2'], 0, 'Данные из памяти приходят на вход 0 WB MUX.'],
  [
    'Что находится внутри Register File?',
    ['Только ALU', 'Регистры, декодер и порты чтения', 'Только SRAM без логики выбора'],
    1,
    'Нужны ячейки хранения и два независимых чтения.',
  ],
  [
    'Что делает BSel=1?',
    ['Выбирает rs2', 'Выбирает immediate', 'Запрещает ALU'],
    1,
    'Второй MUX выбирает imm.',
  ],
  [
    'Full Adder: A=1, B=1, Cin=0.',
    ['Sum=1,Cout=0', 'Sum=0,Cout=1', 'Sum=1,Cout=1'],
    1,
    '1+1=10 в двоичной системе.',
  ],
  [
    'Чем отличается signed от unsigned сравнения?',
    [
      'Ничем',
      'Signed учитывает дополнительный код',
      'Unsigned всегда сравнивает только младший бит',
    ],
    1,
    '0xFFFFFFFF — -1 signed, но 4294967295 unsigned.',
  ],
  [
    'Какой PCSel для branch, если условие ложно?',
    ['1', '2', '0'],
    2,
    'Продолжаем со следующей инструкцией: PC+4.',
  ],
  [
    'Почему x0 нельзя изменить?',
    ['Это константа ISA', 'Он не имеет адреса', 'Он хранит PC'],
    0,
    'ISA требует, чтобы чтение x0 всегда возвращало ноль.',
  ],
  [
    'Что делает jal с rd?',
    ['Записывает адрес цели', 'Записывает PC+4', 'Записывает 0'],
    1,
    'PC получает адрес цели, а rd — адрес возврата.',
  ],
  [
    'Зачем нужен ImmGen?',
    ['Формирует immediate из полей инструкции', 'Хранит данные', 'Проверяет overflow'],
    0,
    'Разные форматы размещают immediate в разных битах.',
  ],
  [
    'Как обновляется DFF?',
    ['При любом изменении D', 'На активном фронте clock', 'Только при D=1'],
    1,
    'Между активными фронтами DFF хранит предыдущее Q.',
  ],
  [
    'Что определяет период Single-Cycle?',
    ['Количество регистров', 'Самый длинный допустимый путь с задержками', 'Только PC+4'],
    1,
    'Тактовый период должен покрыть критический путь и необходимые setup/clock-to-Q.',
  ],
];
let tq = 0;
function renderTheory() {
  let [q, choices] = THEORY[tq];
  $('theoryQuiz').innerHTML =
    `<small>Вопрос ${tq + 1} / ${THEORY.length}</small><h3>${q}</h3><div class="quizchoice">${choices.map((x, i) => `<label><input type="radio" name="theory" value="${i}">${x}</label>`).join('')}</div>`;
  $('theoryFeedback').innerHTML = '';
}
function checkTheory() {
  let a = document.querySelector('input[name=theory]:checked');
  if (!a) {
    $('theoryFeedback').textContent = 'Выбери вариант.';
    return;
  }
  let q = THEORY[tq];
  $('theoryFeedback').innerHTML =
    `<p class="${+a.value === q[2] ? 'ok' : 'err'}"><b>${+a.value === q[2] ? 'Правильно' : 'Ответ: ' + q[1][q[2]]}</b></p><p>${q[3]}</p>`;
}
function reference() {
  let cols = ['PCSel', 'ImmSel', 'RegWEn', 'ASel', 'BSel', 'ALUSel', 'MemRW', 'WBSel'];
  $('referenceTable').innerHTML =
    '<thead><tr><th>Команда</th>' +
    cols.map((k) => `<th>${k}</th>`).join('') +
    '</tr></thead><tbody>' +
    Object.keys(OPS)
      .map((op) => {
        let t = fmt(op),
          r = compute(
            { op, pc: 100, rd: 5, rs1: 1, rs2: 2, imm: t === 'U' ? 1 : 8 },
            [0, 12, 5],
            new Map(),
          );
        return (
          '<tr><td class="mono">' +
          op +
          '</td>' +
          cols
            .map((k) => `<td>${k === 'PCSel' && t === 'B' ? 'условие' : r.sig[k]}</td>`)
            .join('') +
          '</tr>'
        );
      })
      .join('') +
    '</tbody>';
}
for (const [where, mode] of [
  ['mapDiagram', 'map'],
  ['simDiagram', 'sim'],
  ['quizDiagram', 'exam'],
]) {
  if (mode === 'exam') {
    // diagram expects examParts but this section uses quizParts
    $('quizParts').id = 'examParts';
    diagram(where, mode);
    $('examParts').id = 'quizParts';
  } else diagram(where, mode);
}
selectPart('alu', 'map');
selectPart('alu', 'sim');
$('clearPath').onclick = () => {
  pinned = false;
  paintPath('map', null);
  $('mapDiagram')
    .querySelectorAll('.hot')
    .forEach((e) => e.classList.remove('selected'));
  $('mapParts')
    .querySelectorAll('button')
    .forEach((e) => e.classList.remove('active'));
};
document.querySelectorAll('[data-tab]').forEach(
  (b) =>
    (b.onclick = () => {
      document.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('active', x === b));
      document
        .querySelectorAll('.section')
        .forEach((x) => x.classList.toggle('show', x.id === b.dataset.tab));
    }),
);
$('op').innerHTML = Object.keys(OPS)
  .map((x) => `<option>${x}</option>`)
  .join('');
for (let id of ['rd', 'rs1', 'rs2'])
  $(id).innerHTML = Array.from(
    { length: 32 },
    (_, i) => `<option value="${i}">x${i}</option>`,
  ).join('');
$('rd').value = 5;
$('rs1').value = 1;
$('rs2').value = 2;
for (let id of ['op', 'rd', 'rs1', 'rs2', 'imm', 'pcval'])
  $(id).addEventListener('change', preview);
$('step').onclick = step;
$('reset').onclick = resetState;
$('sample').onclick = sample;
$('memset').onclick = () => {
  try {
    let a = u(parse($('maddr').value)),
      v = u(parse($('mval').value));
    if (a % 4) throw Error('Адрес должен быть кратен 4.');
    mem.set(a, v);
    $('memstatus').textContent = 'Записано';
    renderMem();
    preview();
  } catch (e) {
    $('memstatus').textContent = e.message;
  }
};
$('newQuiz').onclick = newQuiz;
$('checkQuiz').onclick = checkQuiz;
$('resetScore').onclick = () => {
  score = total = 0;
  $('score').textContent = '0 / 0';
};
$('checkTheory').onclick = checkTheory;
$('nextTheory').onclick = () => {
  tq = (tq + 1) % THEORY.length;
  renderTheory();
};
resetState();
newQuiz();
renderTheory();
reference();
