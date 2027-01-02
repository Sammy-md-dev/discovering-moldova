# Discovering Moldova – One Recipe at a Time

Owner: Matthias Knaus. Community: Hai la masă! Motto: Culture grows when we share it.
Repository: Sammy-md-dev/discovering-moldova. Public site: https://hailamasa.md/

## Aktueller Stand · 29.12.2026

[Projektübersicht, Bestand, Abnahme und Fahrplan](ROADMAP.md) · [Öffentliche Funktionsübersicht](https://hailamasa.md/features/)

Stand [Version 125](#version-125). SQL 117 ist installiert. Der Praxistest der Bildfreigabe steht aus. Adminzugang, SQL 115 und Empfang eines redaktionellen Pushs auf einem iPhone sind bestätigt. Praxistests der Automatik und der Weinrolle mit einem zweiten Konto bleiben offen.

Die folgenden Einträge dokumentieren die Entwicklung chronologisch. Frühere Aufgabenlisten und Installationshinweise beschreiben den jeweils damaligen Stand. Für die aktuelle Reihenfolge gilt der [Fahrplan](ROADMAP.md#fahrplan).

## Historischer Ausgangsstand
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

## Project snapshot — 2026-12-24 — v0.5.0
Repository main head before documentation: 7b47af8db5d9eef09b2e78e4b45c5ecddeba2223. This snapshot supersedes earlier status statements above; historical requirements and recipe backlog remain relevant.

### Implemented in source
- Dark editorial design: anthracite #171C22, dark green #123C38, burgundy #702044, magenta #A72D69, petrol #24748A, cream #F4EEE5, olive #87934E, muted gold #B8A47A. Austrian red-white-red and Moldovan blue-yellow-red accents; original SVG vine ornament inspired by photographed embroidered apron, not an authenticated historical reproduction.
- Homepage: horizontal swipeable homemade cards, linked original photos, author portrait and trilingual Meet the cook section, footer with Matthias Knaus, Culture grows when we share it, Different roots. One table.
- 17 dedicated recipe HTML pages in recipes/ and searchable recipes/index.html; accent-insensitive name/keyword search. Four complete recipes (Sarmale, Tocăniță, Baba Neagră, Mămăligă); 13 placeholders. Static recipe names preserved in Romanian. DE/EN/RO text switching with localStorage dm-language; English default. Translation coverage and accessibility require browser QA.
- Root images: sarmale.webp, tocanita.webp, baba-neagra.webp, matthias.webp; sarmale-step-01.webp through sarmale-step-13.webp. Sarmale gallery uses horizontal scrolling and translated captions; exact photo-to-caption mapping still requires visual QA. Images uploaded by owner; do not overwrite originals without approval.
- Supabase public read integration uses voting_rounds and get_voting_results RPC. Anonymous auth enabled according to owner; existing SQL executed according to owner. No service-role key in frontend. Actual suggestion schema not recovered from repository; inspect database before implementing writes.
- Coming-soon suggestion form on homepage: dish name, optional URL, note, optional name. Disabled inputs/button; no submission or database mutation. Voting writes not implemented.
- Recipe quantities and temperatures are preserved in pages; Baba Neagră 190/130°C are suggested, not confirmed historical settings.

### Commit history (selected)
| Commit | Change |
|---|---|
| a3f6db9 | Dark editorial design |
| b4ee4eb | Austrian/Moldovan accents and vine ornament |
| ff0116b | Owner uploads three recipe photos |
| 0f78823 | Link recipe photos |
| 8077079 | Four full German recipes |
| 42c195a | Author signature and cultural mission |
| f99eeae | DE/EN/RO switching and translations |
| eb5670a | Dedicated pages and searchable catalogue |
| f3849cb | Horizontal homepage recipe cards |
| aa25c71 | Author portrait |
| 49143fa | Disabled suggestion preview |
| 7b47af8 | Sarmale process gallery |

### Deployment and QA — highest priority
Pages configured main/root per owner. User reported 404 on recipe subpage and missing recent homepage updates. Repository files verified present; commit workflow query for 7b47af8 with event push returned no runs. This does not prove deployment failure or establish its cause. Inspect Actions pages build and deployment, Settings > Pages, latest published SHA, and live URLs. If needed trigger a normal owner commit or supported manual deployment after verifying configuration. Do not label release live until tested.
Acceptance checks: homepage and all 18 recipe routes return HTTP 200; images load; mobile horizontal swipe works; language persists across navigation; no untranslated recipe instructions; search handles diacritics; disabled suggestions cannot submit; community read works; no console errors. Verify actual image captions against originals.

### Roadmap
1. Resolve deployment and browser QA.
2. Serving calculator, bilingual DE/RO individually copyable Bring! ingredients, interactive cooking checklist.
3. Recover database schema and version migrations; implement anonymous suggestions with validation, rate limiting, moderation, RLS tests and abuse protection; then voting writes and duplicate handling. No claim of one vote per human.
4. Admin moderation with explicit authorization; do not expose private notes or raw votes.
5. Complete 13 remaining recipes, translations and photos; validate recipe measurements with owner.
6. PWA manifest/service worker and offline recipe reading; community writes online only. Test iPhone installation.
7. Maintain changelog and deployment verification after each release.

### Links
- https://sammy-md-dev.github.io/discovering-moldova/
- https://sammy-md-dev.github.io/discovering-moldova/recipes/
- https://github.com/Sammy-md-dev/discovering-moldova/actions
- https://supabase.com/dashboard/project/deetcscjutufirrstphv

## Recipe 18 — Piftie / Răcituri
Planned, not yet cooked. Traditional cold meat aspic, related to Austrian Sulz. Dedicated recipe page and catalogue entry added; Supabase voting catalogue not yet updated. Current total: 18 dishes, 4 complete recipes, 14 planned.

## v0.5.6 — Culinary Guestbook (2026-12-25)
Owner approved public moderated guestbook. Homepage general guestbook preview plus separate recipe suggestions; all 18 recipe pages have local feedback previews from v0.5.5. DE/EN/RO. Motto: Every family has its own recipe. Every recipe has its own story. All forms disabled until backend validation. Planned shared guestbook model: general or recipe-linked entries, optional display name, message, pending/approved/rejected moderation, optional author reply. Public reads only approved entries and approved replies; anonymous submissions must be pending, with server validation, rate limiting, spam protection and explicit notice of public publication. Admin authorization required for approval and replies. No raw technical metadata exposed. No database changes in this release; live deployment unverified.

## v0.5.8 onward — functional release priorities (owner approved)
Stabilize public deployment first; implement serving scaling, DE/RO Bring! copy lists, ingredient and step checklists, recipe suggestions, voting, moderated guestbook and recipe feedback, authorized admin, then offline PWA. Preserve visual design and DE/EN/RO. After functionality is validated, add researched cultural history and recipe background to Sarmale, Tocăniță de porc and Baba Neagră cu Divin, distinguishing local variants, documented history and Matthias's own adaptations. Do not invent historical origins. Current source includes placeholder artwork, Baba gallery and serving cover; public deployment still requires verification. Backend schema and security tests are prerequisites to enabling community writes.

## Voting presentation — owner decision
Public UI shows only descending popularity order of active uncooked recipes, no vote totals, percentages or charts. Coming next follows the same ranking once voting is live. Keep counts private in database; replace public get_voting_results exposure with a rank-only RPC after inspecting function definition and grants. Define deterministic tie-breaker (title or id). Admin-only counts optional; do not expose raw votes. Until migration and QA, voting remains disabled.


## 2026-12-25 — Community v0.7 development
- Supabase: 18 active recipes (4 cooked, 14 planned); Piftie inserted. Public ranking RPC returns IDs, slugs and titles only; old count RPC access revoked for anon/authenticated.
- Admin allowlist, is_admin RPC, moderation RLS, approved-only get_guestbook_entries RPC, column-level grants and five submissions/hour per identity trigger configured; static privilege checks passed. Anonymous identity rotation remains a limitation; CAPTCHA and practical negative tests pending.
- Admin interface admin/index.html deployed and user confirmed successful login. Moderation actions not yet tested. Access token held in memory; re-login required after expiry/reload.
- community-read.js connected to homepage and all 18 recipe pages; renders approved entries as text, including replies, with recipe slug lookup. Public forms remain disabled. Deployment and rendering tests pending.


## Editorial language
Use direct personal address (du / you / tu) rather than impersonal German 'man'. Use gender-inclusive language throughout DE/EN/RO, preferring natural neutral terms and inclusive forms where appropriate. Apply to navigation, recipes, community, Taste Moldova, admin and future content. Preserve quotations and proper names. Full existing-content audit pending.

## Modular recipes — single source of cultural content
- Keep Mămăligă history, international maize traditions, Styrian coffee breakfast and leftover reuse exclusively in recipes/mamaliga.html.
- Embed only scaled ingredients, preparation checklist, timing and a link to the original recipe in mamaliga-module.js (currently Tocăniță and Sarmale).
- Apply this separation to future side dishes, sauces and other reusable recipe modules. Keep each main dish's own history on its own page.
- cooking-timeline.js supports start/serving date and time, parallel preparation, resting and adjustable cooling for Baba Neagră.
- Repository content separation verified; browser and deployment tests pending.

## 2026-12-25 — Custom domain
Canonical public URL: https://hailamasa.md/. GitHub Pages main/root; DNS check successful and HTTPS enforced per owner screenshot. Shared navigation and community base adjusted for custom domain. Pending: Supabase Auth Site URL, Turnstile allowed hostname, browser smoke tests, full path audit. Ingredient source registry currently JS; planned migration to Supabase before menu planner/admin editing.

## 2026-12-25 — Roadmap and implementation checkpoint
Canonical URL https://hailamasa.md/; GitHub Pages main/root, NIC.md domain, DNS successful and HTTPS enforced (owner screenshot). Supabase Auth Site URL https://hailamasa.md/ and redirect https://hailamasa.md/** confirmed. Owner added hailamasa.md to existing Turnstile widget; no key rotation or Cloudflare DNS migration. Public navigation, catalogue, Sarmale, community page and market page checked by owner; admin login confirmed after correcting password. Community write/moderation end-to-end retest still pending. Improve auth error display without exposing tokens.

### Phase 1 — Foundation and quality
- Done: custom domain, initial path adaptation, admin login, central JS ingredient sourcing registry (recipes/ingredient-sources.js), four cooked recipes and shared side/accompaniment modules linked; serving GIFs and folding illustration added, serving layout side-by-side; catalogue duplicate navigation removed.
- Market favorite Mirodenii din Uzbekistan: 47.01863 N, 28.84470 E, market-spices-favorite.webp, OSM embed and Google/Apple map links on about page. Legal notice adds confirmed WhatsApp username @matthias.md (plain text), retains Instagram @hias.md. Privacy notice pending; disclose external map requests, Supabase, Turnstile, storage and retention.
- SQL schema executed successfully by owner: ingredients (DE/EN/RO/RU, notes, guide_path, active); shopping_sources (type, parent, address, GPS, website/image, favorite, active); ingredient_sources (many-to-many); recipe_components (DE/EN/RO, base_servings, active); recipe_ingredients (recipe XOR component, quantity/range, unit, optional, scalable, notes, sort); recipe_component_links; recipes.base_servings. RLS enabled, public reads active records and cooked active recipes, authenticated admin writes via is_admin(). Pending verify policies including anonymous/nonadmin access and admin identity inserts; no seed data confirmed yet.
- Next: seed sources and ingredients, import recipe quantities and modules, switch UI to Supabase with versioned offline fallback, include sources in copied lists, verify language/serving changes and links. Source assignments in JS registry; mince Pegas, cream market, water Nr.1/Kaufland/Pegas; water note recommends potable water only, no unverified blanket safety claim. Dill Pegas, dry spices favorite stall. Alcomarket for Divin and cooking wine; exact shop location pending. Verify source registry and document all changes as migrations.
- Remaining: full 18-page audit, privacy, accessibility, community end-to-end tests, PWA manifest/service worker foundations.

### Phase 2 — Content and discovery
- Next personal recipe Ardei umpluți; suggested following recipe Plăcinte cu brânză. Original photos, personal story, cultural sources, ingredients, timeline and serving.
- Taste backlog: Zaxi, two distinct Taifas locations, DIVUS, Lume, FOUiOR (spelling to verify), Plin cu Vin original photo, Carpe Diem, Feteasca Run (official name to verify). Verify locations, links and personal experiences before publication. Expand market guide and Warenkunde.

### Phase 3 — Menu planner
- Select dishes/modules, servings per dish, deduplicate shared sides, aggregate compatible units only, optional ingredients, shopping list grouped by sources with DE/RO/optional RU, common cooking schedule, saved menus later. Supabase canonical data, offline snapshot; no duplicate manual data maintenance.

### Phase 4 — Admin and apps
- Mobile CMS: recipes, ingredients, sources, taste, media upload via Supabase Storage, translations, moderation/voting, preview/publish, role checks and audit trail. PWA installability and offline recipes/lists first (foundation can be pulled into phase 1), then Capacitor Android and iOS/TestFlight with cloud builds; store acceptance and signing not guaranteed. Separate private accounts from school infrastructure. No additional hosting required at current scale.

### Next execution order
1. Seed shopping_sources and ingredients with stable slugs; verify counts and RLS.
2. Import recipe quantities and shared components; validate portions and optional items.
3. Connect frontend and copy lists; test on hailamasa.md and iPad.
4. Finish phase 1 QA/privacy, then content and menu planner.

### Ingredient migration checkpoint (2026-12-25)
Owner confirmed SQL 02–06: 7 sources, 41 ingredients, 8 guide paths, 1 water note, 58 source assignments, 46 recipe positions, 11 component positions, 3 modules, 5 links, no missing cooked-recipe portions. Tocăniță DB slug is tocanita-de-porc (HTML tocanita.html). RLS: six tables, two policies each; anon read 41/7/58/57 and no write grants; simulated nonadmin update zero, admin update one (rolled back); authenticated insert/delete tests pending. Frontend live source, recipe and component readers implemented with static fallback; owner reported recipe display appears correct, live network and component tests pending. SQL 09 confirmed original Romanian names first, DE/EN explanations in parentheses, RO original, RU shopping aid. Hot peppers remain reusable component, currently linked to Sarmale only. Ingredient guide links added and module fallback names updated. Main recipe fallback naming, dynamic component link selection, Mămăligă duplicate data synchronization, reproducible SQL files and browser QA remain pending. Baba story uses floated image and text flow; owner approved.


## 2026-12-25 — SQL 10–18 and taste galleries
- SQL 10–11: recipe_published independent of cooked; recipe_content and recipe_steps; Ardei umpluți id 11 published, uncooked, next, base 4, 16 ingredient positions and 7 steps. Dynamic recipe rendering pending.
- PWA foundation: manifest, public static cache, offline fallback; installation and offline data tests pending.
- SQL 12: taste_media, RLS enabled, two policies confirmed.
- SQL 13–18: ZAXI (7), TIFLIS Rîșcani (8), Feteasca Run (9), Casa Vinicolă Luca (10), Cricova (11); Plin cu Vin experience updated. User confirmed all 11 entries published. 20 gallery associations, 17 approved, 18 distinct image files verified by repository listing. Three group-photo associations unpublished; files nevertheless publicly accessible in repository, consent/removal review required.
- Gallery frontend commit 1e6db5dd2a6649d4c84f08147b744c7818e8c275: published media, cover selection, localized captions, horizontal gallery, link styling and Tocăniță route correction. JS syntax checked; browser and deployment verification pending. Official contact details, event date and image-caption correspondence pending verification.

- SQL 20–21 confirmed: 20 taste categories, coming_soon and personally_recommended flags, 37 published entries (26 previews, 11 completed). Frontend displays localized preview and independent personal status labels. Recommendations not inferred. SQL 19 confirmation pending; browser/deployment checks pending.

- SQL 22 confirmed: 23 personal recommendations, 5 personally known without recommendation, 4 explicitly yet to discover, 5 unassessed. Current boolean schema cannot distinguish unassessed from explicitly undiscovered; UI labels should be reviewed. Added localized Matthias recommends filter combined with category and text filters. Browser/deployment verification pending.

- SQL 23 confirmed: discovery_status constrained to known (28), to_discover (4), unassessed (5); 23 recommendations unchanged. Frontend distinguishes discovery list from unassessed previews and adds localized discovery filter, mutually exclusive with recommendation filter, combinable with category/search. JS syntax checked; live browser/deployment verification pending.

- SQL 24, 25 and 25b confirmed by Matthias on 2026-12-25: website/Instagram/address updates, TIFLIS Rîșcani and Centru naming, Fuior Gourmet naming, Holz Finest link, Feteasca Run date, IWC Charity Bazaar permanent category URL, removal of Keller Holz/Plin cu Vin links. External link work package provisionally closed. Editorial policy: leave unavailable official links NULL; no filler links or placeholder buttons. Google redirect URLs unresolved and not assigned. Existing generated Maps search links are not verified direct pins.

## 2026-12-25 — Dynamic kitchen and menu planner MVP
- Shared recipes/kitchen-data.js reads published recipes, ingredient rows, catalog, sources, component links and recipe content via public RLS; scales quantities and aggregates identical ingredient/unit pairs, preserves ranges and notes, groups by first assigned source with alternatives. No unit conversions.
- Ardei umpluți loads story, ingredients, steps, timing, servings, shopping list from Supabase; static fallback retained. Other recipe pages retain existing rendering. Menu planner link added.
- menu/index.html: multi-recipe selection, independent portions, shared optional components with editable total portions (default maximum linked dish portions), standalone same-slug component deduplication, optional ingredient toggle, grouped copyable shopping list, timing overview when recipe_content exists. No persistent menus, unified backwards schedule, oven conflict detection or offline data yet. Public recipe collection links to planner. JS syntax checks passed; live data/browser tests pending. No new SQL required.

## Web analytics — 2026-12-25
- Decision: Cloudflare Web Analytics, manual beacon on GitHub Pages; no DNS migration. Inactive integration prepared in community-read.js, empty site token, canonical hostname only, admin/community excluded. No analytics requests until configured.
- Owner action: create site in Cloudflare Web Analytics for hailamasa.md, choose manual installation, provide public beacon token (not account API token). Before enabling, publish privacy notice covering analytics and verify applicable requirements. Then insert token, deploy, verify beacon and dashboard with test visit. Audit shared script coverage and cache versions.
- Metrics: page views, visits, referrers, countries, devices and popular paths subject to provider capabilities. Custom events, language breakdown and UTM campaign reporting not assumed supported; assess separately. Instagram launch URL https://hailamasa.md/?utm_source=instagram&utm_medium=social&utm_campaign=launch . No retroactive visitor data. Do not collect identifiable visitor records in Supabase by default.

- Owner supplied public beacon token; enabled module beacon in community-read.js after adding DE/EN/RO analytics notice in legal/index.html. Canonical hostname only; admin/community excluded. Full privacy policy/legal basis review, coverage, deployment, browser beacon and dashboard verification remain pending.

- 2026-12-26: Sarmale cultural history expanded in DE/EN/RO with European related dishes and six linked sources, including Moldovan research and Austrian ORF historical and regional recipes. Static HTML pending migration to Supabase; live verification pending.

## 2026-12-26 — Editorial and launch follow-up
- Sarmale history expanded with 17-country flag table, regional variants and sources; editorial layout b2fac9a. Baba neagră and Tocăniță histories and flag tables added in 83a0217 and 7634944. Source-by-source verification and SQL migration pending.
- Mămăligă AI illustration added to recipe, index and side module; menu planner styling and navigation c26b4a2; timeline duration labels fca41d1, recipe cache versions updated. Live checks pending.
- Instagram launch uses original home-cooking photos; user confirmed bio link. Analytics enabled in 543f65c; dashboard data verification pending. Bonjour SQL 26 confirmed; SQL 27 address refinement not separately confirmed.
- Next: Salată Olivier (recipe id 5, slug salata-olivier), uncooked reference recipe; prepare SQL ingredient rows, content and steps, then dynamic frontend. Do not mark cooked or replace current cooking_next without owner confirmation.

- SQL 28–29 confirmed: Salată Olivier id 5, base servings 6, 10 ingredient positions (SQL 28 owner confirmation), mustard with Nr. 1/Kaufland sources, 8 localized steps, prep 30 min, cook 25–30 min, cooling 30 min, resting 60 min. Added reusable cooling_minutes and resting_minutes fields to recipe_content. Cooked=false, recipe_published=false confirmed. Historical sources, dynamic frontend and publication pending; Ardei remains cooking_next.

- SQL 30–31 confirmed: recipe_history_sections/countries/sources, RLS architecture, Olivier 6 sections, 10 country rows, 3 provisional sources; unpublished. Added reusable recipe-history.js and dynamic Olivier page, no duplicated editorial content. Source verification, publication, existing history migration, admin CMS and live QA pending. Architectural rule: editorial content in Supabase, GitHub for code; future CMS supports multilingual editing, roles, preview and publication.

- SQL 32–33 confirmed by owner: Olivier has six historical/cultural sources replacing three provisional entries; six history sections, ten country comparisons, ten ingredients, eight steps, base servings six. recipe_published=true, cooked=false, cooking_next=false. Six published recipes overall (four cooked, two reference). Live browser and public RLS read verification pending; individual country source coverage remains incomplete. Next: migrate histories of recipes 1–4 to Supabase, then CMS editing.

- SQL 34 confirmed: reproducible migration docs/sql/034-migrate-recipe-history.sql; Baba 5/4/2, Tocăniță 6/8/6, Sarmale 10/17/8, Mămăligă 8/10/3 sections/countries/sources. With Olivier totals 35/49/25. Four recipe pages now use shared recipe-history.js and kitchen-data.js; static history sections and their translation scripts removed. Personal stories and recipe instructions remain existing HTML. JS syntax checked; live public RLS, navigation anchors and deployment verification pending. CMS editing remains next major task.

- Dynamic cooking timeline added for Olivier and Ardei, reads recipe_content durations, start/serve mode, upper cooking duration, graphical bars and total. Olivier phases cook in parallel, cool, dice/mix, chill; Ardei prep then cook. JS syntax checked; live QA pending. Phase order currently selected by slug, not yet CMS configurable.

- 2026-12-27: SQL 35 confirmed, Olivier personal story titles and bodies in DE/EN/RO in recipe_content (lengths 1211/1080/1115). Dynamic Olivier page renders independent personal story before cultural history. Editorial standard: personal memories and motivation remain separate from researched cultural history; may precede first cooking attempt. No changes to historical sections or publication status. JS syntax checked; live QA pending.

- 2026-12-27: COVOR BAR id 39 published and personally recommended, coming_soon=false, four original photos confirmed by SQL 40. SQL 39 official concept, address, website and Instagram confirmed. Personal experience includes creative cocktails, friendly advice and perceived preference for avoiding overcrowding. Videos pending; live gallery QA pending. Bonjour SQL 26 confirmed previously. Expected taste totals 39 entries and 25 recommendations.
- Public design system v1 added in fe4eb0a, shared loader 7facf99, legal page 0b8a27f. Georgia headings, system sans body, responsive sizes, central palette and spacing. Full page visual audit, legacy style cleanup and consistent recipe section ordering remain pending.

- 2026-12-27: SQL 41 confirmed by owner: 115 total entries, 115 published, 30 personally recommended. Migration docs/sql/041-guide-discoveries.sql (1b1a864) adds 76 candidates from Insider's Guide to Magical Moldova v1.4 (Feb 2026), with owner-assigned statuses: expected 5 recommended, 4 visited, 63 to discover, 4 unassessed. All new entries Coming Soon, no photos, descriptions or unverified links. Status breakdown not independently confirmed by returned aggregate. Lounges mapped to bar; selected secondary categories. Official links, venue identity/current operation, frontend filtering and performance QA pending.

- Taste page: dynamic counts derived from published Supabase rows and category assignments; total, personally discovered (visited OR tasted OR experienced), recommended, visited filter and category counts, filtered result count. Filter counts global, not faceted; no SQL schema change. JS syntax checked; live QA pending.

- SQL 42 read-only statistics confirmed: 115 tips, 28 visited, 12 tasted, 15 experienced, 39 personally discovered, 30 recommended, 67 to discover, 9 unassessed, 103 coming soon. Added live discovery status stacked bar (known/to_discover/unassessed) and legend. Next: moderated visitor place suggestions with optional public attribution and private contact, anti-spam, admin review; no automatic publication.

## Admincenter foundation — 2026-12-27
- SQL 43–44 confirmed: taste_suggestions admin-only RLS and authenticated security-definer submission RPC, per-user five/hour limit. Public collapsible multilingual form implemented (97ce789, af2ae25), visitor Turnstile session reused. End-to-end test, privacy notice, moderation and consent-based attribution pending.
- Admin shell 4fb96b5: 11 module navigation tiles with inline gold SVG line icons, responsive dark branded layout, dynamic Supabase dashboard metrics, DE/EN/RO labels. Existing login, recipe status, voting rounds, guestbook and recipe suggestion moderation retained. Inbox place suggestions and other new editors explicitly marked planned. No new SQL required for shell. Browser/authenticated QA pending.
- Next: taste suggestion inbox, atomic conversion/duplicate review, optional public attribution separate from private contact, taste editor, recipe/content/history editor, ingredients, media storage, roles and audit trail.

- Added admin link to shared public/PWA navigation, gold lock icon with diamond motif and separator; admin SVG tiles refined with green frames and folk diamond accents in burgundy/gold. Existing authentication unchanged. Live PWA navigation and cache refresh QA pending.

- Admin navigation update (cfac617): compact gold gear after the language flags replaces the public lock link. Admin tiles (fd1a1f3) use centered double-framed SVGs above labels, 2 columns below 640px, 3 from 640px and 4 from 1024px. German labels allow optional breaks at Kultur-geschichte and Änderungs-verlauf. Live PWA and authenticated visual checks pending.

- 15b6b1e: The public PWA admin shortcut after the language flags now uses a gold lock with a diamond keyhole in place of the gear. Position, translated accessible label and admin URL remain unchanged.

## Community inbox — 2026-12-27
- 5c4c630 merges guestbook, recipe feedback, recipe suggestions and place tips into a searchable DE/EN/RO inbox. Pending count on login/refresh/action. Existing guest replies and recipe conversion retained. Duplicate hints compare normalized names and slugs. Original submissions preserved.
- SQL 45 (docs/sql/045-admin-inbox.sql, 3d87853) installed 2026-12-27. Owner confirmed admin_inbox(text,text,text,jsonb) via to_regprocedure. Before installation, existing moderation remains available, place tips read-only if permitted. After installation, admin_inbox RPC uses is_admin, stores place decisions and archive flags separately in inbox_reviews. Archive/restore never changes visibility. Place approval alone does not publish. Conversion creates a linked unpublished place and category in one transaction. Contact email, attribution and visitor text stay in the inbox. Public credit and full place editor pending.
- QA: JS syntax and simulated inbox tests passed. Verify admin and non-admin permissions, mobile rendering, archive/restore and draft creation against Supabase before sign-off.

## Admin editors — 2026-12-27
- SQL 45 installation confirmed by owner. SQL 46 (docs/sql/046-admin-editors.sql, f8d63e0) installed 2026-12-27. Owner confirmed admin_editor46(text,text,jsonb,text) via to_regprocedure. Live check pending for active-only ingredient selection, save and reload. Editor UI e0edd8b uses admin_editor46, is_admin(), per-record version checks and transactional updates. Existing cooking/voting status controls remain under recipe status.
- Recipes: choose active ingredients from Warenkunde only. Search in DE/RO/EN/RU, never create a new ingredient by typing. Existing inactive references stay marked and may be retained. New or changed references checked against ingredients.active on save. Quantities/ranges, units, scaling, optional flags, notes, ordered steps, localized content and times. Shared components separate. New recipes remain inactive drafts until a recipe page exists. Static text on legacy HTML pages is independent of database edits.
- Warenkunde: names, availability and assignment of existing shopping sources. Taste: drafts, category selection, links, experience, recommendation flags, gallery image URLs and captions. No binary upload or new public page generation.
- Local tests used PGlite with representative tables and jsdom. Tested inactive ingredient rejection and preservation, rollback, stale versions, ordering and removal, permissions check, search and creation. Live schema constraints and authenticated mobile QA still pending.

- 302518f: Removed manual slug inputs in recipes, ingredients, taste and both inbox conversions. Generate from title or Romanian ingredient name at creation, normalize diacritics and append numeric suffixes for known collisions. Editors retry unique slug conflicts. Existing record slugs remain unchanged. No SQL changes. Tested locally with jsdom, PGlite and mock inbox.

## SQL 47 / photos and automatic recipe pages — 2026-12-27
- SQL 47 installed after 46. Owner confirmed admin_editor47(text,text,jsonb,text) and private_bucket=true. HTTP 200 confirmed for /admin/, /recipes/recipe.html and /editor-pages.js on hailamasa.md. Authenticated upload and visibility checks still pending. Admin d271a7e. Existing HTML pages retain their URLs. New published recipes use /recipes/recipe.html?dish=<slug> via editor-pages.js, with catalogue search, portions, checklist shopping and planner. Managed publication requires servings, ingredient and step. Recheck live recipe constraints, catalogue, private and public visibility and mobile language selection.
- Photo picker uploads a JPEG (long side up to 1920px, max 5 MiB) to private hlm-photos before saving. Save links the photo to a recipe cover, place image or gallery. Guest access depends on published records. Removing a reference or abandoning an upload leaves the object in private storage. No automatic purge. Existing external image links retain their source permissions.
- PGlite and jsdom tests on representative schema: draft/publish/withdraw, incomplete rejection, simulated upload and scaling, bilingual rendering. Supabase Storage API, actual RLS and iPhone camera/library still require live checks.

## Admin session continuity — 2026-12-27
- f83dd25: Store only the admin access/refresh tokens, expiry and panel in tab-scoped sessionStorage. Recheck is_admin on reload before showing admin. Renew before expiry on demand, coalesce concurrent refreshes and retry once on 401 for data, editor and photo requests. Explicit logout clears session immediately and requests local Supabase sign-out. No password persistence or form autosave. Closing the tab or iOS discarding the PWA session may require a new login. No SQL changes.
- jsdom with mocked auth: login/reload, panel selection, concurrent renewal, rotated credentials, 401 retry, revoked admin, expired refresh and logout during refresh passed. Real iPhone PWA and Supabase Auth QA pending.

## Media library — 2026-12-27
- Live admin HTML includes session restoration code. Device sign-in test pending.
- SQL 48 (ecf1f58) installed 2026-12-27. Owner confirmed admin_media48() and delete_policies=2. Live admin HTML includes photo-hub and admin_media48. Admin d2732b9 lists uploads in hlm-photos only, eight per page, with visibility, usage, search, preview and storage totals. Static GitHub images and external URLs are excluded.
- Reuse via photo field picker in recipes, places or gallery. Save the edited record to attach. Public use makes the same image accessible even if also used in drafts. Deletion via Storage API requires explicit confirmation per unused image. RLS checks recipe covers, taste images and media including drafts. No automatic deletion.
- Local PGlite and jsdom tests passed for draft protection, unused deletion, non-admin denial, filtering, picker preserving unsaved title, authentication and photo flow. Real storage and device checks pending.

## Culture editor — 2026-12-27
- SQL 49 (997fc76) installed 2026-12-27. Owner confirmed admin_history49(text,text,jsonb,text) and drafts_rls=true. Live assets verified for admin editor, language preview and public history integration. No seed data or existing history content changes on install.
- Admin def3e66: select recipe, DE/EN/RO sections, local dish comparisons with region names/flags, optional notes, source title/link/author/year, reorder, preview via shared renderer 2cf01c7. Save a private draft, discard it, or publish a complete revision. A single shared draft per recipe. Version checks reject stale saves. Publication updates history tables transactionally; recipe visibility and personal stories remain separate. Existing public policies apply.
- Public integration d2e474f on generated pages and recipes without existing history slots. Local tests: migration 034 records round-tripped unchanged (29 sections, 39 countries, 19 sources); draft isolation, stale revisions, source rollback, access denial, reordering, language preview, generated recipe rendering, auth, media and simulated upload. Authenticated iPhone QA and live publication pending.

## Community moderation and recommendation transfer — 2026-12-27
- SQL 50 (aacbfa9) installed 2026-12-27. Owner confirmed admin_community50(text,text,jsonb) and community_tips50(). Verified live HTML for the Community dashboard, place transfer and public tip display. Admin aab0e7b, public taste a0fe2c6.
- Community dashboard links to filtered inbox views for messages, feedback, recipes and places. Review pending replies, archive and approved items awaiting transfer. Voting results and totals are private to the admin panel. Localized date display, optional future deadline, round history and manual next-recipe selection. Existing test-mode gates for public guestbook, recipe feedback and dish submission remain unchanged.
- Create an unpublished place via SQL 45 or link a suggestion to an existing place. No overwrite of venue fields, ratings or personal recommendation. Unlink removes attribution, not the existing entry. Public details are optional: manually reviewed contact, editorial note, and display name only with live publish_name consent plus explicit admin choice. Archive does not change public visibility. Original recommendation and private email stay in moderation.
- PGlite and jsdom tests: new draft, duplicate prevention, link and unlink, consent refusal and withdrawal, private-email check, public projection, role restrictions, dashboard filters, replies and simulated vote counts. Production schema, authenticated mobile flow and real submissions pending.

## Media assignment — 2026-12-27
- Owner reported running SQL 51 (b131a5a) on 2026-12-27. Live admin HTML includes photo-target, photo-upload and admin_assign51. RPC response not independently verified. Admin b0514e7.
- In Media, select recipe cover, place cover or place gallery. Destination search is separate from uploaded file search. Oliver matches Olivier. Upload from device, copy a static recipe catalogue image into the private bucket or pick an existing upload. Confirm before saving, including public visibility and replacement warning. No changes to recipe or place publication status. A gallery addition is visible on a published place. No file deletion by assignment.
- PGlite/jsdom tests: empty library, target matching, catalogue match, simulated upload, recipe cover, gallery, place cover, stale writes, non-admin denial, media picker, auth. Live iPad/Supabase check pending.

## Statistics — 2026-12-27
- 187e276: Admin-only statistics use existing data and RPCs. No SQL changes. Filter 7/30/90 days or all by local calendar day of submission and voting round start. Rankings represent votes, received feedback and linked tips, not visitor traffic. Created-recipe trend only when recipes.created_at is available for every record. Current recipe and discovery counts ignore date filters. Cloudflare traffic link only, no analytics credentials in client.
- Local simulated stats tested with and without creation dates, overlapping discovery flags and logout. Auth, community and media regression tests passed. Live admin QA pending.

## Cloudflare integration — 2026-12-27
- Supabase Edge Function cloudflare-analytics (6f2613a) requires CLOUDFLARE_API_TOKEN (Account Analytics Read) and CLOUDFLARE_ACCOUNT_ID in project secrets. Deploy supabase/functions/cloudflare-analytics/index.ts via dashboard. Owner reported deployment. Live OPTIONS returned 204 for https://hailamasa.md and admin HTML references the endpoint. Owner screenshot confirms authenticated 7-day report on 2026-12-27. Daily page views reconcile with the total. Pages, countries, devices, browser and referrer panels are present. Longer periods remain unverified.
- Admin 954ba75 requests UTC page views, visits when supported and available path/country/device/browser/referrer dimensions. Periods 7/30/90 days, all-time selector uses 90 days for Cloudflare. Host fixed to hailamasa.md. On-demand queries with five-minute memory cache after checking is_admin. No historical warehouse or individual visitor identification. Local typecheck, mocked GraphQL/auth and UI tests passed.

## Team roles — 2026-12-27
- SQL 52 (29be2a5) installed 2026-12-27. Owner confirmed admin_team52, hlm_role52 and hlm_moderate52 signatures. Live admin HTML includes users52 and all three RPC references. Admin 83873f4 retains the existing is_admin allowlist and login. Admin-only Users lists the current administrator and delegated team members, not every Supabase identity. Add by confirmed account email, change one assigned role, suspend, reactivate or revoke; latest 20 role events shown. No account creation, email sending, password changes or deletion of auth users. Existing administrators retain full access independently of delegated roles.
- Author: read shared history and save drafts. Editor: also publish/discard history. Moderator: guestbook and recipe feedback approval, rejection and public replies. No additional admin access. Authorization checked on RPC calls. Existing anonymous/public features unchanged. Schema expects Supabase auth.users and existing guestbook and history tables.
- Local PGlite/jsdom tests: migration replay, admin-only management, self-protection, denied elevated roles, draft permissions, moderation, suspension/reactivation, revoke, event logging, role-specific UI, session restore, community and photo regressions. Role behavior with real accounts remains untested.

## Admin audit log — 2026-12-27
- SQL 053 (ff2ad34) installed after 052 on 2026-12-27. Owner confirmed admin_audit53(text,text,integer,bigint), 23 enabled triggers matching the 23 configured tables, and audit_rls=true. Live account testing remains pending.
- Admin UI c4b571b supports DE/EN/RO, module, account and rolling period filters, 30 entries per page, changed fields and publication/moderation decisions. Current email labels are resolved at read time. Anonymous submissions and changes without a JWT may lack an account. Existing role events stay in Users.
- RLS and revoked direct access protect hlm_audit53. Only is_admin() callers can read via the RPC. Row triggers on configured public tables capture new activity including editorial content, moderation, photo references and team changes. Same-transaction intermediate changes for matching keys are consolidated. No backfill, raw storage tracking or automatic restore. Snapshot version, transaction and target are retained. External URLs, contact fields, private draft bodies and message/reply text are omitted or marked as changed. Editorial text can contain personal data. Monitor growth and decide retention before long-term use.
- Verified locally with PGlite and jsdom including repeat migration, rollback, access denial, role changes, masked replies and URLs, photo filenames, filters, pagination, escaping, panel cleanup and session regression. Live check should include a harmless test edit followed by a manual revert and comparison of both events.

## Personal wines — 2026-12-28
- SQL 054 (cefc0f0) installed. Owner confirmed admin_editor54(text,text,jsonb,text), wine_guide54() and 25 active audit triggers on 2026-12-28.
- Admin 383752d2. Taste Moldova → + Wine opens an unpublished product draft marked tasted, with recommendation off. Use the existing description, experience and photo fields. Enter vintage, grapes and select one optional winery (place with winery category) and any number of places to buy or drink. Create missing places first. Same venue can serve both roles. Existing editor fallback until migration.
- Taste 62d725e. Public links in both directions for published entries. /taste/#wines filters published wine profiles marked both tasted and recommended. Other published wines remain in the main guide. SQL 054 itself adds no endorsements.
- Local SQL tests on representative tables with editor46 and simulated 47 pass-through, JS syntax and simulated public filtering/navigation passed. Real browser, authenticated save, visibility and iPad layout pending.
- SQL 055 (40f3a6e) confirmed on 2026-12-28. Bad Boys is linked to Carpe Diem – Casa Vinicolă Luca. Both unpublished. Vintage subsequently confirmed by bottle label, see SQL 059. Publish the winery separately for the public producer link.
- SQL 056 (927e905) confirmed by owner on 2026-12-28. Enigma 2012 (Merlot, Fetească Neagră), bottle 0267, is an unpublished draft linked to the published Château Cojușna winery. Original photo not yet attached.

- Owner reported running SQL 057 on 2026-12-28. Bad Boys producer remains Carpe Diem – Casa Vinicolă Luca. Carpe Diem Wine Shop & Bar is a separate purchase location, sold out on last owner check. Tiflis Center and DIVUS are sightings only. New places default to drafts. Result rows not supplied. Verify venue matches, visibility and the four links in the live editor. Tested migration replay and simulated public links locally.

## Restaurant favourites and tasting notes — 2026-12-28
- Apply docs/sql/058-dishes-tasting.sql after 057. Installation pending. Expected admin_editor58, favourites58 and two summaries for the seeded wine drafts. No publication changes. Sources https://www.carpediem.md/our-wines/bad-boys (2019, confirmed by owner's label) and https://cojusna.com/product/2012-enigma/ (2012). Label paraphrases with source vintage and original link, hide for mismatched vintages.
- Place editor now accepts multiple favourite dishes, recipe or custom menu name, DE/EN/RO notes, visit date, MDL price, uploaded photo and explicit wine pairings. Dishes share place visibility. Wine sightings do not imply pairings. Published recipes using kitchen-data.js and wines link back. New data tracked by changed field name only.
- PGlite test with representative schema and mocked 47 pass-through, Node syntax and simulated public navigation checks passed. Live editor, device layout, storage and production data still need verification.

- SQL 059 prepared for Bad Boys 2019 (owner photographs, 14.5% ABV, 750 ml). Producer blend and 20 months in French oak verified. Local replay passed. Production execution pending. Front and back photos remain private, not in GitHub or attached in Storage.

- SQL 060 pending after 055. Populate empty descriptions on the unpublished Casa Vinicolă Luca winery in DE/EN/RO. Sources are the Bad Boys 2019 back label and https://www.carpediem.md/about-us. Reuse the published winery text in a collapsible section on associated wines. No change to publication. Local SQL replay, preservation and simulated visibility tests passed.

- Owner reported completion after 060. SQL 061 pending. Public API inventory 2026-12-28: eleven winery places. 061 fills an independent winery_history61 JSON field on those public catalogue slugs with DE/EN/RO stories and sources, preserving descriptions, discovery flags, photos and publication. Replays preserve existing histories. The public casa-vinicola-luca and draft carpe-diem-casa-vinicola-luca remain separate. Check before publishing any duplicate. No private draft links exposed. Prior to publication of Bad Boys review its producer assignment. Local migration replay with eleven catalogue fixtures and simulated public rendering passed. Personal ranking under discussion, no ratings inferred.

## Personal wine ranking — 2026-12-28
- SQL 062 after 058. Installation pending. No ratings seeded. Use one entry per vintage. Admin → Taste → wine editor. Personal 1–5 vine scale, optional wine style, reasons, DE/EN/RO free text, value for money and independent favourite. Existing personal recommendations remain unchanged. No food-pairing panel on wines. Recipe and place associations preserved.
- Only rated, published, tasted wines enter the top ten. Equal scores share a rank, sorted alphabetically within ties, max ten displayed. Favourites require a separate explicit mark. Local PGlite and simulated DOM checks passed for scores, invalid values, stale versions, clearing, visibility, favourite independence and type filtering. Real device and authenticated production tests pending.

## Moldova’s Wine World — 2026-12-28
- /wine/ in shared navigation. Public views for tasted wines, personal ranking, favourites, wineries, three regions, grape varieties, buying and drinking. If no tasted wine is public, start with wineries. Sightings do not confirm service. Existing place pages provide the full details. Reference material https://wineofmoldova.com/en/visit-moldovan-wine-regions/ and https://wineofmoldova.com/en/local-grape-varieties-in-moldova/.
- Initially closed “Probier mal den Wein …” in Community and Wine World. Uses existing authenticated visitor flow, Turnstile and submit_taste_suggestion with wine category and [Wine] marker. No SQL migration. Only name of wine required. Optional author remains private. Filter Wine tips in Inbox. Draft button prefills wine name only. Check duplicates and enter producer, vintage and locations manually. Saving the draft, reviewing the suggestion and publishing are separate. No automatic tasting, endorsement or credit.
- Admin tile uses the shared editor and lists wine profiles only (SQL 058); ratings use 062. Tested jsdom with public data, fixture wine, mocked submission and inbox-to-draft. No real visitor post, admin save or mobile device test.
- GitHub Pages run 568 deployed successfully. Live /wine/ and all five changed assets verified byte-for-byte on 2026-12-28. Public read returned 11 winery entries and zero wine profiles at check time.


## Wine publication — 2026-12-28
- Apply docs/sql/063-publish-wines.sql in Supabase after 054–058 and 062. Includes 059 corrections. Only Bad Boys 2019 and Enigma 2012 are targeted. The script checks public producer notes and returns both publication flags. Confirm in /wine/ after execution.
- Casa Vinicolă Luca is the canonical producer. Carpe Diem is the shop (sold out at last check). DIVUS and TIFLIS – Centru are sightings. The duplicate winery stays private. Château Cojușna remains linked to Enigma. Ratings are left untouched.
- Three approved public photos in /wine/images/ verified byte-for-byte on the live site. Two covers and one Bad Boys back label for the gallery. SQL tested twice in a local PostgreSQL fixture. Production execution pending.

## Shared menu and wine ranking — 2026-12-28
- Shared community-read.js navigation groups home, cooking (recipes, ingredients, planner), exploration (Taste Moldova, wines) and community/about. Language flags and the admin lock stay on the same row. The menu collapses when the translated links exceed the available width. Test after changes to labels, fonts and navigation controls.
- Wine World /wine/#top and the expandable Taste top ten share a table with medals, accessible grape scores and wine links. Scores from wine_guide62 were 5 for Enigma 2012 and 4 for Bad Boys 2019. No new SQL. Local Chromium tests covered both pages in DE, EN and RO at 320–1536 px. Physical iPad testing pending.

## Wine editors — 2026-12-28
- Apply docs/sql/068-wine-team.sql after 062 with 045, 050, 052, 053, 058, 061 and the private hlm-photos bucket. Check reviews_rls=true and anonymous_edit=false. No account or role is added automatically. Admin → Users → confirmed account → Wine editor → save public name (unique, 2–40 characters). The alias is public on all that account's ratings. Clearing the name or suspending the role hides those ratings. Re-enabling may make them visible again.
- Wine editors use wine_editor68. They edit and publish wines and winery profiles, upload their own JPEG covers, add winery history and sourced tasting summaries, link public venues and process [Wine] submissions without submitter contact details. Mixed restaurant and bar profiles, personal endorsements, unpublishing, deletion and the general media library are outside this role. Drafts with personal content or published gallery media require admin release. Existing admins retain their normal editor.
- Public wine_guide62 adds reviews with display names, no account identifiers. The personal ranking and favourites still use ratings62 only. All wines includes team entries. Own ratings are tied to the current account and vintage. Removing a score clears only that editor's rating. In the wine editor use a new record for another rated vintage.
- Tested in local PostgreSQL fixtures with two editors, denial of unrelated access, stale updates, separate ratings, role suspension, new winery, wine, tip and photo attachment. Chromium checked admin navigation, rating submission and both public views against fixtures. Production role login, actual storage upload and SQL application pending.

## Bring! — 2026-12-28
- Six published static recipe pages embed a Recipe JSON-LD snapshot in German. Bring! reads the HTML without running the site's scripts. The menu planner offers one import per supported dish. Optional ingredients from the recipe are included. Added sides, checklist state, local notes and shopping locations are excluded.
- Automatic publishing is configured in .github/workflows/bring.yml. See the sync notes below.
- The link uses https://api.getbring.com/rest/bringrecipes/deeplink with the canonical URL, source=web, baseQuantity and requestedQuantity. No external widget is loaded on page view. Documentation https://sites.google.com/getbring.com/bring-import-dev-guide/web-to-app-integration and https://www.getbring.com/en/integration-check
- Bring! accepted all six live URLs (72 ingredient lines). Its parser scaled just the lower end of quantity ranges, so the import uses the upper shopping amount for sugar and stock. Recipe pages retain ranges. Tested eight portions and language changes in Chromium. Final handoff inside an installed app requires a device test.

## Bring! automatic sync — 2026-12-28
- Main branch workflow "Bring recipe sync" checks at minutes 07, 22, 37, 52 UTC and can also be started in GitHub Actions. Scheduling and Pages publication can be delayed. No GitHub token in the PWA or in Supabase. Main must allow the Actions token to commit and request a Pages build. If the scheduled workflow is disabled after repository inactivity, re-enable it in GitHub Actions.
- scripts/bring-sync.mjs runs isolated fixtures, then the publisher reads two matching public snapshots with pagination. A failed read aborts before publication. Changes only are committed and deployed using the Pages builds API. Manual diagnostics from the repository root with Node 22+ use node scripts/bring-test.mjs and node scripts/bring.mjs.
- Keep the six existing recipe URLs including tocanita.html. Active published editor recipes receive static shopping pages under recipes/bring/ with links back to recipe.html?dish=... . Removing publication removes the export and the button on sync, while the independent hand-written original pages remain. Only public recipes with a serving count and ingredients are exported. No pre-existing shopping lists on user devices are modified.
- Recipes and Ingredients show current vs pending Bring! catalog data in the admin editor using public read access. This check compares the served catalog with current source data. It does not check the installed app. Workflow run 52251590091 wrote cec418d and Pages run 52251634337 successfully published the six-recipe catalog. Test data covered updates, removing publication and new editor pages.


### Einkaufsliste und Listonic (71)

Rezeptseiten und Menüplaner verwenden die skalierten Zutaten aus kitchen-data.js. Gleiche Zutaten mit gleicher Einheit werden addiert. Der Menüplaner berücksichtigt gewählte Beilagen und die Option für optionale Zutaten. Bei Spannen gilt die Obergrenze. Die Einkaufssprache DE, RO, EN oder RU wird lokal gespeichert. Fehlende Übersetzungen fallen zunächst auf Englisch zurück. Auf den vier älteren Seiten setzt der Export geladene Rezeptdaten voraus.

Erst der ausdrückliche Versand lädt das externe Listonic-SDK von embed.listonic.com. Es übermittelt die Liste und aktuelle Seitenadresse zur Linkerstellung. Anschließend den erzeugten Button öffnen. Kopieren und Systemfreigabe (falls vorhanden) funktionieren unabhängig davon. Bring! bleibt unverändert. Kein SQL.

### Zweisprachige Einkaufslisten (72)

Deutsch / Română ist voreingestellt. Deutsch / Русский ist die zweite Option. Die Auswahl gilt für Kopieren, Teilen, Listonic und Bring! und wird lokal gespeichert. Die bisherigen deutschen Rezeptdaten bleiben erhalten. Die Synchronisation erzeugt zwei zusätzliche öffentliche noindex-Importseiten pro Rezept unter recipes/bring/de--{ro,ru}--{slug}.html. Bring! importiert einzelne Rezepte. Listonic übernimmt auch das kombinierte Menü. Die goldenen Symbole basieren auf dem Bring!-Logo von getbring.com und dem Listonic-Button-SDK.

### Apple Erinnerungen (73)

Rezept und Menüplaner übergeben die zweisprachigen Zutaten als reinen Text an den lokalen Kurzbefehl „Hai la masă!“ über shortcuts://run-shortcut oder das Teilen-Menü. Jede aggregierte Position belegt genau eine Zeile, inklusive Menge. Umbrüche in Namen werden durch Leerzeichen ersetzt. Der Import startet nur durch eine Nutzeraktion.

Einmal auf dem Apple-Gerät die Liste und den Kurzbefehl „Hai la masă!“ anlegen. Kurzbefehleingabe als Text nach Zeilen teilen, mit jedem Element wiederholen und in der Schleife eine neue Erinnerung mit dem jeweiligen Element als Titel zur Liste hinzufügen. Ein zweiter Import kann Duplikate erzeugen. Die Website kann die Ausführung auf dem Gerät nicht bestätigen.

### Gemeinsame Einkaufsliste (75)

Der Menüplaner speichert eine gemeinsame Liste einschließlich Portionen, ausgewählten Beilagen, optionalen Zutaten und Häkchen im lokalen Browserspeicher unter hlm-basket-v1. Ersetzen und Leeren erfordern eine Bestätigung. Beim Öffnen des Menüplaners wird die gespeicherte Auswahl wiederhergestellt. Das Speichern ist geräte- und browsergebunden, ohne Cloud-Synchronisierung. Die Einkaufsliste unter /shopping/index.html ist nach erfolgreichem Caching offline nutzbar. Änderungen am Menü benötigen die aktuellen Rezeptdaten. Die Navigation zählt die offenen Positionen. Listonic, Apple Kurzbefehle, Kopieren und Teilen erhalten nur offene Positionen. Bring! verwendet die vollständigen öffentlichen Einzelrezepte einschließlich optionaler und abgehakter Zutaten, ohne extra gewählte Beilagen. Kein SQL.

### Gemeinsamer Kochzeitplan (76)

Der Menüplaner erstellt vor dem Einkauf einen lokalen Zeitplan ab Serviertag und Uhrzeit. Der Link /menu/?pair=olivier-ardei startet mit Salată Olivier und Ardei umpluți, standardmäßig vier Portionen oder die zuletzt eingestellte Gästezahl. Er überschreibt keine gespeicherte Einkaufsliste. Über „Portionen angleichen“ werden alle ausgewählten Gerichte und Beilagen angepasst.

Die Planung nutzt einen Ofen und eine Person für aktive Arbeit. Passive Phasen können parallel laufen. Kollisionen verschieben eine Rezeptfolge als Ganzes nach vorn und lösen einen Hinweis aus. Keine automatische Warmhalteplanung oder Prüfung der Herdkapazität. Die oberen Garzeiten und die Abfolge für Olivier kommen aus den Rezeptdaten. Vier ältere Rezepte verwenden die Werte aus recipes/cooking-timeline.js. Die Ofenruhe von Babă Neagră zählt als Belegung. Vortag ist für das Dessert voreingestellt und für Olivier wählbar. Fehlende Zeiten können als Handarbeit eingetragen werden. Die Vorbereitung pro Portionszahl, Vorheizdauer und Zielzeit werden lokal gespeichert. Timer starten manuell und zeigen die Restzeit anhand eines lokalen Endzeitpunkts an. Keine Hintergrundbenachrichtigung. Keine SQL-Änderung.

### Hai să gătim! (77)

recipes/cook.js stellt einen mobilen Kochmodus für Einzelrezepte und den Zeitplan bereit. Immer sichtbar sind aktuelles Gericht, Portionen, Schritt und Fortschritt. Der nächste Rezeptwechsel wird vorab angekündigt und im Zielschritt hervorgehoben. Der Wechsel erfolgt erst mit Weiter, die Zeit allein schaltet die Ansicht nicht um. Der Fortschritt wird lokal pro Rezept bzw. Zeitplan gespeichert. Der letzte Schritt setzt ihn bei Abschluss zurück.

Die vier statischen Rezepte verwenden die Übersetzungen der Rezeptseiten als Kopie in cook.js. Bei Änderungen der Arbeitsschritte auch die Zuordnung der Zutaten nach Slug und der Schritte zu den Phasen aktualisieren. Die beiden neueren Rezepte laden die Schritte aus recipe_steps. Bei unbekannter Zuordnung ist die gesamte Zutatenliste verfügbar. Die Zeitanteile innerhalb der aktiven Vorbereitungsphasen sind Schätzungen (≈). Schritte ohne belegte Dauer haben eine freie Timer-Eingabe. Timer im Dialog sind lokal gespeichert und unabhängig von den Timern des Menüplaners, ohne Hintergrundbenachrichtigungen. Bildschirm-Wachhaltesperre wird bei Unterstützung angefordert und beim Schließen freigegeben. Keine SQL-Änderung.

### Live-Zeitplanung und gemeinsame Exportansicht (78)

Im Menü-Kochmodus zeigt die Kopfzeile die Servierprognose. Live startet ausdrücklich über „Live starten · Zeit & Pause“. Die aktuelle Uhrzeit wird minutengenau berücksichtigt. Die Prognose berücksichtigt Reihenfolge, Phasen desselben Gerichts, aktive Arbeit, Ofenbelegung und vorhandene Zeitreserven. Die Reihenfolge der Anzeigen bleibt erhalten. Grün bedeutet im Plan, Gelb bis einschließlich zehn Minuten Verzögerung, Rot darüber. Zuschläge von fünf oder zehn Minuten sind auch ohne Live-Modus möglich. Minus reduziert nur manuell oder durch Verzögerung zusätzliche Zeit. Originalplan setzt die Anpassungen zurück. Pausieren sperrt die Schrittfolge, gestartete Küchentimer laufen weiter. Der Kochmodus speichert die Anpassungen lokal. Der ursprüngliche Menüplan bleibt als Referenz bestehen.

Die Vorschau nennt nächstes Gericht, Anleitung und zugeordnete Zutaten. Im Menüplaner befinden sich die Bring!-Einzelimporte unter einer aufklappbaren Schaltfläche bei Listonic und Apple Erinnerungen. Kein SQL.

### Kochen zu zweit und tatsächliche Vorbereitungszeit (79)

Im Menüplaner öffnet „Zu zweit kochen“ zwei farblich getrennte Aufgabenbereiche. Auf einem Gerät funktioniert die Ansicht ohne Kopplung. Die Verteilung berücksichtigt aktive Arbeit je Rezept, bei einem einzelnen Gericht wechseln die Rollen. Unbegonnene Schritte können übergeben werden. Für Arbeitsschritte wird die Zeit zwischen Start und Abschluss berücksichtigt. Gar-, Kühl- und Ruhephasen werden separat behandelt. Die Prognose ist eine Schätzung, Zeiten manuell gesetzter Zusatztimer ändern sie nicht.

Im Einzel-Kochmodus eines Menüs misst „Schritt erledigt“ die Dauer seit dem Aufruf des Handarbeitsschritts. Die Reserve kann nachfolgende Handarbeit desselben Rezepts vorziehen. Geplante Garzeiten werden nicht gekürzt. Einzelne Rezeptseiten ohne Termin haben keine Servierprognose.

Der Host speichert den Teamstand lokal. Erst beim Erzeugen des QR-Codes werden die Namen, Zutaten, Schritte und der Fortschritt per Supabase Realtime Broadcast über einen zufälligen Kanal geteilt. Wer den Einladungslink besitzt, kann mitwirken. Keine Kontobindung. Keine SQL-Migration. Der Host muss geöffnet und online bleiben. „Teilen beenden“ beendet den Broadcast. Das zweite Gerät verwendet menu/team.html mit dem Kanalschlüssel im Fragment. QR-Erzeugung lokal mit qrcode-generator 1.4.4 (MIT, Lizenz in menu/qr.js). Keine Hintergrundalarme.

### Teammodus für ein Gericht (80)

Auf Rezeptseiten startet „Zu zweit kochen“ direkt mit der gewählten Portionszahl. Für die sechs bekannten Gerichte beschreibt teamForDish in recipes/cook.js die parallelen Aufgaben und Übergaben. Die Teamschritte sind Richtwerte. Bei Änderungen der Rezeptschritte müssen auch die Zuordnung und ergänzenden Anweisungen überprüft werden. Weitere redaktionelle Rezepte erhalten eine sequenzielle Aufteilung, sofern noch keine eigene Zuordnung existiert. Eine Runde wird lokal je Gericht, Portionszahl und Sprache fortgesetzt. „Neu beginnen“ löscht den Teamstand und setzt die Startzeit neu.

Der Menüplaner verwendet bei einem einzigen bekannten Gericht dieselben parallelen Aufgaben mit der gewählten Servierzeit. Bei mehreren Gerichten bleibt die bisherige Aufteilung bestehen. Wartezeiten werden zwischen den Phasen berücksichtigt. Die QR-Datei und die zweite Ansicht werden relativ zu menu/team.js aufgelöst. Keine SQL-Änderung.


## 81 · Sprachsteuerung und Dinner in der PWA

[Anleitung, Freischaltung und Test](KOCHMODUS-81.md) · [SQL für Einladungen](sql/081-dinner.sql)

Die Spracheingabe ist optional und funktioniert unabhängig von der Dinner-Datenbank. Sie verwendet die bestehenden Bedienelemente in Rezept, Menü und Team. Der Menüplaner erstellt persönliche Gastlinks und übernimmt auf Wunsch die Anzahl der Zusagen plus Gastgeber.


## 82 · Teamsprachen pro Gerät

Im Teammodus wählt jedes Gerät Deutsch, Englisch oder Rumänisch. Die Auswahl bleibt lokal unter hlm-team-language. Aufgaben, Zeiten und Fortschritt bleiben gemeinsam. Die Übersetzungen kommen mit dem Sitzungsstand, gespeicherte Aufgaben erhalten sie beim Wiederöffnen. Keine SQL-Änderung. [Anleitung](KOCHMODUS-81.md#teamsprachen-ab-version-82)


## 83 · Jurnalul meu culinar

[Kochtagebuch und Testablauf](KOCHMODUS-81.md#kochtagebuch-ab-version-83). Eigene Einträge und komprimierte Fotos in IndexedDB. Keine SQL-Änderung und kein Upload der Einträge. Rezepte, Planer und Team laden recipes/journal.js.


## 84 · Funktionsübersicht

Der gemeinsame Footer in community-read.js verlinkt [die Übersicht](../features/index.html) vor dem Impressum. Die Seite erklärt die Funktionen in DE, EN und RO und verlinkt die jeweiligen Bereiche. Sie öffnet das lokale Tagebuch direkt. App Store, TestFlight und lokale Geräteverbindungen sind keine veröffentlichten Funktionen dieser PWA.


## 85 · Gerichte und Einträge teilen

In der Rezeptübersicht auf ↗ tippen oder beim Kochmodus, im Tagebuch, in der Weinwelt und bei „Moldau genießen“ auf **Teilen**. Die Vorschau zeigt den öffentlichen Link und eine lokal erzeugte JPEG-Karte (1080 × 1350). Der QR-Code führt zum öffentlichen Ziel. Bei nicht ladbarem Bild bleibt die Textkarte verfügbar.

- WhatsApp öffnet den Nachrichtentext mit Titel, optionaler neuer Bildunterschrift und Link. Facebook bekommt über die Linkfreigabe nur die öffentliche URL. Die Plattform bestimmt die Linkvorschau.
- Für Instagram und andere Apps **Bild teilen** wählen und die Ziel-App im Systemmenü auswählen. Falls die App dort fehlt, das Bild speichern und in der App auswählen. **Text & Link kopieren** übernimmt die Bildunterschrift getrennt.
- Bei einem Menü im Tagebuch zuerst das Gericht wählen. Fotos sind standardmäßig abgewählt. Die Fotovorschau ist zugeschnitten. Das Original bleibt unverändert. Namen, persönliche Bewertungen, Notizen, Zeiten, Wein und Sitzungslinks werden nicht automatisch übernommen. Vor dem Senden Bild und neuen Text prüfen.
- share.js lädt den vorhandenen QR-Generator bei Bedarf. Keine externen Social-Media-SDKs, keine SQL-Änderung und keine automatische Veröffentlichung. Ziel-Apps werden erst über die jeweilige Benutzeraktion aufgerufen.

Test auf einem Smartphone mit installierten Apps: Rezept teilen, WhatsApp-Text und Facebook-Ziel kontrollieren, Bild in Instagram öffnen, einen Entwurf ohne Versand abbrechen. Im Tagebuch ein Bild wählen, wieder abwählen und die Vorschau kontrollieren.


## 86 · Teilen direkt unter dem Rezepttitel

„Teilen“ mit fünf goldenen Logos öffnet die Vorschau. Die Rezeptübersicht zeigt ebenfalls eine beschriftete Schaltfläche. Die gleiche Auswahl steht bei Weinen, Orten und gespeicherten Tagebucheinträgen zur Verfügung.

- Instagram öffnet das Systemmenü zur Bildfreigabe. Bei fehlender Unterstützung die Karte speichern und selbst in Instagram auswählen.
- Facebook erhält den öffentlichen Link. WhatsApp, Viber und Telegram erhalten den Text mit dem öffentlichen Link. Viber benötigt die installierte App. Als Alternative steht das Kopieren bereit.
- Die goldenen SVG-Pfade stammen aus [Font Awesome Free 6.7.2](https://github.com/FortAwesome/Font-Awesome/tree/6.7.2/svgs/brands), © 2024 Fonticons, Inc., [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Die Icons sind lokal eingebettet und in Gold eingefärbt.


## 87 · Rezeptübersicht

Ardei umpluți und Salată Olivier stehen an erster und zweiter Stelle. Die ersten beiden Illustrationen laden sofort. Die PWA lädt die Übersicht und diese Bilder bei der Installation des Service Workers in den bestehenden Cache. Bei Bildfehlern versucht der Katalog die unversionierte Datei, dann das allgemeine Ersatzbild. Suche auch nach Oliver, Olivier, gefüllte Paprika oder ardei umpluti. Direktlinks verwenden #ardei-umpluti und #salata-olivier.

## 88 · Masa mea – Mein Tisch

Über die Navigation öffnet sich /masa-mea/index.html in DE, EN oder RO. Der Stern in der Rezeptliste und im Rezept, in der Weinwelt und bei den Genusseinträgen speichert oder entfernt einen Favoriten. Die persönliche Auswahl hat keinen Einfluss auf das öffentliche Weinranking.

favourites.js legt pro Favorit einen localStorage-Eintrag mit Präfix hlm-star88: an. Für Weinwelt und Genuss gilt derselbe Eintragsschlüssel je Slug. Die Filter trennen Rezepte, Weine und Orte. Die Übersicht verwendet die bestehenden Einstellungen für Portionen, Einkaufssprache und Teamkochen. Ohne Anmeldung, keine geräteübergreifende Synchronisierung, keine SQL-Migration. Löschen der Websitedaten entfernt die lokale Auswahl.

Testablauf auf dem Smartphone: Rezept markieren, Detailseite öffnen, Wein in beiden Ansichten prüfen, Ort hinzufügen. Unter Masa mea filtern, Sprache wechseln, Stern entfernen, Einstellungen ändern, neu laden und Portionszahl im Menüplaner kontrollieren.

## 89 · Freiwilliges Konto für Masa mea

1. Im Supabase SQL Editor docs/sql/089-masa-mea.sql ausführen. Erwartet werden masa_ready89(), stars_rls true und public_read false. Vorher findet kein Mailversand statt.
2. Unter Authentication → URL Configuration die genaue Redirect URL https://hailamasa.md/masa-mea/index.html zulassen. Bestehende URLs und Site URL beibehalten. E-Mail-Anmeldung, Registrierung und Turnstile prüfen. Für externe Empfänger einen funktionierenden SMTP-Versand sicherstellen.
3. Für die installierte PWA in beiden Vorlagen „Magic link or OTP“ und „Confirm sign up“ zusätzlich zum vorhandenen Bestätigungslink den Absatz <p>Hai la masă! · Code / Cod: <strong>{{ .Token }}</strong></p> einfügen. Link oder Code einmalig nutzen. Link im selben Browser anfordern und öffnen. Bei getrennten Browsern den Code in der anfordernden App eingeben.
4. Mit eigener Testadresse in zwei Browsern anmelden. Jeweils einen lokalen Stern mitbringen. Nach Abgleich beide prüfen, einen abwählen, im zweiten Browser abgleichen. Abmelden und prüfen, dass keine Kontosterne in die Gastansicht gelangen. Admin- und Besuchersitzungen bleiben separat.

Nur Favoriten werden synchronisiert. Die Gaststerne werden bei erfolgreicher Anmeldung pro Eintrag in den Kontobereich verschoben. Ausstehende lokale Änderungen werden bei Rückkehr, Verbindungsaufbau oder manuellem Abgleich erneut gesendet. Pro Eintrag gilt die letzte erfolgreiche Änderung. Lokale Einstellungen, Kochtagebuch, Dinner und öffentliche Weinbewertung sind unabhängig. Apple ist noch nicht angebunden.

Technik: auth-sdk.js aus @supabase/auth-js 2.121.0 mit esbuild 0.28.2, Einstieg import {AuthClient} from "@supabase/auth-js"; window.MasaAuthClient=AuthClient; Optionen --bundle --platform=browser --minify. Lizenztexte neben dem Bundle. PKCE und separater storageKey masa-session89. Anfragen mit Rückgabecode aus dem Service-Worker-Cache ausgeschlossen. Private Tabelle mit RLS, kein Service-Schlüssel im Frontend.

## 90 · E-Mail-Vorlagen für Masa mea

Unter https://hailamasa.md/docs/email/index.html die Vorlage „Confirm sign up“ oder „Magic link or OTP“ auswählen. Betreff und HTML getrennt in die entsprechende Supabase-Vorlage übernehmen. Die Vorschau zeigt einen Beispielcode und inaktive Links. Der Kopierbutton verwendet die Originalvorlagen in docs/email/*.html.txt mit {{ .ConfirmationURL }} und {{ .Token }}. Die Vorlagen enthalten alle drei Sprachen. Nur die erste Mail enthält die Kurzbiografie. Die goldene Traube stammt aus der Wein-Navigation. Das App-Icon und die Traube werden per HTTPS geladen. Der Code bleibt auch bei blockierten Bildern lesbar.

Versand über Resend laut Betreiber eingerichtet. Vorlagen direkt in Supabase speichern und separat mit einer neuen und einer bestehenden Adresse prüfen. Für die installierte PWA den Code verwenden. Ein Versandtest ist noch ausständig.

## 91 · Rezeptkacheln und privates Kochtagebuch

Rezeptliste mit vollflächigem Link, normalem Titel und getrennten Symbolen für Favorit und Teilen in einer festen unteren Zeile. Die Suche und die Beschriftung für Screenreader nutzen den Titel.

Einrichtung über docs/sql/091-masa-private.sql. Erwartet werden private_rls=true, public_read=false, policies=1. SQL 089 bleibt unverändert. Ohne Migration können Kontoänderungen nur lokal vorgemerkt werden. Den erfolgreichen Abgleich unter Masa mea kontrollieren.

Das Profil speichert Anzeigename, kleines Profilbild und Sprache. Die private Tabelle speichert pro Nutzer eine Profilzeile und je Kochvorgang eine Zeile mit Notizen und bis zu drei komprimierten Bildern. Keine öffentlichen Foto-URLs. Bis zu 8,5 MB Bilddaten je Eintrag vor Kodierung. IndexedDB trennt Gast und Konten. Im Profil können Gastdaten mit Bestätigung kopiert werden. Bestehende IDs werden übersprungen. Die Gastkopie bleibt erhalten. Manuelle Abmeldung entfernt den lokalen Kontocache. Bei ausstehenden Änderungen erfolgt eine Warnung. Keine Übertragung an Kochpartner.

Der Abgleich erfolgt beim Öffnen, bei Änderungen, erneuter Verbindung, Rückkehr zur Seite und über „Jetzt abgleichen“. Ein Revisionsvergleich vermeidet erneutes Laden unveränderter Bilder. Bei gleichzeitiger Bearbeitung desselben Eintrags gilt die zuletzt übermittelte Änderung. Offline-Löschungen werden vorgemerkt. Test mit zwei Browserprofilen, jeweils derselben Anmeldung und einem Gastprofil durchführen.

## 92 · Meine Weinbewertungen

In der Weinwelt und bei den entsprechenden Genusseinträgen öffnet „Wein bewerten“ dieselbe persönliche Verkostung. Pflichtfeld sind ein bis fünf Trauben. Geschmack, Preis-Leistung einschließlich Geschenk, Wiedertrinken und persönliche Notiz sind freiwillig. Unter Masa mea absteigend nach Trauben, gleiche Wertung bedeutet gleicher Platz. Ein Klick auf den Titel führt zum öffentlichen Weineintrag. Der Stern bleibt unabhängig von der Bewertung.

Technik: Eigener Eintrag pro Wein-ID im privaten Tagebuch mit Schlüssel journal:wine92-<ID>. Kein zusätzliches SQL nach 091. Gastdaten bleiben bis zur expliziten Kopie im Browser. Bei Anmeldung synchronisiert die PWA neue Bewertungen im geschützten Kontobereich. Kein Zugriff aus der öffentlichen Rangliste, den Kochkarten und dem Teilen-Dialog. Bei gemeinsam genutzten Geräten nach Abgleich abmelden. Gastdaten bleiben erhalten.

## 93 · Kontenübersicht und freiwilliges Passwort

Im SQL Editor docs/sql/093-admin-directory.sql nach 052 und 091 installieren. Das Ergebnis nennt admin_directory93(text,integer) und anonymous_access=false. Die Funktion prüft public.is_admin() bei jeder Anfrage, liest bis zu 20 registrierte Konten und liefert die Gesamtanzahl für die E-Mail-Suche. Anonyme und gelöschte Konten fehlen. Teamrolle bezeichnet nur delegierte Rollen aus hlm_team52. Die eigene Adminrolle wird gesondert angezeigt. Ein Strich bedeutet keine erfasste Teamrolle oder fehlende Angabe. Die Admin-Allowlist bleibt unabhängig. Die Auswahl im Verzeichnis befüllt nur das E-Mail-Feld. Erst die bestätigte Rollenvergabe ändert Rechte.

Unter Masa mea zuerst per E-Mail bestätigen. Danach das Profil öffnen und optional ein Passwort mit mindestens 8 Zeichen setzen. Die Oberfläche fordert nach fünf Minuten oder nach Passwortanmeldung erneut eine E-Mail-Bestätigung vor Änderungen an. Supabase Auth entscheidet serverseitig über Passwortrichtlinien. Keine Passwortfelder in Profil oder Verzeichnis. Ein gemeinsames Supabase-Konto hat ein Passwort auch bei Team- oder Adminzugang mit derselben Adresse. Teamrechte werden separat geprüft. Bei vergessenem Passwort den bisherigen Mailweg verwenden. Für die Produktivprüfung ein gewöhnliches Testkonto verwenden, das Passwort setzen, abmelden, per Passwort anmelden und den E-Mail-Zugang erneut prüfen.


## 095 · Meine Dinner

Masa mea → Meine Dinner → Einladungen & Antworten. Im Menüplaner „Gäste einladen“ wählen. Gäste antworten über ihren eigenen privaten Link ohne Anmeldung. Eingeloggte Gäste können Links merken und sehen Einladungen an ihre bestätigte Adresse. „Verschickt“ zählt eigene Dinner inklusive noch ungeteilter Links. Die Ansicht aktualisiert sich alle 30 Sekunden, solange die Seite sichtbar ist. Nach 14 Tagen endet der Zugriff, die nächste Gastgeberabfrage bereinigt die Daten.

Im bisherigen Browser mit dem gewünschten Konto anmelden und „Frühere Dinner übernehmen“ bestätigen. Der einmalige Übernahmecode für die anonyme Sitzung gilt zwei Minuten. Die bestehenden Links bleiben gültig. Ein erneuerter Link verwirft die alte Zuordnung und Antwort.

In Supabase Vault HLM_DINNER_RESEND_KEY mit einem auf hailamasa.md beschränkten Resend-Versandschlüssel anlegen und docs/sql/095-dinner.sql im SQL Editor ausführen. Enthält 081. Erwartet dinner_account95(text,uuid,text), false, true. Ohne Schlüssel bleiben Links nutzbar. Absender noreply@hailamasa.md. Pro Konto höchstens 30 Einladungsmails in 24 Stunden, pro Platz zwei Minuten Abstand. Status „angenommen“ bestätigt nur die API-Annahme. Antwortmeldungen sind optional, höchstens eine pro Platz in zwei Minuten. Mailfehler blockieren keine Antworten. Kein Schlüssel im Client. Keine Freitexte, Allergien oder Gastnamen in den E-Mails.

Live-Test nach Einrichtung mit zwei eigenen Testkonten durchführen. Versand, Eingang, Zu- und Absage, Benachrichtigung, Linkwechsel, Kontowechsel und Löschen prüfen. Lokale Tests mit simuliertem Mailversand ersetzen diesen Test nicht.


## 096 · Einladungswein und freiwillige Profilfotos

Im Menüplaner ein Dinner vorbereiten. Die Einladung lädt veröffentlichte Weine über wine_guide62 mit Rückfall auf wine_guide54. Der gewählte Titel mit Jahrgang wird wie eine freie Weinangabe in der Einladung gespeichert. Ohne Auswahl ist das Weinfeld frei. Ein persönlicher Link je Gast. WhatsApp bekommt den Link erst nach Bestätigung, die Person wählt den Empfänger und sendet selbst. Teilen und Kopieren funktionieren unabhängig vom Mailversand. SQL 095 liest HLM_DINNER_RESEND_KEY ausschließlich aus Supabase Vault.

Nach 050 und 091 docs/sql/096-community-photos.sql ausführen. Erwartet guestbook96, tips96 und public_read=false. Die Fotofreigabe in Masa mea ist zunächst aus. Speichern und synchronisieren. Für jeden namentlichen Beitrag im Gästebuch, bei Rezeptfeedback oder Ortstipps separat zustimmen. Nur Beiträge mit authentifiziertem Absender und expliziter Fotoanforderung erhalten eine Zuordnung. Gastbeiträge und alte Einträge bleiben unverändert. Bei Ortstipps sind zusätzlich die Namensfreigabe und die redaktionelle Nennung nötig. Weintipps ohne öffentliche Namensnennung bleiben privat. Die Redaktion moderiert weiter über den Posteingang.

Die neuen Lesefunktionen verwenden die bisherigen öffentlichen Ergebnisse. Keine Identitätszuordnung allein nach Namen. Bei unklarer Zuordnung kein Bild. Die private Verknüpfung verwendet eine Freigabe-ID aus dem Profil. Ausschalten oder Bildwechsel und erfolgreicher Abgleich verhindern weitere Auslieferung beim nächsten Abruf. Bei erneuter Freigabe eine neue ID verwenden. Test mit zwei Konten inklusive Ablehnung, Widerruf und Fotoaustausch durchführen.

## 097 · Standardbild

Profil, Gästebuch, Rezeptfeedback und Ortstipps zeigen bei fehlendem, privatem oder unlesbarem Profilfoto den goldenen Rebstock mit roter Traube aus /rebstock.svg. Die PWA hält die Grafik offline vor. Sie wird nie als persönliches Foto gespeichert. Keine SQL-Änderung. SQL 095 laut Betreiber installiert, Schlüssel im Vault, echter Mailversand noch zu testen. SQL 096 bestätigt mit guestbook96, tips96 und public_read=false.

## 098 · Dinnerantworten

In der Gastgeberansicht steht die Kochhilfe bei jeder Zusage neben dem Gastnamen. Die Übersicht zählt mitkochende Gäste unter allen Zusagen ohne Gastgeber. Unverträglichkeiten und Feedback haben eigene beschriftete Bereiche. Kein SQL erforderlich.

## 099 · Meine Dinner

Termin, Ort, Menü und Wein stehen über vier Kennzahlen. Die Kochhilfe zählt nur zugesagte Gäste. Pro Gast bleiben Antwort und Hinweise sichtbar. Versand und Linkverwaltung lassen sich aufklappen. Die Kontoübernahme liegt unter Konto & Hinweise. Keine SQL-Änderung.

## 100 · Co-Host

Nach 095 das Skript docs/sql/100-cohost.sql ausführen. Die Migration ersetzt vier Funktionsdefinitionen aus 095. Das ältere Skript danach nicht separat wiederholen. Erwartetes Ergebnis dinner_team100_rpc(text,uuid,jsonb), false, false.

Meine Dinner → Kommend → Co-Host einladen. Eine Einladung je Dinner per E-Mail an ein bereits bestätigtes Konto. Die Einladung ist an dessen Benutzer-ID gebunden. Kein Verzeichnis und keine Auskunft, ob die Adresse registriert ist. Die Verwaltungsrechte beginnen erst nach Annahme im Bereich Erhalten mit einem öffentlichen Namen für die Einladung. Mitkochen allein ändert keine Berechtigung. Co-Host als zusätzliche Person einplanen, keinen zusätzlichen Gastplatz für dieselbe Person vergeben.

Beide verwalten Gästelinks, Antworten einsehen, Termin, Treffpunkt, Text, Menü und Wein bearbeiten. Änderungen gehen erst mit „Dinner speichern“ an den Server. Gäste über Änderungen selbst informieren. Einkaufszeilen (✓), Übernahme aus der lokalen Liste und Aufgaben sind ein separater privater Plan je Dinner. „Plan speichern“ für den Abgleich drücken. Keine automatische Rückübertragung in persönliche Listen. Das gemeinsame Kochen auf zwei Geräten nutzt weiter die bestehende separate Team-Sitzung. Persönliche App-Sprache bleibt erhalten. Bei konkurrierenden Planänderungen gewinnt der erste gespeicherte Stand.

Nur der Eigentümer kann löschen und Freigaben widerrufen. Co-Hosts können aussteigen. Ein Widerruf sperrt den Verwaltungszugriff, lässt kopierte Gastlinks gültig. „Link erneuern“ verwirft auch die bisherige Antwort. Datenzugriff endet 14 Tage nach dem Dinner. Für einen Live-Test zwei eigene bestätigte Konten nutzen, Annahme, Gastantwort, optionale Benachrichtigungen, gemeinsamen Plan und Widerruf prüfen.

## 101 · Rezeptauswahl in Einladungen

Im Entwurf und bei künftigen eigenen oder mitverwalteten Dinnern unter „Dinner & Menü bearbeiten“ Rezepte direkt austauschen, ergänzen und entfernen. Die Auswahl folgt dem Menüplaner. Nach Änderungen bleiben passende Beilagen erhalten, entfallende Beilagen werden vor dem Speichern angekündigt. „Dinner speichern“ aktualisiert das bestehende Dinner über SQL 100. Gastlinks und Antworten bleiben erhalten. Die gemeinsame Einkaufsliste und Aufgaben werden nicht automatisch überschrieben. Gäste über Änderungen separat informieren.

## 102 · Änderungen, erneute Zusagen und Absagen

Nach SQL 100 docs/sql/102-dinner-updates.sql einmal ausführen. Erwartet dinner_changes=true, reconfirm=true, anonymous_management=false. Die neuen Bedienelemente erscheinen erst nach der Migration. Sie versendet bei der Installation keine E-Mails. Frühere Dinner-Skripte anschließend nicht erneut installieren.

Bei „Dinner & Menü bearbeiten“ ist „Nur speichern“ voreingestellt. Auf den bestehenden persönlichen Links werden die aktuellen Werte und die zuletzt geänderten Felder angezeigt. Bei „Gäste über Änderungen informieren“ und „Erneute Zusage anfordern“ erfolgt vor dem Speichern eine Bestätigung. Erneute Zusage setzt ausschließlich bisherige Zusagen auf offen und lässt Absagen bestehen. Bereits geöffnete veraltete Antworten müssen neu geprüft werden. Der Gast kann eigene Angaben weiterhin löschen.

Nur der Hauptgastgeber darf ein bevorstehendes Dinner endgültig absagen. Es wechselt ins Archiv und bleibt gemäß der bisherigen Frist bis 14 Tage nach dem geplanten Termin zugänglich. Kein Rückgängigmachen. Löschen bleibt ein separater Vorgang ohne Benachrichtigung.

Der Versand nutzt die beim Einladen hinterlegten Empfängeradressen, das bestehende Versandlimit und den Schlüssel aus Vault. Der Resend-Status belegt keine Zustellung. Kontakt über private Links bleibt für Gäste ohne Adresse und bei Mailfehlern nötig. Die App sendet keine WhatsApp-Nachrichten automatisch. Kein Zugriff auf das persönliche Adressbuch. Die gemeinsame Liste wird nicht verändert. Tests mit simuliertem Mailversand, kein produktiver Nachrichtentest.

Betreiber meldet SQL 102 als ausgeführt. Live-Versand und Rücklauf weiter offen.

## 103 · Meine Menüs

Menüplaner → Menü speichern → Namen eingeben. Unter Masa mea → Meine Menüs wieder öffnen, aktualisieren, als Kopie speichern oder löschen. Speichert die Personenzahl, individuelle Rezept- und Beilagenportionen, optionale Zutaten, lokalen Serviertag und Uhrzeit. Vergangene Termine schlagen morgen vor. Keine Gastlinks, Antworten, Küchenaufgaben, personenbezogenen Gastdaten oder Einkaufsmarkierungen in der Vorlage. Zeitplan und Zutaten werden aus den aktuellen Rezepten neu berechnet. Bei fehlenden Gerichten nur neue Kopie zulassen.

Nutzt die vorhandene private Tabelle aus SQL 091 und die bestehende Kontotrennung. Schlüssel journal:menu103- mit UUID. Menüeinträge vom Kochtagebuch getrennt anzeigen. Gastmenüs bleiben lokal, Übernahme über „Gastdaten kopieren“. Bei parallelen Offlineänderungen entscheidet der letzte erfolgreiche Abgleich. Test mit zwei getrennten Browserprofilen und simulierter Supabase-Schnittstelle. Kein zusätzliches SQL nötig.

## 104 · Persönliche und gemeinsame Einkaufslisten

Nach 100 und 102 einmal docs/sql/104-shopping.sql in Supabase ausführen. Erwartet werden shopping104(text,jsonb), anonymous_access=false, direct_read=false. Keine neuen Secrets. Die Tabelle baskets104 hat RLS und keine direkten Clientrechte.

- Menüplaner → Liste speichern → Einkaufsliste. Ohne Konto bleibt hlm-basket-v1 lokal. Angemeldet gibt es eine persönliche Liste pro Konto und einen getrennten Gerätespeicher je Nutzer. Alte Gastlisten werden nur auf Wunsch kopiert. Beim Abmelden wird der Kontocache entfernt.
- Die geöffnete Liste gleicht sich online alle vier Sekunden ab. Persönliche Änderungen bleiben bei Netzausfall lokal bis zum erneuten Abgleich auf dieser Seite. Zähler außerhalb zeigen den letzten lokalen Stand. Einzelne Häkchen werden zusammengeführt. Bei konkurrierendem Listenwechsel entscheidet die Person über die zu behaltende Version.
- Dinner → Einkauf & Küchenaufgaben → Gemeinsam einkaufen. Planänderungen vorher speichern. Nur Gastgeber und bestätigter Co-Host eines bevorstehenden, aktiven Dinners können einkaufen. Gastlinks gewähren keinen Zugriff. Die gemeinsame Liste benötigt Netz und wird nicht lokal gespeichert. Sie nutzt dinner_team100.shopping und revision. Eine Kopie offener Zutaten erfolgt nach Bestätigung, identische Zeilen werden übersprungen. Private und geteilte Häkchen bleiben unabhängig.
- Test mit zwei Konten auf zwei Geräten. Verschiedene Zeilen abhaken, nach vier Sekunden vergleichen, Co-Host entfernen und Zugriff erneut prüfen. Beim gleichen Eintrag gilt der zuletzt gespeicherte Wert. Nach Änderungen den Dinnerplan vor weiterer Bearbeitung neu laden.

## 105 · Einkauf nach Geschäft und Person

Nach 104 einmal docs/sql/105-shopping-teams.sql ausführen. Die Ausgabe sollte shopping105(text,jsonb), false, false lauten. Bis dahin steht über 104 die bisherige gemeinsame Checkliste zur Verfügung.

- Unter Gemeinsam einkaufen übernimmt die Bestätigung offener Zutaten auch deren Bezugsquellen. Die erste Quelle bestimmt die Gruppe. Eine andere Quelle oder ein frei eingegebenes Geschäft kann pro Artikel gewählt werden. Bestehende Textzeilen ohne Zuordnung stehen unter „Ohne Geschäft“.
- Unter „Alle“ lassen sich alle offenen Artikel einer Gruppe gemeinsam zuweisen. Einzelne Artikel können unabhängig davon den Gastgeber wechseln. Die Filter zählen offene Einträge. „Mein Einkauf“ bezieht sich auf das angemeldete Konto.
- „Schon zu Hause“ zählt getrennt vom Einkauf im Wagen. Häkchen entfernen öffnet die Zeile wieder. Beide Gastgeber sehen den Abschluss bei geöffneter Liste, ohne externe Benachrichtigung.
- shopping105 nutzt die Kontoprüfung und Sperren von 104. split105 liegt in der geschützten dinner_team100. align105 ordnet Daten bei Textänderungen nach übereinstimmenden Zeilen neu zu und löst Co-Host-Zuordnungen beim Entzug. Eine Bearbeitung des Inhalts einer Textzeile kann die Zuordnung zurücksetzen. Gruppenänderungen prüfen die Revision.

## 106 · Vom Dinner in die Küche

SQL 106 nach 105 installieren. Erwartet werden cooking106(uuid,text,jsonb), false, false. Keine weiteren Secrets. Der private Kochstand ist an das Dinner gebunden, RLS ist aktiv. Nur bestätigte Gastgeberkonten haben über die Funktion bis zwölf Stunden nach dem Termin Zugriff. Eine Absage oder ein Rollenentzug sperrt den Zugriff. Das Löschen des Dinners entfernt den Kochstand.

Beide öffnen Meine Dinner → Menü übernehmen & kochen → Zu zweit kochen. Der Zutatencheck vergleicht aggregierte Mengen mit abgehakten Zeilen der Dinnerliste (auch „Schon zu Hause“). Nicht eindeutige oder umbenannte Zeilen bitte prüfen. Die private Einkaufsliste bleibt privat. Bei fehlender Verbindung oder ohne 106 ist der bisherige QR-Modus verfügbar.

Die Aufgabenübersicht zeigt die zeitliche Reihenfolge und manuelle Notizen. Schritte lassen sich vor dem Start tauschen. Beide wählen ihre Sprache separat. Abgleich alle drei Sekunden bei geöffnetem Kochdialog. Gleichzeitige unabhängige Schritte werden bei Versionskonflikt erneut zusammengeführt. Bei abweichenden Zeitplänen zuerst Portionen, Vorheizdauer und Vortag prüfen. Nur der Hauptgastgeber darf den gemeinsamen Fortschritt zurücksetzen. Der Zugriff auf den Kochstand verlängert die Einkaufsfrist nicht.

Testfälle für zwei Konten: Mit Ardei umpluți beide ersten Schritte starten, einen abschließen und auf dem zweiten Gerät prüfen. Sprache wechseln, Timer prüfen, Rollenentzug testen. Für ein zweites Dinner dasselbe Menü öffnen und getrennten Fortschritt prüfen.

## 107 · Erinnerungen nach dem Dinner

Nach 091 und 106 einmal docs/sql/107-dinner-memories.sql in Supabase ausführen. Erwartet werden memory107(uuid,text,jsonb), false, false. Keine neuen Secrets. Die Migration aktualisiert die Gästefunktion aus 102 und ergänzt die geschützte Tabelle memories107.

- Gäste mit Zusage öffnen nach dem Termin erneut ihren persönlichen Link. Pro Menüzeile sind 1–5 Sterne oder keine Bewertung möglich. Feedback und Sterne werden zusammen gespeichert. Erneuern des Links oder Löschen der Antwort entfernt die Bewertungen.
- Unter Meine Dinner → Archiv → Erinnerungen & Bewertungen sehen Gastgeber und bestätigter Co-Host die Durchschnittswerte samt Anzahl. Wein und ein verkleinertes JPEG teilen sie miteinander. Persönliche Texte werden ausschließlich im eigenen Kochtagebuch gespeichert.
- Beim Speichern schreibt die Funktion eine Momentaufnahme nach masa_private91, Schlüssel journal:dinner-<UUID>. Wiederholtes Speichern derselben Person aktualisiert diesen Eintrag mit Versionsprüfung. Es werden keine Gastlinks, Adressen, Allergiehinweise oder Einzelbewertungen kopiert. Ein separat gespeichertes Kochprotokoll bleibt eigenständig.
- Nach 14 Tagen endet der Zugriff auf den Rückblick. Die gemeinsame Datei entfällt mit der normalen Bereinigung des Dinners. Bereits gesicherte private Einträge sind davon unabhängig. Die letzte Momentaufnahme kann aus dem Tagebuch bearbeitet oder gelöscht werden. Bitte vor Ablauf bei späterem Feedback erneut speichern.
- Dinner wiederholen lädt Rezept- und Beilagen-IDs, optionale Zutaten und die Anzahl der zugesagten Personen einschließlich Gastgebern in den Planer. Vorschlag morgen 19 Uhr Ortszeit, veränderbar. Keine automatische Einladung oder Weitergabe.
- Tests mit getrennter Gast-, Gastgeber-, Co-Host- und Drittrolle. Bewertung ändern und vergessen, privaten Text abgrenzen, Fotos und Wein speichern, Konflikt bei veralteter Version abweisen, Einladung löschen und private Kopien prüfen. Mobiler Test mit Wiederholung aus beiden Ansichten.

## 108 · Funktionsübersicht

SQL 107 wurde am 28.12.2026 laut Rückmeldung von Matthias ausgeführt. Die aktuelle Änderung benötigt kein weiteres SQL. Die Funktionsübersicht unter /features/index.html enthält 18 Einträge in fünf Gruppen auf Deutsch, Englisch und Rumänisch. /menu/dinner.html?view=past öffnet das Archiv direkt. Bewertungen ohne Konto erfolgen weiter über den persönlichen Gastlink. Die private Tagebuchkopie entsteht beim Speichern des Rückblicks.

## 109 · Masa mea – persönliches Dashboard

Keine neue SQL-Migration. Das Dashboard verwendet bestehende Kontorechte und Funktionen bis 107. Es lädt beim Öffnen, bei Rückkehr aus dem Hintergrund und ungefähr einmal pro Minute bei sichtbarer Seite. Das Abmelden entfernt die Übersicht. Gäste sehen auf diesem Gerät gespeicherte Inhalte.

- Der nächste eigene oder zugesagte Termin erscheint mit Countdown. Abgesagte und unbeantwortete Einladungen zählen nicht. Offene Antworten, erneute Bestätigungen und Co-Host-Anfragen stehen gesondert unter Meine Einladungen.
- Einkauf zeigt offene eigene Zuweisungen mit Geschäft und Link zum Filter Mein Einkauf sowie die private Liste. Küchenaufgaben sind gemeinsamer Freitext. Bei fehlender Verbindung erscheint ein Hinweis.
- Favoriten und Menüs sind direkt erreichbar. Die letzten drei Tagebucheinträge zeigen, sofern vorhanden, ein Vorschaubild. Die drei höchstbewerteten Weine verwenden Trauben. Die Statistik zählt Gerichtseinträge einschließlich Wiederholungen, gespeicherte Dinner-Rückblicke und privat bewertete Weine.
- Prüffälle: Kontowechsel, Abmeldung, offene und bestätigte Einladung, eigener Einkauf im Vergleich zum Co-Host, private Fotos und Weinranking, Deutsch, Englisch und Rumänisch.

## 110 · Benachrichtigungen in der PWA

SQL 110 nach 107 installieren. Die Glocke vor den Sprachen zeigt aktuelle Hinweise für bestätigte Konten. Alle 60 Sekunden bei sichtbarer Seite sowie beim Öffnen neu laden. Keine Hintergrundzustellung. Gastzuordnung über gespeicherte oder per E-Mail zugestellte Einladung. Gäste mit rein lokalem Link müssen ihn im Konto speichern. Antworten und zugeteilte offene Einkaufspositionen für Gastgeber und aktive Co-Hosts. Neuer Zustand ersetzt alten Hinweis. Keine Historie. Gelesen und Stummschaltung sind kontoweit. Kochbeginn aus dem auf diesem Gerät geöffneten Dinnerplan bei gleicher Zielzeit, sonst Hinweis zwei Stunden vorher. Bewertung ab zwei Stunden nach Beginn bis zum Ablauf des Gastzugangs.

## 111 · Vinăria Bostavan

SQL 111 nach 061. Neuer Weingutseintrag mit Geschichte in DE, EN und RO und Hinweis auf Wine Crime. Bei vorhandenem Weingut werden nur leere Texte ergänzt und die Veröffentlichung bleibt unverändert. Kein persönliches Ranking. Quellen im SQL.

## 112 · Web Push für Dinner

1. Supabase Edge Functions → neue Funktion namens `dinner-push`. Inhalt aus [index.ts](../supabase/functions/dinner-push/index.ts). Für diese Funktion die JWT-Prüfung am Gateway deaktivieren. Die Funktion erwartet ein einmal verwendbares Cron-Ticket mit 55 Sekunden Laufzeit. Den Zugriff auf den internen RPC hat nur service_role. Keine Schlüssel in HTML, Chat oder Repository eintragen.
2. Nach dem Deployment [SQL 112](sql/112-push.sql) einmal im SQL Editor des Projekts deetcscjutufirrstphv ausführen. Voraussetzung sind 110, pg_net, Vault und pg_cron. Der Job läuft einmal pro Minute und initialisiert das VAPID-Paar automatisch in Vault (HLM_VAPID112). Die Funktion verwendet SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY aus der Supabase-Laufzeit. Das Schlüsselpaar bei Updates beibehalten.
3. [Status prüfen](sql/112-push-check.sql) nach ein bis zwei Minuten. scheduled und vapid_ready sollen true sein. Wenn nicht, unter Cron und Edge Functions die Ausführung prüfen. HTTP 401 weist auf Gateway-Authentifizierung hin, 404 auf Funktionsnamen oder Deployment, 503 auf eine fehlgeschlagene interne Verarbeitung. Bei Bedarf mit `select cron.unschedule('hlm-dinner-push-112');` pausieren und nach Korrektur 112 erneut ausführen.
4. App vollständig schließen und wieder öffnen. Am iPhone und iPad ab iOS/iPadOS 16.4 über den Home-Bildschirm starten. Anmelden → Glocke → Einstellungen → Push auf diesem Gerät aktivieren. Erst beim Antippen erfolgt die Berechtigungsanfrage. Eine Testmeldung wird beim nächsten Durchlauf gebündelt mit eventuell neu eingegangenen Meldungen ausgeliefert. Zum Test einer Zusage die App schließen und mit einem zweiten Konto auf eine Einladung antworten. Antippen öffnet die Glocke. Anschließend Kategorie Antworten deaktivieren und erneut testen.
5. Die Glocke und Push verwenden dieselben Kategorien pro Konto. Jedes Gerät einzeln aktivieren oder abmelden. Die Sprache entspricht der Auswahl beim Einschalten. Bei Push ist der Zeitplanhinweis zwei Stunden vor dem Dinner fällig. Die Glocke kann den lokalen Zeitplan genauer berücksichtigen. Keine persönlichen Namen, Links oder Freitexte im Push. Bereits angezeigte Kategorien können am Sperrbildschirm sichtbar sein.

Der Cron-Job ruft bei aktiven Abos den Worker minütlich auf. Das zählt zum Supabase-Kontingent. Maximal 30 anstehende Zustellungen je Durchlauf. Vorhandene Ereignisse werden beim Aktivieren vorgemerkt und nicht rückwirkend verschickt. Mitteilungen zeigen den aktuellen Stand. Zwischen zwei Prüfungen überholte Änderungen können entfallen. Bei 404/410 des Push-Anbieters wird ein Abo gelöscht. Bei anderen Fehlern wird der Abstand bis zum nächsten Versuch schrittweise erhöht. Bei Übertragungsabbrüchen nach Annahme durch den Anbieter sind Wiederholungen möglich. Auslieferungszeit und tatsächliche Anzeige hängen vom Gerät ab.

## 113 · Einkauf direkt aus dem Dinner

Im gemeinsamen Einkauf zuerst ein Dinner wählen. „Zutaten aus dem Dinner-Menü“ lädt die hinterlegten Rezept- und Beilagen-IDs über dinner_host81. Mengen wie im Planer für Gastgeber, bestätigten Co-Host und Zusagen berechnen. Optionale Zutaten nach Menüeinstellung. Auswahl in der Vorschau bestätigen. Menü und Anzahl vor dem Anhängen erneut prüfen. Identische Zeilen einschließlich abgehakter Artikel werden übersprungen. Geänderte Mengen oder anderssprachige Zeilen werden separat ergänzt. Kein Überschreiben der bestehenden Liste. Keine neue SQL-Migration. Der Import aus der privaten Liste bleibt unabhängig verfügbar.

## 114 · Push-Nachrichten im Admincenter

Nach Version 112 die vorhandene Supabase-Funktion dinner-push mit [index.ts](../supabase/functions/dinner-push/index.ts) aktualisieren und [SQL 114](sql/114-admin-push.sql) ausführen. Die Reihenfolge ist flexibel. Nur Worker mit Kennung 114 erhalten redaktionelle Aufträge. Bestehende Geräte und VAPID-Schlüssel bleiben erhalten. Die Installation verschickt keine redaktionelle Nachricht.

- Glocke → Einstellungen → Meine Themen. Alle sechs Themen sind zunächst aus. Die Auswahl gilt kontoweit, Push wird auf jedem Gerät separat eingeschaltet. Personenbezogene Texte, Geheimnisse und Einladungslinks gehören nicht in eine Push-Nachricht.
- Admincenter → Push-Nachrichten. Nur Volladmins können senden. Zum Testen mit demselben Konto in Masa mea auf mindestens einem Gerät Push aktivieren. Test an eigenes Konto ist vorausgewählt und erfolgt unabhängig vom Themenabo. Für andere Empfänger gilt immer das gewählte Abo. Einzelkonto per E-Mail, alle Themenabonnenten oder bestätigte, einem Konto zugeordnete Gäste eigener Dinner. Anzahl bezieht sich auf Geräte. E-Mail-Adressen werden nicht in den Kampagnen gespeichert.
- Titel und Text in DE, EN und RO ausfüllen. Ziel auf hailamasa.md, optional öffentlicher Bildpfad auf derselben Domain. Bildanzeige ist abhängig vom Gerät. Der Browser verwendet die Sprache bei der Push-Aktivierung. Zeitangabe in lokaler Gerätezeit, bis 90 Tage im Voraus. Leeres Datum bedeutet nächster freier Durchlauf. Vorschau und Bestätigung vor Versand. Die Checkbox im Rezept- und Beiträge-Editor öffnet nach dem Speichern veröffentlichter Inhalte die Vorschau. Links und Texte vor Versand prüfen.
- Zielgeräte werden beim Einreihen ermittelt. Beim Versand Themen und Dinnerteilnahme erneut prüfen. Pro Gerät maximal eine Mitteilung je Durchlauf. Dinner geht vor. Bis zu vier Versuche. „Rest stoppen“ verhindert weitere noch nicht übernommene Aufträge. Bereits übernommene oder zugestellte Meldungen lassen sich nicht zurückholen. Annahme durch den Push-Dienst ist keine Lese- oder Zustellbestätigung. Verlauf zeigt die letzten 50 Aufträge. Der Worker entfernt nach 90 Tagen alte Kampagnen bei seinem nächsten Aufruf.

## Version 115

28.12.2026 · Prioritäten 1 und 2 · [Fahrplan](ROADMAP.md) · [Hilfe](https://hailamasa.md/features/)

### Einrichtung und Wiederherstellung

1. Privates Konto in Masa mea über E-Mail bestätigen. Bei Bedarf dort nach erneuter Bestätigung ein Passwort setzen. Der separate Admin-Login nutzt E-Mail, Passwort und Turnstile. Das Profil allein vergibt keine Rechte.
2. Falls ausgesperrt, die private Wiederherstellungsdatei nur im Supabase SQL Editor des richtigen Projekts verwenden. Sie prüft das aktive, bestätigte Konto und die bestehende Funktion public.is_admin(). Bei bereits vorhandener Berechtigung bleibt die Liste unverändert. Sonst wird nur bei eindeutig erkannter UUID-Liste ergänzt und innerhalb der Transaktion erneut geprüft. Bei Abweichung abbrechen, Schema intern prüfen und keine Rollenprüfung überschreiben. Keine Adressen, Passwörter oder IDs ins Repository übernehmen. Erwartet werden admin_ok=true und access_role=admin. Einen bestehenden Zugang vorerst erhalten. Über das Schloss frisch anmelden und Zugriff auf die Benutzerverwaltung prüfen.
3. Die bestehende Funktion [dinner-push](../supabase/functions/dinner-push/index.ts) muss beim Abruf worker 114 melden. Bei älterem Stand den Code dort aktualisieren. Die bisherige Cron-Konfiguration, Vault und Schlüssel weiterverwenden. Keine zweite Funktion und keinen zweiten Zeitplan anlegen.
4. Nach 114 im SQL Editor [115-personal.sql](sql/115-personal.sql) ausführen. Erwartet werden personal115(text,jsonb), anonymous_access=false, direct_read=false und triggers=2. Ohne diese Migration funktionieren Empfehlungen und lokale Kochstatistik, die privaten Einstellungen und das Archiv benötigen die neue Schnittstelle.
5. PWA neu öffnen. Mit dem freigeschalteten Konto Push auf dem eigenen Gerät aktivieren. Im Admincenter unter Push-Nachrichten den Test ans eigene Konto mit Ziel /features/ prüfen. Vorher Sprache und Gerätezahl kontrollieren. Für die Abnahme keine Gruppe auswählen. Gerät, Zeit, Ziel und Archiv mit dem Verlauf vergleichen. Die Annahme durch den Dienst belegt weder Anzeige noch Lesen.

### Priorität 1

- [Einstellungen](https://hailamasa.md/masa-mea/index.html#settings115) in Masa mea unter „Für mich“. Neue Erinnerungen und Ruhezeiten sind anfangs ausgeschaltet. Bestehende Geräteabos bleiben erhalten. Die Glocke bietet Themen und Gerätefreigabe. Die Ruhezeit betrifft die serverseitige Übergabe sämtlicher Push-Arten, auch Tests und Dinneränderungen. Bereits übergebene Meldungen können später eintreffen. Das Zeitfenster beginnt einschließlich und endet ausschließlich, Vorgabe 22 bis 8 Uhr. Die gespeicherte Zeitzone gilt kontoweit, auch auf Reisen. Der In-App-Posteingang bleibt verfügbar.
- Dinner am Folgetag ab 9 Uhr in der gewählten Zone für Gastgeber, aktive Co-Hosts und zugeordnete bestätigte Gäste. Eine zusammengefasste Erinnerung pro Gerät und Tag. Abgesagte Dinner werden bei der Auswahl ausgeschlossen.
- Der Wochenrückblick ergänzt Einzelmeldungen. Sonntags ab 10 Uhr, höchstens eine Ausgabe je Gerät und Woche, Versandfenster 24 Stunden. Bis zu vier zuletzt freigegebene, weiterhin öffentliche Inhalte aus den vorherigen sieben lokalen Tagen. Abos für Rezepte, Wein, Orte und Events gelten. Community und App bleiben redaktionell. Keine rückwirkende Befüllung bei Installation. Die Vorschau zeigt rollierend sieben Tage. Ohne Treffer fällt die Ausgabe aus. Die Sprache folgt dem Gerät beim Aktivieren, Beitragstitel dem Katalog.
- [Archiv](https://hailamasa.md/masa-mea/index.html#archive115) je Konto ab Installation für bestätigte Push-Übergaben, ohne Begrüßung und ohne rückwirkenden Import. Bis zu 100 Meldungen der letzten 90 Tage. Gespeicherte Ausgaben sind Momentaufnahmen, spätere Änderungen können Ziele entfallen lassen. Leeren löscht die Inhalte und hält bis zur Bereinigung eine Sperre gegen erneutes Eintragen. Der bestehende Worker räumt alte Einträge beim Abruf auf.

### Priorität 2

- [Empfehlungen](https://hailamasa.md/masa-mea/index.html#discover115) vergleichen lokal die Zutaten-IDs gespeicherter Rezeptfavoriten oder die Kategorien von Orten und Weinen mit öffentlichen Einträgen. Pro Treffer zählt die größte Überschneidung mit einem Favoriten. Bis zu fünf Ergebnisse mit Begründung, ohne bereits markierte Favoriten. Keine Übermittlung einer persönlichen Favoritenliste an einen Empfehlungsdienst.
- Geburtstage sind freiwillig. Bis zu 30 Namen oder Kürzel mit Tag und Monat, ohne Jahr. Änderungen einschließlich Entfernen speichern. Ein allgemeiner Hinweis ab 9 Uhr am Geburtstag, ohne Namen auf dem Sperrbildschirm. Der 29. Februar wird in gewöhnlichen Jahren am 28. Februar berücksichtigt.
- [Kochstatistik](https://hailamasa.md/masa-mea/index.html#stats115) zählt Tagebucheinträge, aktuellen Kalendermonat, verschiedene Gerichtstitel und häufigste Gerichte. Erfasste Ist-Minuten werden addiert. Die Differenz ist die Summe von Ist minus Plan ausschließlich für Paare positiver Werte. Gelöschte Einträge, gespeicherte Menüs und Weinbewertungen bleiben außen vor.
- personal115 bietet read, save mit Versionsprüfung, clear für das Archiv und reset für die Einstellungen. Nur bestätigte aktive Konten. Tabellen im Schema hlm112 mit RLS und ohne direkte Clientrechte. Vorhandene Themenverwaltung über interests114. Hilfe und Datenschutztexte aktualisiert.

### Prüfung

Lokal mit PGlite und nachgebildeten Diensten geprüft, einschließlich wiederholter Migration, Rollen, Ruhezeit über Mitternacht, Sommerzeit, freiwilliger Auswahl, leerer Woche, Absage, Schalttag und Archiv. Chromium mit simuliertem Backend bei 375 Pixel Breite prüfte Anmeldung, Speichern, Archiv leeren, Favoritenvorschläge, leere Statistik, Geräteabo und 24 Hilfethemen mit Sprachwechsel. Die private Wiederherstellung wurde zweimal gegen eine Testliste ausgeführt. Produktionsschema der Adminliste, echter Login, SQL-Ausführung, Cron und Geräteempfang sind separat zu bestätigen. Keine reale Aussendung bei der Entwicklung.

## Version 116

28.12.2026 · [Meine Redaktion](https://hailamasa.md/masa-mea/) · [Funktionsübersicht](https://hailamasa.md/features/)

### Weinredaktion freischalten

1. Mitglied bestätigt seine E-Mail in Masa mea und setzt im Profil ein Passwort.
2. Admin öffnet Benutzer, fügt die bestätigte Adresse mit der Rolle Weinredaktion hinzu und speichert für eigene öffentliche Bewertungen einen eindeutigen Anzeigenamen.
3. Das Mitglied öffnet Masa mea und wählt oben „Meine Redaktion“ → „Weinredaktion“. Bei Bedarf „Jetzt abgleichen“ wählen. Die geschützte Anmeldung fragt nach dem Passwort und behält Turnstile bei. Eine gültige Redaktionssitzung desselben Kontos wird wiederverwendet. Das Schloss bleibt als alternativer Einstieg erhalten.
4. Zum Entziehen die Teamrolle deaktivieren. Die Anzeige folgt der nächsten Rollenabfrage. Öffentliche Bewertungen berücksichtigen weiterhin die Freigabe und den Alias aus SQL 068.

### Umsetzung und Prüfung

- Bestehendes hlm_role52() mit bestätigter Masa-mea-Sitzung. Kein neues SQL. Rolle wine öffnet Wein, author und editor Kulturgeschichte, moderator Moderation, admin das Admincenter. Ohne Freigabe oder bei einer fehlgeschlagenen Rollenabfrage bleibt der Platz leer. Prüfung bei Anzeige, Abgleich, Rückkehr und minütlich bei sichtbarer Seite.
- Der Link enthält nur #redaktion. Keine Übergabe von Tokens oder Passwörtern. Die gespeicherte Konto-ID verhindert am neuen Einstieg das automatische Wiederherstellen eines anderen Admin-Kontos. Bei älteren Sitzungen ohne ID einmal neu anmelden. Der Adminbereich prüft die Rolle selbst. Auf gemeinsam genutzten Geräten beide Sitzungen separat abmelden.
- Lokaler Chromium-Test mit simulierten Antworten bei 375 Pixel Breite für Gast, Standardkonto, fünf Rollen, Rollenentzug, Sprachwechsel, fremde Sitzung, Wein-Login, Wiederherstellung und Abmeldung. Im echten Betrieb mit einem zweiten bestätigten Konto prüfen, ob der gewünschte Weinbereich und Anzeigename erscheinen.
- Rückmeldung zum Betrieb vom 28.12.2026. Adminzugang wiederhergestellt. SQL 115 ergab personal115(text,jsonb), anonymous_access=false, direct_read=false und zwei Trigger. Manueller Push aus dem Admincenter um 18:49 auf dem iPhone-Sperrbildschirm mit Titel, Text und App-Symbol eingegangen. Zielöffnung, zeitgesteuerter Versand und automatische Erinnerungen getrennt prüfen.

## Version 117

28.12.2026 · Kontolöschung und redaktionelle Bildrechte

### Einführung

- Nach 068 und 096 [SQL 117](sql/117-contributions.sql) zuerst mit Testdaten installieren. Erwartet werden image_terms117(text,text,text,text), detach=true, direct_read=false, anonymous_upload=false. Bei unbekannter Löschkaskade an einer der drei Beitragstabellen bricht die Migration ab. Das konkrete Produktionsschema vor einer echten Löschung prüfen. Diese Migration ist Voraussetzung für den neuen Upload.
- Die Regel bezieht sich auf Kontolöschung in Supabase Auth, einschließlich der Änderung von deleted_at. Abmeldung, Entzug einer Rolle und Widerruf eines Profilfotos sind getrennte Vorgänge. Es gibt keinen neuen Knopf zur Kontolöschung. Moderation und gesonderte Löschanfragen bleiben möglich.
- Gästebuch, Rezeptfeedback, Rezeptvorschläge sowie Orts- und Weintipps aus angemeldeten Sitzungen erhalten eine private Zuordnung. Beim Entfernen des Kontos werden verknüpfte Anzeigenamen ersetzt und Fotozuordnungen sowie private Kontaktadresse des Tipps entfernt. Der öffentliche Ersatz ist der Rebstock mit roter Traube und „Anonymer Masa-Gast“ in der gewählten Sprache. Freigabestatus, redaktionelle Antworten und Inhalte bleiben bestehen. Die öffentliche Weinbewertung bleibt beim Jahrgang. Verdeckte oder nicht freigegebene Bewertungen bleiben verdeckt. Das private Tagebuch wird nicht in öffentliche Beiträge umgewandelt.
- Früher ohne verlässliche Konto-ID oder mit separater Besucheridentität eingereichte Beiträge nur manuell nach verifizierter Zuordnung bearbeiten. Kein automatischer Abgleich nach Name oder E-Mail. Die Anzeige allein garantiert keine vollständige Anonymität. Freitexte, Signaturen, Antworten, Bilder, eingebettete Links, Protokolle und Sicherungen gesondert prüfen. Bereits gelöschte Inhalte können nicht rekonstruiert werden.

### Redaktionelle Fotos

Bei neuen Uploads über die gemeinsame Bildfunktion im Admincenter bestätigt die hochladende Person vor dem Transfer die konkrete Sprachfassung. Die nicht exklusive, unentgeltliche Lizenz umfasst die redaktionelle Website und PWA für die Schutzdauer auch nach Kontolöschung. Keine pauschale Übertragung der Urheberschaft. Keine automatische Freigabe privater Profil- und Tagebuchfotos, fremder URLs oder alter Uploads. Wortlaut, Version, Sprache, Zeitpunkt, Objektkennung, Pfad und vom Client gemeldete JPEG-Prüfsumme liegen in hlm117.images. Beim Löschen wird die Konto-ID entfernt. Die Angabe ist ein technischer Nachweis und kein Beweis der Rechteinhaberschaft. Bei fehlender Berechtigung, Personenbezug oder Streit die Veröffentlichung überprüfen und gegebenenfalls sperren. Rechtliche Prüfung für die anwendbaren Länder vor verbindlichem Einsatz einplanen.

### Vor jeder Kontolöschung

1. Im privaten SQL Editor die [Vorprüfung](sql/117-before-deletion.sql) mit der genauen E-Mail ausführen. Kontozuordnung, veröffentlichte Inhalte, erkennbare Personen und Rechte am konkreten Bild prüfen. Für Altfotos erst eine nachweisbare Erlaubnis beschaffen oder ein Ersatzfoto verwenden. Keine pauschale Übernahme privater Dateien.
2. Supabase kann bei [Dateien im Kontobesitz](https://supabase.com/docs/guides/auth/managing-user-data#deleting-users) die Löschung blockieren. Lizenzierte, benötigte Bilder vorab in Projektverwaltung übernehmen. Nur die [Storage-API](https://supabase.com/docs/guides/storage/schema/design) verwenden. Keine direkten Änderungen an storage.objects.
3. Optional für ein einzelnes geprüftes JPEG in hlm-photos auf einem geschützten Rechner außerhalb des öffentlichen Repositorys das [Hilfsskript](../scripts/retain-editorial-photo.mjs) einsetzen. In isolierter Testumgebung beginnen. Node 20+, vertrauenswürdige lokale Umgebung mit SUPABASE_SERVICE_ROLE_KEY. Niemals Schlüssel in Chat, Webseite, Befehlsargumenten oder Git. Während der Übernahme keine parallelen Änderungen. Im privaten Arbeitsordner `node retain-editorial-photo.mjs DATEINAME.jpg SHA256` mit Werten der Vorprüfung ausführen. Erst nach Freigabe zusätzlich `--apply` verwenden. Das Skript sichert die Datei lokal und schreibt dieselben geprüften Bytes unter demselben Pfad mit Projektberechtigung zurück. Keine automatische Entfernung von Objekten. Sicherung vertraulich behandeln und nach Abnahme entsprechend der Aufbewahrungsregel entfernen.
4. Vorprüfung wiederholen, Zuordnung und Abruf des Bildes kontrollieren. Bleibt das Konto Eigentümer oder ändert sich die Prüfsumme, stoppen und die Medienübernahme administrativ klären. Erst nach gesonderter Autorisierung Konto entfernen. Anschließend privat und öffentlich kontrollieren, dass kein Name oder Profilfoto übrig ist und keine Entwürfe erscheinen.

### Prüfstand

Lokale PGlite-Testtabellen mit wiederholter Installation, weicher und endgültiger Kontolöschung, Altbeitrag, neuem Beitrag mit Foto, Vorschlägen, Weinbewertung, Bildfreigabe und Rechteprüfung. Chromium mit simulierten Schnittstellen für dreisprachige Weinanzeige, Ersatzbild, Ablehnen und Annehmen der Bildfreigabe. Keine Produktionskonten, Dateien oder Rechte verändert. Echter Storage-Eigentümerwechsel und Rechtsprüfung offen.

Am 28.12.2026 hat der Betreiber die Installation in Supabase bestätigt. Das Prüfergebnis zeigt `image_terms117(text,text,text,text)`, `detach=true`, `direct_read=false` und `anonymous_upload=false`. Die Kontolöschung mit Testkonto und Testfoto sowie die Kontrolle der öffentlichen Anzeige und des Dateizugriffs stehen noch aus.

## Version 118

Die goldene Glocke steht auch ohne Sitzung vor der Sprachauswahl. Sie führt dann zu Masa mea (#account89). Nur angemeldete Mitglieder laden persönliche Meldungen und sehen den Ungelesen-Zähler. Im Admincenter öffnet die Glocke über #alerts112 die persönliche Ansicht in Masa mea. Die Admin-Anmeldung bleibt getrennt. Keine SQL- oder Push-Dienst-Änderung.

## Version 119

Salată Olivier zeigt die Einkaufsliste mit Bring!, Listonic und Apple Erinnerungen wie Ardei umpluți direkt zwischen Zutaten und Zubereitung. Die zusätzliche äußere Klappe entfällt in DE, EN und RO. Der Export verwendet weiterhin die gewählten Portionen und DE/RO oder DE/RU. Keine SQL-Änderung.

## Version 120

„Zum Rezept“ / “Jump to recipe” / „Sari la rețetă” überspringt Einleitung, Bilder und Geschichte. Der Button erscheint bei vorhandener Portionswahl auf den sechs Kochseiten und im dynamischen Rezept. Der Sprung berücksichtigt die Höhe der Navigation und lässt die Portionen unverändert. Keine SQL-Änderung.

## Version 121

Der goldene Rezepttitel steht über einer gemeinsamen Zeile für Teilen, Favoriten und „Zum Rezept“. Darunter folgt die Abschnittsnavigation, soweit vorhanden. Bei höchstens 680 px verfügbarer Breite ersetzt das Teilen-Symbol die Logos. Bis 500 px bleiben Symbol, Stern und beschrifteter Sprung sichtbar. Ardei umpluți aktualisiert beim Sprachwechsel Zutaten und Schritte des Entwurfs nur im Entwurfsbereich. Keine SQL-Änderung.

## Version 122

Das Drucksymbol zwischen Stern und „Zum Rezept“ öffnet die Bereichsauswahl in DE, EN und RO. „Nur Rezept“ wählt Zutaten und Zubereitung, „Alles“ alle verfügbaren Bereiche. Zeitplan, Einkaufsliste, Geschichte und Herkunft, weitere Infos und Tipps sowie Fotos lassen sich einzeln wählen. Die Mengen entsprechen der gewählten Portionszahl. Die Druckansicht wird lokal aufgebaut und nach dem Druck entfernt. Keine SQL-Änderung.

## Version 123

Die installierte Apple-PWA erzeugt für die Auswahl lokal ein A4-PDF mit gerasterten Seiten. Ein eigener Tastendruck teilt die Datei über das Systemmenü, sofern Dateifreigabe verfügbar ist. Alternativ lässt sich das PDF speichern. Der Browserdruck bleibt verfügbar. Die Bereichsauswahl bleibt bei ausbleibendem Druckdialog zugänglich. Test mit simuliertem Standalone-Modus, Dateifreigabe und PDF-Download. Praxistest unter iPadOS ausstehend. Kein SQL.

## Version 124

PDF-Export auf dem iPhone bestätigt. Die Druckauswahl und die PDF-Ansicht haben oben rechts eine beim Scrollen sichtbare Schließen-Taste. Die PDF-Ansicht verwendet unten einen eigenen Schließen-Button. Dadurch bleibt Abbrechen nach der Rückkehr zur Auswahl erhalten.

## Version 125

Salată Olivier · Die Einleitung zur Silvestertradition wurde in DE, EN und RO gekürzt. Die Rezeptansicht und der PDF-Export verwenden denselben Text. Die Migration 125 aktualisiert den bisherigen Text in recipe_content. Die Anzeige berücksichtigt auch den Stand vor der Migration.

## Version 126

Über mich · „Warum mache ich das eigentlich?“ erzählt vom privaten Kochbuch, dem Rumänischlernen und der Einladung zum Mitkochen. DE, EN und RO unter /about/index.html#why-hai-la-masa. Keine Datenbankänderung.

## Version 127

Salată Olivier · Auswahl Kochtopf oder Backofen auf der Rezeptseite (DE, EN, RO). Der Topf bleibt vorausgewählt. Im Ofen ganz mit Schale bei 160–180 °C für 40–50 Minuten garen, ab 40 Minuten prüfen. Der Kochzeitplan nutzt den oberen Wert. Die Auswahl gilt für die geöffnete Rezeptseite, die dort gestartete Kochanleitung und die Druckansicht. Im Menüplaner bleibt der Standard. Tipps zu Mayonnaise, Salzgurken, Rindfleisch und Doktorskaya unter „Weitere Infos & Tipps“. Die Einkaufsliste bleibt beim Hühnerfleisch. Keine SQL-Änderung.

## Version 128

31.12.2026 · Salată Olivier als viertes selbst gekochtes Gericht auf der Startseite, in der Rezeptliste und unter „Über mich“. Titelbild und drei Fotos der Zubereitung. Zwei sichtbare Schaltflächen für Topf und Backofen aktualisieren den Zeitplan und die Anleitung. Standard bleibt der Topf. SQL 128 setzt den Status, den dreisprachigen Einleitungstext und das Foto in Supabase. Keine Änderung an der Basisportionszahl oder der Geschichte.


## Version 129 · 02.01.2027

Borș roșu ist für den sechsten Kochtest vorgesehen. Die Rezeptseite enthält die dreisprachige Erstfassung mit sechs Basisportionen, 21 Zutaten, sieben Schritten und einer Illustration. Die Mengen und Texte liegen lokal in recipes/bors-rosu.html. Die Bring!-Seiten verwenden bei Spannen die obere Menge. docs/sql/129-bors-rosu.sql setzt das Vorhaben in Supabase. Die vollständige Aufnahme in den Datenbank-Menüplaner steht noch aus. Nach dem Kochtest die Illustration, die persönliche Notiz, den Startseitenfallback und den Kochstatus aktualisieren.


### 131 · Borș roșu

Bezugsquellen pro Zutat und in der Einkaufsliste. Tomatenmark und Wasser bei Nr. 1 und Kaufland. Für Borș acru ist die Quelle offen. Der Einzelmodus ordnet die Zutaten sieben Schritten zu. Der Dualmodus kombiniert in acht Phasen Brühe und Gemüsevorbereitung, Fleisch und Pfanne sowie Suppentopf und Rüben. Nach 90 Minuten die Rippen prüfen und bei Bedarf weitergaren. DE/EN/RO. Keine SQL-Änderung.
