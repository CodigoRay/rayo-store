-- Rayo Store production schema
-- Run this script in Supabase SQL Editor. The service-role key stays server-side only.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  slug text not null unique,
  title text not null,
  brand text not null default 'Rayo Store',
  category text not null check (category in ('smartphones','computadores','tablets','audio','wearables','accesorios')),
  short_description text not null default '',
  description text not null default '',
  price_cop bigint not null check (price_cop > 0),
  compare_at_price_cop bigint check (compare_at_price_cop is null or compare_at_price_cop > price_cop),
  image_url text not null,
  gallery_urls text[] not null default '{}',
  featured boolean not null default false,
  stock integer not null default 0 check (stock >= 0),
  specs jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_active_category_idx on public.products (is_active, category);
create index if not exists products_featured_idx on public.products (featured desc, created_at desc);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  external_reference text not null unique,
  idempotency_key text not null unique,
  mp_order_id text unique,
  checkout_url text,
  payment_provider text not null default 'mercadopago',
  status text not null default 'payment_initializing' check (status in ('payment_initializing','payment_setup_failed','pending_payment','payment_processing','paid','cancelled','expired','payment_failed','refunded','partially_refunded','charged_back')),
  inventory_state text not null default 'reserved' check (inventory_state in ('reserved','committed','released')),
  payment_status_detail text,
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text not null,
  shipping_method text not null check (shipping_method in ('delivery','pickup')),
  shipping_address jsonb not null default '{}'::jsonb,
  subtotal_cop bigint not null check (subtotal_cop >= 0),
  shipping_cop bigint not null default 0 check (shipping_cop >= 0),
  total_cop bigint not null check (total_cop > 0),
  total_paid_cop bigint not null default 0 check (total_paid_cop >= 0),
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep the order-state constraint current when this schema is applied again.
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check
  check (status in ('payment_initializing','payment_setup_failed','pending_payment','payment_processing','paid','cancelled','expired','payment_failed','refunded','partially_refunded','charged_back'));

alter table public.trade_in_requests
  add column if not exists consent boolean not null default false;

create index if not exists orders_status_created_idx on public.orders (status, created_at desc);
create index if not exists orders_buyer_email_idx on public.orders (buyer_email);
create index if not exists orders_mp_id_idx on public.orders (mp_order_id);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  consent boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.trade_in_requests (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text not null,
  phone text not null,
  city text not null,
  device_brand text not null,
  device_model text not null,
  device_storage text,
  device_condition text not null,
  notes text,
  consent boolean not null default false,
  status text not null default 'received' check (status in ('received','reviewing','quoted','closed')),
  created_at timestamptz not null default now()
);

-- All tables are protected. Public browser access is not granted.
-- Server-side routes use SUPABASE_SERVICE_ROLE_KEY and must never expose it to clients.
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.trade_in_requests enable row level security;

revoke all on public.products from anon, authenticated;
revoke all on public.orders from anon, authenticated;
revoke all on public.newsletter_subscribers from anon, authenticated;
revoke all on public.trade_in_requests from anon, authenticated;

grant all on public.products to service_role;
grant all on public.orders to service_role;
grant all on public.newsletter_subscribers to service_role;
grant all on public.trade_in_requests to service_role;

-- Do not seed production with sample/demo products. Add reviewed real products through /admin.


-- Inventory reservation state for transactional stock control.
alter table public.orders
  add column if not exists inventory_state text not null default 'reserved';

do $$
begin
  alter table public.orders
    add constraint orders_inventory_state_check
    check (inventory_state in ('reserved','committed','released'));
exception
  when duplicate_object then null;
end $$;

update public.orders
set inventory_state = case
  when status = 'paid' then 'committed'
  when status in ('cancelled','payment_setup_failed') then 'released'
  else inventory_state
end;

