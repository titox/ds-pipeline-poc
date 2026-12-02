# Gap report: Contact form (gates 1 to 3)

| # | Gap | Kind | Effect on the prototype | Suggested action |
|---|---|---|---|---|
| G-1 | No phone field | Missing component | Composed from `SelectField` and `InputField` in a two-column grid (`.proto-phone`) | Add a phone field composition |
| G-2 | `SelectField` has no search | Missing feature | The prefix list holds five prefixes, not the full international list | Add a searchable select |
| G-3 | `TextareaField` has no character counter | Missing feature | "0 / 2000" is plain text in the `description` slot | Add a counter to the textarea field |
| G-4 | `CheckboxField` label cannot hold a link | Missing feature | The privacy link sits under the checkbox as a separate `TextLink` | Let the label take a link |
| G-5 | Select placeholder fails contrast | Design system defect | "Selecciona un asunto" measures 2.09 to 1 in light and 3.77 to 1 in dark (needs 4.5 to 1) | Review the placeholder colour token |
| G-6 | A `Button` with `isLoading` leaves two nameless `role="img"` elements in the page after the loading ends | Design system defect | axe reports `role-img-alt` and a broken `aria-labelledby` once the button has been loading, on every state after the first send | The pending state of the button should remove them, or give them a name |
| G-7 | No motion tokens | Missing tokens | Any motion would use interim values in `prototype.css` | Motion tokens (see gate 4) |

## What was found in the prototype and fixed
- Nothing needed fixing in the prototype's own structure. The keyboard walk reached every control in every state, all named, all with a focus style.

## What was not verified
- Screen reader wording, Tab order sense, touch target comfort, motion.
- axe left 4 elements for a person in the Support state (colour contrast); they did not appear in a separate run.
- The real email sending, honeypot, rate limit and E.164 storage are not part of the prototype.
