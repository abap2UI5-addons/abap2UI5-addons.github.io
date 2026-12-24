// What the built site must keep, read off dist/ after `npm run build`.
// node:test, no browser: the pages are static HTML, so the properties worth
// holding are in the files - every addon of the catalogue has a tile that
// leads to its repository (or to its tool site), no page of its own here,
// no script, nothing loaded from outside dist/.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const DIST = path.join(import.meta.dirname, "..", "dist");
const home = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
const facts = fs.readdirSync(path.join(import.meta.dirname, "..", "src", "data", "addons")).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
const catalog = fs.readFileSync(path.join(import.meta.dirname, "..", "src", "data", "catalog.ts"), "utf8");
// every entry of the catalogue: repository, organization, and the tool site of the few that have one
const listed = [...catalog.matchAll(/\{ repo: "([^"]+)"([^}]*)\}/g)].map((m) => ({ repo: m[1], org: /org: "([^"]+)"/.exec(m[2])?.[1] ?? "abap2UI5-addons", site: /site: "([^"]+)"/.exec(m[2])?.[1], label: /label: "([^"]+)"/.exec(m[2])?.[1] }));
const githubOf = (e) => `https://github.com/${e.org}/${e.repo}`;
const esc = (u) => u.replace(/[.\/]/g, "\\$&");
const hosts = ["abap-documents.github.io", "abap2ui5.github.io", "abap2ui5-addons.github.io", "github.com/abap2UI5"];

