# In our workflow

RubyLint sits between the design in Figma and the code. Its JSON export is the contract the code is checked against.

```
Figma component  →  RubyLint audit  →  Markdown, JSON, Jira spec  →  code from the spec  →  contract check  →  Storybook
```

## Where it fits in the ship-component steps

| Step | What RubyLint gives |
| --- | --- |
| Design check | The audit: tokens, states, accessibility, naming. The designer fixes what it finds in Figma |
| Export | Three files per component in `docs/components/` |
| Build the component | The Markdown file is the specification the code is written from |
| Automated checks | `npm run check:contracts` compares the JSON with Code Connect, the component props and the tokens in `theme.css` |
| Jira hand-off | The Jira specification, attached with the JSON and the Markdown |
| Component descriptions | `npm run descriptions` writes the text in `docs/components/DESCRIPTIONS.md` to each component in Figma. Export again afterwards so the files pick it up |

## The three files

| File | Read by | Used for |
| --- | --- | --- |
| `<Name>.md` | People and the assistant | Variants, properties, states, tokens and accessibility in one document |
| `<Name>.contract.json` | `scripts/contract-check.mjs` | The contract. CI fails when the code and the contract disagree |
| `<Name>.jira.md` | The development team | Summary, acceptance criteria, open issues |

## Rules we follow

1. The designer exports by hand from the plugin. The terminal runner is used only on request.
2. No API key. The audit and the three exports do not need one.
3. The knowledge service stays off, because it sends component names to a third party.
4. Export again after any change to the component in Figma. The contract check compares against the file in the repository, not against Figma.
5. When the audit and the code disagree, stop and ask. Do not guess which one is right.

## What the contract check reads

From the JSON export:

- The Figma properties, compared with the Code Connect mapping in `src/figma/`.
- The Code Connect props, compared with the React component props.
- The token names, compared with `src/theme.css`.

Errors fail the build. Warnings are listed for review. The readiness score is not part of the check. It is shown in the component status table (`npm run status`).

## Not used in this test

- AI descriptions, recommended properties and AI opinions (all need an API key).
- The iOS and Android reviews. This test covers web only.
- The adoption rubric.
- The HTML hand-off and the AI prompt exports.
- Batch mode.
