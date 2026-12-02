-- Supabase knowledge base for the AI addiction screening DEMO.
--
-- IMPORTANT: This schema stores data only. The rows in supabase/seed.sql are
-- synthetic DEMO values, NOT the official AIAS-21 instrument, NOT validated
-- expert weights, and NOT labelled training data.
--
-- The mobile client is read-only: RLS is enabled on every table and only
-- SELECT policies are created. No INSERT/UPDATE/DELETE policy or grant is
-- given to anon/authenticated. Never ship a service_role key in the app.

create extension if not exists pgcrypto;

create table if not exists public.dimensions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text not null default '',
  sort_order integer not null
);

create table if not exists public.hypotheses (
  code text primary key,
  name text not null,
  description text not null default '',
  -- NULL means the app must use the documented DEMO uniform prior.
  prior real null check (prior is null or (prior >= 0 and prior <= 1)),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.symptoms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  question_text text not null,
  dimension_id uuid not null references public.dimensions(id),
  sort_order integer not null,
  source_reference text null,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.answer_options (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null,
  cf_user real not null check (cf_user >= 0 and cf_user <= 1),
  likert_score integer not null default 1 check (likert_score >= 1 and likert_score <= 5),
  sort_order integer not null,
  is_demo boolean not null default false,
  source_reference text null,
  created_at timestamptz not null default now()
);

create table if not exists public.rules (
  id uuid primary key default gen_random_uuid(),
  symptom_id uuid not null references public.symptoms(id) on delete cascade,
  hypothesis_code text not null references public.hypotheses(code),
  cf_expert real not null check (cf_expert >= 0 and cf_expert <= 1),
  source_reference text null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  unique (symptom_id, hypothesis_code)
);

create table if not exists public.instrument_metadata (
  version text primary key,
  instrument_name text not null,
  category_source text not null,
  published_at timestamptz null,
  created_at timestamptz not null default now()
);

create index if not exists idx_symptoms_dimension on public.symptoms (dimension_id);
create index if not exists idx_symptoms_sort on public.symptoms (sort_order);
create index if not exists idx_rules_hypothesis on public.rules (hypothesis_code);
create index if not exists idx_options_sort on public.answer_options (sort_order);

-- Row level security: public read, no client writes.
alter table public.dimensions enable row level security;
alter table public.hypotheses enable row level security;
alter table public.symptoms enable row level security;
alter table public.answer_options enable row level security;
alter table public.rules enable row level security;
alter table public.instrument_metadata enable row level security;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'dimensions', 'hypotheses', 'symptoms', 'answer_options', 'rules', 'instrument_metadata'
  ] loop
    execute format(
      'drop policy if exists %I on public.%I',
      'kb_select_' || table_name,
      table_name
    );
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (true)',
      'kb_select_' || table_name,
      table_name
    );
    execute format('grant select on public.%I to anon, authenticated', table_name);
    execute format(
      'revoke insert, update, delete on public.%I from anon, authenticated',
      table_name
    );
  end loop;
end $$;
