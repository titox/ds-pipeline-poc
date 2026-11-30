// Decides which Storybook address the generated pages use.
//   env        explicit DOCS_STORYBOOK_BASE (wins in every mode)
//   mode       "dev" or "build"
//   localUp    whether the local Storybook answered (only dev looks at it)
//   configured storybookBase from docs/pages/site.config.json (the public address)
export const LOCAL_STORYBOOK = "http://localhost:6006";

export function storybookBaseFor({ mode, env, localUp, configured }) {
  if (env) return env;
  if (mode === "dev" && localUp) return LOCAL_STORYBOOK;
  return configured;
}
