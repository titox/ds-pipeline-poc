import React from "react";
import Link from "@docusaurus/Link";
import InlineMarkdown from "./InlineMarkdown";
import { isSafeAddress } from "./safeAddress";

// A source may still hold a placeholder instead of an address ("placeholder link").
// Only a safe address becomes a link; anything else shows the card without one.
const isAddress = (href: string) => isSafeAddress(href) && /^(https?:|mailto:|\/|#)/i.test(href.trim());

export default function ContactCard({ title, subtitle, href }: { title: string; subtitle: string; href?: string }): JSX.Element {
  const body = (
    <>
      <span className="sds-contact__title">
        <InlineMarkdown text={title} />
      </span>
      <span className="sds-contact__subtitle">
        <InlineMarkdown text={subtitle} />
      </span>
    </>
  );
  return href && isAddress(href) ? (
    <Link className="sds-contact" to={href}>
      {body}
    </Link>
  ) : (
    <div className="sds-contact">{body}</div>
  );
}
