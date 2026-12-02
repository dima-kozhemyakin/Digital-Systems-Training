# Digital Systems Training

An interactive Single-Cycle RISC-V lab for course 044252 (Digital Systems & Computer Structure), with **Gate Lab**, a SystemVerilog-to-logic-gates playground that runs in the browser. It also works the other way: draw gates and flip-flops on a canvas and get clean SystemVerilog back.

## Running it

- **On your computer:** double-click `index.html`. In Gate Lab, Yosys loads from the jsDelivr CDN when you're online. Offline, the built-in Light engine is used.
- **As a website:** turn on GitHub Pages (Settings → Pages → Branch: `main`). Yosys is then served from `gatelab/yosys/` in this repo.

Languages: Русский / English / עברית (switch at the top right).

## Project structure

```
index.html                 Main page: CPU diagram, instruction simulator, exam, reference, Gate Lab tab
css/
  style.css                Main page styles
  rtl.css                  Right-to-left fixes for Hebrew
js/
  app.js                   Main page logic (diagram hotspots, simulator, exam, reference tables)
  gatelab-loader.js        Loads Gate Lab into its frame when the tab is first opened
  i18n.js                  makeI18n(): in-page translator that can switch languages back and forth
  translations.js          Russian -> English / Hebrew strings for the main page
  language.js              Language selector, remembered in localStorage
img/
  riscv-diagram.svg        Vector CPU block diagram
gatelab/
  index.html               Gate Lab page (loaded in an iframe)
  css/gatelab.css          Gate Lab styles
  js/gatelab.js            Editor, synthesis, schematic, simulator, truth table, change history
  js/draw.js               Draw gates, get Verilog: schematic editor that writes SystemVerilog
  js/frame-size.js         Makes the Gate Lab frame as tall as its page, so only the main page scrolls
  js/lite.js               Light engine: a small SystemVerilog synthesizer written in JavaScript
  js/i18n-gatelab.js       Hebrew translation for Gate Lab
  vendor/                  Third-party libraries (elkjs 0.3.0, netlistsvg 1.0.2), unmodified
  yosys/                   Yosys compiled to WebAssembly (YoWASP 0.70), gzipped and split
```

## Code style

Formatted with [Prettier](https://prettier.io) (`.prettierrc`: 2-space indent, single quotes, 100-column lines). `.editorconfig` sets the same rules for any editor. Files in `vendor/`, `yosys/` and `img/` are generated or third-party and aren't reformatted.

To reformat after editing (requires Node.js):

```
npx prettier --write "**/*.{html,css,js}"
```
