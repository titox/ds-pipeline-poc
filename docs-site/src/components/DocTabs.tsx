import React, { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

type DocTabProps = { title: string; children?: ReactNode };

// DocTab only carries a title and content for DocTabs; it renders nothing by itself.
export function DocTab({ children }: DocTabProps): JSX.Element {
  return <>{children}</>;
}

// The three page tabs (Usage, Design, Code). The open tab lives in the address
// as ?tab=usage|design|code.
export default function DocTabs({ children }: { children: ReactNode }): JSX.Element {
  const tabs = Children.toArray(children).filter((c): c is ReactElement<DocTabProps> => isValidElement(c));
  const value = (t: ReactElement<DocTabProps>) => t.props.title.toLowerCase().split(/\s+/)[0]; // "Code and accessibility" is ?tab=code
  return (
    <Tabs queryString="tab" defaultValue={tabs[0] ? value(tabs[0]) : undefined}>
      {tabs.map((t) => (
        <TabItem key={value(t)} value={value(t)} label={t.props.title}>
          {t.props.children}
        </TabItem>
      ))}
    </Tabs>
  );
}
