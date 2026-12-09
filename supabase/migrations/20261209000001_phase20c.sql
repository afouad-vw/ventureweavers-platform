-- Phase 20c (approved by Ahmed 2026-12-09), plan: docs/phase-20-plan.md.
-- 1. BLong becomes a product in Eureka, next to QuidQuo and Handlr: its own stages (copied once from Handlr),
--    build log and waiting list, with roles for organisations, community builders and members.
-- 2. Product details and logos are kept in eureka_products, so partners change them from Admin › Eureka.
--    Logos go to the public bucket product-logos (PNG, SVG or WebP up to 2 MB; only Eureka managers write).
-- 3. VEaaS meeting requests: signed-in members tell us about their organisation; the team reviews each one
--    in Admin › Requests › VEaaS and sends a link to book a call. 3 requests a day per member.

-- ---------------------------------------------------------------- 1. BLong as a product
alter table public.qq_stages drop constraint qq_stages_product_check;
alter table public.qq_stages add constraint qq_stages_product_check check (product in ('quidquo', 'handlr', 'blong'));
alter table public.qq_log drop constraint qq_log_product_check;
alter table public.qq_log add constraint qq_log_product_check check (product in ('quidquo', 'handlr', 'blong'));
alter table public.waitlist drop constraint waitlist_product_check;
alter table public.waitlist add constraint waitlist_product_check check (product in ('quidquo', 'handlr', 'blong'));

create or replace function public.waitlist_role_ok(p_product text, p_role text) returns boolean
language sql immutable set search_path = '' as $$
  select (p_product = 'quidquo' and p_role in ('Founder raising capital', 'Investor or angel', 'Ecosystem partner'))
      or (p_product = 'handlr' and p_role in ('Professional', 'Business owner or team', 'Executive assistant or operations'))
      or (p_product = 'blong' and p_role in ('Organisation', 'Community builder', 'Member'))
$$;
grant execute on function public.waitlist_role_ok(text, text) to anon, authenticated;

alter table public.waitlist drop constraint waitlist_role_check;
alter table public.waitlist add constraint waitlist_role_check check (public.waitlist_role_ok(product, role));

insert into public.qq_stages (position, name, description, progress, product)
select position, name, description, progress, 'blong' from public.qq_stages where product = 'handlr';

create or replace function public.join_waitlist(p_role text, p_feedback boolean, p_ref text default null, p_product text default 'quidquo') returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); inviter uuid; code text;
begin
  if me is null then raise exception 'not_signed_in' using errcode = '28000'; end if;
  if p_product not in ('quidquo', 'handlr', 'blong') then raise exception 'bad_product' using errcode = '22023'; end if;
  if not public.waitlist_role_ok(p_product, p_role) then raise exception 'bad_role' using errcode = '22023'; end if;
  if p_ref is not null and p_ref ~ '^[2-9A-Z]{8}$' then
    select id into inviter from public.waitlist where invite_code = p_ref and product = p_product and member_id is distinct from me;
  end if;
  insert into public.waitlist (member_id, role, feedback_calls, invited_by, product)
  values (me, p_role, coalesce(p_feedback, true), inviter, p_product)
  on conflict (member_id, product) do update set role = excluded.role, feedback_calls = excluded.feedback_calls
  returning invite_code into code;
  return code;
end $$;

-- ---------------------------------------------------------------- 2. Product details and logos
create table public.eureka_products (
  key          text primary key check (key in ('quidquo', 'handlr', 'blong')),
  name         text not null check (char_length(name) between 1 and 40),
  tagline      text not null check (char_length(tagline) between 1 and 80),
  description  text not null check (char_length(description) between 1 and 400),
  -- Empty logo: the product's name is shown as a text logo.
  logo_url     text check (logo_url is null or (char_length(logo_url) <= 500 and (logo_url ~ '^/brand/products/[a-z0-9/_.-]+$'
                 or logo_url ~ '^https://[^ ]+/storage/v1/object/public/product-logos/[A-Za-z0-9/_.-]+\.(png|svg|webp)$'))),
  mark_url     text check (mark_url is null or (char_length(mark_url) <= 500 and (mark_url ~ '^/brand/products/[a-z0-9/_.-]+$'
                 or mark_url ~ '^https://[^ ]+/storage/v1/object/public/product-logos/[A-Za-z0-9/_.-]+\.(png|svg|webp)$'))),
  bg           text not null check (bg ~ '^#[0-9A-Fa-f]{6}$'),
  fg           text not null check (fg ~ '^#[0-9A-Fa-f]{6}$'),
  accent       text not null check (accent ~ '^#[0-9A-Fa-f]{6}$'),
  accent_text  text not null check (accent_text ~ '^#[0-9A-Fa-f]{6}$'),
  updated_by   uuid references auth.users (id) on delete set null,
  updated_at   timestamptz not null default now()
);
create trigger eureka_products_touch before update on public.eureka_products for each row execute function public.touch_updated_at();

