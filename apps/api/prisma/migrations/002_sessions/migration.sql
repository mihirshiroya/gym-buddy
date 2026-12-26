CREATE TABLE credentials (
 member_id uuid PRIMARY KEY REFERENCES "Member" ON DELETE CASCADE,
 handle text UNIQUE NOT NULL, salt bytea NOT NULL, verifier bytea NOT NULL
);
CREATE TABLE sessions (
 digest bytea PRIMARY KEY, member_id uuid NOT NULL REFERENCES "Member" ON DELETE CASCADE,
 expires timestamptz NOT NULL DEFAULT (now() + interval '7 days')
);
CREATE INDEX session_owner ON sessions(member_id);
CREATE INDEX session_expiry ON sessions(expires);
