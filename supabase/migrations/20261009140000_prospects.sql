create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.presentation_templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  source_path text not null,
  created_at timestamptz not null default now()
);

create table public.prospects (
  id uuid primary key default gen_random_uuid(),
  cliente text not null,
  industria text,
  nombre_alianza text,
  dolor_principal text,
  tesis text,
  metricas jsonb not null default '[]'::jsonb,
  beneficios_cliente jsonb not null default '[]'::jsonb,
  contact_name text,
  email text,
  phone text,
  website text,
  notes text,
  logo_url text,
  status text not null default 'active' check (status in ('active', 'archived')),
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint prospects_metricas_array check (jsonb_typeof(metricas) = 'array'),
  constraint prospects_beneficios_array check (jsonb_typeof(beneficios_cliente) = 'array')
);

create table public.prospect_presentations (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null references public.prospects (id) on delete cascade,
  template_id uuid not null references public.presentation_templates (id),
  title text not null,
  variables jsonb not null,
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (prospect_id, template_id)
);

create trigger prospects_set_updated_at
before update on public.prospects
for each row execute function public.set_updated_at();

create trigger prospect_presentations_set_updated_at
before update on public.prospect_presentations
for each row execute function public.set_updated_at();

alter table public.presentation_templates enable row level security;
alter table public.prospects enable row level security;
alter table public.prospect_presentations enable row level security;

revoke all on table public.presentation_templates from anon;
revoke all on table public.prospects from anon;
revoke all on table public.prospect_presentations from anon;

grant select on table public.presentation_templates to authenticated;
grant select, insert, update, delete on table public.prospects to authenticated;
grant select, insert, update, delete on table public.prospect_presentations to authenticated;

create policy "authenticated_select_presentation_templates"
  on public.presentation_templates
  for select
  to authenticated
  using (true);

create policy "authenticated_select_prospects"
  on public.prospects
  for select
  to authenticated
  using (true);

create policy "authenticated_insert_prospects"
  on public.prospects
  for insert
  to authenticated
  with check (created_by = auth.uid());

create policy "authenticated_update_prospects"
  on public.prospects
  for update
  to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

create policy "authenticated_delete_prospects"
  on public.prospects
  for delete
  to authenticated
  using (created_by = auth.uid());

create policy "authenticated_select_prospect_presentations"
  on public.prospect_presentations
  for select
  to authenticated
  using (true);

create policy "authenticated_insert_prospect_presentations"
  on public.prospect_presentations
  for insert
  to authenticated
  with check (created_by = auth.uid());

create policy "authenticated_update_prospect_presentations"
  on public.prospect_presentations
  for update
  to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

create policy "authenticated_delete_prospect_presentations"
  on public.prospect_presentations
  for delete
  to authenticated
  using (created_by = auth.uid());

insert into public.presentation_templates (slug, name, description, source_path)
values (
  'alianza-gimnasios',
  'Alianza estratégica · gimnasios',
  'Deck PAID × partner. Variables: cliente, industria, nombre_alianza, dolor_principal, tesis, metricas[4], beneficios_cliente[4].',
  'presentation-templates/alianza-gimnasios.html'
);
