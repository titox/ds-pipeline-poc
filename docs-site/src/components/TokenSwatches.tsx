import React from "react";
import tokens from "@site/src/data/tokens.json";

// One painted colour. The colour is data, so it is set inline; everything else is styled in custom.css.
export function Swatch({ name, mode, value }: { name: string; mode?: string; value: string }): JSX.Element {
  const label = mode ? `${name}, ${mode}, ${value}` : `${name}, ${value}`;
  return (
    <span className="sds-swatch">
      <span className="sds-swatch__chip" role="img" aria-label={label}>
        <span className="sds-swatch__paint" style={{ backgroundColor: value }} />
      </span>
      <code className="sds-swatch__value">{value}</code>
    </span>
  );
}

// Semantic colours grouped by their first path segment, each with a Light and a Dark swatch.
export default function TokenSwatches(): JSX.Element {
  const groups = new Map<string, typeof tokens.semanticColours>();
  for (const c of tokens.semanticColours) {
    const group = c.name.split("/")[0];
    groups.set(group, [...(groups.get(group) ?? []), c]);
  }
  return (
    <>
      {[...groups].map(([group, colours]) => (
        <section key={group} className="sds-tokens__group">
          <h2 className="sds-tokens__heading">{group}</h2>
          <ul className="sds-tokens__list">
            {colours.map((c) => (
              <li key={c.name} className="sds-token">
                <span className="sds-token__names">
                  <span className="sds-token__name">{c.name}</span>
                  <code className="sds-token__var">{c.cssVar}</code>
                </span>
                <Swatch name={c.name} mode="Light" value={c.light} />
                <Swatch name={c.name} mode="Dark" value={c.dark} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
