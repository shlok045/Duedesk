-- DueDesk initial schema. All business records are scoped to an owning business.
-- Balances are calculated from payments; never store a duplicate balance.

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.businesses (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 business_name text not null check (length(trim(business_name)) between 1 and 120),
 category text, instagram_handle text, whatsapp_number text,
 currency_code text not null default 'INR' check (currency_code ~ '^[A-Z]{3}$'),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique (id, owner_id)
);
create table public.customers (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete cascade,
 name text not null check (length(trim(name)) between 1 and 120),
 phone text, instagram_handle text, notes text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique (business_id, id)
);
create table public.orders (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete cascade,
 customer_id uuid not null, order_number text not null,
 product_name text not null check (length(trim(product_name)) between 1 and 180),
 description text, specifications text,
 status text not null default 'new_enquiry'
  check (status in ('new_enquiry','confirmed','in_progress','ready','delivered','cancelled')),
 delivery_date date, total_amount numeric(12,2) not null default 0 check (total_amount >= 0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique (business_id,id), unique (business_id,order_number),
 foreign key (business_id,customer_id) references public.customers(business_id,id) on delete restrict
);
create table public.payments (
 id uuid primary key default gen_random_uuid(), business_id uuid not null, order_id uuid not null,
 amount numeric(12,2) not null check (amount > 0), payment_method text,
 paid_at timestamptz not null default now(), note text, created_at timestamptz not null default now(),
 foreign key (business_id,order_id) references public.orders(business_id,id) on delete cascade
);
create table public.reminders (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete cascade,
 order_id uuid, customer_id uuid,
 title text not null check (length(trim(title)) between 1 and 180), notes text,
 due_at timestamptz not null,
 status text not null default 'pending' check (status in ('pending','completed','cancelled')),
 completed_at timestamptz, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 foreign key (business_id,order_id) references public.orders(business_id,id) on delete cascade,
 foreign key (business_id,customer_id) references public.customers(business_id,id) on delete cascade
);
create table public.order_attachments (
 id uuid primary key default gen_random_uuid(), business_id uuid not null, order_id uuid not null,
 storage_path text not null unique, file_name text not null, mime_type text not null,
 size_bytes bigint not null check (size_bytes > 0), created_at timestamptz not null default now(),
 foreign key (business_id,order_id) references public.orders(business_id,id) on delete cascade
);

create index businesses_owner_id_idx on public.businesses(owner_id);
create index customers_business_id_idx on public.customers(business_id);
create index orders_business_delivery_idx on public.orders(business_id,delivery_date);
create index orders_business_status_idx on public.orders(business_id,status);
create index orders_business_customer_idx on public.orders(business_id,customer_id);
create index payments_business_order_idx on public.payments(business_id,order_id);
create index reminders_business_due_status_idx on public.reminders(business_id,due_at,status);
create index reminders_business_order_idx on public.reminders(business_id,order_id);
create index reminders_business_customer_idx on public.reminders(business_id,customer_id);
create index attachments_business_order_idx on public.order_attachments(business_id,order_id);

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.payments enable row level security;
alter table public.reminders enable row level security;
alter table public.order_attachments enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated using ((select auth.uid())=id);
create policy profiles_insert_own on public.profiles for insert to authenticated with check ((select auth.uid())=id);
create policy profiles_update_own on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
create policy businesses_select_owned on public.businesses for select to authenticated using ((select auth.uid())=owner_id);
create policy businesses_insert_owned on public.businesses for insert to authenticated with check ((select auth.uid())=owner_id);
create policy businesses_update_owned on public.businesses for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create policy businesses_delete_owned on public.businesses for delete to authenticated using ((select auth.uid())=owner_id);

create policy customers_select_business on public.customers for select to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy customers_insert_business on public.customers for insert to authenticated with check (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy customers_update_business on public.customers for update to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid()))) with check (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy customers_delete_business on public.customers for delete to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));

create policy orders_select_business on public.orders for select to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy orders_insert_business on public.orders for insert to authenticated with check (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy orders_update_business on public.orders for update to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid()))) with check (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy orders_delete_business on public.orders for delete to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));

create policy payments_select_business on public.payments for select to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy payments_insert_business on public.payments for insert to authenticated with check (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy payments_update_business on public.payments for update to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid()))) with check (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy payments_delete_business on public.payments for delete to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));

create policy reminders_select_business on public.reminders for select to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy reminders_insert_business on public.reminders for insert to authenticated with check (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy reminders_update_business on public.reminders for update to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid()))) with check (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy reminders_delete_business on public.reminders for delete to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));

create policy attachments_select_business on public.order_attachments for select to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy attachments_insert_business on public.order_attachments for insert to authenticated with check (business_id in (select id from public.businesses where owner_id=(select auth.uid())));
create policy attachments_delete_business on public.order_attachments for delete to authenticated using (business_id in (select id from public.businesses where owner_id=(select auth.uid())));

revoke all on all tables in schema public from anon;
grant usage on schema public to authenticated;
grant select,insert,update,delete on all tables in schema public to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('duedesk-order-attachments','duedesk-order-attachments',false,10485760,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy duedesk_attachment_objects_select on storage.objects for select to authenticated using (bucket_id='duedesk-order-attachments' and (storage.foldername(name))[1] in (select id::text from public.businesses where owner_id=(select auth.uid())));
create policy duedesk_attachment_objects_insert on storage.objects for insert to authenticated with check (bucket_id='duedesk-order-attachments' and (storage.foldername(name))[1] in (select id::text from public.businesses where owner_id=(select auth.uid())));
create policy duedesk_attachment_objects_update on storage.objects for update to authenticated using (bucket_id='duedesk-order-attachments' and (storage.foldername(name))[1] in (select id::text from public.businesses where owner_id=(select auth.uid()))) with check (bucket_id='duedesk-order-attachments' and (storage.foldername(name))[1] in (select id::text from public.businesses where owner_id=(select auth.uid())));
create policy duedesk_attachment_objects_delete on storage.objects for delete to authenticated using (bucket_id='duedesk-order-attachments' and (storage.foldername(name))[1] in (select id::text from public.businesses where owner_id=(select auth.uid())));
