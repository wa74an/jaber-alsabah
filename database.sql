-- Run once as schema owner in an isolated PostgreSQL database. Grant driver_web to the server login only.
begin;
create role driver_web nologin;
create schema driver;
revoke all on schema driver from public;
create table driver.site(id int primary key check(id=1), version int not null default 1, live jsonb not null, draft jsonb not null, dirty boolean not null default false, published_at timestamptz);
create table driver.images(id uuid primary key default gen_random_uuid(), visible boolean not null default false, bytes bytea not null check(octet_length(bytes)<=4000000));
create table driver.history(version int primary key, saved timestamptz default now(), draft jsonb not null);
create table driver.limits(id int primary key, minute timestamptz not null,hits int not null);
grant usage on schema driver to driver_web;
grant select,insert,update on driver.site,driver.limits to driver_web;
grant select,insert,update(visible) on driver.images to driver_web;
grant select,insert,delete on driver.history to driver_web;
commit;