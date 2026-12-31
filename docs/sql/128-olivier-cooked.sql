-- Salată Olivier · 31.12.2026
with updated as (
  update public.recipe_content c
  set image_path='/olivier.webp', image_is_illustration=false,
      intro_de=$text$Zu Silvester hab ich den Tipp einer Freundin ausprobiert und die Erdäpfel und Karotten im Ganzen im Ofen gebacken. Zehn Portionen Salată Olivier mit Hühnerfleisch sind’s geworden. Mein Fazit? Gekocht und für gut befunden!$text$,
      intro_en=$text$For New Year’s Eve I tried a friend’s tip and baked the potatoes and carrots whole. I made ten servings of Salată Olivier with chicken. My verdict? A definite yes!$text$,
      intro_ro=$text$De Revelion am încercat sfatul unei prietene și am copt cartofii și morcovii întregi în cuptor. Am făcut zece porții de salată Olivier cu pui. Verdictul meu? Mi-a plăcut!$text$
  from public.recipes r
  where r.slug='salata-olivier' and c.recipe_id=r.id
  returning c.recipe_id
)
update public.recipes r
set cooked=true, cooking_next=false, cover_url='https://hailamasa.md/olivier.webp'
from updated u where r.id=u.recipe_id
returning r.slug,r.cooked,r.cover_url;
