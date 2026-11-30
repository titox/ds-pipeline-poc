import React from "react";
import InlineMarkdown from "./InlineMarkdown";

type Row = { area: string; status: string; detail: string };

const TONE: Record<string, string> = {
  ready: "green",
  passed: "green",
  pending: "amber",
  "known issues": "amber",
  "not tested": "grey",
  missing: "red",
  failed: "red",
};

export const tone = (status: string) => TONE[status.trim().toLowerCase()] ?? "grey";

export default function StatusChips({ rows }: { rows: Row[] }): JSX.Element {
  return (
    <ul className="sds-status">
      {rows.map((r) => (
        <li key={r.area} className="sds-status__row">
          <span className="sds-status__area">{r.area}</span>
          <span className={`sds-chip sds-chip--${tone(r.status)}`}>{r.status}</span>
          <span className="sds-status__detail">
            <InlineMarkdown text={r.detail} />
          </span>
        </li>
      ))}
    </ul>
  );
}
