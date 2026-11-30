import React from "react";
import InlineMarkdown from "./InlineMarkdown";

type Row = { date: string; version: string; notes: string };

export default function Changelog({ rows }: { rows: Row[] }): JSX.Element {
  return (
    <table className="sds-changelog">
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">Version</th>
          <th scope="col">Notes</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            <td>{r.date}</td>
            <td>{r.version}</td>
            <td>
              <InlineMarkdown text={r.notes} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
