-- CRM Elcio · Fase 1
-- Clientes, contatos, histórico, catálogo de serviços e pipeline de vendas.
-- Cada linha pertence a um usuário (owner_id) e só ele enxerga (RLS).

-- ---------------------------------------------------------------------------
-- Utilitário: updated_at automático
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Clientes
-- ---------------------------------------------------------------------------
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  kind text not null default 'empresa' check (kind in ('empresa', 'pessoa')),
  document text,          -- CNPJ ou CPF
  email text,
  phone text,
  website text,
  instagram text,
  city text,
  source text,            -- origem: indicação, Instagram, Google...
  tags text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index clients_owner_idx on public.clients (owner_id, name);
create trigger clients_updated_at before update on public.clients
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Pessoas de contato de cada cliente
-- ---------------------------------------------------------------------------
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  role text,
  email text,
  phone text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create index contacts_client_idx on public.contacts (client_id);

-- ---------------------------------------------------------------------------
-- Histórico de interações (notas) por cliente
-- ---------------------------------------------------------------------------
create table public.client_notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  kind text not null default 'nota' check (kind in ('nota', 'ligacao', 'reuniao', 'whatsapp', 'email')),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create index client_notes_client_idx on public.client_notes (client_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Catálogo de serviços
-- ---------------------------------------------------------------------------
create table public.services (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  category text not null default 'outro' check (category in ('landing_page', 'social_media', 'outro')),
  description text,
  base_price numeric(12, 2) not null default 0 check (base_price >= 0),
  price_is_starting boolean not null default true, -- "a partir de"
  billing text not null default 'unico' check (billing in ('unico', 'mensal')),
  default_days integer check (default_days is null or default_days > 0),
  includes text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index services_owner_idx on public.services (owner_id, active);
create trigger services_updated_at before update on public.services
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Pipeline de vendas (negócios)
-- ---------------------------------------------------------------------------
create type public.deal_stage as enum (
  'novo', 'qualificado', 'proposta', 'negociacao', 'ganho', 'perdido'
);

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  client_id uuid references public.clients (id) on delete set null,
  service_id uuid references public.services (id) on delete set null,
  value numeric(12, 2) not null default 0 check (value >= 0),
  stage public.deal_stage not null default 'novo',
  position double precision not null default 0,
  source text,
  follow_up_on date,
  lost_reason text,
  notes text,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index deals_owner_stage_idx on public.deals (owner_id, stage, position);
create index deals_client_idx on public.deals (client_id);
create trigger deals_updated_at before update on public.deals
  for each row execute function public.set_updated_at();

-- Marca a data de fechamento quando o negócio vira ganho ou perdido
create or replace function public.deals_track_closed()
returns trigger
language plpgsql
as $$
begin
  if new.stage in ('ganho', 'perdido') then
    if tg_op = 'INSERT' or old.stage is distinct from new.stage then
      new.closed_at = now();
    end if;
  else
    new.closed_at = null;
  end if;
  return new;
end;
$$;

create trigger deals_closed_at before insert or update of stage on public.deals
  for each row execute function public.deals_track_closed();

-- ---------------------------------------------------------------------------
-- Segurança: cada usuário só acessa as próprias linhas
-- ---------------------------------------------------------------------------
alter table public.clients enable row level security;
alter table public.contacts enable row level security;
alter table public.client_notes enable row level security;
alter table public.services enable row level security;
alter table public.deals enable row level security;

create policy "dono acessa clientes" on public.clients
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "dono acessa contatos" on public.contacts
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and exists (select 1 from public.clients c where c.id = client_id and c.owner_id = (select auth.uid()))
  );

create policy "dono acessa histórico" on public.client_notes
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and exists (select 1 from public.clients c where c.id = client_id and c.owner_id = (select auth.uid()))
  );

create policy "dono acessa serviços" on public.services
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "dono acessa negócios" on public.deals
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- ---------------------------------------------------------------------------
-- Catálogo inicial: criado para cada usuário novo
-- ---------------------------------------------------------------------------
create or replace function public.seed_starter_services(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.services
    (owner_id, name, category, description, base_price, price_is_starting, billing, default_days, includes)
  values
    (target, 'Landing page', 'landing_page',
     'Página única focada em conversão, do briefing à publicação.',
     1000, true, 'unico', 15,
     array['Briefing', 'Wireframe', 'Layout', '2 rodadas de revisão', 'Desenvolvimento responsivo', 'Publicação']),
    (target, 'Pacote de artes para social media', 'social_media',
     'Artes mensais para feed e stories, com calendário de posts.',
     500, true, 'mensal', 30,
     array['Briefing do mês', 'Calendário de posts', 'Criação das artes', 'Aprovação', 'Entrega dos arquivos']);
end;
$$;

revoke all on function public.seed_starter_services(uuid) from public, anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.seed_starter_services(new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Permite ao próprio usuário recriar o catálogo inicial se ele estiver vazio
create or replace function public.restore_starter_services()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'não autenticado';
  end if;
  if not exists (select 1 from public.services where owner_id = me) then
    perform public.seed_starter_services(me);
  end if;
end;
$$;

revoke all on function public.restore_starter_services() from public, anon;
grant execute on function public.restore_starter_services() to authenticated;
