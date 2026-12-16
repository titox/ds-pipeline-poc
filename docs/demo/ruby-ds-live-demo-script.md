# Ruby DS live demo: script

60 minutes, live, for design and development teams. Slide and screen text is in English. Speaker notes (ES) are in Spanish.

| Time | Part | What runs |
|---|---|---|
| 0:00 to 0:06 | Intro | 10 points about the plugin |
| 0:06 to 0:20 | Part 1: test components | Ruby DS checks on the fixtures, no Claude |
| 0:20 to 0:50 | Part 2: real component | Tag, from Figma to code with Claude, live |
| 0:50 to 1:00 | Close and questions | Where the run got to, the finished example, questions |

---

## Before the room fills (15 minutes before)

1. Figma Desktop: open the file Local – Simple Design System. Open **Ruby DS**. Check the panel says it is connected.
2. Close the Ruby DS plugin in any other open Figma file.
3. Claude Code: start a new session in `sds-company`, on `main`, with nothing uncommitted. Type: `ruby-ship, Ruby DS: listen for Send to Claude`.
4. Terminal: run `npm run storybook` and leave it open on Tag.
5. Select one fixture (B2) and press Analyse once, to confirm the checks run on a frame and not only on a component.
6. Open three tabs in the browser: Storybook, the Notification page in Supernova (finished example), `docs/components.md` on GitHub.
7. Volume on. Ruby DS beeps when Claude asks a question.

---

## Intro (0:00 to 0:06)

On screen: the Ruby DS panel next to a component in Figma.

1. **One plugin, inside Figma.** Ruby DS checks a component and hands it to Claude without leaving Figma.
2. **Runs on your computer.** No API key, no account. The plugin only talks to `localhost`.
3. **An audit score you can explain.** Tokens, states, setup, accessibility and layer names, each with a weight. Same score with or without AI.
4. **Platform reviews.** Web rules against our own scales: type, spacing, radius, sizes and colour tokens.
5. **AI handoff checks.** What Figma's MCP server passes to coding tools: code syntax on variables, auto layout, property names, detached copies.
6. **Fixes with a safety net.** Claude writes a fix plan, the designer says yes, and the plugin can undo it.
7. **No copy and paste.** Claude reads the export, writes the text and proposes pictures through a local bridge.
8. **Questions arrive as cards.** When Claude needs a decision, a card appears in the plugin. The designer answers there.
9. **Illustrations from the component's own text.** Claude drafts do and don't pairs and the anatomy. The designer reviews them and presses Build.
10. **One export feeds the whole pipeline.** JSON contract, Markdown and Jira spec, then code, CI checks, Storybook and Supernova.

> **ES:** Empieza por el porqué. Antes, un componente pasaba por tres herramientas y mucho copiar y pegar. Ahora el diseñador se queda en Figma y Claude hace el resto en el ordenador, sin mandar nada fuera. Insiste en el punto 6: nada cambia en Figma sin un "sí", y se puede deshacer. Y en el 10: lo que sale del plugin es un contrato, y CI comprueba que el código lo cumple.

---

## Part 1: test components (0:06 to 0:20)

Page **platform-check tests**, frame **Fixtures**. Three options, about 4 minutes each. Each row has a clean case next to broken ones, so the room sees what a pass looks like before the failures.

The "expected" column comes from reading the layers. Confirm it on screen; if the plugin says something else, say what it says.

### Option 1: Button (0:06 to 0:10)

| Fixture | What it is | Expected |
|---|---|---|
| B1 | Clean Button instance, Primary, Medium | Passes, every colour on a token |
| B2 | Detached copy with a grey fill `#909090` and a white label, both hard-coded | Hard-coded colours, detached copy |
| B3 | Button instance, Small, 32 px tall | Above the 24 px web minimum, below the 44 px preferred size |
| B4 | Subtle Button with a tertiary-token label | Low text contrast |

Live moment: on B2, press **Fix all**. Show the dialogue where each value shows the token it will bind to, with a tick box per row. Apply, then undo with Cmd+Z so the fixture stays broken for next time.

