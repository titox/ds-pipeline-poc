import React from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";
import InlineMarkdown from "./InlineMarkdown";

type Pair = {
  doText: string;
  dontText: string;
  doImage: string | null;
  dontImage: string | null;
  doAlt: string;
  dontAlt: string;
};

function Panel({ kind, label, text, image, alt }: { kind: "do" | "dont"; label: string; text: string; image: string | null; alt: string }): JSX.Element {
  const src = useBaseUrl(image ?? "");
  return (
    <figure className={`sds-dd sds-dd--${kind}`}>
      {image ? <img className="sds-dd__img" src={src} alt={alt} loading="lazy" /> : null}
      <figcaption className="sds-dd__text">
        <strong className="sds-dd__label">{label}</strong>
        <InlineMarkdown text={text} />
      </figcaption>
    </figure>
  );
}

export default function DoDont({ pairs }: { pairs: Pair[] }): JSX.Element {
  return (
    <div className="sds-dodont">
      {pairs.map((p, i) => (
        <div className="sds-dodont__pair" key={i}>
          <Panel kind="do" label="Do" text={p.doText} image={p.doImage} alt={p.doAlt} />
          <Panel kind="dont" label="Don't" text={p.dontText} image={p.dontImage} alt={p.dontAlt} />
        </div>
      ))}
    </div>
  );
}
