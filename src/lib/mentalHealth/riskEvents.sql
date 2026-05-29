create table risk_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  assessment_id uuid not null,
  risk_level text not null,
  severity_grade int not null,
  scale_code text not null,
  triggered_flags jsonb not null default '[]',
  status text not null default 'open',
  assigned_to uuid null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz null
);