insert into public.eureka_products (key, name, tagline, description, logo_url, mark_url, bg, fg, accent, accent_text) values
  ('quidquo', 'QuidQuo', 'AI for capital formation',
   'AI for raising capital, built in the open. Follow every stage and be first in when it opens.',
   '/brand/products/quidquo/horizontal-on-dark.svg', '/brand/products/quidquo/mark-mono-bone.svg', '#0A0B0A', '#F4F6EE', '#A8E01F', '#0A0B0A'),
  ('handlr', 'Handlr', 'AI executive assistant',
   'An AI executive assistant for professionals and businesses, built in the open. Follow every stage and be first in when it opens.',
   '/brand/products/handlr/logo.svg', '/brand/products/handlr/mark-white.svg', '#FFFFFF', '#0A0A0B', '#6A00FF', '#FFFFFF'),
  ('blong', 'BLong', 'Community platform',
   'A community platform for ecosystems and organisations, white-labelled under your brand. Follow every stage and be first in when it opens.',
   null, null, '#0D1517', '#F3F8F5', '#29BE9C', '#052A24');

alter table public.eureka_products enable row level security;
create policy "Product details are public" on public.eureka_products for select to anon, authenticated using (true);
create policy "Eureka managers edit products" on public.eureka_products for update to authenticated
  using (public.has_perm('quidquo.manage')) with check (public.has_perm('quidquo.manage'));
grant select on public.eureka_products to anon, authenticated;
grant update (name, tagline, description, logo_url, mark_url, bg, fg, accent, accent_text, updated_by) on public.eureka_products to authenticated;
grant all on public.eureka_products to service_role;

-- Changes to products and VEaaS requests go to the audit log.
create or replace function public.audit_phase20() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (actor, action, entity, entity_id, before, after)
  values (auth.uid(), lower(tg_op), tg_table_name, coalesce(to_jsonb(new) ->> 'key', to_jsonb(new) ->> 'id'),
          case when tg_op = 'UPDATE' then to_jsonb(old) end, to_jsonb(new));
  return null;
end $$;
revoke all on function public.audit_phase20() from public;
create trigger eureka_products_audit after update on public.eureka_products for each row execute function public.audit_phase20();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-logos', 'product-logos', true, 2097152, array['image/png', 'image/svg+xml', 'image/webp'])
on conflict (id) do nothing;
create policy "Eureka managers upload product logos" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-logos' and public.has_perm('quidquo.manage'));
create policy "Eureka managers replace product logos" on storage.objects
  for update to authenticated using (bucket_id = 'product-logos' and public.has_perm('quidquo.manage'))
  with check (bucket_id = 'product-logos' and public.has_perm('quidquo.manage'));
create policy "Eureka managers delete product logos" on storage.objects
  for delete to authenticated using (bucket_id = 'product-logos' and public.has_perm('quidquo.manage'));

