import React from "react";
import Link from "@theme-original/DocSidebarItem/Link";
import type LinkType from "@theme/DocSidebarItem/Link";
import type { WrapperProps } from "@docusaurus/types";
import { useLocation } from "@docusaurus/router";
import useBaseUrl from "@docusaurus/useBaseUrl";

type Props = WrapperProps<typeof LinkType>;

const trim = (p: string) => p.replace(/\/+$/, "") || "/";

// A menu link to a tab of a page (sidebars.ts gives it customProps.tab) is the
// current one when the page is open on that tab. The theme compares addresses
// without the "?tab=" part, so it would mark none of them; this tells it which.
export default function LinkWrapper(props: Props): JSX.Element {
  const { item } = props;
  const tab = item.customProps?.tab as string | undefined;
  const location = useLocation();
  const pagePath = useBaseUrl(item.href.split("?")[0]);
  if (!tab) return <Link {...props} />;
  const open = new URLSearchParams(location.search).get("tab");
  const onPage = trim(location.pathname) === trim(pagePath);
  const current = onPage && (open ? open === tab : item.customProps?.firstTab === true);
  return <Link {...props} activePath={current ? item.href : "\u0000"} />;
}
