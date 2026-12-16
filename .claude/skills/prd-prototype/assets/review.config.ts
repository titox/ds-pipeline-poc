import { ReviewConfig } from "./_tools/store";

// Comment storage for this prototype.
// Leave the two Supabase values empty to keep comments in each reviewer's own browser.
// The key is the project's publishable key (sb_publishable_…) or legacy "anon" key: it is meant to be shipped inside the file.
// Never put the service key here.
export const reviewConfig: ReviewConfig = {
  title: "Title of the PRD",
  prototype: "change-me",
  supabaseUrl: "",
  supabaseKey: "",
};
