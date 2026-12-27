create table public.gifts (
  id bigint generated always as identity primary key,
  name text not null,
  data jsonb not null
);
alter table public.gifts enable row level security;
create policy "send" on public.gifts for insert to anon with check (true);
create policy "read" on public.gifts for select to anon using (true);
grant select, insert on public.gifts to anon;

create table public.wishes (key text primary key, body text not null);
alter table public.wishes enable row level security;

create function public.get_wish(k text) returns text
language sql security definer set search_path = public as
$$ select body from wishes where key = k $$;

create function public.set_wish(k text, t text) returns void
language sql security definer set search_path = public as
$$ insert into wishes values (k, t) on conflict (key) do update set body = excluded.body $$;

insert into storage.buckets (id, name, public) values ('gifts', 'gifts', true);
create policy "upload" on storage.objects for insert to anon with check (bucket_id = 'gifts');
