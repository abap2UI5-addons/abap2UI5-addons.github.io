# abap2UI5-addons.github.io

The addons of abap2UI5 at <https://abap2ui5-addons.github.io/>: an overview
of every repository of [abap2UI5-addons](https://github.com/abap2UI5-addons)
and the developer tools of abap2UI5, one tile each. A tile leads straight to
the repository on GitHub - or, for the PDF form editor, the report converter
and the linter's rules, to that tool in the browser.

```bash
npm ci
npm run dev      # http://localhost:4321/
npm run check    # build + test, what CI runs
```

A new addon is one line in `src/data/catalog.ts` and one file in
`src/data/addons/<repo>.json`. See [AGENTS.md](AGENTS.md) for the rules.

For AI agents that build abap2UI5 apps the same catalogue is published as
[`/llms.txt`](https://abap2ui5-addons.github.io/llms.txt) and
[`/addons.json`](https://abap2ui5-addons.github.io/addons.json): when to use
an addon, the classes app code calls and the repositories to install first.
