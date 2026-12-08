-- V32: demo content isolation
alter table questions add column if not exists is_demo boolean not null default false;
update questions set is_demo = true where source is distinct from '历史题库测试环境';
create index if not exists idx_questions_demo_status on questions(is_demo, status);
