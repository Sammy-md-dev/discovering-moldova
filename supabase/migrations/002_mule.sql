INSERT INTO public.recipes (slug,title,category,cooked) VALUES ('mule-clatite-cu-branza','Mule Moldovenești – Clătite cu brânză','dessert',false) ON CONFLICT (slug) DO NOTHING;