> **ES:** B1 es el control: así se ve un aprobado. B2 es lo que pasa cuando alguien desvincula un botón para "cambiarle un color". El plugin lo detecta y te propone el token. Que vean que tú eliges cada fila; no se aplica nada sin verlo.

### Option 2: Text field (0:10 to 0:15)

| Fixture | What it is | Expected |
|---|---|---|
| T1 | Field built by hand: placeholder only, error shown only by a red border `#DB2626` | No visible label, error by colour alone, hard-coded colour |
| T2 | Clean Input Field instance | Passes |

> **ES:** T1 es el caso de accesibilidad más típico. Sin etiqueta, el lector de pantalla no sabe qué campo es. Y si el error solo es rojo, una persona daltónica no lo ve. Aquí el plugin no arregla el diseño solo; te dice qué falta y por qué.

### Option 3: Navigation (0:15 to 0:20)

| Fixture | What it is | Expected |
|---|---|---|
| N1 | Header instance, Mobile | Passes; check the icon button target size |
| N2 | Tab bar with 6 Navigation Pills, white background hard-coded | Hard-coded colour. With iOS or Android ticked: more tabs than the platform recommends |
| N3 | Card, radius 12, fill `#F5F5F5` hard-coded | Radius checked against the radius scale, hard-coded colour |

Live moment: on N2, tick iOS and Android in the settings and analyse again. One component, three platform reviews.

> **ES:** Aprovecha N2 para enseñar que las reglas cambian según la plataforma. El código de esta PoC es solo web, pero el plugin ya sabe revisar contra Apple y Material. Luego desmarca iOS y Android antes de la parte 2.

---

## Part 2: real component, Tag (0:20 to 0:50)

Page **Tags**, component set **Tag**: 20 variants (Scheme × Variant × State), plus Label and Removable. Its Figma description is only keywords ("label, chip, badge"), so expect the usage guidance check to fail. That is the hook for the AI description.

Not in scope: Tag Toggle and Tag Toggle Group.

| Time | Step | On screen | Who acts |
|---|---|---|---|
| 0:20 | Select Tag, press **Analyse** | Score, states, tokens, AI handoff checks | Designer |
| 0:23 | Press **Send to Claude** | Feed lines start: branch, token check, export read | Claude. **Wait: topic A or B** |
| 0:26 | Card: description | Claude's draft of the usage text. Edit a word live | Designer |
| 0:29 | Card: write the description to Figma | Yes or no | Designer |
| 0:30 | Pictures draft in Illustrations | Do and don't pairs and anatomy, each with its source sentence | Designer reviews, presses **Build** |
| 0:34 | Card: pictures | "Looks right" | Designer |
| 0:35 | Possible fix-plan card (contrast, a missing state) | Names each variant, layer and token. Yes, then fix-check card. Show **Undo** if there is time | Designer |
| 0:38 | Build: Code Connect, stories, lint, contract check | Feed lines; terminal | Claude. **Wait: topic C or D** |
| 0:44 | Storybook | Tag with the brand and mode switches: 10 colours × 4 themes | Designer |
| 0:46 | `npm run contrast -- Tag` | Contrast table for every Tag colour | Claude |
| 0:47 | Rubric review starts (about 6 minutes) | A fresh reviewer with no build context | Claude. **Wait: topic E** |
| 0:50 | Stop, wherever the run is | | |

Be honest about time. The last Ruby DS run (Textarea Field) took about 29 minutes for Phase 1 alone, with 19 cards. At 0:50 you will most likely be in the build or the review. Say so, and let the run carry on after the session.

> **ES:** La clave de esta parte es que el diseñador no copia ni pega nada. Señala cada tarjeta cuando suene el aviso: "Claude me pregunta aquí, yo contesto aquí". Cuando escribas en la tarjeta de descripción, cambia algo de verdad, para que se vea que el texto final es del diseñador. En el plan de arreglo, lee en voz alta qué capas y qué tokens va a tocar. Si da tiempo, deshazlo para que vean el Undo.

---

