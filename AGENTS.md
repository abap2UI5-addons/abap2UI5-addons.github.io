# AGENTS.md

The addons of abap2UI5: the overview at the root of
https://abap2ui5-addons.github.io/, one tile per addon. A tile leads to the
addon's repository on GitHub; an addon has no page here. Built the way the entry page abap2UI5/abap2UI5.github.io is built
(Astro, no script, nothing from another origin) and in the same look, so a
reader moves between the two sites without noticing a seam. The facts of
every addon are committed as JSON, not fetched; only the stars and the last
push come from the GitHub API at build time (`scripts/stats.mjs`), and the
build does not depend on them.

## Layout

| Path | Purpose |
| --- | --- |
| `src/data/catalog.ts` | The catalogue: every addon, in groups, in order; which addon has a tool site its tile leads to instead of the repository |
| `src/data/addons/<repo>.json` | The facts of one addon - title, tagline, summary, features, requirements, install notes, usage snippet, links, status, license - and what an agent needs of it: `useWhen`, `entryPoints`, `dependsOn` |
| `src/data/addons.ts` | Reads the JSON at build time and holds it to the shape; a missing or empty file fails the build |
| `src/pages/index.astro` | The overview: the heading, then the groups with a tile per addon across the full width - no menu, no prose |
| `src/components/Tile.astro` | One tile of the overview: title, tagline, badges; a link to the repository on GitHub, or to the tool site |
| `src/components/Badges.astro` | The badge row of a tile |
| `src/pages/search.json.ts` | What the family's search finds of this site: one entry per addon and tool (title, tagline, the words of its facts), leading to the repository - or to the tool site, with the repository as an action. abap2UI5/docs fetches it at build time into the one search index the home page https://abap2ui5.github.io/ and the playground read; the shape `{ site, url, entries }` is the same on every site of the family |
| `src/data/agents.ts` | The catalogue as an agent reads it: one record per addon in catalogue order, a projection of `catalog.ts` and the fact files and nothing else. Both endpoints below read it |
| `src/pages/addons.json.ts` | `/addons.json`, for a program: `{ schema, url, addons }`, every record with `repo`, `org`, `github`, `site` (the tool site, `null` for most), `group`, `title`, `tagline`, `summary`, `useWhen`, `entryPoints`, `dependsOn`, `requirements`, `install`, `usage`, `cloud`, `nw702`, `readme` |
| `src/pages/llms.txt.ts` | `/llms.txt`, for a model, in the llms.txt convention: what an addon is and how it is installed, then a section per group with a link line per addon - when to use it, its entry points, what to install first. The overview's head names both (`rel="alternate"`) |
| `src/pages/404.astro`, `public/moved.js` | The 404 page of the whole domain - GitHub Pages serves it for every path no project site claims - and its one script, which forwards an address that is gone to the addon's repository on GitHub: the sites the addons published at `/<repo>/`, the addon pages of this site, and the names of before the renames (`/office-addin/`, `/popups/`). A rename or a new addon is one line in `MOVED`; the test holds every catalogue entry without a site of its own to it |
| `scripts/stats.mjs` | Writes `src/data/stats.json` (stars, last push) from the GitHub API, every page of each organization (100 a page, up to five, `test/stats.test.mjs`); run by the workflow, never fails |
| `src/layouts/Page.astro` | The document: head, the Content-Security-Policy, the top line (the wordmark, Home and Addons as tabs), the one-line foot |
| `src/styles/global.css` | The one stylesheet; the entry page's, plus the badges and the namespaces page |
| `test/site.test.mjs` | `node:test` over `dist/` |
| `.github/workflows/pages.yml` | Build + test on every PR; deploy on main |
| `.github/workflows/bump-deps.yaml` | The monthly dependency pull request (npm, the pinned actions, the template pin), a call of `addon-bump-deps.yaml` of the shared CI template of abap2UI5-addons ([rap-runtime](https://github.com/abap2UI5-addons/rap-runtime/blob/main/.github/ci/README.md), pinned by commit); the actions and the template pin move only with the `DEPS_TOKEN` secret. `pages.yml` stays this site's own |

## Commands

```bash
npm ci
npm run dev      # dev server, http://localhost:4321/
npm run build    # dist/
npm test         # the tests, against dist/ - build first
npm run check    # build + test, what CI runs
```

## Rules

- **The catalogue and the facts are two files, on purpose.** `catalog.ts`
  places an addon (group, order, tool site); `addons/<repo>.json` says what
  it is. A new addon needs both; the test fails when one is missing.
- **The facts come from the addon's README and say nothing it does not say.**
  Plain text, no markdown. An empty field is right when the README is silent -
  it stays empty (`requirements`, `usage`) rather than
  inventing. `status` is `stable`, `experimental`, `archived` or `unknown`,
  as the README states it; `unknown` shows nothing.
- **The agent fields are verified, not guessed.** An AI agent that builds an
  app learns from `/llms.txt` and `/addons.json` that an addon exists before
  it writes a dialog by hand. Three optional fields of the fact file feed
  them. `useWhen` is one sentence to that agent: when to reach for the addon
  instead of writing it. `entryPoints` are the classes and interfaces app
  code calls, lower case, each one a file under the addon's `src/` and named
  in its README - no samples, no internals; empty for what is installed and
  opened rather than called. `dependsOn` is `<org>/<repo>` of every other
  repository whose ABAP objects the addon needs to compile - read off its
  `abaplint.jsonc` dependencies, its `.github/deps.json` and the classes its
  source really names, not off prose. abap2UI5 itself is never listed; what a
  dependency needs is listed too, before it, so the list is the install
  order (the test holds it to that). A repository named only in a string or
  as "optional" is not a dependency. A value nobody checked is left out - the
  feed then says `null`, which is not "none".
- **The two agent endpoints are projections.** `src/data/agents.ts` copies
  from the catalogue and the fact files; nothing is computed, fetched or
  worded there. `/addons.json` keeps catalogue order. `/llms.txt` puts
  "Building blocks" first - the addons app code calls - and keeps catalogue
  order for the rest. `schema` moves when a field changes its meaning or
  goes, not when one is added (2: `site` is the tool site or `null`, no
  longer a page of this site).
- **Badges say only what is true.** "ABAP Cloud" (`cloud`) and "7.02"
  (`nw702`) are set by hand in the JSON, only where the README promises them -
  "the downport is linted" is not a promise. The stars come from the API at
  build time and are always the last badge, at the right end of the row.
  There is no "Beta" and no "Active" badge (the test refuses them); `status`
  stays in the facts.
- **Where a tile leads.** To the addon's repository on GitHub: the README
  there is the one place an addon is described, and this site builds no page
  per addon (the test refuses one). The exception is `site` in the catalogue,
  for an addon whose site is a tool used in the browser and not a second
  copy of the README - today the PDF form editor (`app-pdf-forms`), the
  report converter (the playground of `abap-cloud-gui`) and the linter's
  rules (`linter`). Its tile leads there and `label` names it as a badge;
  the test holds the list, so a new one is a decision. Every tile leaves the
  site: the arrow out (↗), `rel="external"`, the same tab - the test refuses
  `target="_blank"` on a tile.
- **The facts JSON stays** though no page shows it: the overview's tiles and
  search box, the family's search feed and the two agent endpoints read it.
- **One script.** The policy is `script-src 'self'`; the one script is the
  overview's search box (`public/filter.js`, below), which narrows the tiles
  of the page. No menu of the groups; the family's search on
  https://abap2ui5.github.io/ finds every addon and tool from this site's
  `search.json`. No inline script, no `on…=` handler, no inline
  `style=""` - the test refuses them.
- **Nothing from another origin.** No CDN, no web font service, no analytics,
  no image from GitHub; the font and the logo are in `public/`.
- **The look is the entry page's.** `global.css` starts with a copy of
  abap2UI5/abap2UI5.github.io's stylesheet; change the shared part there
  first, then here.
- **Toolchain:** Node 22 (`.nvmrc`, `engines`), every dependency pinned
  exactly (astro - the version is in `package.json`), actions pinned to
  commits. Deployment needs Settings → Pages → Source: "GitHub Actions"
  once.

**Entries of another organization.** An entry with `org` lives outside
abap2UI5-addons: the developer tools of abap2UI5. The repositories of the
abap-util organization (technical-api, abap-pdf, business-api - plain ABAP
libraries that need no abap2UI5) are not listed here; the test refuses a
tile that leads there. An addon may still name one in `dependsOn`
(app-pdf-forms needs abap-util/abap-pdf). `scripts/stats.mjs` reads the two
organizations; `public/moved.js` still forwards the old `/<repo>/` addresses
of the abap-util repositories to GitHub.

**Namespaces & tables.** `/namespaces/` lists every ABAP object of every addon
and of the abap2UI5 core and abap2UI5-ext (what left the core's `src/99`) -
name segments, `Z2UI5_T_NN` numbers, ICF nodes, BSPs - and shows collisions. `scripts/objects.mjs` collects them from the
GitHub API into `src/data/objects.json` before every build (pages workflow);
the committed file is the fallback. The test fails when two repositories ship
the same object (type and name). The page is linked from the abap2UI5
documentation (Resources > Add-ons), not from the overview.

**The search box.** The overview has a search box that looks like the home
page's and sits where that one sits (`src/components/Search.astro`, the CSS
block of `.hello`/`.search`, copied from abap2UI5/abap2UI5.github.io) - but
it searches only this page: `public/filter.js` narrows the tiles to the ones
whose `data-search` (title, tagline, repository, summary, features - set in
`Tile.astro`) holds every word typed, hides empty groups, and offers the
family's search when nothing is left. It fetches nothing; `?q=` is the
address of a filtered view. It is the one script of this site.

**A deploy that hangs.** `actions/deploy-pages` names a deployment after
the commit. When one hangs on GitHub's side (the deploy job waits its ten
minutes and is cancelled), Pages refuses every later deployment of the SAME
commit at once ("Deployment cancelled") - rerunning the workflow does not
help. A new commit on `main` does.
