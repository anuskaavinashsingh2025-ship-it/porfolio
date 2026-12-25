-- The guestbook. Notes stay hidden until you tick "approved" in Supabase's Table Editor.
create table public.guestbook (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) between 1 and 40 and char_length(name) <= 40),
  message text not null check (char_length(trim(message)) between 1 and 200 and char_length(message) <= 200),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.guestbook enable row level security;
revoke all on public.guestbook from anon, authenticated;
grant select on public.guestbook to anon;
grant insert (name, message) on public.guestbook to anon; -- never "approved"
create policy "Anyone can read approved notes" on public.guestbook for select to anon using (approved);
create policy "Anyone can leave a note" on public.guestbook for insert to anon with check (not approved);

-- Spam brake: at most 10 new notes a minute, and 300 waiting for approval.
create function public.guestbook_brake() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.guestbook where created_at > now() - interval '1 minute') >= 10
    or (select count(*) from public.guestbook where not approved) >= 300 then
    raise exception 'The guestbook is busy, try again later';
  end if;
  return new;
end $$;
revoke execute on function public.guestbook_brake() from public, anon, authenticated;
create trigger guestbook_brake before insert on public.guestbook for each row execute function public.guestbook_brake();
