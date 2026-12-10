# DueDesk Supabase

This directory contains the database configuration and SQL migrations for DueDesk.

## Project

- Supabase project ref: `fevagiivmvfqiyadalzn`
- Region: Mumbai (`ap-south-1`)
- PostgreSQL major version: 17

## Migrations

Migrations are ordered by their timestamped filenames. The initial schema creates profiles, businesses, customers, orders, payments, reminders, and order attachment metadata. It also enables row-level security and creates a private Storage bucket for order images.

Do not commit credentials, access tokens, service-role keys, or real customer/order data.

Apply schema changes through reviewed migrations. Never expose a Supabase service-role or secret key in browser code.
