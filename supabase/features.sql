alter table public.orders add column if not exists cancel_reason text;
alter table public.orders add column if not exists buyer_ip text;

create table if not exists public.admins (
  user_id uuid primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  code text not null,
  phone text not null,
  access_token text not null unique,
  status text not null default 'open' check (status in ('open','closed')),
  unread_for_admin integer not null default 0,
  unread_for_buyer integer not null default 0,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists tickets_status_idx on public.tickets (status, last_message_at desc);
create index if not exists tickets_code_idx on public.tickets (code);

create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  author text not null check (author in ('buyer','admin')),
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists ticket_messages_ticket_idx on public.ticket_messages (ticket_id, created_at);

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  ip text not null,
  reason text not null,
  created_at timestamptz not null default now(),
  unique (phone, ip)
);
create index if not exists blocks_phone_idx on public.blocks (phone);

alter table public.admins enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_messages enable row level security;
alter table public.blocks enable row level security;

revoke all on public.admins from anon, authenticated;
revoke all on public.tickets from anon, authenticated;
revoke all on public.ticket_messages from anon, authenticated;
revoke all on public.blocks from anon, authenticated;
