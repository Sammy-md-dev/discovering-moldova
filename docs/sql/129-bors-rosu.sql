-- 06 · Borș roșu · Kochvorhaben
UPDATE public.recipes
SET cooking_next = true
WHERE slug = 'bors-rosu' AND active AND NOT cooked
RETURNING title, cooked, cooking_next;
