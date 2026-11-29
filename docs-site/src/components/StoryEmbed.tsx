import React from "react";

// The Storybook of this repository has no theme global, so the story follows
// the system colour setting like the site and no globals parameter is added.
export default function StoryEmbed({ id, base }: { id: string; base: string }): JSX.Element {
  const src = `${base.replace(/\/$/, "")}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story`;
  return <iframe className="sds-story" src={src} title={`Storybook story ${id}`} loading="lazy" />;
}
