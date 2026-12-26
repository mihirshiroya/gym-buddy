CREATE TABLE "Member" (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), subject text NOT NULL UNIQUE,
 joined timestamptz NOT NULL DEFAULT now());
CREATE TABLE "Entry" (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 "memberId" uuid NOT NULL REFERENCES "Member" ON DELETE CASCADE,
 kind text NOT NULL, data jsonb NOT NULL, "requestId" text NOT NULL,
 created timestamptz NOT NULL DEFAULT clock_timestamp(), UNIQUE("memberId","requestId"));
CREATE INDEX history ON "Entry" ("memberId",kind,created DESC);
CREATE TABLE "Exercise" (id text PRIMARY KEY, version int NOT NULL, metadata jsonb NOT NULL, published boolean NOT NULL DEFAULT false);
CREATE TABLE "Audit" (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),action text NOT NULL,created timestamptz NOT NULL DEFAULT now());
CREATE FUNCTION immutable_audit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'append only'; END $$;
CREATE TRIGGER immutable BEFORE UPDATE OR DELETE OR TRUNCATE ON "Audit" FOR EACH STATEMENT EXECUTE FUNCTION immutable_audit();