function noScript(html, name, { search = false } = {}) {
  // no script but the search box: public/filter.js, a module of this
  // origin that narrows the tiles, on the overview only
  if (search) {
    assert.equal((html.match(/<script\b/gi) || []).length, 1, `${name}: one script`);
    assert.match(html, /<script type="module" src="\/filter\.js"><\/script>/, `${name}: the search module`);
    html = html.replace(/<script type="module" src="\/filter\.js"><\/script>/, "");
  }
  assert.doesNotMatch(html, /<script\b/i, `${name}: a script`);
  assert.doesNotMatch(html, /\son[a-z]+=/i, `${name}: an inline event handler`);
  assert.doesNotMatch(html, /\sstyle="/i, `${name}: an inline style the policy would refuse`);
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(csp, `${name}: a Content-Security-Policy meta`);
  assert.match(csp[1], /script-src 'self'(;|$)/);
}
function localOnly(html, name) {
  for (const ref of [...html.matchAll(/\s(?:src|href)="([^"#]+)"/g)].map((m) => m[1]).filter((u) => u.startsWith("/"))) {
    const file = path.join(DIST, ref.slice(1) || "index.html");
    const target = fs.existsSync(file) && fs.statSync(file).isDirectory() ? path.join(file, "index.html") : file;
    assert.ok(fs.existsSync(target), `${name}: ${ref} is not in dist/`);
  }
  for (const m of html.matchAll(/\s(?:src)="(https?:[^"]+)"/g)) assert.fail(`${name} loads ${m[1]}`);
  assert.doesNotMatch(html, /rel="stylesheet" href="https?:/);
}

test("every addon in the catalogue has a fact file, and every fact file is in the catalogue", () => {
  const listed = [...catalog.matchAll(/repo: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...listed].sort(), [...facts].sort());
  assert.ok(facts.length >= 20, `${facts.length} addons`);
});

test("the overview is the greeting and a tile per addon", () => {
  assert.match(home, /<h1 class="welcome">[\s\S]*Addons &amp; Tools/);
  // a tile leads to the repository, or to the tool site of the few that have
  // one, named by a badge: it leaves this site, rel="external", same tab
  for (const e of listed) {
    assert.match(home, new RegExp(`<a class="tile" href="${esc(e.site ?? githubOf(e))}" rel="external">`), `${e.repo}: its tile leads to its ${e.site ? "tool site" : "repository"}`);
    if (e.site) {
      assert.ok(hosts.some((h) => e.site.includes(h)), `${e.repo}: ${e.site} is not one of the project's places`);
      assert.ok(e.label, `${e.repo}: a tile that does not lead to the repository says where it leads`);
    }
  }
  assert.deepEqual(listed.filter((e) => e.site).map((e) => e.repo).sort(), ["abap-cloud-gui", "app-pdf-form-editor", "linter"], "the tool sites; every other tile leads to GitHub");
  assert.equal((home.match(/class="badge where"/g) || []).length, 3, "each of them names where it leads");
  assert.doesNotMatch(home, /<a class="tile[^"]*"[^>]*target="_blank"/, "no tile leaves in a new tab");
  assert.doesNotMatch(home, /class="badge (beta|active)"/, "no Beta, no Active badge");
  assert.doesNotMatch(home, /github\.com\/abap-util\//, "no tile of the abap-util organization");
  // the stars, where a tile has them, are the last badge of its row
  const rows = home.split('<span class="badges">').slice(1).map((r) => r.slice(0, r.indexOf("</a>")));
  for (const r of rows) {
    const at = r.indexOf('class="badge stars"');
    if (at > -1) assert.doesNotMatch(r.slice(at + 1), /class="badge /, "the stars come last");
  }
  assert.ok((home.match(/class="badge cloud"/g) || []).length >= 6, "the ABAP Cloud addons say so");
  assert.doesNotMatch(home, /<header(?! class="family-bar")|<nav class="nav"|class="intro"/, "no second header or introductory prose");
  for (const id of [...catalog.matchAll(/id: "([^"]+)"/g)].map((m) => m[1])) {
    assert.match(home, new RegExp(`<section class="group" id="${id}"`), `#${id} is a section`);
  }
  assert.doesNotMatch(home, /<nav class="toc"|toc\.js/, "no menu of the groups");
  // the search box narrows the tiles of this page (public/filter.js): every
  // tile carries what it is searched by
  assert.match(home, /<div class="search" id="search" role="search" hidden>/, "the search box");
  assert.doesNotMatch(home, /<form/, "no form");
  assert.ok(fs.existsSync(path.join(DIST, "filter.js")), "filter.js");
  const tiles = (home.match(/<a class="tile/g) || []).length;
  assert.ok(tiles >= 20, `${tiles} tiles`);
  assert.equal((home.match(/<li data-search="/g) || []).length, tiles, "every tile can be searched");
  assert.match(home, /popovertarget="family-roles">Addons &amp; Tools/);
  assert.match(home, /href="\/" target="_self" aria-current="true"/);
  noScript(home, "index", { search: true });
  localOnly(home, "index");
});

test("no addon has a page here: it is read in its repository", () => {
  for (const r of facts) assert.ok(!fs.existsSync(path.join(DIST, r)), `${r}/ is not built`);
});

test("the canonical address of the overview is the published one", () => {
  assert.match(home, /<link rel="canonical" href="https:\/\/abap2ui5-addons\.github\.io\/">/);
});

test("the search feed: every addon and tool once, leading to its repository or its tool site", () => {
  const feed = JSON.parse(fs.readFileSync(path.join(DIST, "search.json"), "utf8"));
  assert.equal(feed.site, "Addons & Tools");
  assert.equal(feed.url, "https://abap2ui5-addons.github.io/");
  assert.deepEqual(feed.entries.map((e) => e.code).sort(), [...facts].sort(), "one entry per addon");
  for (const e of feed.entries) {
    assert.ok(e.title && e.text, `${e.code}: a title and a line`);
    const entry = listed.find((l) => l.repo === e.code);
    assert.equal(e.url, entry.site ?? githubOf(entry), `${e.code}: its tool site, or its repository`);
    assert.deepEqual(e.headings, [], `${e.code}: no page of sections to land in`);
    // the repository beside a tool site; a hit that already is the repository needs no second link
    assert.deepEqual(e.links, entry.site ? [{ label: "Repository", url: githubOf(entry) }] : [], `${e.code}: the repository`);
  }
});

test("the namespaces page lists every repository and no object is in two of them", () => {
  const html = fs.readFileSync(path.join(DIST, "namespaces", "index.html"), "utf8");
  noScript(html, "namespaces");
  localOnly(html, "namespaces");
  const data = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "src", "data", "objects.json"), "utf8"));
  assert.ok(data.repos.length >= 15, `${data.repos.length} repositories`);
  for (const r of data.repos) assert.match(html, new RegExp(`<summary>${r.repo} `), `${r.repo} is listed`);
  // the same object in two repositories: installed together, the second
  // overwrites the first
  const seen = new Map();
  for (const r of data.repos) for (const o of r.objects) {
    const k = `${o.type} ${o.name}`;
    assert.ok(!seen.has(k) || seen.get(k) === r.repo, `${k} is in ${seen.get(k)} and ${r.repo}`);
    seen.set(k, r.repo);
  }
  // linked from the abap2UI5 documentation (resources/addons), not from the overview
});

test("the addresses that are gone land on the 404 page, which forwards them to the repository", async () => {
  const page = fs.readFileSync(path.join(DIST, "404.html"), "utf8");
  assert.match(page, /<script type="module" src="\/moved\.js"><\/script>/, "the forwarder");
  assert.match(page, /<meta name="robots" content="noindex">/);
  assert.match(page, /href="https:\/\/github\.com\/abap2UI5-addons\/embed-excel"/, "a link for a reader without script");
  const { movedTo } = await import(path.join(DIST, "moved.js"));
  const addons = "https://github.com/abap2UI5-addons/";
  assert.equal(movedTo("/app-pdf-forms/"), "https://abap-documents.github.io/app-pdf-form-editor/");
  // the site an addon published, whatever page of it
  assert.equal(movedTo("/rap-runtime/"), addons + "rap-runtime");
  assert.equal(movedTo("/lock-manager/guide"), addons + "lock-manager");
  assert.equal(movedTo("/linter/"), "https://github.com/abap2UI5/linter");
  // the names of before the renames, and of what was merged into another addon
  assert.equal(movedTo("/office-addin/guide/install"), addons + "embed-excel");
  assert.equal(movedTo("/embed-control"), addons + "embed-ui5-control");
  assert.equal(movedTo("/embed-controls/"), null, "a path that only starts like one");
  assert.equal(movedTo("/http-connector/guide"), addons + "connector-http");
  assert.equal(movedTo("/popups/"), addons + "ui-toolkit");
  assert.equal(movedTo("/se16n"), addons + "app-basis-tools");
  assert.equal(movedTo("/app-system-cockpit/"), addons + "app-basis-tools");
  assert.equal(movedTo("/rap-ext/"), addons + "rap-runtime");
  assert.equal(movedTo("/connector-launchpad-kpi/"), addons + "launchpad-kpi");
  assert.equal(movedTo("/custom-controls-customer/"), addons + "customer-frontend-extension");
  assert.equal(movedTo("/abap-agent-runtime/"), addons + "mcp-app-endpoint");
  // every addon of the catalogue forwards to its repository - but for the ones with a site that stays
  for (const e of listed) {
    const stays = e.site?.startsWith(`https://abap2ui5-addons.github.io/${e.repo}/`);
    assert.equal(movedTo(`/${e.repo}/`), stays ? null : githubOf(e), `/${e.repo}/`);
  }
});

// What an agent that builds an app reads: addons.json (a program) and
// llms.txt (a model), both from the catalogue and the fact files.
const order = [...catalog.matchAll(/repo: "([^"]+)"/g)].map((m) => m[1]);
const fact = (r) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "src", "data", "addons", `${r}.json`), "utf8"));

test("the agent fields of the fact files: when to use it, what to call, what it needs", () => {
  for (const r of facts) {
    const a = fact(r);
    assert.ok(typeof a.useWhen === "string" && /^[A-Z].*\.$/.test(a.useWhen) && a.useWhen.length >= 40, `${r}: useWhen is one sentence for an agent`);
    assert.doesNotMatch(a.useWhen, /\n/, `${r}: useWhen is one line`);
    for (const key of ["entryPoints", "dependsOn"]) {
      if (a[key] === undefined) continue; // not verified: left out, not guessed
      assert.ok(Array.isArray(a[key]), `${r}: ${key} is a list`);
      assert.equal(new Set(a[key]).size, a[key].length, `${r}: ${key} names nothing twice`);
    }
    // a class or an interface of the z2ui5 namespace, in lower case
    for (const c of a.entryPoints ?? []) assert.match(c, /^z2ui5_(cl|if)_[a-z0-9_]+$/, `${r}: entry point ${c}`);
    const deps = a.dependsOn ?? [];
    deps.forEach((d, i) => {
      assert.match(d, /^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9._-]+$/, `${r}: dependsOn ${d} is <org>/<repo>`);
      const [org, repo] = d.split("/");
      assert.notEqual(d, "abap2UI5/abap2UI5", `${r}: the core is not named, every addon needs it`);
      assert.notEqual(repo, r, `${r} does not depend on itself`);
      // a repository of the project is one of the catalogue, under the organization the catalogue gives it
      if (org === "abap2UI5-addons" || org === "abap2UI5") {
        assert.ok(facts.includes(repo), `${r}: dependsOn ${d} is not in the catalogue`);
        const listedOrg = new RegExp(`repo: "${repo}"[^}]*org: "abap2UI5"`).test(catalog) ? "abap2UI5" : "abap2UI5-addons";
        assert.equal(org, listedOrg, `${r}: ${repo} is a repository of ${listedOrg}`);
        // the list is complete and in install order: what a dependency needs comes before it
        for (const dd of fact(repo).dependsOn ?? []) {
          assert.ok(deps.indexOf(dd) > -1 && deps.indexOf(dd) < i, `${r}: ${d} needs ${dd}, which has to be listed before it`);
        }
      }
    });
  }
  // the case the fields were made for
  assert.deepEqual(fact("app-basis-tools").dependsOn, ["abap2UI5-addons/ui-toolkit"]);
  assert.ok(fact("ui-toolkit").entryPoints.includes("z2ui5_cl_utk_pop_confirm"));
});

test("addons.json: every addon once, in catalogue order, with the facts of its file", () => {
  const feed = JSON.parse(fs.readFileSync(path.join(DIST, "addons.json"), "utf8"));
  assert.equal(feed.schema, 2);
  assert.equal(feed.url, "https://abap2ui5-addons.github.io/");
  assert.deepEqual(feed.addons.map((a) => a.repo), order, "catalogue order");
  const groupIds = [...catalog.matchAll(/id: "([^"]+)"/g)].map((m) => m[1]);
  const keys = ["repo", "org", "github", "site", "group", "title", "tagline", "summary", "useWhen", "entryPoints", "dependsOn", "requirements", "install", "usage", "cloud", "nw702", "readme"];
  for (const a of feed.addons) {
    assert.deepEqual(Object.keys(a), keys, `${a.repo}: the fields, in this order`);
    const f = fact(a.repo);
    assert.match(a.org, /^(?:abap2UI5(?:-addons)?|abap-documents)$/, `${a.repo}: org`);
    assert.equal(a.github, `https://github.com/${a.org}/${a.repo}`);
    assert.equal(a.readme, `https://raw.githubusercontent.com/${a.org}/${a.repo}/HEAD/README.md`);
    assert.equal(a.site, listed.find((l) => l.repo === a.repo).site ?? null, `${a.repo}: its tool site, or none`);
    assert.ok(groupIds.includes(a.group), `${a.repo}: group ${a.group}`);
    // a projection: nothing but what the file says
    for (const key of ["title", "tagline", "summary", "requirements", "install", "usage"]) assert.deepEqual(a[key], f[key], `${a.repo}: ${key}`);
    assert.equal(a.useWhen, f.useWhen ?? null, `${a.repo}: useWhen`);
    assert.deepEqual(a.entryPoints, f.entryPoints ?? [], `${a.repo}: entryPoints`);
    assert.deepEqual(a.dependsOn, f.dependsOn ?? null, `${a.repo}: dependsOn`);
    assert.equal(a.cloud, f.cloud === true);
    assert.equal(a.nw702, f.nw702 === true);
  }
  // the groups are contiguous, in the catalogue's order
  assert.deepEqual([...new Set(feed.addons.map((a) => a.group))], groupIds);
});

test("llms.txt: the convention, every addon with what to call and what to install first", () => {
  const txt = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
  const lines = txt.split("\n");
  assert.equal(lines[0], "# abap2UI5 Addons & Tools", "one H1, first");
  assert.equal(lines.filter((l) => /^# /.test(l)).length, 1);
  assert.match(lines[2], /^> \S/, "the summary as a blockquote");
  assert.match(txt, /abapGit/, "how an addon is installed");
  assert.match(txt, /https:\/\/abap2ui5-addons\.github\.io\/addons\.json/, "names the machine-readable form");
  assert.match(txt, /\]\(https:\/\/github\.com\/abap2UI5\/abap2UI5\/blob\/main\/llms\.txt\)/, "the core's map");
  assert.match(txt, /\]\(https:\/\/abap2ui5\.github\.io\/docs\/llms\.txt\)/, "the documentation's map");
  // one section per group, by its title; the building blocks first
  const titles = [...catalog.matchAll(/id: "[^"]+",\s*title: "([^"]+)"/g)].map((m) => m[1]);
  const h2 = lines.filter((l) => l.startsWith("## ")).map((l) => l.slice(3));
  assert.deepEqual(h2, ["Building blocks", ...titles.filter((t) => t !== "Building blocks"), "Related"]);
  // every addon once, as a link line, inside its group in catalogue order
  const listed = [];
  for (const r of order) {
    const a = fact(r);
    const mine = lines.filter((l) => new RegExp(`^- \\[[^\\]]+\\]\\(https://raw\\.githubusercontent\\.com/(?:abap2UI5(?:-addons)?|abap-documents)/${r}/HEAD/README\\.md\\): `).test(l));
    assert.equal(mine.length, 1, `${r}: one link line`);
    listed.push(lines.indexOf(mine[0]));
    assert.ok(mine[0].includes(`[${a.title}]`) && mine[0].includes(a.useWhen), `${r}: its title and when to use it`);
    for (const c of a.entryPoints ?? []) assert.ok(mine[0].includes(`\`${c}\``), `${r}: names ${c}`);
    for (const d of a.dependsOn ?? []) assert.ok(mine[0].includes(d), `${r}: names ${d}`);
    assert.match(mine[0], new RegExp(`Repository: https://github\\.com/(?:abap2UI5(?:-addons)?|abap-documents)/${r}$`), `${r}: its repository`);
  }
  const blocks = order.filter((r) => new RegExp(`id: "building-blocks"[\\s\\S]*?repo: "${r}"[\\s\\S]*?id: "embed"`).test(catalog));
  assert.ok(blocks.length >= 4, "the building blocks of the catalogue");
  const at = (r) => listed[order.indexOf(r)];
  for (const r of order) if (!blocks.includes(r)) assert.ok(at(r) > Math.max(...blocks.map(at)), `${r} comes after the building blocks`);
  for (const part of [blocks, order.filter((r) => !blocks.includes(r))]) assert.deepEqual([...part].sort((a, b) => at(a) - at(b)), part, "catalogue order");
  // plain text of this site: no markup a page would need a policy for
  assert.doesNotMatch(txt, /<script|<style|<img/i);
  // the overview names both, for whoever reads the head
  assert.match(home, /<link rel="alternate" type="text\/markdown" href="\/llms\.txt"/);
  assert.match(home, /<link rel="alternate" type="application\/json" href="\/addons\.json"/);
});

test("browser demos and development status are discoverable", () => {
  for (const repo of ["app-basis-tools", "app-sql-console", "app-admin-cockpit", "app-interface-monitor", "custom-controls"]) {
    assert.ok(home.includes(`class="demo-link" href="https://abap2ui5-addons.github.io/${repo}/"`), repo);
  }
  assert.equal(fact("app-interface-monitor").status, "experimental");
  assert.ok(home.includes('class="badge phase">Experimental'));
});
