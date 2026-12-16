import assert from "node:assert/strict";
import test from "node:test";
import { FIRST_BUILD_RULES, firstBuildPrompt, gateReply } from "./first-build-prompt.mjs";

const entry = {
  slug: "pick-a-slot",
  title: "Pick a slot",
  devices: ["iphone", "desktop"],
  startDevice: "iphone",
  language: "English",
  flows: ["Book a visit"],
  modelScreen: "Pick a slot",
  prdFile: "prd.md",
};

test("firstBuildPrompt names the slug, the start command, the devices and the files", () => {
  const text = firstBuildPrompt({ entry, folder: "/w/docs/prototypes/pick-a-slot", root: "/r" });
  assert.match(text, /version-start\.mjs pick-a-slot/);
  assert.match(text, /iphone, desktop/);
  assert.match(text, /start device: iphone/i);
  assert.match(text, /\/w\/docs\/prototypes\/pick-a-slot\/prd\.md/);
  assert.match(text, /Book a visit/);
  assert.match(text, /English/);
});

test("firstBuildPrompt copes with an empty brief", () => {
  const text = firstBuildPrompt({ entry: { slug: "x", title: "X" }, folder: "/f", root: "/r" });
  assert.match(text, /version-start\.mjs x/);
});

test("FIRST_BUILD_RULES has the key rules", () => {
  for (const part of [
    "show_gate",
    "--first",
    "Anonymise",
    "v1-changes.json",
    "design-system-gaps.md",
    "--motion skipped",
    "_tools/",
    "vite.prototype.config.mjs",
    "check-ds-only.mjs src/prototype",
    "a11y-check.mjs",
    "npx tsc --noEmit -p .",
    "British English",
    "annotations",
    "screens",
    "Motion skipped by the designer",
    "every device width",
  ])
    assert.ok(FIRST_BUILD_RULES.includes(part), part);
  assert.ok(!/eslint|lint:tokens/.test(FIRST_BUILD_RULES));
  assert.ok(FIRST_BUILD_RULES.split("\n").length < 80);
});

test("gateReply gives the exact strings", () => {
  assert.equal(gateReply({ gate: 2, choice: "approve" }), "Gate 2 approved.");
  assert.equal(
    gateReply({ gate: 3, screen: "Pick a slot", choice: "change", text: "Larger buttons" }),
    "Change on gate 3, screen Pick a slot: Larger buttons. Rebuild this screen and show its card again.",
  );
  assert.equal(
    gateReply({ gate: 4, choice: "skip" }),
    'Gate 4: skip motion. Finish v1 without motion with --motion skipped; the report\'s motion section says "Motion skipped by the designer".',
  );
});

test("firstBuildPrompt: empty brief values fall back", () => {
  const text = firstBuildPrompt({
    entry: { slug: "x", title: "X", language: "", flows: [], modelScreen: "", startDevice: "", devices: [] },
    folder: "/f",
    root: "/r",
  });
  assert.match(text, /Language of every string on screen: the PRD's language/);
  assert.match(text, /Flows, in the order of gate 3: take the order from the PRD/);
  assert.match(text, /Model screen for gate 2: the simplest screen/);
  assert.match(text, /start device: the first device/);
  assert.match(text, /Devices: not set, take it from the PRD/);
});

test("rules give the Storybook address and forbid stopping to ask", () => {
  assert.match(FIRST_BUILD_RULES, /"storybookUrl": "https:\/\/titox\.github\.io\/ds-pipeline-poc\/storybook\/"/);
  assert.match(FIRST_BUILD_RULES, /Never stop to ask the designer outside a gate card/);
});

test("rules make the live frame open at the screen under review", () => {
  assert.match(FIRST_BUILD_RULES, /new URLSearchParams\(location\.search\)\.get\("screen"\)/);
  assert.match(FIRST_BUILD_RULES, /screen is the data-screen value/);
  assert.match(FIRST_BUILD_RULES, /Wire Continue and Back as soon as the next screen exists/);
});
