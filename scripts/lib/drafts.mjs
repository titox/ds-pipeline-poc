// Which documentation sources the site publishes. A source with "draft: true"
// in its front matter (meta.draft, read by doc-source.mjs) is a page the
// designer has not yet approved: the site build gives it no page, copies none
// of its images, and leaves it out of every version. Supernova and the
// editable preview ignore the flag (a draft is still previewed and written to
// Supernova as an unpublished draft). This is the one place that decides.

export const isDraft = (doc) => doc.meta.draft === true;

// A file of docs/pages/ is a page source when its front matter names a component.
export const isPageSource = (text) => {
  const m = text.replace(/\r\n?/g, "\n").match(/^---\n([\s\S]*?)\n---/);
  return !!m && /^component:/m.test(m[1]);
};

// Splits parsed sources ({ file, doc }) into the pages to publish and the
// drafts to skip. Each keeps its image folder: docs/pages/img/<file name>/.
export function splitDrafts(sources) {
  const withFolder = (s) => ({ ...s, imageFolder: s.file.split("/").pop().replace(/\.md$/, "") });
  const all = sources.map(withFolder);
  return { pages: all.filter((s) => !isDraft(s.doc)), drafts: all.filter((s) => isDraft(s.doc)) };
}