-- Atomically reserve stock and create the order in one database transaction.
-- If any SKU cannot be reserved or the order insert fails, PostgreSQL rolls back all stock changes.
create or replace function public.create_rayo_order_with_inventory(
  p_order jsonb,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_sku text;
  v_quantity integer;
  v_order_id uuid;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'INVALID_ORDER_ITEMS';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_sku := coalesce(v_item->>'sku','');
    v_quantity := (v_item->>'quantity')::integer;
    if v_sku = '' or v_quantity < 1 or v_quantity > 20 or coalesce(v_item->>'unit_price_cop','') !~ '^\\d+
  end loop;

  insert into public.orders (
    external_reference,
    idempotency_key,
    status,
    inventory_state,
    payment_provider,
    buyer_name,
    buyer_email,
    buyer_phone,
    shipping_method,
    shipping_address,
    subtotal_cop,
    shipping_cop,
    total_cop,
    items
  ) values (
    p_order->>'external_reference',
    p_order->>'idempotency_key',
    'payment_initializing',
    'reserved',
    'mercadopago',
    p_order->>'buyer_name',
    p_order->>'buyer_email',
    p_order->>'buyer_phone',
    p_order->>'shipping_method',
    coalesce(p_order->'shipping_address','{}'::jsonb),
    (p_order->>'subtotal_cop')::bigint,
    (p_order->>'shipping_cop')::bigint,
    (p_order->>'total_cop')::bigint,
    coalesce(p_order->'items','[]'::jsonb)
  )
  returning id into v_order_id;

  return jsonb_build_object('id',v_order_id,'inventory_state','reserved');
end;
$$;

-- Release a reservation exactly once. Repeated webhook delivery cannot inflate stock.
create or replace function public.release_rayo_order_inventory(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_items jsonb;
  v_inventory_state text;
  v_item jsonb;
  v_sku text;
  v_quantity integer;
begin
  select items, inventory_state
    into v_items, v_inventory_state
    from public.orders
   where id = p_order_id
   for update;

  if not found then
    return false;
  end if;

  if v_inventory_state <> 'reserved' then
    return v_inventory_state = 'released';
  end if;

  for v_item in select value from jsonb_array_elements(coalesce(v_items,'[]'::jsonb))
  loop
    v_sku := coalesce(v_item->>'sku','');
    v_quantity := (v_item->>'quantity')::integer;
    update public.products
       set stock = stock + v_quantity,
           updated_at = now()
     where sku = v_sku;
  end loop;

  update public.orders
     set inventory_state = 'released',
         updated_at = now()
   where id = p_order_id;

  return true;
end;
$$;

-- Commit a reservation after Mercado Pago has independently confirmed payment.
create or replace function public.commit_rayo_order_inventory(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inventory_state text;
begin
  select inventory_state
    into v_inventory_state
    from public.orders
   where id = p_order_id
   for update;

  if not found then
    return false;
  end if;

  if v_inventory_state = 'committed' then
    return true;
  end if;

  if v_inventory_state <> 'reserved' then
    return false;
  end if;

  update public.orders
     set inventory_state = 'committed',
         updated_at = now()
   where id = p_order_id;

  return true;
end;
$$;

revoke all on function public.create_rayo_order_with_inventory(jsonb,jsonb) from public, anon, authenticated;
revoke all on function public.release_rayo_order_inventory(uuid) from public, anon, authenticated;
revoke all on function public.commit_rayo_order_inventory(uuid) from public, anon, authenticated;
grant execute on function public.create_rayo_order_with_inventory(jsonb,jsonb) to service_role;
grant execute on function public.release_rayo_order_inventory(uuid) to service_role;
grant execute on function public.commit_rayo_order_inventory(uuid) to service_role;
 then
      raise exception 'INVALID_ORDER_ITEM';
    end if;

    update public.products
       set stock = stock - v_quantity,
           updated_at = now()
     where sku = v_sku
       and is_active = true
       and price_cop = (v_item->>'unit_price_cop')::bigint
       and stock >= v_quantity;

    if not found then
      if exists (select 1 from public.products where sku = v_sku and is_active = true and price_cop <> (v_item->>'unit_price_cop')::bigint) then
        raise exception 'PRODUCT_PRICE_CHANGED:%', v_sku;
      end if;
      raise exception 'STOCK_UNAVAILABLE:%', v_sku;
    end if;
  end loop;

  insert into public.orders (
    external_reference,
    idempotency_key,
    status,
    inventory_state,
    payment_provider,
    buyer_name,
    buyer_email,
    buyer_phone,
    shipping_method,
    shipping_address,
    subtotal_cop,
    shipping_cop,
    total_cop,
    items
  ) values (
    p_order->>'external_reference',
    p_order->>'idempotency_key',
    'payment_initializing',
    'reserved',
    'mercadopago',
    p_order->>'buyer_name',
    p_order->>'buyer_email',
    p_order->>'buyer_phone',
    p_order->>'shipping_method',
    coalesce(p_order->'shipping_address','{}'::jsonb),
    (p_order->>'subtotal_cop')::bigint,
    (p_order->>'shipping_cop')::bigint,
    (p_order->>'total_cop')::bigint,
    coalesce(p_order->'items','[]'::jsonb)
  )
  returning id into v_order_id;

  return jsonb_build_object('id',v_order_id,'inventory_state','reserved');
end;
$$;

-- Release a reservation exactly once. Repeated webhook delivery cannot inflate stock.
create or replace function public.release_rayo_order_inventory(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_items jsonb;
  v_inventory_state text;
  v_item jsonb;
  v_sku text;
  v_quantity integer;
begin
  select items, inventory_state
    into v_items, v_inventory_state
    from public.orders
   where id = p_order_id
   for update;

  if not found then
    return false;
  end if;

  if v_inventory_state <> 'reserved' then
    return v_inventory_state = 'released';
  end if;

  for v_item in select value from jsonb_array_elements(coalesce(v_items,'[]'::jsonb))
  loop
    v_sku := coalesce(v_item->>'sku','');
    v_quantity := (v_item->>'quantity')::integer;
    update public.products
       set stock = stock + v_quantity,
           updated_at = now()
     where sku = v_sku;
  end loop;

  update public.orders
     set inventory_state = 'released',
         updated_at = now()
   where id = p_order_id;

  return true;
end;
$$;

-- Commit a reservation after Mercado Pago has independently confirmed payment.
create or replace function public.commit_rayo_order_inventory(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inventory_state text;
begin
  select inventory_state
    into v_inventory_state
    from public.orders
   where id = p_order_id
   for update;

  if not found then
    return false;
  end if;

  if v_inventory_state = 'committed' then
    return true;
  end if;

  if v_inventory_state <> 'reserved' then
    return false;
  end if;

  update public.orders
     set inventory_state = 'committed',
         updated_at = now()
   where id = p_order_id;

  return true;
end;
$$;

revoke all on function public.create_rayo_order_with_inventory(jsonb,jsonb) from public, anon, authenticated;
revoke all on function public.release_rayo_order_inventory(uuid) from public, anon, authenticated;
revoke all on function public.commit_rayo_order_inventory(uuid) from public, anon, authenticated;
grant execute on function public.create_rayo_order_with_inventory(jsonb,jsonb) to service_role;
grant execute on function public.release_rayo_order_inventory(uuid) to service_role;
grant execute on function public.commit_rayo_order_inventory(uuid) to service_role;
