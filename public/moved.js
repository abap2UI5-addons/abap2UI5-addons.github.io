// The addresses that moved when their repositories were renamed (2026-11-17:
// the embed-* addons; 2026-12: connector-*, app-* and the superseded legacy-*).
// GitHub Pages does not redirect a project site whose repository was renamed,
// and an addon page of this site lives at the repository's name: the old path
// is gone, and every request under it reaches the 404 page of this site - the
// organisation's root site answers for every path no project site claims.
// That page loads this script, which sends the reader to the same page under
// the new address, with the rest of the path, the query and the fragment.
// A path that matches nothing stays on the 404 page.
//
// A site that moves again, or a new rename, is one more line here.
export const MOVED = [
  ["/office-addin", "/embed-excel"],
  ["/embed-control", "/embed-ui5-control"],
  ["/rfc-connector", "/connector-rfc"],
  ["/http-connector", "/connector-http"],
  ["/launchpad-kpi", "/connector-launchpad-kpi"],
  ["/admin-cockpit", "/app-admin-cockpit"],
  ["/sql-console", "/app-sql-console"],
  // superseded: the repository is legacy-<name> now and its own site is gone,
  // the page of this overview says which addon took over
  ["/popups", "/legacy-popups"],
  ["/layout-management", "/legacy-layout-management"],
  ["/range-filter", "/legacy-range-filter"],
  ["/se16n", "/legacy-se16n"],
  ["/table-maintenance", "/legacy-table-maintenance"],
  ["/table-content-loader", "/legacy-table-content-loader"],
  ["/fork-abapToC", "/legacy-fork-abapToC"],
];

// The new address of a path, or null: "/embed-control/x" moves,
// "/embed-controls" does not.
export function movedTo(pathname) {
  for (const [from, to] of MOVED) {
    if (pathname === from || pathname.startsWith(from + "/")) {
      return to + (pathname.slice(from.length) || "/");
    }
  }
  return null;
}

if (typeof location !== "undefined") {
  const target = movedTo(location.pathname);
  if (target) location.replace(target + location.search + location.hash);
}
