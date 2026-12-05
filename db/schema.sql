create table if not exists ingestion_runs (
  id bigint generated always as identity primary key,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  status text not null,
  error text
);
create table if not exists source_snapshots (
  id bigint generated always as identity primary key,
  destination_slug text not null,
  source_kind text not null,
  source_url text not null,
  observed_at timestamptz,
  fetched_at timestamptz not null default now(),
  payload_hash text not null,
  normalized jsonb not null,
  unique (destination_slug, source_kind, payload_hash)
);
create index if not exists source_snapshots_latest on source_snapshots (destination_slug,source_kind,fetched_at desc);
create table if not exists job_leases (name text primary key, expires_at timestamptz not null);
