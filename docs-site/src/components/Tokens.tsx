import React from "react";
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";
import tokens, { type Colour, type Token, type TokenSectionName, type TokenTab } from "@site/src/data/tokens.json";

// The Tokens page: the same sections, tabs, groups and tokens as the Tokens
// page in Supernova (the data comes from scripts/lib/token-data.mjs, tokenPage).
// A row shows what a row shows there: the picture, the name, the description
// and the value. The CSS variable name is in the data (it is the row key) but
// is not shown, because Supernova does not show it.
// Painted values (colours, sizes, shadows) are data, so they are set inline;
// everything else is styled in custom.css.

// One painted colour on a checked ground, so a transparent colour shows as one.
function Paint({ colour, label }: { colour: Colour; label: string }): JSX.Element {
  return (
    <span className="sds-paint" role="img" aria-label={label}>
      <span className="sds-paint__fill" style={{ backgroundColor: colour.css }} />
    </span>
  );
}

function Swatch({ token, mode, colour }: { token: Token; mode: string; colour: Colour }): JSX.Element {
  return (
    <span className="sds-swatch">
      <Paint colour={colour} label={`${token.name}, ${mode}, ${colour.label}`} />
      <span className="sds-swatch__value">{colour.label}</span>
    </span>
  );
}

// The picture of a token: what Supernova draws to the left of its name.
function Preview({ token }: { token: Token }): JSX.Element | null {
  switch (token.kind) {
    case "colour":
      return (
        <span className="sds-tk__swatches">
          <Swatch token={token} mode="SDS Light" colour={token.light!} />
          <Swatch token={token} mode="SDS Dark" colour={token.dark!} />
        </span>
      );
    case "text-style": {
      const f = token.font!;
      return (
        <span className="sds-tk__sample" aria-hidden="true" style={{ fontFamily: `"${f.family}", var(--ifm-font-family-base)`, fontSize: `${Math.min(f.size, 72)}px`, fontWeight: f.weight, fontStyle: f.italic ? "italic" : "normal", lineHeight: f.lineHeight, textDecoration: f.decoration ?? "none" }}>
          Ag
        </span>
      );
    }
    case "font-family":
      return (
        <span className="sds-tk__sample" aria-hidden="true" style={{ fontFamily: `"${token.family}", var(--ifm-font-family-base)` }}>
          Ag
        </span>
      );
    case "font-size":
      return (
        <span className="sds-tk__sample" aria-hidden="true" style={{ fontSize: `${Math.min(token.number!, 72)}px`, lineHeight: 1.1 }}>
          Ag
        </span>
      );
    case "font-style":
      return (
        <span className="sds-tk__sample" aria-hidden="true" style={{ fontStyle: "italic" }}>
          Ag
        </span>
      );
    case "space":
    case "dimension":
    case "size": {
      // The bar is as long as the value, up to the room there is; a negative value is drawn hatched.
      const n = token.number ?? 0;
      return (
        <span className="sds-tk__bar-track" aria-hidden="true">
          <span className={n < 0 ? "sds-tk__bar sds-tk__bar--negative" : "sds-tk__bar"} style={{ width: `${Math.min(Math.abs(n), 160)}px` }} />
        </span>
      );
    }
    case "radius":
      return <span className="sds-tk__box" aria-hidden="true" style={{ borderRadius: `${Math.min(token.number ?? 0, 28)}px` }} />;
    case "shadow":
      return <span className="sds-tk__box sds-tk__box--shadow" aria-hidden="true" style={{ boxShadow: token.shadow }} />;
    case "blur":
      return (
        <span className="sds-tk__blur" aria-hidden="true">
          <span className="sds-tk__blur-text">Ag</span>
          <span className="sds-tk__blur-pane" style={token.blur!.layer ? { filter: `blur(${token.blur!.radius}px)` } : { backdropFilter: `blur(${token.blur!.radius}px)`, WebkitBackdropFilter: `blur(${token.blur!.radius}px)` }} />
        </span>
      );
    default:
      return null;
  }
}

function Row({ token }: { token: Token }): JSX.Element {
  const preview = <Preview token={token} />;
  return (
    <li className={`sds-tk sds-tk--${token.kind}`}>
      <span className="sds-tk__preview">{preview}</span>
      <span className="sds-tk__text">
        <span className="sds-tk__name">{token.name}</span>
        {token.description ? <span className="sds-tk__description">{token.description}</span> : null}
        {token.value ? <span className="sds-tk__value">{token.value}</span> : null}
      </span>
    </li>
  );
}

