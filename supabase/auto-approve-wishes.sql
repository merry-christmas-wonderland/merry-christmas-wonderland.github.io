
BEGIN;

-- Automatically approve wishes when submitted
-- with public sharing enabled.

CREATE OR REPLACE FUNCTION public.auto_approve_wish()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.approved := NEW.share_publicly;
    RETURN NEW;
END;
$$;

-- Create the automatic approval trigger.

DROP TRIGGER IF EXISTS auto_approve_wish_trigger
ON public.christmas_wishes;

CREATE TRIGGER auto_approve_wish_trigger
BEFORE INSERT ON public.christmas_wishes
FOR EACH ROW
EXECUTE FUNCTION public.auto_approve_wish();

-- Update the existing INSERT security policy.

DROP POLICY IF EXISTS "Visitors can send wishes"
ON public.christmas_wishes;

CREATE POLICY "Visitors can send wishes"
ON public.christmas_wishes
FOR INSERT TO anon
WITH CHECK (approved = share_publicly);

COMMIT;