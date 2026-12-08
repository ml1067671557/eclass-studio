-- KEMAI skeleton schema v1
-- Single deployment, single instance. No organizations / org_id.

CREATE TABLE classes (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(64) NOT NULL,
    grade VARCHAR(16),
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    login_name VARCHAR(64) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(64) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(16) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    created_by BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_login_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    version INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT ck_users_role CHECK (role IN ('ADMIN', 'STUDENT', 'PARENT')),
    CONSTRAINT ck_users_status CHECK (status IN ('PENDING', 'ACTIVE', 'DISABLED', 'ARCHIVED'))
);

CREATE UNIQUE INDEX ux_users_login_name ON users (lower(login_name));
CREATE INDEX ix_users_role ON users (role);
CREATE INDEX ix_users_status ON users (status);
CREATE INDEX ix_users_display_name ON users (display_name);

CREATE TABLE student_profiles (
    user_id BIGINT PRIMARY KEY REFERENCES users(id),
    class_id BIGINT REFERENCES classes(id),
    enrollment_year INTEGER,
    graduation_year INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE parent_profiles (
    user_id BIGINT PRIMARY KEY REFERENCES users(id),
    notification_weekly BOOLEAN NOT NULL DEFAULT true,
    notification_channel VARCHAR(16) NOT NULL DEFAULT 'WECHAT',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE parent_student_bindings (
    id BIGSERIAL PRIMARY KEY,
    parent_id BIGINT NOT NULL REFERENCES users(id),
    student_id BIGINT NOT NULL REFERENCES users(id),
    relation VARCHAR(16) NOT NULL,
    bound_by BIGINT NOT NULL REFERENCES users(id),
    bound_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    unbound_at TIMESTAMPTZ,
    unbound_by BIGINT REFERENCES users(id),
    unbound_reason VARCHAR(255),
    CONSTRAINT ck_bindings_relation CHECK (relation IN ('MOTHER', 'FATHER', 'GUARDIAN')),
    CONSTRAINT ck_bindings_distinct_users CHECK (parent_id <> student_id)
);

CREATE UNIQUE INDEX ux_bindings_active
    ON parent_student_bindings (parent_id, student_id)
    WHERE unbound_at IS NULL;
CREATE INDEX ix_bindings_parent ON parent_student_bindings (parent_id);
CREATE INDEX ix_bindings_student ON parent_student_bindings (student_id);

CREATE TABLE files (
    id BIGSERIAL PRIMARY KEY,
    bucket VARCHAR(64) NOT NULL,
    object_key VARCHAR(512) NOT NULL,
    original_name VARCHAR(255),
    content_type VARCHAR(128),
    size_bytes BIGINT,
    sha256 VARCHAR(64),
    uploaded_by BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ,
    CONSTRAINT ux_files_object UNIQUE (bucket, object_key)
);

CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_user_id BIGINT,
    actor_role VARCHAR(16),
    action VARCHAR(64) NOT NULL,
    target_type VARCHAR(64),
    target_id BIGINT,
    before_json JSONB,
    after_json JSONB,
    reason VARCHAR(255),
    request_id VARCHAR(64),
    ip VARCHAR(64),
    user_agent VARCHAR(512),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX ix_audit_actor ON audit_logs (actor_user_id, created_at DESC);
CREATE INDEX ix_audit_target ON audit_logs (target_type, target_id, created_at DESC);
