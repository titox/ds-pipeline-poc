import React from "react";
import Link from "@docusaurus/Link";
import InlineMarkdown from "./InlineMarkdown";
import { isRealAddress } from "./safeAddress";

// Only a real address becomes a link (the rule the converters apply too, in
// scripts/lib/safe-address.mjs); anything else shows the card without one.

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
  return href && isRealAddress(href) ? (
    <Link className="sds-contact" to={href}>
      {body}
    </Link>
  ) : (
    <div className="sds-contact">{body}</div>
  );
}
