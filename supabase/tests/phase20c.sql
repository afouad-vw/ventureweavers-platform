-- Phase 20c: BLong as a Eureka product, product details, VEaaS meeting requests. Run with: npm run test:db
\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000020a1', 'org-lead@test', '{"name":"Mona"}'),
  ('00000000-0000-0000-0000-0000000020a2', 'other20@test', '{"name":"Sherif"}'),
  ('00000000-0000-0000-0000-0000000020b1', 'req-manager@test', '{}'),
  ('00000000-0000-0000-0000-0000000020b2', 'req-viewer20@test', '{}'),
  ('00000000-0000-0000-0000-0000000020b3', 'eureka-mgr@test', '{}');
insert into public.admin_users (user_id, username, display_name, permissions) values
  ('00000000-0000-0000-0000-0000000020b1', 'req.manager20', 'Req Manager', '{requests.manage}'),
  ('00000000-0000-0000-0000-0000000020b2', 'req.viewer20', 'Req Viewer', '{requests.view}'),
  ('00000000-0000-0000-0000-0000000020b3', 'eureka.mgr', 'Eureka Manager', '{quidquo.manage}');

create function pg_temp.check(ok boolean, label text) returns void language plpgsql as $$
begin
  if not ok then raise exception 'FAIL: %', label; end if;
  raise notice 'ok - %', label;
end $$;
grant execute on function pg_temp.check(boolean, text) to anon, authenticated;
create function pg_temp.expect_error(stmt text, code_like text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'FAIL: % (no error)', label;
exception when others then
  if sqlerrm like 'FAIL:%' then raise; end if;
  if sqlerrm not like code_like then raise exception 'FAIL: % (got %)', label, sqlerrm; end if;
  raise notice 'ok - %', label;
end $$;
grant execute on function pg_temp.expect_error(text, text, text) to anon, authenticated;
create function pg_temp.as_user(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.as_user(text) to anon, authenticated;
create function pg_temp.ask(org text) returns uuid language sql as $$
  insert into public.veaas_requests (contact_name, contact_role, organisation, country, org_type, scope, elements, goal, timeline)
  values ('Mona', 'Director of innovation', org, 'Egypt', 'University', 'A micro-ecosystem', array['Education', 'Capital'], 'A founder ecosystem for our students.', 'In 3–6 months')
  returning id $$;
grant execute on function pg_temp.ask(text) to authenticated;

select pg_temp.check((select count(*) from public.qq_stages where product = 'blong') = (select count(*) from public.qq_stages where product = 'handlr'), 'BLong starts with Handlr''s stages');
select pg_temp.check((select count(*) = 3 from public.eureka_products), 'three products have details');

set local role authenticated;
-- BLong waiting list
select pg_temp.as_user('00000000-0000-0000-0000-0000000020a1');
select public.join_waitlist('Organisation', true, null, 'blong');
select pg_temp.check((select count(*) = 1 from public.waitlist where product = 'blong' and member_id = '00000000-0000-0000-0000-0000000020a1'), 'members join the BLong waiting list');
select pg_temp.expect_error($$select public.join_waitlist('Professional', true, null, 'blong')$$, '%bad_role%', 'BLong roles are checked');
select pg_temp.expect_error($$select public.join_waitlist('Member', true, null, 'other')$$, '%bad_product%', 'unknown products are refused');
select pg_temp.check((select name = 'BLong' and logo_url is null from public.eureka_products where key = 'blong'), 'members read product details; BLong has a text logo');
update public.eureka_products set name = 'Hacked' where key = 'blong';
select pg_temp.check((select name = 'BLong' from public.eureka_products where key = 'blong'), 'members cannot edit products');

-- VEaaS requests
select pg_temp.ask('Nile University') as first \gset
select pg_temp.check((select status = 'new' from public.veaas_requests where id = :'first'), 'members send VEaaS requests');
select pg_temp.expect_error($$insert into public.veaas_requests (contact_name, contact_role, organisation, country, org_type, scope, goal, timeline, status) values ('M', 'R', 'O', 'Egypt', 'Corporate', 'Not sure yet', 'g', 'Just exploring', 'closed')$$, '%row-level security%', 'members cannot set a status');
select pg_temp.expect_error($$insert into public.veaas_requests (contact_name, contact_role, organisation, country, org_type, scope, elements, goal, timeline) values ('M', 'R', 'O', 'Egypt', 'Corporate', 'Not sure yet', array['Teleport'], 'g', 'Just exploring')$$, '%check%', 'elements are checked');
select pg_temp.ask('Second'); select pg_temp.ask('Third');
select pg_temp.expect_error($$select pg_temp.ask('Fourth')$$, '%too_many_requests%', 'three VEaaS requests a day at most');
select pg_temp.expect_error(format($$select public.admin_veaas_update(%L, 'closed')$$, :'first'), '%not_admin%', 'members cannot move requests');

select pg_temp.as_user('00000000-0000-0000-0000-0000000020a2');
select pg_temp.check((select count(*) = 0 from public.veaas_requests), 'members only see their own requests');

select pg_temp.as_user('00000000-0000-0000-0000-0000000020b2');
select pg_temp.check((select count(*) = 3 from public.veaas_requests), 'Requests viewers see VEaaS requests');
select pg_temp.expect_error(format($$select public.admin_veaas_update(%L, 'reviewed')$$, :'first'), '%not_admin%', 'Requests viewers cannot move requests');
select pg_temp.expect_error($$insert into public.veaas_requests (contact_name, contact_role, organisation, country, org_type, scope, goal, timeline) values ('M', 'R', 'O', 'Egypt', 'Corporate', 'Not sure yet', 'g', 'Just exploring')$$, '%row-level security%', 'staff accounts do not send requests');

select pg_temp.as_user('00000000-0000-0000-0000-0000000020b1');
select pg_temp.expect_error(format($$select public.admin_veaas_update(%L, 'link_sent')$$, :'first'), '%link_needed%', 'sending a link needs a link');
select public.admin_veaas_update(:'first', 'link_sent', 'https://calendly.com/vw/veaas', 'Strong fit');
select pg_temp.check((select status = 'link_sent' and meeting_link = 'https://calendly.com/vw/veaas' and team_note = 'Strong fit' from public.veaas_requests where id = :'first'), 'managers send a meeting link');
reset role;
select pg_temp.check((select count(*) = 1 from public.notifications where member_id = '00000000-0000-0000-0000-0000000020a1' and text like 'Book a call%'), 'the member is told in their bell');
select pg_temp.check((select count(*) >= 4 from public.audit_log where entity = 'veaas_requests'), 'VEaaS requests are audited');
set local role authenticated;

-- Product details
select pg_temp.as_user('00000000-0000-0000-0000-0000000020b3');
update public.eureka_products set tagline = 'Community platform for ecosystems' where key = 'blong';
select pg_temp.check((select tagline = 'Community platform for ecosystems' from public.eureka_products where key = 'blong'), 'Eureka managers edit product details');
select pg_temp.expect_error($$update public.eureka_products set logo_url = 'https://evil.example/logo.png' where key = 'blong'$$, '%check%', 'logos come from our bucket or files');
rollback;
