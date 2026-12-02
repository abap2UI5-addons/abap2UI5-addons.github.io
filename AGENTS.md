# AGENTS.md

The addons of abap2UI5: the overview at the root of
https://abap2ui5-addons.github.io/ and one page per addon below it, at
`/<repo>/`. Built the way the entry page abap2UI5/abap2UI5.github.io is built
(Astro, no script, nothing from another origin) and in the same look, so a
reader moves between the two sites without noticing a seam. The facts of
every addon are committed as JSON, not fetched; only the stars and the last
push come from the GitHub API at build time (`scripts/stats.mjs`), and the
build does not depend on them.

## Layout

| Path | Purpose |
| --- | --- |
| `src/data/catalog.ts` | The catalogue: every addon, in groups, in order; which addon has a site of its own |
| `src/data/addons/<repo>.json` | The facts of one addon - title, tagline, summary, features, requirements, install notes, usage snippet, links, status, license - and what an agent needs of it: `useWhen`, `entryPoints`, `dependsOn` |
| `src/data/addons.ts` | Reads the JSON at build time and holds it to the shape; a missing or empty file fails the build |
| `src/pages/index.astro` | The overview: the heading, then the groups with a tile per addon across the full width - no menu, no search, no prose |
| `src/pages/[repo].astro` | The addon page, one shape for all: title and tagline, the two buttons, then what it does, requirements, installation, usage, links |
| `src/components/Tile.astro` | One tile of the overview: title, tagline, badges |
| `src/components/Badges.astro` | The badge row, the same on the tile and on the addon page |
| `src/pages/search.json.ts` | What the family's search finds of this site: one entry per addon and tool (title, tagline, the five sections, the words of its facts, the repository as an action). abap2UI5/docs fetches it at build time into the one search index the home page https://abap2ui5.github.io/ and the playground read; the shape `{ site, url, entries }` is the same on every site of the family |
| `src/data/agents.ts` | The catalogue as an agent reads it: one record per addon in catalogue order, a projection of `catalog.ts` and the fact files and nothing else. Both endpoints below read it |
| `src/pages/addons.json.ts` | `/addons.json`, for a program: `{ schema, url, addons }`, every record with `repo`, `org`, `github`, `site`, `group`, `title`, `tagline`, `summary`, `useWhen`, `entryPoints`, `dependsOn`, `requirements`, `install`, `usage`, `cloud`, `nw702`, `readme` |
| `src/pages/llms.txt.ts` | `/llms.txt`, for a model, in the llms.txt convention: what an addon is and how it is installed, then a section per group with a link line per addon - when to use it, its entry points, what to install first. The overview's head names both (`rel="alternate"`) |
| `src/pages/404.astro`, `public/moved.js` | The 404 page of the whole domain - GitHub Pages serves it for every path no project site claims - and its one script, which forwards the old addresses of renamed addons (`/office-addin/`, `/sql-console/`) and of superseded ones (`/popups/` to the page `/legacy-popups/` here) to their new ones, with path, query and fragment. A rename is one line in `MOVED`; the test refuses a target the catalogue does not have |
| `scripts/stats.mjs` | Writes `src/data/stats.json` (stars, last push) from the GitHub API, every page of each organization of the catalogue (abap2UI5-addons, abap2UI5, abap-util) (100 a page, up to five, `test/stats.test.mjs`); run by the workflow, never fails |
| `src/layouts/Page.astro` | The document: head, the Content-Security-Policy, the top line (the wordmark, Home and Addons as tabs), the one-line foot |
| `src/styles/global.css` | The one stylesheet; the entry page's, plus the addon page |
| `public/shots/` | Optional: `<repo>.png` (or jpg, webp, gif) is shown on that addon's page. Empty today: the README images sit on GitHub's asset host and have to be saved here by hand |
| `test/site.test.mjs` | `node:test` over `dist/` |
| `.github/workflows/pages.yml` | Build + test on every PR; deploy on main |
| `.github/workflows/bump-deps.yaml` | The monthly dependency pull request (npm, the pinned actions, the template pin), a call of `addon-bump-deps.yaml` of the shared CI template of abap2UI5-addons ([rap-ext](https://github.com/abap2UI5-addons/rap-ext/blob/main/.github/ci/README.md), pinned by commit); the actions and the template pin move only with the `DEPS_TOKEN` secret. `pages.yml` stays this site's own |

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
  places an addon (group, order, own site); `addons/<repo>.json` says what
  it is. A new addon needs both; the test fails when one is missing.
- **The facts come from the addon's README and say nothing it does not say.**
  Plain text, no markdown. An empty field is right when the README is silent -
  the page then says so in one line (`requirements`, `usage`) rather than
  inventing. `status` is `stable`, `experimental`, `archived` or `unknown`,
  as the README states it; `unknown` shows nothing.
- **The agent fields are verified, not guessed.** An AI agent that builds an
  app learns from `/llms.txt` and `/addons.json` that an addon exists before
  it writes a dialog by hand. Three optional fields of the fact file feed
  them. `useWhen` is one sentence to that agent: when to reach for the addon
  instead of writing it. `entryPoints` are the classes and interfaces app
  code calls, lower case, each one a file under the repository's `src/` (on
  its default branch) and named in its README - no samples, no internals; empty for what is installed and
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
  goes, not when one is added.
- **Badges say only what is true.** Stars and "Active" (a push in the last 60
  days) come from the API at build time. "Beta" is `status: experimental`;
  "ABAP Cloud" (`cloud`) and "7.02" (`nw702`) are set by hand in the JSON,
  only where the README promises them - "the downport is linted" is not a
  promise.
- **Where a tile leads.** A tile to an addon's page here keeps the reader on
  the site: a straight arrow (→). A tile to the site of its own - every addon
  of abap2UI5-addons publishes one, a VitePress site from `site/` of its
  repository - leaves: the arrow out (↗) and `rel="external"`. Both open in
  the same tab; the test refuses `target="_blank"` on a tile.
- **Every page has the same five sections**, `what`, `requirements`,
  `install`, `usage`, `links`, in that order, present even when thin. The
  test holds every page to them. Do not add a section to one page.
- **An entry with a site of its own** (`site` in the catalogue: every addon
  of abap2UI5-addons - built from its repository's `site/`, the same shape in
  each: Home with the five sections, the README as the Guide, the Changelog,
  the same menu back to this overview) gets no page here: GitHub Pages serves
  a repository's project site at `/<repo>/` in front of anything this site
  puts there. The tile leads to that site. Its facts JSON stays: the search
  feed reads it, and the addon site's home page was generated from it. The
  entries without `site` - the apps of the organisation not set up yet, the
  developer tools of the abap2UI5 organization and the libraries of the
  abap-util organization, listed here so the overview is the one place for
  everything around the framework, and the superseded `legacy-*`
  repositories - keep their page here. Before `site` is written, the address
  is opened: it has to answer, and with the addon's own site, not with a page
  of this one.
- **Another organization is `org` on the entry.** `abap2UI5` for the
  framework's developer tools, `abap-util` for the plain ABAP libraries
  (technical-api, abap-pdf, business-api - group "ABAP utilities"). Those
  need no abap2UI5: their page and their line in `/llms.txt` say so, their
  entry points are `zabaputil_(cl|if)_...`, and an addon that needs one names
  it in `dependsOn` as `abap-util/<repo>`, after the addons it needs.
- **A superseded addon stays, in the last group.** When an addon is replaced
  (popups, layout-management and range-filter by ui-toolkit; se16n,
  table-maintenance and table-content-loader by app-system-cockpit) its
  repository is renamed `legacy-<name>` and no longer developed. The entry
  moves to the group "Superseded" under the new repository name, without
  `site`, with `status: archived`, a `label` on the tile that names the
  successor, a summary that starts with it, and a `useWhen` that tells an
  agent which addon and which class names took over - the `entryPoints` stay,
  because the old class names are what such an agent has in front of it. The
  old address forwards (`MOVED`); the test holds the group to this.
- **One script.** The policy is `script-src 'self'`; the one script is the
  overview's search box (`public/filter.js`, below), which narrows the tiles
  of the page. No menu of the groups; the family's search on
  https://abap2ui5.github.io/ finds every addon and tool from this site's
  `search.json`. No inline script, no `on…=` handler, no inline
  `style=""` - the test refuses them.
- **Nothing from another origin.** No CDN, no web font service, no analytics,
  no image from GitHub; the font, the logo and any screenshot are in `public/`.
- **The look is the entry page's.** `global.css` starts with a copy of
  abap2UI5/abap2UI5.github.io's stylesheet; change the shared part there
  first, then here.
- **Toolchain:** Node 22 (`.nvmrc`, `engines`), every dependency pinned
  exactly (astro - the version is in `package.json`), actions pinned to
  commits. Deployment needs Settings → Pages → Source: "GitHub Actions"
  once.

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
