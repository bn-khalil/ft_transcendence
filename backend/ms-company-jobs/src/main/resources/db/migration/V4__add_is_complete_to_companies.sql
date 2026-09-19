DO $$
BEGIN
    IF to_regclass('public.companies') IS NOT NULL THEN
        ALTER TABLE companies
            ADD COLUMN IF NOT EXISTS is_complete boolean NOT NULL DEFAULT false;
    END IF;
END $$;
