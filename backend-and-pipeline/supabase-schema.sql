-- Supabase schema for the Post Drafts board sync (public.board_state)
-- Read from the live database on Dec 24, 2026 (read-only catalog queries: information_schema.columns,
-- pg_constraint, pg_indexes, pg_policies, role_table_grants, pg_trigger, pg_get_functiondef).
-- Secrets replaced: webhook URL -> YOUR_WEBHOOK_URL, webhook bearer token -> YOUR_WEBHOOK_SECRET.

create table if not exists public.board_state (
  day        text        not null,
  state      jsonb       not null,
  updated_at timestamptz not null default now(),
  constraint board_state_pkey primary key (day)
);

-- Indexes: only the primary-key unique btree index exists.
-- CREATE UNIQUE INDEX board_state_pkey ON public.board_state USING btree (day);

-- Row Level Security is enabled (not forced).
alter table public.board_state enable row level security;

-- Policies (live):
create policy board_state_anon_select on public.board_state
  as permissive for select to anon
  using (true);

create policy board_state_anon_insert on public.board_state
  as permissive for insert to anon
  with check (true);

create policy board_state_anon_update on public.board_state
  as permissive for update to anon
  using (true)
  with check (true);

-- There is no DELETE policy for anon, so the browser (publishable/anon key) cannot delete rows.

-- Grants (live):
grant select, insert, update on public.board_state to anon;
grant delete, insert, references, select, trigger, truncate, update on public.board_state to authenticated;
grant delete, insert, references, select, trigger, truncate, update on public.board_state to service_role;
-- (postgres owns the table and has all privileges.)

-- Trigger: instant UI/UX-notes webhook (fires when the 'uinotes' row is inserted or changed).
-- Requires the pg_net extension (live: pg_net 0.20.4). supabase_vault 0.3.1 is also installed but holds no secrets.
create extension if not exists pg_net with schema extensions;

create or replace function public.notify_uinotes()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if new.day = 'uinotes' and (tg_op='INSERT' or new.state is distinct from old.state) then
    begin
      perform net.http_post(url := 'YOUR_WEBHOOK_URL', headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer YOUR_WEBHOOK_SECRET'), body := jsonb_build_object('event','uinotes_changed','at',now()));
    exception when others then null;
    end;
  end if;
  return new;
end $function$;

create trigger uinotes_webhook
  after insert or update on public.board_state
  for each row execute function notify_uinotes();

-- No publications / realtime subscriptions are configured for board_state; clients poll instead
-- (Tanzim Drafts sync-layer: pull + notes every 20 s, For later every 20 s, plus on focus/visibility).

-- ---------------------------------------------------------------------------
-- How the browser talks to the table (PostgREST), from source/sync-layer.js:
--   Read : GET  YOUR_SUPABASE_URL/rest/v1/board_state?day=eq.<day>&select=state,updated_at
--   Write: POST YOUR_SUPABASE_URL/rest/v1/board_state?on_conflict=day
--          Prefer: resolution=merge-duplicates
--          body {"day":"<day>","state":{...},"updated_at":"<ISO>"}
--   Headers: apikey: YOUR_SUPABASE_ANON_KEY, Authorization: Bearer YOUR_SUPABASE_ANON_KEY,
--            Content-Type: application/json
--
-- Row keys (day) used by this board: 'YYYY-MM-DD', 'forlater', 'uinotes', 'replies', 'global'.
-- Row payload shapes:
--   day row     : {"version":1,"savedAt":"<ISO>","state":{"tanzim_drafts_feedback-<DATE>":"...","tanzim_drafts_hidden-<DATE>":"...","tanzim_drafts_done-<DATE>":"...","tanzim_drafts_history-<DATE>":"..."}}
--   forlater    : {"version":1,"savedAt":"<ISO>","state":{"tanzim_drafts_forlater":"<JSON string>"}}
--   uinotes     : {"version":1,"savedAt":"<ISO>","state":{"tanzim_drafts_uinotes":"<JSON string of notes>"}}
--   replies     : {"version":1,"savedAt":"<ISO>","state":{"tanzim_drafts_replies":"<JSON string of RdState>"}}
--   global      : {"version":1,"savedAt":"<ISO>","values":{"board-theme":"..."}}
