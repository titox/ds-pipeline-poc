import MDXComponents from "@theme-original/MDXComponents";
import DocTabs, { DocTab } from "@site/src/components/DocTabs";
import InPageTabs, { InPageTab } from "@site/src/components/InPageTabs";
import StatusChips from "@site/src/components/StatusChips";
import StatusBoard from "@site/src/components/StatusBoard";
import LinkCards from "@site/src/components/LinkCards";
import DoDont from "@site/src/components/DoDont";
import Illustration from "@site/src/components/Illustration";
import StoryEmbed from "@site/src/components/StoryEmbed";
import Callout from "@site/src/components/Callout";
import ContactCard from "@site/src/components/ContactCard";
import Changelog from "@site/src/components/Changelog";
import TokenSwatches from "@site/src/components/TokenSwatches";
import ColourRamps from "@site/src/components/ColourRamps";
import TokenTable from "@site/src/components/TokenTable";

// The generated MDX has no import lines: every component is registered here.
export default {
  ...MDXComponents,
  DocTabs,
  DocTab,
  InPageTabs,
  InPageTab,
  StatusChips,
  StatusBoard,
  LinkCards,
  DoDont,
  Illustration,
  StoryEmbed,
  Callout,
  ContactCard,
  Changelog,
  TokenSwatches,
  ColourRamps,
  TokenTable,
};
