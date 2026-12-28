CREATE TABLE users (
    id       SERIAL PRIMARY KEY,
    name     VARCHAR(100) NOT NULL,
    email    VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    status   VARCHAR(20) NOT NULL DEFAULT 'Active',
    role     VARCHAR(20) NOT NULL DEFAULT 'user'
);

CREATE TABLE items (
    id                  SERIAL PRIMARY KEY,
    item_name           TEXT NOT NULL,
    description         TEXT NOT NULL,
    category            TEXT NOT NULL,
    location            TEXT NOT NULL,
    item_type           TEXT NOT NULL,
    image               TEXT,
    posted_by           INTEGER NOT NULL REFERENCES users(id),
    verification_status TEXT NOT NULL DEFAULT 'Pending',
    rejection_reason    TEXT,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE claims (
    id            SERIAL PRIMARY KEY,
    item_id       INTEGER NOT NULL REFERENCES items(id),
    user_id       INTEGER NOT NULL REFERENCES users(id),
    lost_item_id  INTEGER NOT NULL REFERENCES items(id),
    claim_message TEXT NOT NULL,
    status        VARCHAR(20) NOT NULL DEFAULT 'Pending',
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
