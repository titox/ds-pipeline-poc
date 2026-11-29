import React, { type ReactNode } from "react";
import Link from "@docusaurus/Link";
import { isRealAddress } from "./safeAddress";

// Renders the inline Markdown that documentation text props may contain:
// **bold**, *italics* (or _italics_), `code` and [links](url). Everything else
// is plain text. No HTML is injected: the result is React elements only.
const TOKEN = /(`+)([\s\S]+?)\1|\*\*([\s\S]+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])|(?<![\w_])_([^_\s][^_]*?)_(?![\w_])/g;

export function parseInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    if (m[2] !== undefined) out.push(<code key={key++}>{m[2].trim()}</code>);
    else if (m[3] !== undefined) out.push(<strong key={key++}>{parseInline(m[3])}</strong>);
    else if (m[4] !== undefined) {
      // Anything but a real address (javascript:, data:, "n/a" ...) leaves the label as
      // plain text, the same rule the converters apply (doc-rules.mjs, linkRule).
      if (isRealAddress(m[5])) out.push(<Link key={key++} to={m[5]}>{parseInline(m[4])}</Link>);
      else out.push(...parseInline(m[4]));
    }
    else out.push(<em key={key++}>{parseInline(m[6] ?? m[7])}</em>);
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function InlineMarkdown({ text }: { text: string }): JSX.Element {
  return <>{parseInline(text ?? "")}</>;
}
