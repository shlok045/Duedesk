-- Cover foreign keys used in joins and cascading deletes.
create index businesses_owner_id_idx on public.businesses(owner_id);
create index orders_business_customer_idx on public.orders(business_id, customer_id);
create index reminders_business_order_idx on public.reminders(business_id, order_id);
create index reminders_business_customer_idx on public.reminders(business_id, customer_id);