## Close and questions (0:50 to 1:00)

1. Show where the Tag run is, in the feed.
2. Open the finished Notification page in Supernova: this is where Tag ends up.
3. Open `docs/components.md`: Tag moves from "Built" to "Documented" when the run finishes.
4. Questions.

> **ES:** Cierra con lo que cambia para cada equipo. Diseño: un solo plugin, y sus decisiones quedan escritas en tarjetas. Desarrollo: un contrato en JSON que CI comprueba en cada pull request. Recuerda decir que en la PoC Claude también hace la parte de desarrollo, para que nadie salga pensando que diseño ahora escribe el código.

---

## Topics for the waits

Each one takes 2 to 4 minutes. Use them while Claude works. The letter matches the waits in Part 2; the rest are spares.

**A. Why no copy and paste?**
The plugin and Claude talk through a local bridge with a pairing secret. The secret never enters the chat.
> **ES:** Cada copiar y pegar es un sitio donde se pierde una versión o se cuela un error. Y con el secreto de emparejamiento, ningún otro programa del ordenador puede hablar con el plugin.

**B. How the audit score is made.**
Weights per item: tokens 2, states 3, setup 2, accessibility 2, naming 1.5 (capped at 6). Warnings earn nothing.
> **ES:** Pregunta a la sala qué creen que pesa más. Casi nadie dice "estados", y son los que más pesan.

**C. What a coding tool sees from Figma.**
A variable without code syntax reaches the tool as `var(--bg\/neutral\/weak)`, a variable that does not exist in the code. The AI handoff checks catch that before a developer does.
> **ES:** Este suele gustar mucho a los desarrolladores. Es el bug que todos han sufrido al pegar código generado desde Figma.

**D. Two brands, two modes, one set of tokens.**
`data-brand` and `data-theme` on the page. Tokens come from Figma by script, and `theme.css` is never edited by hand.
> **ES:** Enseña las dos palancas de Storybook antes de que llegue Tag. Así, cuando aparezca, ya saben qué mirar.

**E. Why the reviewer starts fresh.**
The rubric review runs in a new agent that has not seen the build, so it cannot mark its own homework. Three rounds at most, then a person decides.
> **ES:** Cuenta el caso de Textarea: suspendió dos rondas y aprobó a la tercera. Lo que suspendió era real: una propiedad que existía en código y no en Figma.

**F. The contract check in CI.**
`npm run check:contracts` compares the RubyLint JSON with Code Connect, the component props and the tokens. If Figma and code drift apart, the pull request fails.
> **ES:** Esto es lo que hace que el JSON sea un contrato y no un documento más.

**G. Who owns what.**
Design: the component, the audit, the spec, the text and the illustrations. Development: code, Code Connect, stories and release. The design system lead approves the docs.

**H. What Supernova costs.**
Every write costs 3 or 5 credits; a component page has been 10 to 28. One page with three tabs counts as three pages towards the plan limit of 20.
> **ES:** Por eso la skill avisa del coste antes de escribir, y la página se queda en borrador hasta que el diseñador la publica.

**I. Before and after.**
Input Field, first run (25 November): exports by hand, 6 stops, illustrations built later. Textarea Field with Ruby DS (10 December): 19 cards and 3 chat questions, nothing pasted.

**J. Quiz.**
"Which Tag scheme will have the worst contrast in dark mode?" Take guesses, then show `npm run contrast -- Tag`.

---

## If something breaks

| Problem | What to do | What to say |
|---|---|---|
| Ruby DS loses the connection | Close and reopen the plugin; it pairs again by itself | "Local bridge, so the plugin reconnects in a second." |
| No card arrives | Look at the feed. If Claude is waiting, the card is behind another panel; scroll | |
| Claude is stuck for more than 3 minutes | Use a spare topic. If still stuck, go to the Close and show Notification | "This is the finished version of what Tag is doing now." |
| Storybook does not start | Use the published Storybook on GitHub Pages | |
| Tag fails the review | Good news on stage: read the finding out loud | "This is the reviewer doing its job." |
