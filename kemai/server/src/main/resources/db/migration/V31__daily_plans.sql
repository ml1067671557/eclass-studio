-- V31: stable daily plan per student/day
create table if not exists daily_plans (
    id bigserial primary key,
    student_id bigint not null references users(id) on delete cascade,
    plan_date date not null,
    question_ids jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now(),
    unique (student_id, plan_date)
);
create index if not exists idx_daily_plans_student_date on daily_plans(student_id, plan_date desc);
