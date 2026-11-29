import React, { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

type Props = { title: string; children?: ReactNode };

export function InPageTab({ children }: Props): JSX.Element {
  return <>{children}</>;
}

// Tabs inside a page section. They do not touch the address, so they never
// compete with the page tabs.
export default function InPageTabs({ children }: { children: ReactNode }): JSX.Element {
  const tabs = Children.toArray(children).filter((c): c is ReactElement<Props> => isValidElement(c));
  return (
    <Tabs>
      {tabs.map((t) => (
        <TabItem key={t.props.title} value={t.props.title} label={t.props.title}>
          {t.props.children}
        </TabItem>
      ))}
    </Tabs>
  );
}
