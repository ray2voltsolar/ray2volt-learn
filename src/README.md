# Ray2Volt Learn: source

`index.html` in the repository root is a single self-contained file (fonts, CSS, JS, icons and lessons are all inlined, so it works offline). It is **generated** from this folder. Edit the files here, then rebuild:

```
python3 src/build.py                     # writes ../index.html
python3 src/build.py /tmp/preview.html   # write a preview somewhere else
python3 src/build.py /tmp/p.html --only=s2   # preview with only Section 2's lessons, CSS and JS
```

No dependencies beyond Python 3.

## Layout

| Path | What it is |
|---|---|
| `page.html` | The page shell: top bar, home page, reader layout. Has `<!--FONTS-->`, `<!--CSS-->`, `<!--SPRITE-->`, `<!--LESSONS-->`, `<!--JS-->` slots. |
| `fonts.css` | Embedded fonts (Google Sans Flex for headings, Assistant for text). |
| `sprite.svg` | Icons (`#i-…`, 24px line icons) and diagram equipment (`#eq-…`). |
| `css/00-base.css` | Colour tokens (light and dark), top bar, home page, reader layout. |
| `css/10-kit.css` | The lesson component kit. |
| `css/11-mono.css` | The black-and-white interface skin and the textbook typography (numbered sections and figures, key concept, definitions). |
| `css/20-scene.css` | Shared scene pieces: sky, building, sun, clouds. |
| `css/30-s1.css` … `60-s4.css` | Styles for one section's own diagrams (classes prefixed `s1-` … `s4-`). |
| `js/00-course.js` | The course map (section and lesson titles, summaries, minutes) and the glossary terms. |
| `js/10-core.js` | Navigation, progress, theme, quizzes, reveal-on-scroll and the lab engine (`R2V`). |
| `js/20-plot.js` | `R2V.plot`, the one chart helper used for every graph. |
| `js/30-s1.js` … `60-s4.js` | Interactive labs for one section. |
| `lessons/sN-tM.html` | One lesson each: an HTML fragment. A lesson is "available" when its file exists. |

## Writing a lesson

The prose standard is in `STYLE.md`, and `lessons/s1-t2.html` is the reference lesson. In outline, every lesson has:

1. `<p class="lede">`: an overview of what the lesson covers and why.
2. `<div class="goal">` headed "Learning objectives", with a list.
3. `<div class="bigidea">` tagged "Key concept": the central definition or principle.
4. Numbered sections: `<section class="blk"><h2><span class="n">1</span>Title</h2> … </section>` (shown as 1.2.1).
5. `<div class="quiz" data-quiz>` with three or four review questions.
6. `<div class="recap"><h3>Summary</h3>` and `<details class="sources">`.

The lesson title is rendered by the shell from `00-course.js`, so do not repeat it. Figures are numbered automatically from their captions.

The interface is black, white and grey (`css/11-mono.css`). Colour is used only inside diagrams, charts and animation.

### Building blocks

| Block | Markup |
|---|---|
| Figure / lab | `<figure class="fig" data-lab="name">` with `.fig-head`, `.fig-stage`, `.fig-controls`, `.fig-read`, `<figcaption>` |
| Scenario buttons | `<div class="seg" data-seg="mode"><button data-v="day" aria-pressed="true">…` Elements inside the same figure with `data-when="mode:day|night"` show only for those values. The figure also gets `data-mode="day"`. |
| Toggle | `<button class="tog" data-tog="solar" aria-pressed="false">`. `data-tog="paused"` pauses flow animations and `R2V.raf` loops. |
| Slider | `<label class="slider"><span class="slider-top"><span>Label</span><output data-out="x"></output></span><input type="range" data-in="x" …></label>` |
| Read-outs | `<div class="fig-read"><div class="sun"><span>Label</span><strong><span data-out="k">0</span><small>kW</small></strong><em>note</em></div>…` |
| Tiles | `<div class="tiles t3"><div class="tile sun">…` (colours: `sun ac grid load ok bad`) |
| Side by side | `<div class="vs"><div class="sun">…</div><div class="vs-mid"><span>vs</span></div><div class="grid">…</div></div>` |
| Steps | `<ol class="steps"><li><h4>…</h4><p>…</p><span class="out">…</span></li></ol>` |
| Callouts | `<div class="note mix|tip|warn|say|sun"><svg class="ic">…</svg><div><span class="note-tag">…</span><p>…</p></div></div>` |
| Formula | `<div class="formula"><div class="formula-main"><span class="f sun">A</span>=<span class="f load">B</span>…</div><small>…</small></div>` |
| Definition | `<div class="def"><span class="def-term">Term</span><p>…</p></div>`, or a list of terms: `<dl class="defs"><dt>…</dt><dd>…</dd></dl>` |
| Worked example | `<div class="eg"><div class="eg-tag">…</div><h4>…</h4><p class="calc">…</p></div>` |
| Table | `<div class="tblwrap"><table class="tbl">…` (`.r` right-aligns numbers, `tr.total` is a total row) |
| Yes / no list | `<ul class="yesno"><li class="y|n"><svg class="ic">…</svg><span>…</span></li></ul>` |
| Chain | `<div class="chain"><div class="chain-node is-on">…</div><div class="chain-link ac"></div>…` |
| Think-first question | `<details class="reveal"><summary>Question</summary><div class="reveal-body">…</div></details>` |
| Quiz question | `<div class="q"><p class="q-text">…</p><button class="opt">…</button><button class="opt" data-correct>…</button><p class="q-why">…</p></div>` |

### Diagrams

Inside any SVG: `.wire` is a cable, `.flow dc|ac|grid|load` is animated power moving along the same path (add `rev` to reverse, `slow`/`fast` for speed). Equipment comes from the sprite: `<use href="#eq-inverter" x y width height/>`. Text uses `.d-label`, `.d-sub`, `.d-val`, `.d-tick` so it follows the theme.

The inverter's status light is inside the sprite, so a scene switches it with CSS variables on any ancestor: `--led` (colour) and `--led-anim` (`none` to stop the blink). Scenes with `data-mode="night"` or `"outage"` do this already.

Diagrams 600 units or wider scroll sideways on phones instead of shrinking. Add `data-fit` to an `<svg>` to opt out.

Quizzes with more than five questions show one question at a time. Options are not shuffled, so vary the position of the correct answer by hand.

**Colour code, used the same way everywhere:** amber = sunlight and DC, teal = solar AC, indigo = the grid, rose = what the business uses.

### Labs

```js
R2V.lab('s1-example', root => {
  function update(){ const {kw} = R2V.vals(root); R2V.out(root, 'result', R2V.fmt(kw * 2)); }
  root.addEventListener('input', update);   // sliders
  root.addEventListener('seg', update);     // scenario buttons (e.detail = {name, value})
  root.addEventListener('tog', update);     // toggles
  update();
  R2V.raf(root, (t, dt) => { /* animation frame; stops by itself when the lesson changes */ });
});
```

Charts: `R2V.plot(svg, {xLabels, series:[{name, data, color, type:'bar'|'line'|'area'}], yUnit, refs, table})`. It draws axes, a hover and keyboard read-out and, if you pass a `<table>`, the accessible data view.

## Progress and theme

Completed lessons and the colour theme are kept in the browser's `localStorage` (`r2v-done`, `r2v-theme`). Nothing is sent anywhere.
