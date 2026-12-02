/* Russian -> English / Hebrew strings for the main page (the page itself is written in Russian) */
const SITE_TRANSLATIONS = {
  en: {
    'RISC-V • Интерактивная лаборатория': 'RISC-V • Interactive Lab',
    'От схемы процессора до отдельных логических элементов.':
      'From the processor diagram down to individual logic gates.',
    '● OFFLINE · RV32 · учебная модель': '● OFFLINE · RV32 · teaching model',
    Разделы: 'Sections',
    '01 · Архитектура': '01 · Architecture',
    '02 · Симулятор команд': '02 · Instruction simulator',
    '03 · Экзамен': '03 · Exam',
    '04 · Справочник': '04 · Reference',
    'Исходная схема курса': 'Course reference diagram',
    'Снять закрепление': 'Unpin',
    'Наведи курсор или нажми на рахив (компонент). Нажатие закрепляет выбор. На телефоне — касание.':
      'Hover over or click a component. Clicking pins the selection. On a phone, tap.',
    'Синие/бирюзовые рамки — выбранный блок. В симуляторе оранжевые линии показывают используемые пути данных, розовые пунктирные — выбранные управляющие связи.':
      'Blue/teal frames mark the selected block. In the simulator, orange lines show the data paths in use and pink dashed lines show the selected control connections.',
    'Исполнение одной инструкции': 'Executing one instruction',
    'Сбросить регистры и память': 'Reset registers and memory',
    Сброс: 'Reset',
    Инструкция: 'Instruction',
    'rd · куда записать': 'rd · destination',
    'rs1 · источник A': 'rs1 · source A',
    'rs2 · источник B': 'rs2 · source B',
    'Immediate (байты / число)': 'Immediate (bytes / number)',
    'PC (байтовый адрес)': 'PC (byte address)',
    'Выполнить 1 такт': 'Run 1 clock cycle',
    'Загрузить пример': 'Load example',
    'Управляющие сигналы': 'Control signals',
    't care: этот сигнал не влияет на архитектурный результат данной инструкции. ImmSel и ALUSel представлены символически: числовая кодировка конкретного декодера не задана на слайде.':
      't care: this signal does not affect the architectural result of this instruction. ImmSel and ALUSel are shown symbolically: the numeric encoding of a specific decoder is not given on the slide.',
    'Прохождение данных за такт': 'Data flow in one cycle',
    'Нажми «Выполнить 1 такт», чтобы записать результат в регистр или память и обновить PC.':
      'Press “Run 1 clock cycle” to write the result to a register or memory and update PC.',
    Регистры: 'Registers',
    'Изменяй значения x1–x31. Поддерживаются десятичные, 0x и 0b.':
      'Edit the values of x1–x31. Decimal, 0x and 0b are supported.',
    Регистр: 'Register',
    Значение: 'Value',
    'Память данных (слова)': 'Data memory (words)',
    Адрес: 'Address',
    'Записать в DMEM': 'Write to DMEM',
    'Тренировка к экзамену': 'Exam practice',
    'Определи активные блоки, управляющие сигналы и результат. Ответы скрыты до проверки.':
      'Identify the active blocks, the control signals and the result. Answers stay hidden until you check.',
    'Новый вопрос': 'New question',
    'Обнулить счёт': 'Reset score',
    'Проверить ответ': 'Check answer',
    'Мини-тесты по теории': 'Theory mini-quizzes',
    Проверить: 'Check',
    Следующий: 'Next',
    'Как читать схему': 'How to read the diagram',
    'Чёрные линии — данные': 'Black lines: data',
    'PC передаёт адрес в IMEM. Инструкция определяет номера регистров и immediate. ALU вычисляет результат или адрес. DMEM используется при lw/sw. WB возвращает значение в Reg[].':
      'PC sends the address to IMEM. The instruction gives the register numbers and the immediate. The ALU computes a result or an address. DMEM is used by lw/sw. WB returns the value to Reg[].',
    'Красные линии — управление': 'Red lines: control',
    'Control Unit анализирует opcode, funct3 и результаты Branch Comparator. ALU Ctrl дополнительно использует funct7/funct3. Управляющие сигналы выбирают входы MUX, операции и разрешают запись.':
      'The Control Unit looks at opcode, funct3 and the Branch Comparator outputs. ALU Ctrl also uses funct7/funct3. Control signals select MUX inputs and operations, and enable writes.',
    'Каждая поддерживаемая инструкция проходит через комбинационную логику за один период. На границе такта обновляются PC, регистры и (для store) память. Это не пять последовательных тактов pipeline.':
      'Each supported instruction passes through the combinational logic in one clock period. At the clock edge, PC, the registers and (for stores) memory are updated. This is not five sequential pipeline cycles.',
    'Ограничения модели': 'Model limitations',
    'Это учебный симулятор отдельных инструкций RV32I: инструкция задаётся вручную, а не загружается из программы. Поддерживаются 32-битные операции и выровненные lw/sw, без исключений, CSR, кэша, pipeline и compressed. Неинициализированная память читается как 0. Внутренние схемы иллюстративны, а не точная реализация чипа.':
      'This is a teaching simulator for single RV32I instructions: you enter the instruction by hand instead of loading a program. It supports 32-bit operations and aligned lw/sw, with no exceptions, CSR, cache, pipeline or compressed instructions. Uninitialized memory reads as 0. The internal diagrams are illustrations, not an exact chip implementation.',
    'Таблица управления по схеме': 'Control table for the diagram',
    'Основа: предоставленная схема «Single-Cycle RISC-V». Расшифровка инструкций, внутренняя логика и учебные задания — дополнительные пояснения стандартной RV32I-модели. BrLT/BrEq — выходы компаратора; они не являются сигналами, которые Control Unit выставляет.':
      'Based on the provided “Single-Cycle RISC-V” diagram. The instruction decoding, internal logic and exercises are extra explanations of the standard RV32I model. BrLT/BrEq are comparator outputs, not signals set by the Control Unit.',
    'Автономный HTML · без внешних библиотек и сетевых запросов · исходная схема встроена в файл · локальное состояние сбрасывается при перезагрузке.':
      'Standalone HTML · the diagram is embedded in the file · local state resets on reload · the Gate Lab tab downloads Yosys from the internet.',
    'Выбирает адрес следующей инструкции. На входе 0 — PC+4, на входе 1 — результат ALU.':
      'Selects the address of the next instruction. Input 0 is PC+4, input 1 is the ALU result.',
    'Два 32-битных входа, 32 однобитных MUX 2:1.': 'Two 32-bit inputs, 32 one-bit 2:1 MUXes.',
    'beq при выполненном условии: PCSel=1, иначе 0.':
      'beq with the condition true: PCSel=1, otherwise 0.',
    'Хранит адрес текущей инструкции. Обновляется на границе такта.':
      'Holds the address of the current instruction. Updates at the clock edge.',
    '32-битный регистр из D-триггеров; вход D получает Next PC.':
      'A 32-bit register of D flip-flops; the D input receives Next PC.',
    'Текущий PC': 'Current PC',
    'PC=100 → обычная команда обновляет PC до 104.':
      'PC=100 → a normal instruction updates PC to 104.',
    'Получает адрес следующей 32-битной инструкции.':
      'Produces the address of the next 32-bit instruction.',
    '32-битный сумматор с постоянным операндом 4 (может быть оптимизирован).':
      'A 32-bit adder with a constant operand 4 (can be optimized).',
    '100+4=104. Это байтовые адреса.': '100+4=104. These are byte addresses.',
    'Возвращает машинный код инструкции по адресу PC.':
      'Returns the machine code of the instruction at address PC.',
    'Массив памяти, декодер адреса и логика чтения.':
      'A memory array, an address decoder and read logic.',
    'По адресу 100 читается 32-битная команда.': 'A 32-bit instruction is read at address 100.',
    'Хранит 32 регистра x0–x31. Читает два операнда одновременно, записывает один при RegWEn=1. x0 всегда 0.':
      'Holds 32 registers x0–x31. Reads two operands at once and writes one when RegWEn=1. x0 is always 0.',
    'Два порта чтения, декодер записи, 31 изменяемый 32-битный регистр и константа x0.':
      'Two read ports, a write decoder, 31 writable 32-bit registers and the constant x0.',
    'add x5,x1,x2: читаем x1,x2; записываем результат в x5.':
      'add x5,x1,x2: read x1 and x2; write the result to x5.',
    'Извлекает immediate из инструкции. Положение битов зависит от формата I/S/B/J/U.':
      'Extracts the immediate from the instruction. The bit positions depend on the I/S/B/J/U format.',
    'Перестановка проводов, выбор формата, расширение знака до 32 бит; для B/J младший бит равен 0.':
      'Wire reordering, format selection, sign extension to 32 bits; for B/J the lowest bit is 0.',
    'Сравнивает значения rs1 и rs2; определяет равенство и отношение меньше. Control Unit решает, брать ли переход.':
      'Compares rs1 and rs2; detects equal and less-than. The Control Unit decides whether to take the branch.',
    'XOR/XNOR и свёртка для равенства; компаратор меньше; выбор signed/unsigned через BrUn.':
      'XOR/XNOR plus a reduction for equality; a less-than comparator; signed/unsigned chosen by BrUn.',
    'beq: нужен BrEq=1; blt: нужен BrLT=1.': 'beq needs BrEq=1; blt needs BrLT=1.',
    'Выбирает первый операнд ALU: Reg[rs1] при 0 или PC при 1.':
      'Selects the first ALU operand: Reg[rs1] for 0 or PC for 1.',
    '32 параллельных однобитных MUX.': '32 parallel one-bit MUXes.',
    'add: ASel=0; beq/jal для адреса цели: ASel=1.':
      'add: ASel=0; beq/jal for the target address: ASel=1.',
    'Выбирает второй операнд ALU: Reg[rs2] при 0 или immediate при 1.':
      'Selects the second ALU operand: Reg[rs2] for 0 or the immediate for 1.',
    'Вычисляет арифметический или логический результат, адрес памяти либо адрес перехода.':
      'Computes an arithmetic or logic result, a memory address or a branch target.',
    'Сумматор/вычитатель, логические операции, сдвигатель, сравнение SLT и MUX результата.':
      'Adder/subtractor, logic operations, shifter, SLT compare and a result MUX.',
    '32-битный результат': '32-bit result',
    'lw x5,8(x1): ALU вычисляет адрес x1+8, а не данные из памяти.':
      'lw x5,8(x1): the ALU computes the address x1+8, not the data from memory.',
    'Хранит данные. lw читает слово по адресу ALU, sw записывает Reg[rs2] по тому же адресу.':
      'Stores data. lw reads a word at the ALU address; sw writes Reg[rs2] to that same address.',
    'Массив ячеек памяти, адресный декодер, порты чтения/записи, разрешение записи.':
      'An array of memory cells, an address decoder, read/write ports and write enable.',
    'sw x2,8(x1): запись x2 в память по адресу x1+8.':
      'sw x2,8(x1): writes x2 to memory at address x1+8.',
    'Выбирает источник записи в регистры: 0=DMEM, 1=ALU, 2=PC+4.':
      'Selects what gets written to the registers: 0=DMEM, 1=ALU, 2=PC+4.',
    '32-битный MUX 3:1 (например, сеть MUX 2:1).':
      'A 32-bit 3:1 MUX (for example, a network of 2:1 MUXes).',
    'Преобразует тип операции и поля funct3/funct7 в управляющий код ALU.':
      'Turns the operation type and the funct3/funct7 fields into the ALU control code.',
    'Комбинационный декодер, логические элементы и таблица соответствий.':
      'A combinational decoder, logic gates and a lookup table.',
    'Для add и sub различается funct7, хотя funct3 одинаково.':
      'add and sub differ in funct7, even though funct3 is the same.',
    'Блок управления': 'Control unit',
    'Определяет управляющие сигналы для всего datapath. Использует opcode, funct3, BrEq и BrLT.':
      'Sets the control signals for the whole datapath. Uses opcode, funct3, BrEq and BrLT.',
    'Комбинационная логика, декодеры и выбор сигналов в зависимости от инструкции.':
      'Combinational logic, decoders and per-instruction signal selection.',
    'Y = (~S & A) | (S & B). При S=0 проходит A, при S=1 — B. Один такой блок нужен на каждый бит.':
      'Y = (~S & A) | (S & B). With S=0, A passes; with S=1, B passes. You need one such block per bit.',
    'Два каскада MUX могут выбрать один из трёх 32-битных входов. Четвёртый код выбора не используется.':
      'Two stages of MUXes can select one of three 32-bit inputs. The fourth select code is unused.',
    'Набор D-триггеров с общим clk; каждый хранит один бит.':
      'A set of D flip-flops sharing one clk; each stores one bit.',
    'На активном фронте Q получает D, между фронтами хранит прежнее значение.':
      'On the active edge Q takes D; between edges it keeps its previous value.',
    Сумматор: 'Adder',
    'Ripple Carry Adder соединяет перенос Cout каждого Full Adder со входом Cin следующего. Возможны ускоренные реализации (CLA).':
      "A Ripple Carry Adder connects each Full Adder's Cout to the next one's Cin. Faster designs exist (CLA).",
    'S=A⊕B⊕Cin; Cout=(A·B)+(Cin·(A⊕B)). Складывает три бита.':
      'S=A⊕B⊕Cin; Cout=(A·B)+(Cin·(A⊕B)). Adds three bits.',
    'Результат 1, если ровно один из двух входов равен 1.':
      'Output is 1 if exactly one of the two inputs is 1.',
    'Результат 1 только если оба входа равны 1.': 'Output is 1 only if both inputs are 1.',
    'Результат 1, если хотя бы один вход равен 1.': 'Output is 1 if at least one input is 1.',
    'Инвертирует бит.': 'Inverts the bit.',
    Вычитатель: 'Subtractor',
    'A−B = A + (~B) + 1 в дополнительном коде. Используется сумматор с инверсией B и начальным переносом 1.':
      "A−B = A + (~B) + 1 in two's complement. It uses an adder with B inverted and an initial carry of 1.",
    'Логический сдвиг заполняет освободившиеся биты нулями; арифметический правый сдвиг копирует знаковый бит.':
      'A logical shift fills the vacated bits with zeros; an arithmetic right shift copies the sign bit.',
    'Возвращает 1, если signed A': 'Returns 1 if signed A',
    'signed B; знак одного лишь вычитания не всегда достаточен при overflow. SLTU сравнивает unsigned.':
      'signed B; the sign of the subtraction alone is not always enough when there is overflow. SLTU compares unsigned.',
    Декодер: 'Decoder',
    'Преобразует двоичный код в выбор выхода. Для записи в register file 5-битный адрес выбирает один из 32 регистров.':
      'Turns a binary code into the selection of one output. For register-file writes, a 5-bit address selects one of 32 registers.',
    'Массив памяти': 'Memory array',
    'Хранит слова или байты. Адрес выбирает место чтения/записи. Реализация может быть SRAM, ROM или иной.':
      'Stores words or bytes. The address selects where to read/write. It can be SRAM, ROM or something else.',
    'Порт чтения': 'Read port',
    'Декодирует адрес и выбирает соответствующее значение. В Register File два независимых порта чтения.':
      'Decodes the address and selects the matching value. The Register File has two independent read ports.',
    'Порт записи': 'Write port',
    'При разрешении записи обновляет выбранную ячейку/регистр.':
      'When write is enabled, updates the selected cell/register.',
    'Копирует старший (знаковый) бит в дополнительные старшие разряды. Например 12-битное -4: 0xFFC → 0xFFFFFFFC.':
      'Copies the top (sign) bit into the extra upper bits. For example 12-bit -4: 0xFFC → 0xFFFFFFFC.',
    'Перестановка битов': 'Bit reordering',
    'I: inst[31:20]. S: inst[31:25] и inst[11:7]. B: inst[31],inst[7],inst[30:25],inst[11:8],0. J: inst[31],inst[19:12],inst[20],inst[30:21],0.':
      'I: inst[31:20]. S: inst[31:25] and inst[11:7]. B: inst[31],inst[7],inst[30:25],inst[11:8],0. J: inst[31],inst[19:12],inst[20],inst[30:21],0.',
    'BrEq=1, когда все пары битов равны. Например OR всех XOR даёт 0 для равенства.':
      'BrEq=1 when every pair of bits is equal. For example, the OR of all the XORs is 0 when they are equal.',
    'BrLT показывает A': 'BrLT shows A',
    'B. BrUn определяет signed (0) или unsigned (1) сравнение.':
      'B. BrUn chooses a signed (0) or unsigned (1) comparison.',
    'Логика управления': 'Control logic',
    'Декодирование opcode и funct3, условия branch и формирование управляющих сигналов.':
      'Decoding opcode and funct3, branch conditions and generating the control signals.',
    'Логический блок': 'Logic block',
    'Параллельно вычисляет AND, OR, XOR и другие побитовые функции.':
      'Computes AND, OR, XOR and other bitwise functions in parallel.',
    'Несколько вычислительных блоков и MUX, который выбирает один результат.':
      'Several compute blocks and a MUX that selects one result.',
    'Два независимых порта чтения и один порт записи. Адреса rs1, rs2 и rd имеют 5 бит; данные — 32 бита.':
      'Two independent read ports and one write port. The rs1, rs2 and rd addresses are 5 bits; data is 32 bits.',
    'Извлекает и расширяет immediate согласно формату инструкции.':
      'Extracts and extends the immediate according to the instruction format.',
    'Два результата: равенство и меньше. Знаковое или беззнаковое сравнение выбирает BrUn.':
      'Two results: equal and less-than. BrUn selects a signed or unsigned comparison.',
    'Декодирует инструкцию и формирует управляющие сигналы. Результаты сравнения определяют PCSel.':
      'Decodes the instruction and generates the control signals. The comparison results decide PCSel.',
    'Интерактивная исходная схема RISC-V': 'Interactive RISC-V reference diagram',
    'Компонент /': 'Component /',
    'Для чего нужен?': 'What is it for?',
    'Что находится внутри?': 'What is inside?',
    Входы: 'Inputs',
    Выходы: 'Outputs',
    Пример: 'Example',
    'Внутренняя структура': 'Internal structure',
    'учебная модель': 'teaching model',
    'Учебная схема': 'Teaching diagram',
    'Условная структура': 'Schematic structure',
    'Внутренние функциональные блоки': 'Internal functional blocks',
    'Нажми блок для углубления; это не схема соединений.':
      'Click a block to go deeper; this is not a wiring diagram.',
    '← Назад': '← Back',
    'Каждый FA выдаёт свой бит суммы.': 'Each FA outputs its own sum bit.',
    'A и B подаются на вычислительные блоки параллельно; MUX выбирает результат по ALUCtrl. Схема выше — перечень блоков, не последовательное соединение.':
      'A and B go to the compute blocks in parallel; the MUX picks the result by ALUCtrl. The diagram above lists the blocks; it is not a serial connection.',
    'Попробуй сам': 'Try it yourself',
    'Введи целое число (например, -4, 0x10, 0b101).':
      'Enter an integer (for example -4, 0x10, 0b101).',
    'Число вне диапазона 32 бит.': 'The number is outside the 32-bit range.',
    'Состояние сброшено. Выполни инструкцию для обновления PC и данных.':
      'State reset. Run an instruction to update PC and the data.',
    'Формат immediate': 'Immediate format',
    'Разрешение записи rd': 'rd write enable',
    'A == B (выход)': 'A == B (output)',
    'B (выход)': 'B (output)',
    'Операция ALU (символически)': 'ALU operation (symbolic)',
    '0: не писать; 1: запись': '0: no write; 1: write',
    'PC должен быть кратен 4 (модель без compressed).':
      'PC must be a multiple of 4 (no compressed instructions in this model).',
    'Immediate должен быть от -2048 до 2047.': 'The immediate must be between -2048 and 2047.',
    'Branch offset: чётное число от -4096 до 4094.':
      'Branch offset: an even number from -4096 to 4094.',
    'JAL offset: чётное число от -1048576 до 1048574.':
      'JAL offset: an even number from -1048576 to 1048574.',
    'AUIPC: введи 20-битное поле 0…1048575.': 'AUIPC: enter a 20-bit field 0…1048575.',
    'Адрес перехода не кратен 4: в этой модели такая инструкция не выполняется.':
      'The jump address is not a multiple of 4: this model does not execute such an instruction.',
    'lw/sw: адрес слова должен быть кратен 4.': 'lw/sw: the word address must be a multiple of 4.',
    'Удалить адрес': 'Delete address',
    'Память пуста': 'Memory is empty',
    '. IMEM выдаёт инструкцию': '. IMEM outputs instruction',
    'Control Unit декодирует': 'Control Unit decodes',
    'Reg[] читает': 'Reg[] reads',
    'ImmGen формирует': 'ImmGen builds',
    '; переход': '; branch',
    'не выполняется': 'not taken',
    выполняется: 'taken',
    'MUX A и B → ALU:': 'MUX A and B → ALU:',
    '] получит x': '] gets x',
    'Запись в x0 игнорируется.': 'Writes to x0 are ignored.',
    получит: 'gets',
    ': следующий PC =': ': next PC =',
    'Путь:': 'Path:',
    'Готово к такту': 'Ready for the clock cycle',
    'Проверь параметры': 'Check the parameters',
    'Такт выполнен:': 'Cycle done:',
    'Ниже/выше показан расчёт следующего такта с обновлённым состоянием.':
      'Below/above is the calculation for the next cycle with the updated state.',
    'Что будет записано в память?': 'What will be written to memory?',
    'Следующий PC?': 'Next PC?',
    'Какое значение будет записано в rd?': 'What value will be written to rd?',
    'Выбери все функционально необходимые блоки': 'Select all the functionally required blocks',
    '(включая PC, IMEM, блок управления и MUX; не выбирай неиспользуемый PC+4 при взятом branch; для jal он нужен). Затем заполни сигналы и результат.':
      "(including PC, IMEM, the control unit and MUXes; don't select the unused PC+4 for a taken branch; jal does need it). Then fill in the signals and the result.",
    число: 'number',
    'Заполни все управляющие сигналы.': 'Fill in all the control signals.',
    'Всё верно!': 'All correct!',
    'Разбор ответа': 'Answer breakdown',
    'Результат:': 'Result:',
    'Твой ответ отличается.': 'Your answer is different.',
    'Пропущено:': 'Missing:',
    нет: 'none',
    'Лишние:': 'Extra:',
    'Что хранит PC?': 'What does PC hold?',
    'Данные из DMEM': 'Data from DMEM',
    'Адрес текущей инструкции': 'The address of the current instruction',
    'Саму инструкцию': 'The instruction itself',
    'PC — регистр адреса. IMEM хранит инструкции.':
      'PC is an address register. IMEM holds the instructions.',
    'Какой WBSel при lw?': 'Which WBSel for lw?',
    'Данные из памяти приходят на вход 0 WB MUX.':
      'Data from memory arrives at input 0 of the WB MUX.',
    'Что находится внутри Register File?': 'What is inside the Register File?',
    'Только ALU': 'Only an ALU',
    'Регистры, декодер и порты чтения': 'Registers, a decoder and read ports',
    'Только SRAM без логики выбора': 'Only SRAM with no selection logic',
    'Нужны ячейки хранения и два независимых чтения.':
      'It needs storage cells and two independent reads.',
    'Что делает BSel=1?': 'What does BSel=1 do?',
    'Выбирает rs2': 'Selects rs2',
    'Выбирает immediate': 'Selects the immediate',
    'Запрещает ALU': 'Disables the ALU',
    'Второй MUX выбирает imm.': 'The second MUX selects imm.',
    '1+1=10 в двоичной системе.': '1+1=10 in binary.',
    'Чем отличается signed от unsigned сравнения?':
      'How is a signed comparison different from unsigned?',
    Ничем: 'No difference',
    'Signed учитывает дополнительный код': "Signed takes two's complement into account",
    'Unsigned всегда сравнивает только младший бит': 'Unsigned always compares only the lowest bit',
    '0xFFFFFFFF — -1 signed, но 4294967295 unsigned.':
      '0xFFFFFFFF is -1 signed but 4294967295 unsigned.',
    'Какой PCSel для branch, если условие ложно?':
      'Which PCSel for a branch when the condition is false?',
    'Продолжаем со следующей инструкцией: PC+4.': 'Continue with the next instruction: PC+4.',
    'Почему x0 нельзя изменить?': "Why can't x0 be changed?",
    'Это константа ISA': 'It is an ISA constant',
    'Он не имеет адреса': 'It has no address',
    'Он хранит PC': 'It holds PC',
    'ISA требует, чтобы чтение x0 всегда возвращало ноль.':
      'The ISA requires that reading x0 always returns zero.',
    'Что делает jal с rd?': 'What does jal do with rd?',
    'Записывает адрес цели': 'Writes the target address',
    'Записывает PC+4': 'Writes PC+4',
    'Записывает 0': 'Writes 0',
    'PC получает адрес цели, а rd — адрес возврата.':
      'PC gets the target address and rd gets the return address.',
    'Зачем нужен ImmGen?': 'Why is ImmGen needed?',
    'Формирует immediate из полей инструкции':
      'It builds the immediate from the instruction fields',
    'Хранит данные': 'It stores data',
    'Проверяет overflow': 'It checks for overflow',
    'Разные форматы размещают immediate в разных битах.':
      'Different formats put the immediate in different bits.',
    'Как обновляется DFF?': 'How does a DFF update?',
    'При любом изменении D': 'On any change of D',
    'На активном фронте clock': 'On the active clock edge',
    'Только при D=1': 'Only when D=1',
    'Между активными фронтами DFF хранит предыдущее Q.':
      'Between active edges the DFF keeps the previous Q.',
    'Что определяет период Single-Cycle?': 'What sets the Single-Cycle clock period?',
    'Количество регистров': 'The number of registers',
    'Самый длинный допустимый путь с задержками': 'The longest valid path including delays',
    'Только PC+4': 'Only PC+4',
    'Тактовый период должен покрыть критический путь и необходимые setup/clock-to-Q.':
      'The clock period must cover the critical path plus the required setup and clock-to-Q times.',
    Вопрос: 'Question',
    'Выбери вариант.': 'Pick an option.',
    Правильно: 'Correct',
    'Ответ:': 'Answer:',
    Команда: 'Instruction',
    условие: 'condition',
    'Адрес должен быть кратен 4.': 'The address must be a multiple of 4.',
    Записано: 'Written',
    'Gate Lab: SystemVerilog → логические вентили. Yosys загружается из интернета при первом открытии; без сети работает встроенный Light-движок.':
      'Gate Lab: SystemVerilog → logic gates. Yosys downloads from the internet the first time; without a connection the built-in Light engine works.',
  },
  he: {
    'RISC-V • Интерактивная лаборатория': 'RISC-V • מעבדה אינטראקטיבית',
    'От схемы процессора до отдельных логических элементов.':
      'מתרשים המעבד ועד שערים לוגיים בודדים.',
    '● OFFLINE · RV32 · учебная модель': '● OFFLINE · RV32 · מודל לימודי',
    Разделы: 'חלקים',
    '01 · Архитектура': '01 · ארכיטקטורה',
    '02 · Симулятор команд': '02 · סימולטור פקודות',
    '03 · Экзамен': '03 · מבחן',
    '04 · Справочник': '04 · עזר',
    'Исходная схема курса': 'תרשים הקורס המקורי',
    'Снять закрепление': 'בטל נעיצה',
    'Наведи курсор или нажми на рахив (компонент). Нажатие закрепляет выбор. На телефоне — касание.':
      'רחף מעל רכיב או לחץ עליו. לחיצה נועצת את הבחירה. בטלפון – הקשה.',
    'Синие/бирюзовые рамки — выбранный блок. В симуляторе оранжевые линии показывают используемые пути данных, розовые пунктирные — выбранные управляющие связи.':
      'מסגרות כחולות/טורקיז מסמנות את הבלוק הנבחר. בסימולטור, קווים כתומים מראים את מסלולי הנתונים שבשימוש, וקווים ורודים מקווקווים את קווי הבקרה הנבחרים.',
    'Исполнение одной инструкции': 'ביצוע פקודה אחת',
    'Сбросить регистры и память': 'אפס רגיסטרים וזיכרון',
    Сброс: 'איפוס',
    Инструкция: 'פקודה',
    'rd · куда записать': 'rd · יעד הכתיבה',
    'rs1 · источник A': 'rs1 · מקור A',
    'rs2 · источник B': 'rs2 · מקור B',
    'Immediate (байты / число)': 'Immediate (בתים / מספר)',
    'PC (байтовый адрес)': 'PC (כתובת בבתים)',
    'Выполнить 1 такт': 'הרץ מחזור שעון 1',
    'Загрузить пример': 'טען דוגמה',
    'Управляющие сигналы': 'אותות בקרה',
    't care: этот сигнал не влияет на архитектурный результат данной инструкции. ImmSel и ALUSel представлены символически: числовая кодировка конкретного декодера не задана на слайде.':
      't care: האות הזה לא משפיע על התוצאה הארכיטקטונית של הפקודה. ImmSel ו-ALUSel מוצגים סימבולית: הקידוד המספרי של מפענח מסוים לא מופיע בשקף.',
    'Прохождение данных за такт': 'זרימת הנתונים במחזור אחד',
    'Нажми «Выполнить 1 такт», чтобы записать результат в регистр или память и обновить PC.':
      'לחץ „הרץ מחזור שעון 1” כדי לכתוב את התוצאה לרגיסטר או לזיכרון ולעדכן את PC.',
    Регистры: 'רגיסטרים',
    'Изменяй значения x1–x31. Поддерживаются десятичные, 0x и 0b.':
      'ערוך את הערכים של x1–x31. נתמכים עשרוני, 0x ו-0b.',
    Регистр: 'רגיסטר',
    Значение: 'ערך',
    'Память данных (слова)': 'זיכרון נתונים (מילים)',
    Адрес: 'כתובת',
    'Записать в DMEM': 'כתוב ל-DMEM',
    'Тренировка к экзамену': 'תרגול למבחן',
    'Определи активные блоки, управляющие сигналы и результат. Ответы скрыты до проверки.':
      'זהה את הבלוקים הפעילים, את אותות הבקרה ואת התוצאה. התשובות מוסתרות עד הבדיקה.',
    'Новый вопрос': 'שאלה חדשה',
    'Обнулить счёт': 'אפס ניקוד',
    'Проверить ответ': 'בדוק תשובה',
    'Мини-тесты по теории': 'מבחנונים בתאוריה',
    Проверить: 'בדוק',
    Следующий: 'הבא',
    'Как читать схему': 'איך לקרוא את התרשים',
    'Чёрные линии — данные': 'קווים שחורים: נתונים',
    'PC передаёт адрес в IMEM. Инструкция определяет номера регистров и immediate. ALU вычисляет результат или адрес. DMEM используется при lw/sw. WB возвращает значение в Reg[].':
      'PC שולח את הכתובת ל-IMEM. הפקודה קובעת את מספרי הרגיסטרים ואת ה-immediate. ה-ALU מחשב תוצאה או כתובת. DMEM משמש ב-lw/sw. WB מחזיר את הערך ל-Reg[].',
    'Красные линии — управление': 'קווים אדומים: בקרה',
    'Control Unit анализирует opcode, funct3 и результаты Branch Comparator. ALU Ctrl дополнительно использует funct7/funct3. Управляющие сигналы выбирают входы MUX, операции и разрешают запись.':
      'יחידת הבקרה מנתחת את opcode, funct3 ואת יציאות ה-Branch Comparator. ALU Ctrl משתמש גם ב-funct7/funct3. אותות הבקרה בוחרים כניסות MUX ופעולות ומאפשרים כתיבה.',
    'Каждая поддерживаемая инструкция проходит через комбинационную логику за один период. На границе такта обновляются PC, регистры и (для store) память. Это не пять последовательных тактов pipeline.':
      'כל פקודה נתמכת עוברת בלוגיקה הצירופית במחזור שעון אחד. בקצה השעון מתעדכנים PC, הרגיסטרים ו(ב-store) הזיכרון. אלה לא חמישה מחזורי pipeline עוקבים.',
    'Ограничения модели': 'מגבלות המודל',
    'Это учебный симулятор отдельных инструкций RV32I: инструкция задаётся вручную, а не загружается из программы. Поддерживаются 32-битные операции и выровненные lw/sw, без исключений, CSR, кэша, pipeline и compressed. Неинициализированная память читается как 0. Внутренние схемы иллюстративны, а не точная реализация чипа.':
      'זה סימולטור לימודי לפקודות RV32I בודדות: מזינים את הפקודה ידנית במקום לטעון תוכנית. נתמכות פעולות 32 ביט ו-lw/sw מיושרים, בלי חריגות, CSR, מטמון, pipeline ופקודות compressed. זיכרון לא מאותחל נקרא כ-0. התרשימים הפנימיים להמחשה בלבד, לא מימוש מדויק של שבב.',
    'Таблица управления по схеме': 'טבלת בקרה לפי התרשים',
    'Основа: предоставленная схема «Single-Cycle RISC-V». Расшифровка инструкций, внутренняя логика и учебные задания — дополнительные пояснения стандартной RV32I-модели. BrLT/BrEq — выходы компаратора; они не являются сигналами, которые Control Unit выставляет.':
      'מבוסס על התרשים „Single-Cycle RISC-V” שסופק. פענוח הפקודות, הלוגיקה הפנימית והתרגילים הם הסברים נוספים למודל RV32I הסטנדרטי. BrLT/BrEq הן יציאות של המשווה, לא אותות שיחידת הבקרה קובעת.',
    'Автономный HTML · без внешних библиотек и сетевых запросов · исходная схема встроена в файл · локальное состояние сбрасывается при перезагрузке.':
      'HTML עצמאי · התרשים מוטמע בקובץ · המצב המקומי מתאפס בטעינה מחדש · לשונית Gate Lab מורידה את Yosys מהאינטרנט.',
    'Выбирает адрес следующей инструкции. На входе 0 — PC+4, на входе 1 — результат ALU.':
      'בוחר את כתובת הפקודה הבאה. בכניסה 0 – PC+4, בכניסה 1 – תוצאת ה-ALU.',
    'Два 32-битных входа, 32 однобитных MUX 2:1.':
      'שתי כניסות של 32 ביט, 32 מרבבי MUX 2:1 של ביט אחד.',
    'beq при выполненном условии: PCSel=1, иначе 0.': 'beq כשהתנאי מתקיים: PCSel=1, אחרת 0.',
    'Хранит адрес текущей инструкции. Обновляется на границе такта.':
      'שומר את כתובת הפקודה הנוכחית. מתעדכן בקצה השעון.',
    '32-битный регистр из D-триггеров; вход D получает Next PC.':
      'רגיסטר 32 ביט מדלגלגי D; כניסת D מקבלת את Next PC.',
    'Текущий PC': 'PC נוכחי',
    'PC=100 → обычная команда обновляет PC до 104.': 'PC=100 → פקודה רגילה מעדכנת את PC ל-104.',
    'Получает адрес следующей 32-битной инструкции.': 'מחשב את כתובת הפקודה הבאה של 32 ביט.',
    '32-битный сумматор с постоянным операндом 4 (может быть оптимизирован).':
      'מחבר 32 ביט עם אופרנד קבוע 4 (אפשר לייעל אותו).',
    '100+4=104. Это байтовые адреса.': '100+4=104. אלה כתובות בבתים.',
    'Возвращает машинный код инструкции по адресу PC.': 'מחזיר את קוד המכונה של הפקודה בכתובת PC.',
    'Массив памяти, декодер адреса и логика чтения.': 'מערך זיכרון, מפענח כתובת ולוגיקת קריאה.',
    'По адресу 100 читается 32-битная команда.': 'בכתובת 100 נקראת פקודה של 32 ביט.',
    'Хранит 32 регистра x0–x31. Читает два операнда одновременно, записывает один при RegWEn=1. x0 всегда 0.':
      'שומר 32 רגיסטרים x0–x31. קורא שני אופרנדים בו-זמנית וכותב אחד כש-RegWEn=1. x0 תמיד 0.',
    'Два порта чтения, декодер записи, 31 изменяемый 32-битный регистр и константа x0.':
      'שתי יציאות קריאה, מפענח כתיבה, 31 רגיסטרים של 32 ביט הניתנים לשינוי והקבוע x0.',
    'add x5,x1,x2: читаем x1,x2; записываем результат в x5.':
      'add x5,x1,x2: קוראים את x1 ו-x2; כותבים את התוצאה ל-x5.',
    'Извлекает immediate из инструкции. Положение битов зависит от формата I/S/B/J/U.':
      'מחלץ את ה-immediate מהפקודה. מיקום הביטים תלוי בפורמט I/S/B/J/U.',
    'Перестановка проводов, выбор формата, расширение знака до 32 бит; для B/J младший бит равен 0.':
      'סידור מחדש של חוטים, בחירת פורמט, הרחבת סימן ל-32 ביט; ב-B/J הביט הנמוך הוא 0.',
    'Сравнивает значения rs1 и rs2; определяет равенство и отношение меньше. Control Unit решает, брать ли переход.':
      'משווה בין rs1 ל-rs2; מזהה שוויון וקטן-מ. יחידת הבקרה מחליטה אם לבצע את הקפיצה.',
    'XOR/XNOR и свёртка для равенства; компаратор меньше; выбор signed/unsigned через BrUn.':
      'XOR/XNOR וצמצום לבדיקת שוויון; משווה קטן-מ; בחירת signed/unsigned דרך BrUn.',
    'beq: нужен BrEq=1; blt: нужен BrLT=1.': 'beq צריך BrEq=1; blt צריך BrLT=1.',
    'Выбирает первый операнд ALU: Reg[rs1] при 0 или PC при 1.':
      'בוחר את האופרנד הראשון של ה-ALU: Reg[rs1] ב-0 או PC ב-1.',
    '32 параллельных однобитных MUX.': '32 מרבבים מקבילים של ביט אחד.',
    'add: ASel=0; beq/jal для адреса цели: ASel=1.': 'add: ASel=0; beq/jal לכתובת היעד: ASel=1.',
    'Выбирает второй операнд ALU: Reg[rs2] при 0 или immediate при 1.':
      'בוחר את האופרנד השני של ה-ALU: Reg[rs2] ב-0 או immediate ב-1.',
    'Вычисляет арифметический или логический результат, адрес памяти либо адрес перехода.':
      'מחשב תוצאה אריתמטית או לוגית, כתובת זיכרון או כתובת קפיצה.',
    'Сумматор/вычитатель, логические операции, сдвигатель, сравнение SLT и MUX результата.':
      'מחבר/מחסר, פעולות לוגיות, מזיז, השוואת SLT ו-MUX תוצאה.',
    '32-битный результат': 'תוצאה של 32 ביט',
    'lw x5,8(x1): ALU вычисляет адрес x1+8, а не данные из памяти.':
      'lw x5,8(x1): ה-ALU מחשב את הכתובת x1+8, לא את הנתון מהזיכרון.',
    'Хранит данные. lw читает слово по адресу ALU, sw записывает Reg[rs2] по тому же адресу.':
      'שומר נתונים. lw קורא מילה בכתובת שה-ALU חישב, ו-sw כותב את Reg[rs2] לאותה כתובת.',
    'Массив ячеек памяти, адресный декодер, порты чтения/записи, разрешение записи.':
      'מערך תאי זיכרון, מפענח כתובת, יציאות קריאה/כתיבה ואפשור כתיבה.',
    'sw x2,8(x1): запись x2 в память по адресу x1+8.':
      'sw x2,8(x1): כותב את x2 לזיכרון בכתובת x1+8.',
    'Выбирает источник записи в регистры: 0=DMEM, 1=ALU, 2=PC+4.':
      'בוחר מה ייכתב לרגיסטרים: 0=DMEM, 1=ALU, 2=PC+4.',
    '32-битный MUX 3:1 (например, сеть MUX 2:1).': 'MUX 3:1 של 32 ביט (למשל רשת של MUX 2:1).',
    'Преобразует тип операции и поля funct3/funct7 в управляющий код ALU.':
      'ממיר את סוג הפעולה ואת השדות funct3/funct7 לקוד הבקרה של ה-ALU.',
    'Комбинационный декодер, логические элементы и таблица соответствий.':
      'מפענח צירופי, שערים לוגיים וטבלת התאמה.',
    'Для add и sub различается funct7, хотя funct3 одинаково.':
      'add ו-sub נבדלים ב-funct7, למרות ש-funct3 זהה.',
    'Блок управления': 'יחידת בקרה',
    'Определяет управляющие сигналы для всего datapath. Использует opcode, funct3, BrEq и BrLT.':
      'קובעת את אותות הבקרה לכל ה-datapath. משתמשת ב-opcode, funct3, BrEq ו-BrLT.',
    'Комбинационная логика, декодеры и выбор сигналов в зависимости от инструкции.':
      'לוגיקה צירופית, מפענחים ובחירת אותות לפי הפקודה.',
    'Y = (~S & A) | (S & B). При S=0 проходит A, при S=1 — B. Один такой блок нужен на каждый бит.':
      'Y = (~S & A) | (S & B). כש-S=0 עובר A, כש-S=1 עובר B. צריך בלוק כזה לכל ביט.',
    'Два каскада MUX могут выбрать один из трёх 32-битных входов. Четвёртый код выбора не используется.':
      'שני שלבי MUX יכולים לבחור אחת משלוש כניסות של 32 ביט. קוד הבחירה הרביעי לא בשימוש.',
    'Набор D-триггеров с общим clk; каждый хранит один бит.':
      'קבוצת דלגלגי D עם clk משותף; כל אחד שומר ביט אחד.',
    'На активном фронте Q получает D, между фронтами хранит прежнее значение.':
      'בקצה הפעיל Q מקבל את D, ובין הקצוות שומר את הערך הקודם.',
    Сумматор: 'מחבר',
    'Ripple Carry Adder соединяет перенос Cout каждого Full Adder со входом Cin следующего. Возможны ускоренные реализации (CLA).':
      'Ripple Carry Adder מחבר את ה-Cout של כל Full Adder ל-Cin של הבא אחריו. יש מימושים מהירים יותר (CLA).',
    'S=A⊕B⊕Cin; Cout=(A·B)+(Cin·(A⊕B)). Складывает три бита.':
      'S=A⊕B⊕Cin; Cout=(A·B)+(Cin·(A⊕B)). מחבר שלושה ביטים.',
    'Результат 1, если ровно один из двух входов равен 1.':
      'התוצאה 1 אם בדיוק אחת משתי הכניסות היא 1.',
    'Результат 1 только если оба входа равны 1.': 'התוצאה 1 רק אם שתי הכניסות הן 1.',
    'Результат 1, если хотя бы один вход равен 1.': 'התוצאה 1 אם לפחות כניסה אחת היא 1.',
    'Инвертирует бит.': 'הופך את הביט.',
    Вычитатель: 'מחסר',
    'A−B = A + (~B) + 1 в дополнительном коде. Используется сумматор с инверсией B и начальным переносом 1.':
      'A−B = A + (~B) + 1 במשלים ל-2. משתמשים במחבר עם B הפוך ונשא התחלתי 1.',
    'Логический сдвиг заполняет освободившиеся биты нулями; арифметический правый сдвиг копирует знаковый бит.':
      'הזזה לוגית ממלאת את הביטים שהתפנו באפסים; הזזה אריתמטית ימינה מעתיקה את ביט הסימן.',
    'Возвращает 1, если signed A': 'מחזיר 1 אם signed A',
    'signed B; знак одного лишь вычитания не всегда достаточен при overflow. SLTU сравнивает unsigned.':
      'signed B; הסימן של החיסור לבד לא תמיד מספיק כשיש overflow. SLTU משווה unsigned.',
    Декодер: 'מפענח',
    'Преобразует двоичный код в выбор выхода. Для записи в register file 5-битный адрес выбирает один из 32 регистров.':
      'ממיר קוד בינארי לבחירת יציאה אחת. בכתיבה ל-register file, כתובת של 5 ביט בוחרת אחד מ-32 רגיסטרים.',
    'Массив памяти': 'מערך זיכרון',
    'Хранит слова или байты. Адрес выбирает место чтения/записи. Реализация может быть SRAM, ROM или иной.':
      'שומר מילים או בתים. הכתובת בוחרת היכן לקרוא/לכתוב. המימוש יכול להיות SRAM, ROM או אחר.',
    'Порт чтения': 'יציאת קריאה',
    'Декодирует адрес и выбирает соответствующее значение. В Register File два независимых порта чтения.':
      'מפענחת את הכתובת ובוחרת את הערך המתאים. ל-Register File יש שתי יציאות קריאה בלתי תלויות.',
    'Порт записи': 'יציאת כתיבה',
    'При разрешении записи обновляет выбранную ячейку/регистр.':
      'כשהכתיבה מאופשרת, מעדכנת את התא/הרגיסטר הנבחר.',
    'Копирует старший (знаковый) бит в дополнительные старшие разряды. Например 12-битное -4: 0xFFC → 0xFFFFFFFC.':
      'מעתיק את הביט העליון (ביט הסימן) לביטים העליונים הנוספים. למשל -4 ב-12 ביט: 0xFFC → 0xFFFFFFFC.',
    'Перестановка битов': 'סידור ביטים מחדש',
    'I: inst[31:20]. S: inst[31:25] и inst[11:7]. B: inst[31],inst[7],inst[30:25],inst[11:8],0. J: inst[31],inst[19:12],inst[20],inst[30:21],0.':
      'I: inst[31:20]. S: inst[31:25] ו-inst[11:7]. B: inst[31],inst[7],inst[30:25],inst[11:8],0. J: inst[31],inst[19:12],inst[20],inst[30:21],0.',
    'BrEq=1, когда все пары битов равны. Например OR всех XOR даёт 0 для равенства.':
      'BrEq=1 כשכל זוגות הביטים שווים. למשל OR של כל ה-XOR נותן 0 בשוויון.',
    'BrLT показывает A': 'BrLT מראה A',
    'B. BrUn определяет signed (0) или unsigned (1) сравнение.':
      'B. BrUn קובע השוואה signed (0) או unsigned (1).',
    'Логика управления': 'לוגיקת בקרה',
    'Декодирование opcode и funct3, условия branch и формирование управляющих сигналов.':
      'פענוח opcode ו-funct3, תנאי branch ויצירת אותות הבקרה.',
    'Логический блок': 'בלוק לוגי',
    'Параллельно вычисляет AND, OR, XOR и другие побитовые функции.':
      'מחשב במקביל AND, OR, XOR ופונקציות ביטיות אחרות.',
    'Несколько вычислительных блоков и MUX, который выбирает один результат.':
      'כמה בלוקי חישוב ו-MUX שבוחר תוצאה אחת.',
    'Два независимых порта чтения и один порт записи. Адреса rs1, rs2 и rd имеют 5 бит; данные — 32 бита.':
      'שתי יציאות קריאה בלתי תלויות ויציאת כתיבה אחת. הכתובות rs1, rs2 ו-rd הן של 5 ביט; הנתונים של 32 ביט.',
    'Извлекает и расширяет immediate согласно формату инструкции.':
      'מחלץ ומרחיב את ה-immediate לפי פורמט הפקודה.',
    'Два результата: равенство и меньше. Знаковое или беззнаковое сравнение выбирает BrUn.':
      'שתי תוצאות: שוויון וקטן-מ. BrUn בוחר השוואה עם סימן או בלי.',
    'Декодирует инструкцию и формирует управляющие сигналы. Результаты сравнения определяют PCSel.':
      'מפענחת את הפקודה ויוצרת את אותות הבקרה. תוצאות ההשוואה קובעות את PCSel.',
    'Интерактивная исходная схема RISC-V': 'תרשים RISC-V אינטראקטיבי',
    'Компонент /': 'רכיב /',
    'Для чего нужен?': 'בשביל מה זה?',
    'Что находится внутри?': 'מה יש בפנים?',
    Входы: 'כניסות',
    Выходы: 'יציאות',
    Пример: 'דוגמה',
    'Внутренняя структура': 'מבנה פנימי',
    'учебная модель': 'מודל לימודי',
    'Учебная схема': 'תרשים לימודי',
    'Условная структура': 'מבנה סכמטי',
    'Внутренние функциональные блоки': 'בלוקים פונקציונליים פנימיים',
    'Нажми блок для углубления; это не схема соединений.':
      'לחץ על בלוק כדי להעמיק; זה לא תרשים חיווט.',
    '← Назад': '→ חזרה',
    'Каждый FA выдаёт свой бит суммы.': 'כל FA מוציא ביט סכום משלו.',
    'A и B подаются на вычислительные блоки параллельно; MUX выбирает результат по ALUCtrl. Схема выше — перечень блоков, не последовательное соединение.':
      'A ו-B נכנסים לבלוקי החישוב במקביל; ה-MUX בוחר את התוצאה לפי ALUCtrl. התרשים למעלה הוא רשימת בלוקים, לא חיבור טורי.',
    'Попробуй сам': 'נסה בעצמך',
    'Введи целое число (например, -4, 0x10, 0b101).': 'הזן מספר שלם (למשל -4, 0x10, 0b101).',
    'Число вне диапазона 32 бит.': 'המספר מחוץ לטווח של 32 ביט.',
    'Состояние сброшено. Выполни инструкцию для обновления PC и данных.':
      'המצב אופס. הרץ פקודה כדי לעדכן את PC ואת הנתונים.',
    'Формат immediate': 'פורמט immediate',
    'Разрешение записи rd': 'אפשור כתיבה ל-rd',
    'A == B (выход)': 'A == B (יציאה)',
    'B (выход)': 'B (יציאה)',
    'Операция ALU (символически)': 'פעולת ALU (סימבולית)',
    '0: не писать; 1: запись': '0: לא לכתוב; 1: כתיבה',
    'PC должен быть кратен 4 (модель без compressed).':
      'PC חייב להיות כפולה של 4 (במודל אין compressed).',
    'Immediate должен быть от -2048 до 2047.': 'ה-immediate חייב להיות בין -2048 ל-2047.',
    'Branch offset: чётное число от -4096 до 4094.': 'Branch offset: מספר זוגי בין -4096 ל-4094.',
    'JAL offset: чётное число от -1048576 до 1048574.':
      'JAL offset: מספר זוגי בין -1048576 ל-1048574.',
    'AUIPC: введи 20-битное поле 0…1048575.': 'AUIPC: הזן שדה של 20 ביט 0…1048575.',
    'Адрес перехода не кратен 4: в этой модели такая инструкция не выполняется.':
      'כתובת הקפיצה אינה כפולה של 4: המודל הזה לא מבצע פקודה כזו.',
    'lw/sw: адрес слова должен быть кратен 4.': 'lw/sw: כתובת המילה חייבת להיות כפולה של 4.',
    'Удалить адрес': 'מחק כתובת',
    'Память пуста': 'הזיכרון ריק',
    '. IMEM выдаёт инструкцию': '. IMEM מוציא את הפקודה',
    'Control Unit декодирует': 'יחידת הבקרה מפענחת',
    'Reg[] читает': 'Reg[] קורא',
    'ImmGen формирует': 'ImmGen יוצר',
    '; переход': '; קפיצה',
    'не выполняется': 'לא מתבצעת',
    выполняется: 'מתבצעת',
    'MUX A и B → ALU:': 'MUX A ו-B → ALU:',
    '] получит x': '] יקבל x',
    'Запись в x0 игнорируется.': 'כתיבה ל-x0 מתעלמים ממנה.',
    получит: 'יקבל',
    ': следующий PC =': ': PC הבא =',
    'Путь:': 'מסלול:',
    'Готово к такту': 'מוכן למחזור השעון',
    'Проверь параметры': 'בדוק את הפרמטרים',
    'Такт выполнен:': 'המחזור בוצע:',
    'Ниже/выше показан расчёт следующего такта с обновлённым состоянием.':
      'למטה/למעלה מוצג החישוב של המחזור הבא עם המצב המעודכן.',
    'Что будет записано в память?': 'מה ייכתב לזיכרון?',
    'Следующий PC?': 'PC הבא?',
    'Какое значение будет записано в rd?': 'איזה ערך ייכתב ל-rd?',
    'Выбери все функционально необходимые блоки': 'בחר את כל הבלוקים הנחוצים פונקציונלית',
    '(включая PC, IMEM, блок управления и MUX; не выбирай неиспользуемый PC+4 при взятом branch; для jal он нужен). Затем заполни сигналы и результат.':
      '(כולל PC, IMEM, יחידת הבקרה וה-MUX; אל תבחר את PC+4 שאינו בשימוש כש-branch מתבצע; ל-jal הוא נחוץ). אחר כך מלא את האותות והתוצאה.',
    число: 'מספר',
    'Заполни все управляющие сигналы.': 'מלא את כל אותות הבקרה.',
    'Всё верно!': 'הכול נכון!',
    'Разбор ответа': 'פירוק התשובה',
    'Результат:': 'תוצאה:',
    'Твой ответ отличается.': 'התשובה שלך שונה.',
    'Пропущено:': 'חסר:',
    нет: 'אין',
    'Лишние:': 'מיותרים:',
    'Что хранит PC?': 'מה שומר PC?',
    'Данные из DMEM': 'נתונים מ-DMEM',
    'Адрес текущей инструкции': 'כתובת הפקודה הנוכחית',
    'Саму инструкцию': 'את הפקודה עצמה',
    'PC — регистр адреса. IMEM хранит инструкции.': 'PC הוא רגיסטר כתובת. IMEM שומר את הפקודות.',
    'Какой WBSel при lw?': 'איזה WBSel ב-lw?',
    'Данные из памяти приходят на вход 0 WB MUX.': 'הנתונים מהזיכרון מגיעים לכניסה 0 של WB MUX.',
    'Что находится внутри Register File?': 'מה יש בתוך ה-Register File?',
    'Только ALU': 'רק ALU',
    'Регистры, декодер и порты чтения': 'רגיסטרים, מפענח ויציאות קריאה',
    'Только SRAM без логики выбора': 'רק SRAM בלי לוגיקת בחירה',
    'Нужны ячейки хранения и два независимых чтения.': 'צריך תאי אחסון ושתי קריאות בלתי תלויות.',
    'Что делает BSel=1?': 'מה עושה BSel=1?',
    'Выбирает rs2': 'בוחר rs2',
    'Выбирает immediate': 'בוחר immediate',
    'Запрещает ALU': 'משבית את ה-ALU',
    'Второй MUX выбирает imm.': 'ה-MUX השני בוחר imm.',
    '1+1=10 в двоичной системе.': '1+1=10 בבינארי.',
    'Чем отличается signed от unsigned сравнения?': 'במה שונה השוואה signed מ-unsigned?',
    Ничем: 'אין הבדל',
    'Signed учитывает дополнительный код': 'Signed מתחשב במשלים ל-2',
    'Unsigned всегда сравнивает только младший бит': 'Unsigned תמיד משווה רק את הביט הנמוך',
    '0xFFFFFFFF — -1 signed, но 4294967295 unsigned.':
      '0xFFFFFFFF הוא -1 ב-signed אבל 4294967295 ב-unsigned.',
    'Какой PCSel для branch, если условие ложно?': 'איזה PCSel ב-branch כשהתנאי לא מתקיים?',
    'Продолжаем со следующей инструкцией: PC+4.': 'ממשיכים לפקודה הבאה: PC+4.',
    'Почему x0 нельзя изменить?': 'למה אי אפשר לשנות את x0?',
    'Это константа ISA': 'זה קבוע של ה-ISA',
    'Он не имеет адреса': 'אין לו כתובת',
    'Он хранит PC': 'הוא שומר את PC',
    'ISA требует, чтобы чтение x0 всегда возвращало ноль.':
      'ה-ISA דורש שקריאה של x0 תחזיר תמיד אפס.',
    'Что делает jal с rd?': 'מה jal עושה עם rd?',
    'Записывает адрес цели': 'כותב את כתובת היעד',
    'Записывает PC+4': 'כותב PC+4',
    'Записывает 0': 'כותב 0',
    'PC получает адрес цели, а rd — адрес возврата.': 'PC מקבל את כתובת היעד, ו-rd את כתובת החזרה.',
    'Зачем нужен ImmGen?': 'למה צריך את ImmGen?',
    'Формирует immediate из полей инструкции': 'יוצר את ה-immediate משדות הפקודה',
    'Хранит данные': 'שומר נתונים',
    'Проверяет overflow': 'בודק overflow',
    'Разные форматы размещают immediate в разных битах.':
      'פורמטים שונים שמים את ה-immediate בביטים שונים.',
    'Как обновляется DFF?': 'איך מתעדכן DFF?',
    'При любом изменении D': 'בכל שינוי של D',
    'На активном фронте clock': 'בקצה הפעיל של השעון',
    'Только при D=1': 'רק כש-D=1',
    'Между активными фронтами DFF хранит предыдущее Q.':
      'בין הקצוות הפעילים DFF שומר את ה-Q הקודם.',
    'Что определяет период Single-Cycle?': 'מה קובע את זמן המחזור ב-Single-Cycle?',
    'Количество регистров': 'מספר הרגיסטרים',
    'Самый длинный допустимый путь с задержками': 'המסלול הארוך ביותר עם ההשהיות',
    'Только PC+4': 'רק PC+4',
    'Тактовый период должен покрыть критический путь и необходимые setup/clock-to-Q.':
      'זמן המחזור צריך לכסות את המסלול הקריטי ואת זמני ה-setup וה-clock-to-Q הנדרשים.',
    Вопрос: 'שאלה',
    'Выбери вариант.': 'בחר אפשרות.',
    Правильно: 'נכון',
    'Ответ:': 'תשובה:',
    Команда: 'פקודה',
    условие: 'תנאי',
    'Адрес должен быть кратен 4.': 'הכתובת חייבת להיות כפולה של 4.',
    Записано: 'נכתב',
    'Gate Lab: SystemVerilog → логические вентили. Yosys загружается из интернета при первом открытии; без сети работает встроенный Light-движок.':
      'Gate Lab: SystemVerilog ← שערים לוגיים. Yosys יורד מהאינטרנט בפעם הראשונה; בלי חיבור עובד מנוע ה-Light המובנה.',
  },
};
