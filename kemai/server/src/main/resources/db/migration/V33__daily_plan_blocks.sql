-- V33: three-block daily plan
alter table daily_plans add column if not exists blocks jsonb not null default '{}'::jsonb;