// WCAG 2 contrast ratio of two opaque colours.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
// DNP: does not pass.
const level = (ratio: number) => (ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA18" : "DNP");

// A scale as one stack of steps, lightest first.
function Ramp({ steps }: { steps: Token[] }): JSX.Element {
  return (
    <ol className="sds-ramp">
      {steps.map((s) => {
        const onDark = s.colour!.alpha < 0.5 ? undefined : luminance(s.colour!.hex) < 0.4;
        return (
          <li key={s.cssVar} className="sds-ramp__step">
            <span className="sds-ramp__paint" style={{ backgroundColor: s.colour!.css }} />
            <span className={onDark === undefined ? "sds-ramp__text" : onDark ? "sds-ramp__text sds-ramp__text--light" : "sds-ramp__text sds-ramp__text--dark"}>
              <span className="sds-ramp__name">{s.name}</span>
              <span className="sds-ramp__value">{s.colour!.label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// Every step as text on every other step: the contrast ratio and the WCAG level it reaches.
function ContrastGrid({ hue, steps }: { hue: string; steps: Token[] }): JSX.Element {
  return (
    <div className="sds-grid__scroll">
      <table className="sds-grid">
        <caption className="sds-grid__caption">
          Contrast between the steps of {hue}: text in the column colour on the row colour. AAA is 7:1 or more, AA is 4.5:1, AA18 is 3:1 (large text and graphics), DNP does not pass.
        </caption>
        <thead>
          <tr>
            <th scope="col">
              {hue}
              <span className="sds-grid__hex">Colors</span>
            </th>
            {steps.map((s) => (
              <th key={s.cssVar} scope="col" style={{ backgroundColor: s.colour!.css, color: luminance(s.colour!.hex) < 0.4 ? "#fff" : "#000" }}>
                {s.colour!.hex}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {steps.map((row) => (
            <tr key={row.cssVar}>
              <th scope="row">
                {hue} / {row.name}
                <span className="sds-grid__hex">{row.colour!.hex}</span>
              </th>
              {steps.map((col) => {
                // A colour on itself is left empty, as in Supernova.
                if (col === row) return <td key={col.cssVar} style={{ backgroundColor: row.colour!.css }} />;
                const ratio = contrast(row.colour!.hex, col.colour!.hex);
                const reached = level(ratio);
                return (
                  <td key={col.cssVar} style={{ backgroundColor: row.colour!.css, color: col.colour!.css }}>
                    <span className="sds-grid__sample">Text</span>
                    <span className={reached === "DNP" ? "sds-grid__level sds-grid__level--dnp" : "sds-grid__level"} title={reached === "DNP" ? "Does not pass" : undefined}>
                      {reached}
                    </span>
                    <span className="sds-grid__ratio">{ratio.toFixed(1)}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TabBody({ section, tab }: { section: TokenSectionName; tab: TokenTab }): JSX.Element {
  if (section === "primitives") {
    const steps = tab.groups.flatMap((g) => g.tokens);
    return (
      <>
        <Ramp steps={steps} />
        {tab.grid ? <ContrastGrid hue={tab.title} steps={steps} /> : null}
      </>
    );
  }
  return (
    <>
      {tab.groups.map((g) => (
        <section key={g.name} className="sds-tk-group">
          {/* A label, not a heading: the page outline lists the sections only, as in Supernova. */}
          {g.name ? <p className="sds-tk-group__name">{section === "semantic" ? `${tab.title} / ${g.name}` : g.name}</p> : null}
          <ul className="sds-tk-list">
            {g.tokens.map((t) => (
              <Row key={t.cssVar + t.name} token={t} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

// One section of the page: its tabs, or the list alone when there is a single unnamed tab.
export default function TokenSection({ name }: { name: TokenSectionName }): JSX.Element {
  const { tabs } = tokens.page[name];
  if (tabs.length === 1 && !tabs[0].title) return <TabBody section={name} tab={tabs[0]} />;
  return (
    <Tabs className="sds-tk-tabs">
      {tabs.map((t) => (
        <TabItem key={t.title} value={t.title} label={t.title}>
          <TabBody section={name} tab={t} />
        </TabItem>
      ))}
    </Tabs>
  );
}
