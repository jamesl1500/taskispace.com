-- Deleting a user (settings > delete account) failed because many foreign keys to auth.users /
-- profiles used the default NO ACTION. Make deletion clean up after the user:
--   NOT NULL columns (created_by, author, actor, ...) cascade, nullable ones (assignee) become NULL.

DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT c.conname, c.conrelid::regclass AS tbl, a.attname AS col, a.attnotnull AS not_null,
           c.confrelid::regclass AS ref, pg_get_constraintdef(c.oid) AS def
    FROM pg_constraint c
    JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
    WHERE c.contype = 'f'
      AND c.confdeltype = 'a'                       -- NO ACTION
      AND array_length(c.conkey, 1) = 1
      AND c.confrelid IN ('auth.users'::regclass, 'public.profiles'::regclass)
      AND c.connamespace = 'public'::regnamespace
  LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
    EXECUTE format(
      'ALTER TABLE %s ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %s (id) ON DELETE %s',
      r.tbl, r.conname, r.col, r.ref, CASE WHEN r.not_null THEN 'CASCADE' ELSE 'SET NULL' END
    );
  END LOOP;
END $$;
