-- Youth Policy Conclave 2026 · Festora — Supabase schema
-- Run once in Supabase → SQL Editor (or `supabase db push`). Safe to re-run.
--
-- The app talks to these tables ONLY from server routes with the service-role key.
-- Row Level Security is on with no policies, so the public anon key can read or
-- write nothing — every delegate's personal data stays server-side.

create table if not exists public.ypc_registrations (
  id                  text primary key,                         -- YPC-XXXXXXXXXX
  status              text not null default 'created' check (status in ('created', 'paid', 'failed')),
  team_name           text not null check (char_length(btrim(team_name)) between 2 and 60),
  party               text not null check (party in ('aap', 'bsp', 'bjp', 'cpim', 'inc', 'npp', 'cjp')),
  team_size           int  not null check (team_size between 1 and 5),
  leader_email        text not null,
  amount_tickets      int  not null,
  amount_fees         int  not null,
  amount_total        int  not null,
  razorpay_order_id   text unique,
  razorpay_payment_id text,
  payment_method      text,
  failure_reason      text,
  emails_sent_at      timestamptz,
  email_error         text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  paid_at             timestamptz
);

-- Individual registration (team of 1): widen the original 2–5 check on databases created before it.
alter table public.ypc_registrations drop constraint if exists ypc_registrations_team_size_check;
alter table public.ypc_registrations add constraint ypc_registrations_team_size_check check (team_size between 1 and 5);

create index if not exists ypc_registrations_status_idx  on public.ypc_registrations (status);
create index if not exists ypc_registrations_created_idx on public.ypc_registrations (created_at desc);

-- One row per delegate. position 0 is the delegation leader.
create table if not exists public.ypc_delegates (
  ticket_id       text primary key,                             -- YPC26-XXXXXX
  registration_id text not null references public.ypc_registrations (id) on delete cascade,
  position        int  not null check (position between 0 and 4),
  name            text not null,
  roll_no         text not null,
  school          text not null,
  department      text not null,
  phone           text not null,
  email           text not null,
  checked_in_at   timestamptz,
  created_at      timestamptz not null default now(),
  unique (registration_id, position)
);

create index if not exists ypc_delegates_registration_idx on public.ypc_delegates (registration_id);
create index if not exists ypc_delegates_email_idx        on public.ypc_delegates (email);
create index if not exists ypc_delegates_roll_idx         on public.ypc_delegates (roll_no);

alter table public.ypc_registrations enable row level security;
alter table public.ypc_delegates     enable row level security;
revoke all on public.ypc_registrations from anon, authenticated;
revoke all on public.ypc_delegates     from anon, authenticated;
