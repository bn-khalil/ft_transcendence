DO $$
BEGIN
    IF to_regclass('public.companies') IS NOT NULL THEN
        ALTER TABLE companies ALTER COLUMN logo_url TYPE TEXT;
    END IF;

    IF to_regclass('public.company_photos') IS NOT NULL THEN
        ALTER TABLE company_photos ALTER COLUMN photo_url TYPE TEXT;
    END IF;
END $$;