# Discovering Moldova – One Recipe at a Time

Owner: Matthias Knaus. Community: Hai la masă! Motto: Culture grows when we share it.
Repository: Sammy-md-dev/discovering-moldova. Public site: https://sammy-md-dev.github.io/discovering-moldova/

## Status
- Public main branch, write access verified. Initial landing page committed (c5392b4ab3e120811d380dc339e58ae84cd606bd).
- GitHub Pages branch main/root configured according to owner; live availability not yet verified.
- Separate Supabase project created according to owner; URL https://deetcscjutufirrstphv.supabase.co. Publishable key supplied in conversation; no database password or service key belongs in Git.
- Landing page lists recipes only. Full recipe UI, database migrations, community functionality, PWA and translations are pending.

## Recipe backlog
1. Baba Neagră cu Divin — tested: 10 eggs, 250–300 g sugar, 500 ml milk, 250 ml kefir, 180 ml oil, 300 g flour, 25 ml Divin, 1½ tbsp baking soda; butter and breadcrumbs. Covered cast iron; original temperature ranges 180–200°C 2h, 120–150°C 1h, off 1h. Exact historical temperatures not confirmed.
2. Tocăniță de porc — pork neck, onions, garlic, tomato paste, tomatoes, red wine, stock, paprika, bay, thyme, marjoram.
3. Sarmale — tested: 600 g pork mince, 150 g rice, 2 onions, 200 g grated carrots, 100 g smoked bacon, fermented cabbage, 2 tbsp tomato paste, 200 ml tomatoes, 400–600 ml stock, 3 bay leaves, paprika, thyme, dill; covered 160°C 2.5–3h. Serve with brânză, smântână, murături.
4. Mămăligă — 450 g cornmeal, 1.5 L water, 1½ tsp salt, optional 30 g butter for six; 25–30 min plus rest.
5. Salată Olivier — planned: 500 g potatoes, 200 g each carrots, peas, pickles, 4 eggs, 250 g cooked chicken, 200 g mayonnaise, 1 tsp mustard.
6. Plăcinte cu brânză
7. Plăcinte triunghiulare (identification tentative)
8. Zeamă de pui
9. Cușma lui Guguță
10. Colțunași
11. Ardei umpluți
12. Baba Albă
13. Borș roșu
14. Borș de pui
15. Borș de fasole
16. Borș acru

## Requirements
Responsive DE/RO/EN interface; serving calculator; bilingual individually copyable Bring! ingredients; cooking checklists; temperatures and durations; photos and notes; tested/planned status; cultural context. Dark green and cream design. Offline PWA for recipes; online connection required for community actions.

## Architecture and security (proposed, not deployed)
Static HTML/CSS/JS on GitHub Pages; Supabase Postgres and Auth. Versioned migrations under supabase/migrations. Tables: recipes, recipe_ingredients, recipe_steps, recipe_translations, recipe_photos, voting_rounds, votes, recipe_suggestions, recipe_reviews. Public read of approved content only. Admin authenticated and explicitly authorized; RLS enabled on all exposed tables. Anonymous voting without public profiles: anonymous session identifier, unique vote per round, server-side validation and rate limits; aggregate results only. Anonymous suggestions with dish name, HTTP(S) link and optional note; moderation before publication. No public raw votes or private notes. Anonymous voting cannot guarantee one vote per human. Do not claim absolute anonymity; infrastructure may process technical metadata. Never expose service-role keys or passwords. No untrusted HTML rendering.

## Deployment and next steps
1. Verify Pages deployment in Actions and public URL.
2. Implement and test complete recipe UI and data.
3. Create SQL migrations, review RLS and configure anonymous auth/admin access.
4. Connect frontend with public Supabase configuration.
5. Test voting, duplicate handling, moderation and access controls.
6. Add manifest, service worker, offline behavior and iPhone installation test.
7. Complete translations, recipe validation, photos and documentation.

## Recipe 17 — Mule Moldovenești
Traditional small cheese-filled crepes, not yet tested. Reference: Elena Butuc, LaLena, https://www.lalena.ro/reteta/2043/Mule-Moldovenesti/. Added to frontend catalogue; migration 002_mule.sql requires execution in Supabase before voting results include it.
