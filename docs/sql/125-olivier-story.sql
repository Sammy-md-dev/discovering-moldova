-- Salată Olivier · DE / EN / RO
update public.recipe_content c
set story_de = $intro$Zu Silvester gab es bei uns früher immer einen „französischen Salat“ aus Gemüseallerlei, Schinken, Kartoffeln und Mayonnaise. Zusammen mit einem Selleriesalat mit Mandarinen, Hühnerfleisch und Mandeln wurde er über die Jahre zu einer kleinen Familientradition.$intro$ || E'\n\n' ||
    substring(c.story_de from strpos(c.story_de, 'Als ich kürzlich') for strpos(c.story_de, 'Und nein,') - strpos(c.story_de, 'Als ich kürzlich')) ||
    substring(c.story_de from strpos(c.story_de, 'Traditionen müssen')),
    story_en = $intro$We used to have a “French salad” every New Year’s Eve, made with mixed vegetables, ham, potatoes and mayonnaise. Over the years, it became a little family tradition alongside a celery salad with mandarins, chicken and almonds.$intro$ || E'\n\n' ||
    substring(c.story_en from strpos(c.story_en, 'Recently, while scrolling') for strpos(c.story_en, 'And no,') - strpos(c.story_en, 'Recently, while scrolling')) ||
    substring(c.story_en from strpos(c.story_en, 'Traditions do not')),
    story_ro = $intro$De Revelion aveam mereu pe masă o „salată franțuzească” din legume asortate, șuncă, cartofi și maioneză. Cu timpul, alături de o salată de țelină cu mandarine, carne de pui și migdale, a devenit o mică tradiție de familie.$intro$ || E'\n\n' ||
    substring(c.story_ro from strpos(c.story_ro, 'Recent, în timp') for strpos(c.story_ro, 'Și nu,') - strpos(c.story_ro, 'Recent, în timp')) ||
    substring(c.story_ro from strpos(c.story_ro, 'Tradițiile nu'))
from public.recipes r
where r.id = c.recipe_id and r.slug = 'salata-olivier'
  and c.story_de like '%Als ich kürzlich%Und nein,%Traditionen müssen%'
  and c.story_en like '%Recently, while scrolling%And no,%Traditions do not%'
  and c.story_ro like '%Recent, în timp%Și nu,%Tradițiile nu%'
returning r.slug, left(c.story_en, 75) as opening;
