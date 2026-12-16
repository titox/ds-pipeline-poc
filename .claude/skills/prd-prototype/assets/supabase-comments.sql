-- Comment storage for prototypes built with the prd-prototype skill.
-- Paste this once into the SQL editor of the Supabase project (EU region recommended).
-- One table serves every prototype: the "prototype" column tells them apart.

create table if not exists public.prototype_comments (
  id          uuid primary key,
  prototype   text not null,
  author      text not null,
  body        text not null,
  screen      text not null,
  path        jsonb not null,
  ox          double precision not null,
  oy          double precision not null,
  fx          double precision not null,
  fy          double precision not null,
  resolved    boolean not null default false,
  version     text not null default '',
  viewport    text not null default '' check (char_length(viewport) <= 40),
  created_at  timestamptz not null default now()
);

create index if not exists prototype_comments_prototype_idx
  on public.prototype_comments (prototype, created_at);

alter table public.prototype_comments enable row level security;

-- Anyone who holds the prototype file (it carries the public key) may read comments,
-- add one, and mark one as resolved. Nobody may delete through the public key.
create policy "read comments"   on public.prototype_comments for select to anon using (true);
create policy "add comments"    on public.prototype_comments for insert to anon
  with check (char_length(body) <= 4000 and char_length(author) <= 80);
create policy "resolve comments" on public.prototype_comments for update to anon using (true) with check (true);

-- The public key may change only the "resolved" column: nobody can rewrite someone else's comment.
revoke update on public.prototype_comments from anon;
grant update (resolved) on public.prototype_comments to anon;
revoke delete, truncate on public.prototype_comments from anon;

-- Added 2026-12-01 to tables created before the frame size was saved with each comment:
-- alter table public.prototype_comments add column if not exists viewport text not null default ''
--   check (char_length(viewport) <= 40);

-- Added 2026-12-02 for versions: the version that fixed a comment ("v3"). Written by the studio's
-- "Mark fixed" button through the public key (designer's choice, 2 December 2026), so the key may
-- also set this column; the check keeps it to a version label.
alter table public.prototype_comments add column if not exists fixed_in text;
alter table public.prototype_comments add constraint fixed_in_is_version
  check (fixed_in is null or fixed_in ~ '^v[0-9]{1,4}$');
grant update (fixed_in) on public.prototype_comments to anon;

-- Added 2026-12-02 for the light/dark button: the mode the prototype was in when the comment was
-- written (designer's choice, 2 December 2026). Set on insert only, so no extra update grant.
alter table public.prototype_comments add column if not exists theme text;
alter table public.prototype_comments add constraint theme_is_mode
  check (theme is null or theme in ('light', 'dark'));
