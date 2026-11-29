// versionTags: the documentation versions named by git tags.
// A tag counts when it is exactly docs-v<number>.<number>; every other tag is ignored.
// The result lists the versions without the "docs-v" prefix, newest first,
// compared as numbers (so 0.10 comes before 0.9).
const TAG = /^docs-v(\d+)\.(\d+)$/;

export const versionTags = (tags) =>
  tags
    .map((tag) => TAG.exec(tag))
    .filter(Boolean)
    .map((m) => ({ version: `${m[1]}.${m[2]}`, major: Number(m[1]), minor: Number(m[2]) }))
    .sort((a, b) => b.major - a.major || b.minor - a.minor)
    .map((v) => v.version);
