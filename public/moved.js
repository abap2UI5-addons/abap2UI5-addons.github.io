// Where an address of this domain leads that is no page any more. An addon
// is read in its repository on GitHub: the sites the addons published at
// /<repo>/ and the addon pages of this site are gone (2026-12), and so are
// the addresses of before the renames (2026-11-17, and 2026-12: the apps as
// app-*, the connectors as connector-*, popups, range-filter and
// layout-management into ui-toolkit, the table apps and abapToC into
// app-system-cockpit, which is app-basis-tools since 2026-12-03; and
// rap-ext, connector-launchpad-kpi, custom-controls-customer and
// abap-agent-runtime, renamed 2026-12-03). GitHub
// Pages serves the 404 page of this site for every path no project site
// claims; that page loads this script, which sends the reader to the
// repository. The rest of the path is dropped - a
// repository has no /guide. A path that matches nothing stays on the 404
// page.
//
// The report converter still publishes its own site. The form editor moved.
//
// A new rename, or a new addon without a site, is one more line.
const ADDONS = "https://github.com/abap2UI5-addons/";
const TOOLS = "https://github.com/abap2UI5/";
const UTIL = "https://github.com/abap-util/";
export const MOVED = [
  // the repositories, by their names of today
  ...["app-basis-tools", "app-sql-console", "ui-toolkit", "rap-runtime", "custom-controls", "embed-excel", "embed-teams",
    "embed-ui5-control", "embed-webcomponent", "embed-mobile", "connector-rfc", "connector-http", "launchpad-kpi",
    "customer-frontend-extension", "mcp-app-endpoint", "config-management", "lock-manager", "app-admin-cockpit", "app-interface-monitor",
  ].map((r) => [`/${r}`, ADDONS + r]),
  ...["linter", "vscode-extension", "mcp-server", "app-template", "headless-frontend"].map((r) => [`/${r}`, TOOLS + r]),
  ...["technical-api", "abap-pdf", "business-api"].map((r) => [`/${r}`, UTIL + r]),
  ["/app-pdf-form-editor", "https://github.com/abap-documents/app-pdf-form-editor"],
  ["/app-pdf-forms", "https://abap-documents.github.io/app-pdf-form-editor/"],
  // and by the names they had
  ["/office-addin", ADDONS + "embed-excel"],
  ["/embed-control", ADDONS + "embed-ui5-control"],
  ["/http-connector", ADDONS + "connector-http"],
  ["/rfc-connector", ADDONS + "connector-rfc"],
  ["/rap-ext", ADDONS + "rap-runtime"],
  ["/connector-launchpad-kpi", ADDONS + "launchpad-kpi"],
  ["/custom-controls-customer", ADDONS + "customer-frontend-extension"],
  ["/abap-agent-runtime", ADDONS + "mcp-app-endpoint"],
  ["/admin-cockpit", ADDONS + "app-admin-cockpit"],
  ["/sql-console", ADDONS + "app-sql-console"],
  ["/app-system-cockpit", ADDONS + "app-basis-tools"],
  ["/popups", ADDONS + "ui-toolkit"],
  ["/range-filter", ADDONS + "ui-toolkit"],
  ["/layout-management", ADDONS + "ui-toolkit"],
  ["/se16n", ADDONS + "app-basis-tools"],
  ["/table-maintenance", ADDONS + "app-basis-tools"],
  ["/table-content-loader", ADDONS + "app-basis-tools"],
  ["/fork-abapToC", ADDONS + "app-basis-tools"],
];

// The repository a path leads to, or null: "/embed-control/x" moves,
// "/embed-controls" does not.
export function movedTo(pathname) {
  for (const [from, to] of MOVED) {
    if (pathname === from || pathname.startsWith(from + "/")) return to;
  }
  return null;
}

if (typeof location !== "undefined") {
  const target = movedTo(location.pathname);
  if (target) location.replace(target);
}
