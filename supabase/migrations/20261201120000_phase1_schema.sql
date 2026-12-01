-- PolandPath phase 1: published guide schema and read-only RLS.
-- No functions. Writes are not granted.

create table public.paths (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order integer not null,
  published boolean not null default false,
  highlight_value text,
  created_at timestamptz not null default now()
);

create table public.path_translations (
  path_id uuid not null references public.paths (id) on delete cascade,
  locale text not null,
  name text not null,
  card_summary text not null,
  highlight_caption text not null,
  primary key (path_id, locale),
  constraint path_translations_locale_check
    check (locale in ('zh-TW', 'zh-CN', 'en'))
);

create table public.path_passports (
  path_id uuid not null references public.paths (id) on delete cascade,
  passport text not null,
  primary key (path_id, passport),
  constraint path_passports_passport_check
    check (passport in ('TW', 'CN'))
);

create table public.steps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  polish_name text not null,
  phase text not null,
  due_anchor text,
  due_offset_days integer,
  last_verified_at timestamptz,
  published boolean not null default false,
  constraint steps_phase_check
    check (phase in (
      'before_departure',
      'first_week',
      'first_month',
      'before_visa_ends',
      'when_it_happens'
    )),
  constraint steps_due_anchor_check
    check (due_anchor is null or due_anchor in ('arrival', 'visa_expiry')),
  constraint steps_due_pair_check
    check (
      (due_anchor is null and due_offset_days is null)
      or (due_anchor is not null and due_offset_days is not null)
    )
);

create table public.step_paths (
  step_id uuid not null references public.steps (id) on delete cascade,
  path_id uuid not null references public.paths (id) on delete cascade,
  sort_order integer not null,
  primary key (step_id, path_id)
);

create index step_paths_path_id_idx on public.step_paths (path_id);

create table public.step_passports (
  step_id uuid not null references public.steps (id) on delete cascade,
  passport text not null,
  primary key (step_id, passport),
  constraint step_passports_passport_check
    check (passport in ('TW', 'CN'))
);

create table public.step_variants (
  step_id uuid not null references public.steps (id) on delete cascade,
  variant text not null,
  official_url text not null,
  primary key (step_id, variant),
  constraint step_variants_variant_check
    check (variant in ('TW', 'CN', 'both'))
);

create table public.step_translations (
  step_id uuid not null references public.steps (id) on delete cascade,
  variant text not null,
  locale text not null,
  title text not null,
  summary text not null,
  body text not null,
  documents text[] not null default '{}',
  fee text,
  place text,
  outcome text,
  primary key (step_id, variant, locale),
  constraint step_translations_locale_check
    check (locale in ('zh-TW', 'zh-CN', 'en')),
  constraint step_translations_variant_check
    check (variant in ('TW', 'CN', 'both')),
  constraint step_translations_variant_fkey
    foreign key (step_id, variant)
    references public.step_variants (step_id, variant)
    on delete cascade
);

create table public.step_changes (
  id uuid primary key default gen_random_uuid(),
  happened_on date not null,
  featured boolean not null default false,
  editor_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index step_changes_editor_id_idx on public.step_changes (editor_id);

create index step_changes_featured_happened_on_idx
  on public.step_changes (happened_on desc)
  where featured;

create table public.step_change_translations (
  change_id uuid not null references public.step_changes (id) on delete cascade,
  locale text not null,
  title text not null,
  body text not null,
  primary key (change_id, locale),
  constraint step_change_translations_locale_check
    check (locale in ('zh-TW', 'zh-CN', 'en'))
);

create table public.step_change_steps (
  change_id uuid not null references public.step_changes (id) on delete cascade,
  step_id uuid not null references public.steps (id) on delete cascade,
  passport text,
  primary key (change_id, step_id),
  constraint step_change_steps_passport_check
    check (passport is null or passport in ('TW', 'CN'))
);

create index step_change_steps_step_id_idx on public.step_change_steps (step_id);

alter table public.paths enable row level security;
alter table public.path_translations enable row level security;
alter table public.path_passports enable row level security;
alter table public.steps enable row level security;
alter table public.step_paths enable row level security;
alter table public.step_passports enable row level security;
alter table public.step_variants enable row level security;
alter table public.step_translations enable row level security;
alter table public.step_changes enable row level security;
alter table public.step_change_translations enable row level security;
alter table public.step_change_steps enable row level security;

create policy paths_select_published
  on public.paths
  for select
  to anon, authenticated
  using (published);

create policy path_translations_select_published
  on public.path_translations
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.paths
      where paths.id = path_translations.path_id
        and paths.published
    )
  );

create policy path_passports_select_published
  on public.path_passports
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.paths
      where paths.id = path_passports.path_id
        and paths.published
    )
  );

create policy steps_select_published
  on public.steps
  for select
  to anon, authenticated
  using (published);

create policy step_paths_select_published
  on public.step_paths
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.steps
      join public.paths on paths.id = step_paths.path_id
      where steps.id = step_paths.step_id
        and steps.published
        and paths.published
    )
  );

create policy step_passports_select_published
  on public.step_passports
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.steps
      where steps.id = step_passports.step_id
        and steps.published
    )
  );

create policy step_variants_select_published
  on public.step_variants
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.steps
      where steps.id = step_variants.step_id
        and steps.published
    )
  );

create policy step_translations_select_published
  on public.step_translations
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.steps
      where steps.id = step_translations.step_id
        and steps.published
    )
  );

create policy step_changes_select_published
  on public.step_changes
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.step_change_steps
      join public.steps on steps.id = step_change_steps.step_id
      where step_change_steps.change_id = step_changes.id
        and steps.published
    )
  );

create policy step_change_translations_select_published
  on public.step_change_translations
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.step_change_steps
      join public.steps on steps.id = step_change_steps.step_id
      where step_change_steps.change_id = step_change_translations.change_id
        and steps.published
    )
  );

create policy step_change_steps_select_published
  on public.step_change_steps
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.steps
      where steps.id = step_change_steps.step_id
        and steps.published
    )
  );

revoke all on table public.paths from public, anon, authenticated;
revoke all on table public.path_translations from public, anon, authenticated;
revoke all on table public.path_passports from public, anon, authenticated;
revoke all on table public.steps from public, anon, authenticated;
revoke all on table public.step_paths from public, anon, authenticated;
revoke all on table public.step_passports from public, anon, authenticated;
revoke all on table public.step_variants from public, anon, authenticated;
revoke all on table public.step_translations from public, anon, authenticated;
revoke all on table public.step_changes from public, anon, authenticated;
revoke all on table public.step_change_translations from public, anon, authenticated;
revoke all on table public.step_change_steps from public, anon, authenticated;

grant select on table public.paths to anon, authenticated;
grant select on table public.path_translations to anon, authenticated;
grant select on table public.path_passports to anon, authenticated;
grant select on table public.steps to anon, authenticated;
grant select on table public.step_paths to anon, authenticated;
grant select on table public.step_passports to anon, authenticated;
grant select on table public.step_variants to anon, authenticated;
grant select on table public.step_translations to anon, authenticated;
grant select on table public.step_changes to anon, authenticated;
grant select on table public.step_change_translations to anon, authenticated;
grant select on table public.step_change_steps to anon, authenticated;
