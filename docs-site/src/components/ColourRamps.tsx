import React from "react";
import tokens from "@site/src/data/tokens.json";
import { Swatch } from "./TokenSwatches";

// One ramp per primitive hue, steps in the order of the token file.
export default function ColourRamps(): JSX.Element {
  return (
    <>
      {tokens.ramps.map((ramp) => (
        <section key={ramp.hue} className="sds-tokens__group">
          <h2 className="sds-tokens__heading">{ramp.hue}</h2>
          <ul className="sds-ramp">
            {ramp.steps.map((s) => (
              <li key={s.name} className="sds-ramp__step">
                <Swatch name={s.name} value={s.value} />
                <span className="sds-token__name">{s.name}</span>
                <code className="sds-token__var">{s.cssVar}</code>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
