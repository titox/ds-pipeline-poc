import React from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import InlineMarkdown from "./InlineMarkdown";
import { isRealAddress } from "./safeAddress";

// href is left out when the target is not a real address (see doc-rules.mjs, cardOf).
// fit "contain" shows a small component picture whole, on a plain ground, instead of filling the card.
type Card = { logo: string; title: string; subtitle: string; href?: string; image?: string; fit?: "contain" };

// Small inline glyphs (Feather-style, stroke only): no logo file is added to the repository.
const GLYPHS: Record<string, JSX.Element> = {
  figma: (
    <path d="M8 2h4a3 3 0 0 1 0 6H8zM8 8h4a3 3 0 1 1-3 3 3 3 0 0 1-1 0zM8 14h1a3 3 0 1 1-3 3 3 3 0 0 1 2-3zM8 2a3 3 0 0 0 0 6M8 8a3 3 0 0 0 0 6" />
  ),
  storybook: <path d="M5 3h12a2 2 0 0 1 2 2v16l-4-2-4 2-4-2-4 2V5a2 2 0 0 1 2-2zM9 8h6M9 12h6" />,
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
};
const PREVIEW = <path d="M12 5c5 0 9 7 9 7s-4 7-9 7-9-7-9-7 4-7 9-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />;

const glyphFor = (logo: string) => GLYPHS[logo] ?? (logo.endsWith("preview") ? PREVIEW : GLYPHS.code);

// The picture is decorative: the title next to it already names the component.
function CardImage({ src, fit }: { src: string; fit?: "contain" }): JSX.Element {
  return <img className={fit ? "sds-card__image sds-card__image--contain" : "sds-card__image"} src={useBaseUrl(src)} alt="" loading="lazy" />;
}

function CardBody({ card }: { card: Card }): JSX.Element {
  return (
    <>
      {card.image ? (
        <CardImage src={card.image} fit={card.fit} />
      ) : (
        <svg className="sds-card__logo" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          {glyphFor(card.logo)}
        </svg>
      )}
      <span className="sds-card__title">
        <InlineMarkdown text={card.title} />
      </span>
      <span className="sds-card__subtitle">
        <InlineMarkdown text={card.subtitle} />
      </span>
    </>
  );
}

export default function LinkCards({ cards }: { cards: Card[] }): JSX.Element {
  return (
    <ul className="sds-cards">
      {cards.map((c) => {
        const className = c.image ? "sds-card sds-card--image" : "sds-card";
        return (
          <li key={(c.href ?? "") + c.title} className="sds-cards__item">
            {c.href && isRealAddress(c.href) ? (
              <Link className={className} to={c.href}>
                <CardBody card={c} />
              </Link>
            ) : (
              <div className={className}>
                <CardBody card={c} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
