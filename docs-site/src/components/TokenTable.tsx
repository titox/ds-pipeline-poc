import React from "react";
import tokens from "@site/src/data/tokens.json";

type Row = { name: string; cssVar: string; value: string };

function Table({ rows }: { rows: Row[] }): JSX.Element {
  return (
    <table className="sds-tokentable">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">CSS variable</th>
          <th scope="col">Value</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.cssVar}>
            <th scope="row">{r.name}</th>
            <td><code>{r.cssVar}</code></td>
            <td><code>{r.value}</code></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// `kind="size"` shows the size tokens, one table per group; `kind="typography"` shows one table.
export default function TokenTable({ kind }: { kind: "size" | "typography" }): JSX.Element {
  if (kind === "typography") return <Table rows={tokens.typography} />;
  const groups = new Map<string, Row[]>();
  for (const s of tokens.sizes) groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
  return (
    <>
      {[...groups].map(([group, rows]) => (
        <section key={group} className="sds-tokens__group">
          <h2 className="sds-tokens__heading">{group}</h2>
          <Table rows={rows} />
        </section>
      ))}
    </>
  );
}
