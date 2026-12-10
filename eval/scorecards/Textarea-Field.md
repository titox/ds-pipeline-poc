# Textarea-Field scorecard

Round: 1  |  Date: 2026-12-10  |  Verdict: Fail

Measured on the running Storybook (http://localhost:6006, stories `sds-primitives-inputs--story-textarea-states` and `sds-primitives-inputs--story-textarea-field`) with `playwright-core` headless Chromium, light and dark contexts (`colorScheme`). States driven for real: `locator.hover()` for Hover, `keyboard.press("Tab")` for Focus (`data-focus-visible=true`), `isDisabled`, `isInvalid`. Figma read live through the Desktop Bridge (component set `9762:3088`, read only). Screenshots in `eval/scorecards/Textarea-Field/`.

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Checks | Pass | `npm run lint` exit 0. `token lint: 154 files, 0 errors`; `contract check: 20 contracts, 0 errors, 14 warnings`, none for Textarea Field. |
| 2 | Properties | Fail | All 9 Figma properties are mapped in `src/figma/primitives/TextareaField.figma.ts` (State to `isDisabled`/`isInvalid`, Hover/Focus browser states, Value Type to `defaultValue`/`placeholder`, Has Label/Label to `label` or `aria-label`, Has Description/Description, Has Error/Error to `errorMessage`). But `TextareaField` accepts `isResizable` (`Textarea.tsx:12-16`), which Figma does not have, is not a standard HTML attribute, and does nothing on `TextareaField` (see To fix). Has Error only shows its text when State=Error in code; Figma shows it in every state (see Design issues). |
| 3 | States | Pass | Default border `rgb(117,117,117)` 1px; Hover (real hover, `data-hovered`) `rgb(56,56,56)` 1px; Focus (Tab, `data-focus-visible`) `rgb(236,34,31)` 2px; Error `rgb(144,11,9)` 1px + Hint `rgb(144,11,9)`; Disabled bg `rgb(217,217,217)`, text and label `rgb(179,179,179)`, `disabled` attribute. Screenshots `light-{Default,Hover,Focus,Error,Disabled}.png`. |
| 4 | Visual match | Fail | Every computed value resolves to the contract token (table below). Visible differences remain: Figma Focus stroke has an extra raw black 20% stroke on top of `Border/Focus/Default`, so Figma shows a darker red than code; Figma shows the Hint (Text/Default/Secondary) when Has Error is on in non-Error states, code shows nothing (`light-field-hintNoInvalid.png` vs Figma); Figma Disabled shows the drag handle, code sets `resize: none`. Native resize grip vs Figma `Drag` vector accepted (Figma description says it stands for the browser resize). |
| 5 | Accessibility | Fail | Axe (`@axe-core/playwright`, wcag2a/2aa/21a/21aa/22aa): 0 violations on the states story and on the field story (with label and without label), light and dark. Keyboard: Tab order Default, Hover, Focus, Error, skips Disabled; typing `a`, Enter, Space, `b` gave `"a\n b"`; Disabled could not be focused or typed into. Names: `aria-labelledby` to the label, `aria-label="Label"` when Has Label is off; description and hint in `aria-describedby`; `aria-invalid="true"` in Error. Contrast light: value 16.67, label 16.67, description 4.61, placeholder 4.61, hint 9.38, border 4.61, focus border 4.36. **Fails** because in forced colours mode (Windows High Contrast, `forcedColors: "active"`) the box border and the focus indicator disappear: `box-shadow: none`, `border: 0px none`, `outline: none` on the focused field (`forced-colors-focus.png`). |
| 6 | Themes | Pass | Dark (`colorScheme: "dark"`) values match the Figma SDS Dark mode: bg `rgb(30,30,30)`, text `rgb(255,255,255)`, placeholder/description `rgba(255,255,255,0.698)`, border `rgb(117,117,117)`, hover `rgb(179,179,179)`, focus `rgb(236,34,31)` 2px, error `rgb(253,211,208)`, disabled bg `rgb(56,56,56)`, border `rgb(68,68,68)`, text `rgb(117,117,117)`. Contrast dark: placeholder 8.69, description 8.69, hint 12.23, border 3.62, focus 3.82. Axe 0 violations. The theme-independent differences are counted under 4 only. Second brand not applicable. |

Computed values, light (all states, `.text-area`):

| Property | Measured | Contract token |
|---|---|---|
| background | `rgb(255,255,255)` | Background/Default/Default #ffffff |
| border (inset box-shadow) | 1px `rgb(117,117,117)` | Stroke/Border 1px, Border/Default/Secondary #757575 |
| radius | 8px | Radius/200 |
| padding | 12px 16px | Space/300, Space/400 |
| font | Inter 16px / 400 / 22.4px | Body Base, Body/Size Medium |
| min-height | 80px | Figma minHeight 80 |
| label, description, box, hint gaps | 8px, 8px, 8px | Space/200 |
| placeholder | `rgb(117,117,117)` | Text/Default/Secondary |
| Hover border | `rgb(56,56,56)` | Border/Default/Tertiary #383838 |
| Focus border | 2px `rgb(236,34,31)` | Stroke/Focus Ring, Border/Focus/Default #ec221f |
| Error border / hint | `rgb(144,11,9)` | Border/Danger/Default, Text/Danger/Default #900b09 |
| Disabled bg / border / text / label | `rgb(217,217,217)` / `rgb(179,179,179)` / `rgb(179,179,179)` / `rgb(179,179,179)` | Background/Disabled/Default, Border/Disabled/Default, Text/Disabled/Default |
| Disabled description | `rgb(117,117,117)` | Figma keeps Text/Default/Secondary (node 611:27413) |

## To fix in code
- `src/ui/primitives/Textarea/Textarea.tsx:12-16, 17-33` `isResizable` is part of `TextareaFieldProps` but `TextareaField` never passes it to `<Textarea>`; it goes to `RACTextField` and is dropped. Measured on the Fieldset story (`src/stories/primitives/Fieldset.stories.tsx:80`, `isResizable={false}`): textarea class `text-area text-area-resizable`, `resize: vertical`. Either forward it to `<Textarea>` and write the reason it exists (Figma has no such property), or remove it from `TextareaFieldProps`.
- `src/ui/primitives/Textarea/textarea.css:9-10, 49-52` The border and the focus state are drawn only with `box-shadow` and there is no outline. In forced colours mode box-shadow is removed, so the box has no boundary and focus shows only the caret. Expected: a visible boundary and focus indicator in forced colours too (for example a transparent `outline` or a `@media (forced-colors: active)` border).

## Design issues (for the designer)
- Figma disagrees with code: Focus variants (Textarea frames 3114:6361, 3114:6368) have a second, unbound stroke, SOLID #000000 at 20% opacity, on top of Border/Focus/Default. The visible focus colour in Figma is about #bd1b19, not #ec221f. The contract lists only Border/Focus/Default. Remove the raw stroke or make it a token.
- Figma disagrees with code: Has Error (Hint 280:15121 and siblings) is visible in every State. In Default, Hover and Focus the hint uses Text/Default/Secondary, in Disabled Text/Disabled/Default. In code the hint is a React Aria `FieldError`, which only renders while `isInvalid`; the Code Connect map (`src/figma/primitives/TextareaField.figma.ts:19-23`) sends Has Error to `errorMessage`, so a Default instance with Has Error on shows no hint in code (`light-field-hintNoInvalid.png`). Decide whether a neutral hint exists outside Error (then code needs a hint slot) or Has Error should only apply to State=Error.
- Figma disagrees with code: Disabled variants (565:15434, 622:21313) show the Drag handle; code removes resizing when disabled (`resize: none`), so no grip shows.
- Figma disagrees with itself: the component description says "Hover looks the same as Default", but Hover variants (3114:6347, 3114:6354) use Border/Default/Tertiary (#383838 light, #b3b3b3 dark) instead of Border/Default/Secondary. Code follows the variant.
- Figma disagrees with itself: Description and Hint text layers are a fixed 240px wide inside 120px variants (for example 611:27409, 280:15121), so they overflow the component; the contract audit flags 40 fixed-width text layers.
- Figma tidy-up: the Focus component frames (3114:6358, 3114:6365) bind Stroke/Focus Ring to their own stroke weights but have no strokes.
- For information, not a failure: Disabled contrast is below 4.5:1 (exempt). Light: value/placeholder 1.49, label 2.10, border on fill 1.49. Dark: value 2.54, label 3.62, border on fill 1.20.

## Not verified
- Figma screenshots in dark mode: the Desktop Bridge is read only for this review and changing the variable mode on the canvas would edit the file. Dark was checked through the SDS Dark variable values instead.
- `npm run storybook:build` was not run; the running dev Storybook for this checkout was measured instead.
