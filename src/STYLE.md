# Writing standard for lessons

The lessons are a textbook, not a brochure. `lessons/s1-t2.html` is the reference lesson: read it before writing or editing any other.

## Register

- **Informative first.** Every section states a concept, explains the mechanism or reasoning behind it, gives an example and states its limits or conditions. A reader should finish a paragraph knowing something they could not have guessed from the heading.
- **Impersonal and precise.** Write in the third person or with a neutral "we". Use "you" only for instructions in exercises ("Calculate…"). No exclamation marks, no rhetorical questions, no slogans, no punchlines, no sales voice.
- **Paragraphs, not fragments.** Body text is complete sentences in paragraphs of roughly three to six sentences that connect ideas with reasons (because, therefore, as a result, in contrast). A one-line paragraph is for a transition only.
- **Define terms formally at first use.** Give the term in bold, its definition, its symbol and its unit: "**Current** is the rate of flow of electric charge past a point in a conductor. The unit of current is the **ampere**, symbol **A**." After that, use the term consistently. Do not use a term before it is defined; if it belongs to a later lesson, say so and give the lesson number.
- **Quantitative where the subject is quantitative.** State relationships as equations with units, then work an example. Show the working, not only the result.
- **Analogies are subordinate.** The formal definition comes first. An analogy may follow, introduced as an analogy, with a sentence on where it stops being valid.
- **Honest scope.** Keep every fact, figure and safety point of the existing lesson. Standard physics and electrical engineering may be added where it makes the lesson more informative. Do not add tariff rates, regulations, approval procedures, product specifications, prices, durations or percentages that are not already in the lesson. Where something depends on the site, the DISCOM, the tariff or the engineering design, say so once, plainly. Teaching figures are labelled as illustrative.

## Structure of a lesson

1. `<p class="lede">`: an overview of two to four sentences: what the lesson covers and why it is needed. No hook.
2. `<div class="goal">` headed **Learning objectives**, with a `<ul>` of two to four objectives that begin with a verb (Define, Explain, Calculate, Distinguish, Identify).
3. `<div class="bigidea">` tagged **Key concept**: one to three sentences stating the central definition or principle precisely. Not a slogan.
4. Numbered sections (`<section class="blk"><h2><span class="n">1</span>Title</h2>`). The page shows the number as 1.2.1 automatically.
5. `<div class="quiz" data-quiz>`: three or four review questions (the title "Review questions" is added automatically).
6. `<div class="recap"><h3>Summary</h3><ul>…`: four to six complete sentences that restate the definitions and results.
7. `<details class="sources">` with the summary "References and further reading".

## Headings

Noun phrases that name the content: "Voltage", "The relationship between voltage and current", "Rated values and measured values", "Functions of the inverter". No questions, quotations, jokes, imperatives or metaphors in headings. Sentence case.

## Labelled blocks

| Use | Markup | Tag text |
|---|---|---|
| Formal definition set apart | `<div class="def"><span class="def-term">Term</span><p>…</p></div>` | the term |
| List of terms | `<dl class="defs"><dt>Term</dt><dd>Definition.</dd>…</dl>` | |
| Equation | `<div class="formula">…` | |
| Worked example | `<div class="eg"><div class="eg-tag">Worked example</div><h4>Title</h4>…<p class="calc">…</p></div>` | Worked example |
| Misconception | `<div class="note mix">` | Common misconception |
| Safety | `<div class="note warn">` | Safety |
| Remark or practical consequence | `<div class="note tip">` | Note, or Practical note |
| Relevance to project or customer work | `<div class="note say">` | In practice |

"In practice" notes describe what the concept means for site work, sizing or a customer conversation, in the same register as the rest of the text. They are not scripts and contain no quoted sales lines.

Prefer paragraphs, definition lists, tables and worked examples. Use tiles only for a genuinely parallel set of short items (three properties, four situations), never to break up an explanation that should be a paragraph.

## Figures and labs

Figures are part of the argument. Introduce each one in the text before it appears ("Figure 2 compares…"), and after an interactive figure state what it demonstrates. Figures are numbered automatically from the caption.

- Figure header: the small label says what kind of figure it is ("Interactive model", "Diagram", "Chart", "Comparison", "Worked example"); the title is a noun phrase ("Hydraulic analogy for voltage and current").
- Caption (`<figcaption>`): a descriptive sentence saying what the figure shows. Limitations go in `<span class="fine">`.
- Text produced by a lab's JavaScript (messages, notes, status lines) follows the same register as the lesson.
- Labels inside diagrams are short noun phrases.

## Review questions

Each question tests understanding or a calculation, not recall of a phrase. Exactly one option is correct. Wrong options are the results of typical errors (dividing instead of multiplying, confusing kW with kWh, forgetting a multiplying factor). The explanation (`.q-why`) gives the reasoning or the working, and where useful says which error leads to each wrong option. Vary the position of the correct option.

## Language

British/Indian spelling ("colour", "metre", "energise"). Indian digit grouping for large numbers and rupees (1,10,000; ₹2,52,000). A space between number and unit (230 V, 7.5 kW), except % and °C as already used. No em dashes. "DISCOM", "kWp", "kWh", "kVA" as written here. Do not start consecutive sentences with the same word, and do not pad.
