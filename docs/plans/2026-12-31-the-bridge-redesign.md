# Blue Connect Eikaiwa: "The Bridge" redesign

## Idea

Many learners know what they want to say in Japanese and stall before it comes
out in English. Blue Connect closes that gap. One continuous blue line stands
for it everywhere:

- Landing hero: joins a Japanese thought bubble to an English speech bubble.
- Level section: becomes the path from A1 to C2.
- Dashboard: shows how far today's practice has got.
- Logo: two bubbles joined by the line.

## References and what we take from them

- jave-english.framer.website: general information order only (learner problems,
  outcomes, levels, how a lesson runs, FAQ). No copy, artwork, photography,
  colours, layouts or branding from it.
- Payvio, Kalcio, Kanei, Tsugio (our own products): one nav data source for
  every surface, collapsible groups, icon rail, mobile drawer, Cmd+K, spring
  motion on transform and opacity only.
- 21st.dev: interaction patterns for the sidebar rail, streak panel and lesson
  path. Rebuilt with our tokens.

## Visual system

| Role | Light | Use |
| --- | --- | --- |
| Ink | deep indigo | text, footer, dashboard hero |
| Blue | clear blue | the line, primary actions, current state |
| Mist | cool off-white | page canvas |
| Persimmon | warm orange-red | live or due now, never decoration |

- Dark mode has full parity through the same semantic tokens.
- Type: one Japanese-first family for UI and headings, tabular figures for data.
- Motion shows a state change. Everything has a still reduced-motion form.
- No gradient text, side-stripe cards, glass stacks or decorative 3D in the app.

## Content rules

- No learner counts, ratings, satisfaction rates or testimonials until they are
  real and can be proved.
- Product previews on the landing page are labelled as examples.
- Every user-facing string lives in `src/messages/{ja,en}.json`.

## Dashboard audit

| # | Gap | Severity |
| --- | --- | --- |
| 1 | Sidebar is hidden below `md` with no replacement, so phones have no navigation | P0 |
| 2 | Every authenticated page fails with no message when Supabase cannot be reached | P1 |
| 3 | Links use `next/link`, which can drop English users back to Japanese | P1 |
| 4 | Header always reads "Dashboard"; no page title or breadcrumb | P1 |
| 5 | Notification bell has no action and always shows an unread dot | P1 |
| 6 | Hardcoded Japanese in at least 25 components makes the English UI mixed | P1 |
| 7 | Home stacks about ten equal cards, so there is no clear next step | P1 |
| 8 | Active link has no `aria-current`; collapse button has no label | P1 |
| 9 | Collapsed state is lost on reload; no search or shortcuts | P2 |
| 10 | Settings sits under "Track"; assessment is missing from the nav | P2 |
| 11 | `dashboard-content.tsx` is unused and holds fake stats | P2 |

## Navigation

- Home
- Practice: AI chat, AI voice, phrase book
- Study: courses, level check
- Lessons: my lessons, find a tutor
- Growth: progress
- Footer: settings, account, plan

Phones get a bottom bar (Home, Practice, Study, Lessons, More) and a drawer.

## Data

The live Supabase project (Tokyo) is the data source. It was paused when this
work started and has since been restarted. No schema change is part of this
redesign.

## Order of work

1. Tokens, type, logo
2. Landing, section by section
3. Pricing, courses, tutors, login, signup
4. Dashboard shell and home
5. Practice, study, lessons, growth, settings pages
6. Browser checks in both languages, both themes, phone and desktop; tests; build
