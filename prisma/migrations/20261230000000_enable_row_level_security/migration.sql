-- Hosted Postgres providers such as Supabase can expose the public schema through a web API.
-- The app connects as the table owner, which row-level security does not restrict.
-- With no policies, every other role is denied.
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TaxConfiguration" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TaxBracket" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SalaryCalculation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RateLimitBucket" ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  api_role TEXT;
BEGIN
  IF to_regclass('public._prisma_migrations') IS NOT NULL THEN
    ALTER TABLE public."_prisma_migrations" ENABLE ROW LEVEL SECURITY;
  END IF;
  -- These roles exist on Supabase only.
  FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', api_role);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', api_role);
    END IF;
  END LOOP;
END $$;
