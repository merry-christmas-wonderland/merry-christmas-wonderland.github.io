BEGIN;

ALTER TABLE public.christmas_wishes
DROP CONSTRAINT IF EXISTS christmas_wishes_wish_check;

ALTER TABLE public.christmas_wishes
ADD CONSTRAINT christmas_wishes_wish_check
CHECK (char_length(btrim(wish)) >= 1);

COMMIT;