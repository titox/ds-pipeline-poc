import React from "react";
import { isSafeAddress } from "./safeAddress";

// Frames the Storybook view with the Controls panel below the canvas and no
// sidebar. The Storybook of this repository has no theme global, so the story
// follows the system colour setting like the site.
export default function StoryEmbed({ id, base }: { id: string; base: string }): JSX.Element {
  const safe = /^https?:/i.test(base.trim()) && isSafeAddress(base);
  if (!safe) return <p className="sds-story-link">{id}</p>;
  const root = base.trim().replace(/\/$/, "");
  const key = encodeURIComponent(id);
  const src = `${root}/?path=/story/${key}&nav=0&panel=bottom&shortcuts=false&singleStory=true`;
  return (
    <>
      <iframe className="sds-story" src={src} title={`Storybook story ${id}`} loading="lazy" />
      <p className="sds-story-link">
        <a href={`${root}/?path=/story/${key}`} target="_blank" rel="noopener noreferrer">
          Open in Storybook
        </a>
      </p>
    </>
  );
}