-- ---------------------------------------------------------------- 3. VEaaS meeting requests
create table public.veaas_requests (
  id            uuid primary key default gen_random_uuid(),
  member_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  contact_name  text not null check (char_length(contact_name) between 1 and 120),
  contact_role  text not null check (char_length(contact_role) between 1 and 120),
  organisation  text not null check (char_length(organisation) between 1 and 160),
  country       text not null check (char_length(country) between 1 and 80),
  org_type      text not null check (org_type in ('Government', 'Economic zone or agency', 'University', 'Corporate', 'Accelerator or fund', 'Other')),
  scope         text not null check (scope in ('A complete market', 'A micro-ecosystem', 'Not sure yet')),
  elements      text[] not null default '{}' check (elements <@ array['Education', 'Intelligence', 'Media & outreach', 'Support', 'Capital', 'Space & community']::text[]),
  goal          text not null check (char_length(goal) between 1 and 2000),
  timeline      text not null check (timeline in ('In the next 3 months', 'In 3–6 months', 'Later this year', 'Just exploring')),
  status        text not null default 'new' check (status in ('new', 'reviewed', 'link_sent', 'closed')),
  meeting_link  text check (meeting_link is null or (char_length(meeting_link) <= 500 and meeting_link ~ '^https://[^\s<>"]+$')),
  team_note     text check (team_note is null or char_length(team_note) <= 2000),
  reviewed_by   uuid references auth.users (id) on delete set null,
  reviewed_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index veaas_requests_member_idx on public.veaas_requests (member_id, created_at desc);
create index veaas_requests_status_idx on public.veaas_requests (status, created_at desc);
create trigger veaas_requests_touch before update on public.veaas_requests for each row execute function public.touch_updated_at();
create trigger veaas_requests_audit after insert or update on public.veaas_requests for each row execute function public.audit_phase20();

alter table public.veaas_requests enable row level security;
create policy "Members see their VEaaS requests; Requests viewers see all" on public.veaas_requests
  for select to authenticated using (member_id = auth.uid() or public.has_perm('requests.view'));
create policy "Members send VEaaS requests" on public.veaas_requests
  for insert to authenticated with check (
    member_id = auth.uid() and status = 'new' and meeting_link is null and team_note is null and reviewed_by is null
    and not public.is_staff_account());
grant select, insert on public.veaas_requests to authenticated;
grant all on public.veaas_requests to service_role;
-- The team's changes go through admin_veaas_update only.

create or replace function public.veaas_rate_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.veaas_requests where member_id = new.member_id and created_at > now() - interval '24 hours') >= 3 then
    raise exception 'too_many_requests' using errcode = '22023';
  end if;
  return new;
end $$;
create trigger veaas_rate_limit before insert on public.veaas_requests for each row execute function public.veaas_rate_limit();

-- Move a request on (New → Reviewed → Meeting link sent → Closed), with an optional link and team note.
-- The member is told in their bell when the status changes (the link shows in My space › Requests); a link is needed to mark it "Meeting link sent".
create or replace function public.admin_veaas_update(p_id uuid, p_status text, p_link text default null, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare r public.veaas_requests; link text := nullif(btrim(coalesce(p_link, '')), '');
begin
  if not public.has_perm('requests.manage') then raise exception 'not_admin' using errcode = '42501'; end if;
  if p_status not in ('new', 'reviewed', 'link_sent', 'closed') then raise exception 'bad_status' using errcode = '22023'; end if;
  select * into r from public.veaas_requests where id = p_id for update;
  if r.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  link := coalesce(link, r.meeting_link);
  if p_status = 'link_sent' and link is null then raise exception 'link_needed' using errcode = '22023'; end if;
  update public.veaas_requests set status = p_status, meeting_link = link,
    team_note = coalesce(nullif(left(btrim(coalesce(p_note, '')), 2000), ''), team_note),
    reviewed_by = auth.uid(), reviewed_at = now()
  where id = p_id;
  if p_status <> r.status then
    perform public.notify(r.member_id, case p_status
      when 'reviewed' then 'We''ve reviewed your VEaaS request for ' || left(r.organisation, 80) || '.'
      when 'link_sent' then 'Book a call with the partners about VEaaS for ' || left(r.organisation, 80) || '.'
      when 'closed' then 'Your VEaaS request for ' || left(r.organisation, 80) || ' is closed.'
      else 'Your VEaaS request for ' || left(r.organisation, 80) || ' is back with the team.' end,
      '/my-space?tab=requests');
  end if;
end $$;
revoke all on function public.admin_veaas_update(uuid, text, text, text) from public;
grant execute on function public.admin_veaas_update(uuid, text, text, text) to authenticated;
