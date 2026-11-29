import React, { type ReactNode } from "react";

export default function Callout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <aside className="sds-callout" role="note">
      {children}
    </aside>
  );
}
