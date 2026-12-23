create extension if not exists pgcrypto;

create sequence if not exists public.order_code_seq start 42;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('HDY-' || (1042 + nextval('public.order_code_seq'))::text),
  status text not null default 'new' check (status in ('new','paid','building','ready','delivered','cancelled')),
  package_id text not null check (package_id in ('classic','plus','premium')),
  amount integer not null check (amount > 0),
  recipient_name text not null,
  buyer_name text not null,
  buyer_phone text not null,
  message text not null,
  song_id text not null,
  song_audio_path text,
  open_at timestamptz not null,
  gift_slug text unique,
  gift_opened_at timestamptz,
  gift_open_count integer not null default 0,
  proof_path text,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  delivered_at timestamptz
);

create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_idx on public.orders (created_at desc);

create table if not exists public.order_photos (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  storage_path text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists order_photos_order_idx on public.order_photos (order_id);

create table if not exists public.songs (
  id text primary key,
  title text not null,
  artist text not null,
  audio_path text,
  active boolean not null default true,
  sort integer not null default 0
);

alter table public.orders enable row level security;
alter table public.order_photos enable row level security;
alter table public.songs enable row level security;

revoke all on public.orders from anon, authenticated;
revoke all on public.order_photos from anon, authenticated;
revoke all on public.songs from anon, authenticated;

create or replace function public.touch_updated_at() returns trigger language plpgsql as $fn$
begin
  new.updated_at = now();
  return new;
end;
$fn$;

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
for each row execute function public.touch_updated_at();

insert into storage.buckets (id, name, public) values ('gift-photos','gift-photos',false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('payment-proofs','payment-proofs',false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('songs','songs',false) on conflict (id) do nothing;

insert into public.songs (id, title, artist, sort) values
  ('tamly-maak','تملي معاك','عمرو دياب',1),
  ('noor-el-ain','نور العين','عمرو دياب',2),
  ('bahebbak-waheshtini','بحبك وحشتيني','حسين الجسمي',3),
  ('al-bal','عالبال','نانسي عجرم',4),
  ('mfish-mennak','مفيش منك','محمد حماقي',5),
  ('ana-law-esht','أنا لو عشت','وائل كفوري',6),
  ('lesa-faker','لسه فاكر','ماجد المهندس',7),
  ('bahebbak','بحبك','تامر حسني',8),
  ('waad-alaya','وعد عليا','رامي صبري',9),
  ('ya-mesahhar','يا مسهرني','أم كلثوم',10),
  ('enta-el-habib','إنت الحبيب','نجاة الصغيرة',11),
  ('habibti','حبيبتي','محمد منير',12)
on conflict (id) do nothing;
