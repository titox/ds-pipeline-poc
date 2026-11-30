// boardRow: one row of the status board on the Components overview page.
// Pure: the row comes from scripts/component-status.mjs (--json), the doc from
// parseDocSource (or null when the component has no documentation page).
import { statusRowsOf } from "./doc-rules.mjs";
import { slugOf } from "./doc-to-mdx.mjs";
import { isDraft } from "./drafts.mjs";

// The verdict is the first word of the row's review text ("Pass (round 2, ...)", "Fail ...", "None").
const reviewStatus = (review) => {
  const word = String(review).trim().match(/^[A-Za-z]+/)?.[0].toLowerCase();
  if (word === "pass" || word === "passed") return "Passed";
  if (word === "fail" || word === "failed") return "Failed";
  return "Not tested";
};

// The Code Connect row of the page's status block, in the first tab, read
// through the same rule as both converters (statusRowsOf in doc-rules.mjs).
const pageCodeConnect = (doc) => {
  const block = doc.tabs[0]?.blocks.find((b) => b.type === "status");
  const row = block && statusRowsOf(block).find((r) => r.area.trim().toLowerCase() === "code connect");
  return row?.status.trim() || null;
};

// The rows in the order Supernova lists its components: by name.
export const boardOrder = (rows) => [...rows].sort((a, b) => a.name.localeCompare(b.name, "en"));

// A draft page (drafts.mjs) exists but is not published: its row has no link,
// and Documentation is Pending (written, waiting for the designer's approval).
export function boardRow(row, doc) {
  return {
    name: row.name,
    slug: doc && !isDraft(doc) ? slugOf(doc.meta.component) : null,
    react: row.code && row.story ? "Ready" : "Missing",
    review: reviewStatus(row.review),
    codeConnect: (doc && pageCodeConnect(doc)) ?? (row.codeConnect ? "Pending" : "Missing"),
    documentation: !doc ? "Missing" : isDraft(doc) ? "Pending" : "Ready",
    // The score alone ("97" for "97% (v3)"): the column is "Design audit (%)", a
    // number in Supernova, and both sites show the same value.
    audit: String(row.audit).match(/\d+/)?.[0] ?? String(row.audit),
  };
}
