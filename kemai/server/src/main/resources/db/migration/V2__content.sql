-- V2: content model
CREATE TABLE questions (
    id BIGSERIAL PRIMARY KEY,
    stem TEXT NOT NULL,
    options JSONB NOT NULL,
    answer VARCHAR(8) NOT NULL,
    explanation TEXT,
    material TEXT,
    source VARCHAR(128),
    difficulty SMALLINT NOT NULL DEFAULT 3,
    status VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_questions_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    CONSTRAINT ck_questions_difficulty CHECK (difficulty BETWEEN 1 AND 5),
    CONSTRAINT ck_questions_options_object CHECK (jsonb_typeof(options) = 'object')
);

CREATE INDEX ix_questions_status ON questions (status);
CREATE INDEX ix_questions_source ON questions (source);

CREATE TABLE knowledge_points (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    period VARCHAR(32),
    module VARCHAR(64),
    description TEXT,
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_knowledge_status CHECK (status IN ('ACTIVE', 'ARCHIVED'))
);

CREATE INDEX ix_knowledge_period ON knowledge_points (period);

CREATE TABLE question_knowledge_points (
    question_id BIGINT NOT NULL REFERENCES questions(id),
    knowledge_point_id BIGINT NOT NULL REFERENCES knowledge_points(id),
    PRIMARY KEY (question_id, knowledge_point_id)
);

CREATE INDEX ix_qkp_knowledge ON question_knowledge_points (knowledge_point_id);

CREATE TABLE historical_maps (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    period VARCHAR(32) NOT NULL,
    image_file_id BIGINT REFERENCES files(id),
    description TEXT,
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_maps_status CHECK (status IN ('ACTIVE', 'ARCHIVED'))
);

CREATE TABLE map_nodes (
    id BIGSERIAL PRIMARY KEY,
    map_id BIGINT NOT NULL REFERENCES historical_maps(id),
    name VARCHAR(64) NOT NULL,
    x NUMERIC(6,3) NOT NULL,
    y NUMERIC(6,3) NOT NULL,
    description TEXT,
    source VARCHAR(128),
    question_id BIGINT REFERENCES questions(id),
    sort_order INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT ck_map_node_x CHECK (x >= 0 AND x <= 100),
    CONSTRAINT ck_map_node_y CHECK (y >= 0 AND y <= 100)
);

CREATE INDEX ix_map_nodes_map ON map_nodes (map_id, sort_order);
