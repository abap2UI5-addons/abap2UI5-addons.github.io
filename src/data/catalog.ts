/* The catalogue: every addon of github.com/abap2UI5-addons, and what belongs
 * beside them from github.com/abap2UI5 and github.com/abap-util, in groups, in
 * the order the overview shows them. The facts of an addon - what it does,
 * what it needs, how it is installed - live in src/data/addons/<repo>.json;
 * this file only places it. A new addon is one line here and one JSON file
 * there.
 *
 * `site` names an addon that publishes a site of its own at
 * https://abap2ui5-addons.github.io/<repo>/ - the VitePress site of its
 * repository (site/, the same shape in every addon), which GitHub Pages
 * serves in front of anything this site would put at that address. For such
 * an addon the overview's tile leads there, marked as leaving this site, and
 * this site builds no page. Every addon of abap2UI5-addons has one; the
 * entries without `site` are the ones that do not (yet), the repositories of
 * the other organizations (`org`: abap2UI5, abap-util) and the superseded
 * legacy-* repositories.
 *
 * `label` is one more badge on the tile: where a site that is not an addon
 * site leads, or - in the last group - which addon took over. */

export type Entry = { repo: string; site?: string; label?: string; org?: string };
export const orgOf = (e: Entry) => e.org ?? "abap2UI5-addons";
export type Group = { id: string; title: string; lead: string; entries: Entry[] };

// Grouped by what a reader is after, not by technique: an app to install and
// use, pieces to build an app from, the app inside another host (embed-*),
// the app from another system (connector-*), the other ways to reach apps
// from elsewhere, what many apps in production need, the plain ABAP
// libraries of the abap-util organization, the tools a developer works with -
// and, last, what was superseded: the repositories that are no longer
// developed (legacy-*), kept so that whoever meets their class names learns
// where to go. Those have no site of their own any more and say so on their
// tile (`label`).
export const groups: Group[] = [
  {
    id: "apps",
    title: "Ready-made apps",
    lead: "Install and open: classic transactions and tools of the SAP GUI, running in the browser.",
    entries: [
      { repo: "app-system-cockpit", site: "https://abap2ui5-addons.github.io/app-system-cockpit/" },
      { repo: "app-sql-console", site: "https://abap2ui5-addons.github.io/app-sql-console/" },
      { repo: "app-pdf-forms", site: "https://abap2ui5-addons.github.io/app-pdf-forms/", label: "Editor in the browser" },
    ],
  },
  {
    id: "building-blocks",
    title: "Building blocks",
    lead: "Pieces to build your own apps from: popups, user layouts and selection screens, the report model and controls.",
    entries: [
      { repo: "ui-toolkit", site: "https://abap2ui5-addons.github.io/ui-toolkit/" },
      { repo: "abap-cloud-gui", site: "https://abap2ui5-addons.github.io/abap-cloud-gui/" },
      { repo: "rap-ext", site: "https://abap2ui5-addons.github.io/rap-ext/" },
      { repo: "custom-controls", site: "https://abap2ui5-addons.github.io/custom-controls/" },
    ],
  },
  {
    id: "embed",
    title: "Embed",
    lead: "Your apps inside another host: Excel, Microsoft Teams, your own UI5 app or Fiori elements page, any web page, a native mobile app.",
    entries: [
      { repo: "embed-excel", site: "https://abap2ui5-addons.github.io/embed-excel/" },
      { repo: "embed-teams" },
      { repo: "embed-ui5-control" },
      { repo: "embed-webcomponent" },
      { repo: "embed-mobile" },
    ],
  },
  {
    id: "connectors",
    title: "Connectors",
    lead: "Your apps from another system: one system's users run the apps of another, over RFC or HTTP.",
    entries: [
      { repo: "connector-rfc", site: "https://abap2ui5-addons.github.io/connector-rfc/" },
      { repo: "connector-http", site: "https://abap2ui5-addons.github.io/connector-http/" },
    ],
  },
  {
    id: "integration",
    title: "Integration",
    lead: "Your apps beyond the abap2UI5 page: the Fiori Launchpad, your own frontend artefacts and AI agents.",
    entries: [
      { repo: "connector-launchpad-kpi", site: "https://abap2ui5-addons.github.io/connector-launchpad-kpi/" },
      { repo: "custom-controls-customer", site: "https://abap2ui5-addons.github.io/custom-controls-customer/" },
      { repo: "abap-agent-runtime", site: "https://abap2ui5-addons.github.io/abap-agent-runtime/" },
    ],
  },
  {
    id: "operations",
    title: "Operations",
    lead: "What many apps in production need: configuration in tables, real locks and an administrator's view.",
    entries: [
      { repo: "config-management", site: "https://abap2ui5-addons.github.io/config-management/" },
      { repo: "lock-manager", site: "https://abap2ui5-addons.github.io/lock-manager/" },
      { repo: "app-admin-cockpit", site: "https://abap2ui5-addons.github.io/app-admin-cockpit/" },
    ],
  },
  {
    id: "abap-util",
    title: "ABAP utilities",
    lead: "Plain ABAP libraries of the abap-util organization, usable without abap2UI5: logging and the application log, mail, jobs, locks and xlsx behind one class, PDF forms as ABAP classes, the logistics BAPIs as classes.",
    entries: [
      { repo: "technical-api", org: "abap-util" },
      { repo: "abap-pdf", org: "abap-util" },
      { repo: "business-api", org: "abap-util" },
    ],
  },
  {
    id: "developer-tools",
    title: "Developer tools",
    lead: "What goes into your editor, your pipeline or your agent once you build apps for real.",
    entries: [
      { repo: "linter", org: "abap2UI5" },
      { repo: "vscode-extension", org: "abap2UI5" },
      { repo: "mcp-server", org: "abap2UI5" },
      { repo: "app-template", org: "abap2UI5" },
      { repo: "headless-frontend", org: "abap2UI5" },
    ],
  },
  {
    id: "superseded",
    title: "Superseded",
    lead: "No longer developed, listed so that their class names lead to the successor: ui-toolkit took over popups, layout-management and range-filter; app-system-cockpit took over se16n, table-maintenance, table-content-loader and the transport of copies of fork-abapToC.",
    entries: [
      { repo: "legacy-popups", label: "Use ui-toolkit" },
      { repo: "legacy-layout-management", label: "Use ui-toolkit" },
      { repo: "legacy-range-filter", label: "Use ui-toolkit" },
      { repo: "legacy-se16n", label: "Use app-system-cockpit" },
      { repo: "legacy-table-maintenance", label: "Use app-system-cockpit" },
      { repo: "legacy-table-content-loader", label: "Use app-system-cockpit" },
      { repo: "legacy-fork-abapToC", label: "Ported into app-system-cockpit" },
    ],
  },
];

export const entries: Entry[] = groups.flatMap((g) => g.entries);
