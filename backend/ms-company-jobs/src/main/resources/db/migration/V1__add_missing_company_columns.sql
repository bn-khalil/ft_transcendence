DO $$
BEGIN
    IF to_regclass('public.companies') IS NOT NULL THEN
        ALTER TABLE companies
            ADD COLUMN IF NOT EXISTS company_offers varchar(255) NOT NULL DEFAULT '';

        ALTER TABLE companies
            ADD COLUMN IF NOT EXISTS company_contact varchar(255) NOT NULL DEFAULT '';
    END IF;
END $$;