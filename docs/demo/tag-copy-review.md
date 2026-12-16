# "Tag" → "Tag Component": every occurrence in the v2 video

Files: `docs/demo/ship-flow-v2/flow.js`, `index.html` and `versions.html`. 86 occurrences in total.

## Rule

- Copy that people read (captions, Claude's lines, plugin cards, covers, end cards, Bitbucket text): write **Tag Component**.
- Where "component" already follows, don't double it. "the real Tag component" becomes "the real Tag Component", never "Tag Component component".
- Keep **Tag** where it's a name a real tool shows, or code. Changing those would make the video show things the tools never show:
  file names and paths, the `/ruby-ship Tag` command, tool calls such as `propose_pictures(Tag)`, JSON and code snippets, Figma layer names, the label written inside each chip, the branch `ship/tag`, URLs, and code comments.

## Changes (49)

### Covers and end cards (flow.js 28–37, the same text in versions.html 42–46)

| Line | Now | New |
|---|---|---|
| a, cover | A component used to take a quarter. Tag took a morning. | A component used to take a quarter. The Tag Component took a morning. |
| a–e, end kicker (5×) | The real Tag run | The real Tag Component run |
| b, end | Tag took about 48 minutes of work. | The Tag Component took about 48 minutes of work. |
| c, cover | Tag, from Figma to live docs in 48 minutes | The Tag Component, from Figma to live docs in 48 minutes |
| d, cover | We tried it with Tag. | We tried it with the Tag Component. |
| e, cover | Tag, from the Figma file to code… | The Tag Component, from the Figma file to code… |
| versions.html 28, title | Ship-component flow, Tag | Ship-component flow, Tag Component |

### Claude Code lines and captions (flow.js)

| Line | Now | New |
|---|---|---|
| 175, phase card | Phase 1 of 6 · /ruby-ship Tag | unchanged (it's the command) |
| 234 | Starting ruby-ship for Tag. | Starting ruby-ship for the Tag Component. |
| 236 | select **Tag** and press Send to Claude | select the **Tag Component** and press Send to Claude |
| 259, plugin feed | Sent to Claude: Tag, with its JSON contract… | Sent to Claude: Tag Component, with its JSON contract… |
| 264, phase card | Claude reads Tag through Ruby DS… | Claude reads the Tag Component through Ruby DS… |
| 271, caption | Claude reads the Tag export straight from the plugin | Claude reads the Tag Component export straight from the plugin |
| 291 | Tag has no usage text in Figma… | The Tag Component has no usage text in Figma… |
| 296, card title | Usage text for Tag | Usage text for the Tag Component |
| 308, Figma description | Tag is a small label that names… | unchanged (it's the real description text) |
| 309, plugin feed | Description written to the Tag component set | Description written to the Tag Component in Figma |
| 319 | built with the real Tag component | built with the real Tag Component |
| 333, caption | Figma · Docs / Tag | unchanged (Figma page name) |
| 339, card | Pictures for Tag / built on the page Docs / Tag | Pictures for the Tag Component / page name unchanged |
| 349, caption | measures every Tag colour pair | measures every Tag Component colour pair |
| 369, card | All 10 Tag colours now pass… | All 10 Tag Component colours now pass… |
| 392, note | when they inspect Tag in Figma | when they inspect the Tag Component in Figma |
| 406 | Here is Tag with all 10 colours… | Here is the Tag Component with all 10 colours… |
| 409, caption | The real Tag component, built from the Figma contract | The real Tag Component, built from the Figma contract |
| 439, caption | scores Tag. It can't mark its own homework. | scores the Tag Component. It can't mark its own homework. |
| 440, note | measures Tag against six criteria | measures the Tag Component against six criteria |
| 441, thinking | Reviewing Tag against eval/rubric.md… | Reviewing the Tag Component against eval/rubric.md… |
| 453, caption | The Tag page, written from… | The Tag Component page, written from… |
| 458, card | the three tabs of the Tag page | the three tabs of the Tag Component page |
| 474, output | docs/components.md · Tag: Built → Documented | docs/components.md · Tag Component: Built → Documented |
| 475, output | Tag · 16 / 8 / 10 / 9 / 5 minutes per phase | Tag Component · 16 / 8 / 10 / 9 / 5 minutes per phase |
| 485–489, Bitbucket PR title and tab | Tag: ship from Figma | Tag Component: ship from Figma |
| 486, PR description | Tag from the Ruby DS export: … | The Tag Component from the Ruby DS export: … |
| 508, caption | The Tag page is live… | The Tag Component page is live… |

### index.html

| Line | Now | New |
|---|---|---|
| 351, end card | The Tag component, through the ship-component flow | The Tag Component, through the ship-component flow |
| 321–331, iframe titles (screen readers) | Storybook Tag story, Tag documentation… | Storybook Tag Component story, Tag Component documentation… |

## Kept as "Tag" (37)

| Where | Why |
|---|---|
| Code comments (flow.js 1–5, 216) | not shown |
| `/ruby-ship Tag` (flow.js 233, index.html 309, phase cards) | the real command |
| Plugin selection data `name: 'Tag'` (flow.js 244–245) | the real Figma node name |
| `get_rubyds_export`, `check-export.mjs Tag`, `contrast -- Tag`, `propose_pictures(Tag)` | real commands and tool calls |
| JSON contract and Tag.tsx snippets (flow.js 275–282, 385–388) | real code |
| File paths: Tag.tsx, tag.css, Tag.figma.ts, Tag.stories.tsx, Tag.md, Tag.contract.json, scorecards/Tag.md, Tag-json.json… | real files |
| Chip label `Tag` inside each tag (flow.js 189) and the Label property value (index.html 292) | the text the component shows |
| Figma layers `❖ Tag`, `Tag Toggle`, `Tag Toggle Group` (index.html 268–281) | real layer names |
| Figma page `Docs / Tag` | real page name |
| Browser tab titles `Tag · Storybook`, `Tag States · Storybook`, `Tag · Design system docs` | what the real tabs show |
| Description text "Tag is a small label…" (flow.js 308) | the real description written to Figma |
