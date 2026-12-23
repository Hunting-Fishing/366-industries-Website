-- SAM.gov Opportunity Tracker tables for 366 Industries

create table if not exists public.sam_opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  solicitation_number text,
  agency text,
  naics_code text,
  set_aside text,
  posted_date date,
  response_deadline timestamptz,
  estimated_value numeric,
  status text not null default 'new' check (status in ('new', 'interested', 'pursuing', 'submitted', 'won', 'lost', 'no_bid', 'on_hold')),
  sam_url text,
  notes text,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sam_activities (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references public.sam_opportunities(id) on delete cascade,
  activity_type text not null check (activity_type in ('note', 'email', 'message', 'proposal', 'call', 'other')),
  content text not null,
  activity_date timestamptz not null default now(),
  created_by text,
  created_at timestamptz not null default now()
);

create index if not exists idx_sam_opp_status on public.sam_opportunities(status);
create index if not exists idx_sam_opp_deadline on public.sam_opportunities(response_deadline);
create index if not exists idx_sam_act_opp on public.sam_activities(opportunity_id);

alter table public.sam_opportunities enable row level security;
alter table public.sam_activities enable row level security;

-- Service role only for now (admin use)
-- Policies can be expanded later for team members
