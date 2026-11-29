// boardRow: one row of the status board on the Components overview page.
// Pure: the row comes from scripts/component-status.mjs (--json), the doc from
// parseDocSource (or null when the component has no documentation page).
import { slugOf } from "./doc-to-mdx.mjs";

// The verdict is the first word of the row's review text ("Pass (round 2, ...)", "Fail ...", "None").
const reviewStatus = (review) => {
  const word = String(review).trim().match(/^[A-Za-z]+/)?.[0].toLowerCase();
  if (word === "pass" || word === "passed") return "Passed";
  if (word === "fail" || word === "failed") return "Failed";
  return "Not tested";
};

// The Code Connect row of the page's status block, in the first tab.
const pageCodeConnect = (doc) => {
  const block = doc.tabs[0]?.blocks.find((b) => b.type === "status");
  const row = block?.rows.find((r) => r[0].trim().toLowerCase() === "code connect");
  return row?.[1].trim() || null;
};

export function boardRow(row, doc) {
  return {
    name: row.name,
    slug: doc ? slugOf(doc.meta.component) : null,
    react: row.code && row.story ? "Ready" : "Missing",
    review: reviewStatus(row.review),
    codeConnect: (doc && pageCodeConnect(doc)) ?? (row.codeConnect ? "Pending" : "Missing"),
    documentation: doc ? "Ready" : "Missing",
    audit: row.audit,
  };
}
