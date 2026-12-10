# grapesjs-scripts

[![Patreon](https://c5.patreon.com/external/logo/become_a_patron_button.png)](https://www.patreon.com/cw/shibisty)

Visual scripting for [GrapesJS](https://grapesjs.com). Page behaviour is built from **blueprints** — node graphs in the spirit of Unreal Engine blueprints and n8n — and compiled to plain, readable JavaScript. No framework on the page, no runtime library, no `eval`.

![Blueprint editor](docs/img/07-graph.png)

- **Scripts view** next to Layers/Styles: blueprints, JS, CSS and CDN libraries — **Global**, and with grapesjs-site-pages also **Unique** (only where their conditions hold).
- **Blueprint editor**: palette, drag & drop, typed wires, inline values, details panel, variables, comments, minimap, undo/redo, copy/paste, a JavaScript tab with the exact output.
- **Element picker**: click an element in the canvas, choose a selector (or give the element a `js-` class).
- **Preview**: scripts run in the GrapesJS preview only — while editing, a click still selects.
- **Component blocks**: a component script becomes a block with parameters (traits); each instance runs its own copy.
- **CDN libraries** (jsDelivr/npm, cdnjs, popular presets, any URL) with pinned versions and SRI, loaded in the canvas, the preview and the export.
- **Output settings**: separate file or inline, minify (terser), obfuscate (javascript-obfuscator) — both loaded only when switched on.
- Works with **plain GrapesJS 0.21+** — no other plugins needed. Everything is saved in the project data.
- 23 languages for the plugin UI (the GrapesJS core locales + Ukrainian); the blueprint editor in English, Russian and Ukrainian.

A step-by-step article (in Russian): [Popup on a button click — the first blueprint](docs/article-popup.md).

## Installation

```bash
npm install grapesjs-scripts
```

```js
import grapesjs from 'grapesjs';
import scripts from 'grapesjs-scripts';

const editor = grapesjs.init({
  container: '#gjs',
  plugins: [scripts],
  pluginsOpts: {
    [scripts]: {
      // libraries: { proxy: '/plugins/grapesjs-scripts/proxy/libs-proxy.php' },
    },
  },
});
```

Without a bundler:

```html
<script src="https://unpkg.com/grapesjs"></script>
<script src="/path/to/grapesjs-scripts/dist/grapesjs-scripts.umd.cjs"></script>
<script>
  grapesjs.init({ container: '#gjs', plugins: [grapesjsScripts.default] });
</script>
```

## How it works

### Kinds of scripts

| Kind | Runs | Typical use |
|---|---|---|
| **Global** | on every page | popups, menus, anything bound to a selector |
| **Unique** (with grapesjs-site-pages) | only where its **conditions** hold, and/or where a CSS condition matches at runtime (`body.tpl-product`) | page-type behaviour, a script for one component |
| **Component** (older projects) | in every instance of a component type the script defines (a block in the Block Manager) | widgets: accordion, tabs, slider |

Without grapesjs-site-pages everything is Global. With it, the Unique section appears for blueprints, JS, CSS and libraries. A condition is one of:

- **page is / is not** a page, layout or template of pages (a layout or a template counts for every page in it, a page for its data records of grapesjs-storage);
- **component is / is not** a linked component of pages: true on a page that has the component on it, and in the component itself.

"Is" conditions are joined with **OR** (any one is enough), "is not" ones with **AND** (each must hold). A Unique item with no conditions runs everywhere. Edit them in the new-script dialog, the code editor, the filter button of a list item, or from pages (*Scripts & styles* of a record).

Conditions are stored as strings in `target.pages` (blueprints, JS, CSS) and `pages` (libraries): `<id>`, `!<id>`, `component:<id>`, `!component:<id>`. A plain id is what older versions stored (page is), so existing projects keep working. New component scripts are no longer offered; existing ones keep their section.

### Blueprints

- **Exec pins** (white) set the order of actions; **data pins** carry typed values: `string`, `number`, `boolean`, `element`, `elements`, `event`, `object`, `any`.
- **Event blocks** start chains: element events (delegated to the document — they work on every page and for elements added later), page events, timers, keys, custom events, "on start".
- **Pure blocks** (no exec pins: find elements, math, compare…) are expressions evaluated where their value is used.
- A text value on an element pin is a **CSS selector**.
- One wire per data input and per exec output (as in UE); several actions in a row — **Sequence**. An exec input takes any number of wires.
- A **JavaScript** block runs your own code with typed inputs/outputs (optionally async); **Call function / Create object / Call method** use CDN libraries (`gsap.to`, `new Swiper(el, options)`).

All 63 blocks: [nodes.md](https://github.com/shibisty/blueprintsjs/blob/master/docs/nodes.md) ([по-русски](https://github.com/shibisty/blueprintsjs/blob/master/docs/nodes.ru.md)) in the blueprintsjs docs.

### Style blocks (CSS "shaders")

The **Styles** category (the plugin's own node module, `src/nodes`) builds CSS the way a shader graph builds a material:

- **Values** — *Color*, *Length* (16 + rem), *Mix colors*, *Lighten / darken*, *Transparency*, *HSL color*, *RGB color*, *Gradient*, *Shadow*, *CSS variable* (`var(--x, fallback)`), *Get style* (computed value). Wire them into each other and into the blocks below; Math, Text and variables work too.
- **Apply to selector** — a static rule: selector, state (`:hover`, `::before`…), media (`(min-width: 768px)`) and a pin per property (`backgroundColor` → `background-color`, `__brand` → `--brand`). It has no exec pins: the editor computes the graph and the rule becomes part of the page CSS — the canvas, `editor.getCss()`, the publish and the Style Manager (a page's own rule for the same selector wins). It changes with the graph and goes away with the script, and it is never saved into the GrapesJS styles. Global / Unique / component conditions apply as for CSS items. A rule that reads something that only exists while the page runs (an action's output, an event) is reported in the script's problems.
- **Apply styles** — the same rule set while the page runs (each run replaces it); without a selector it sets inline styles of the target (or the component root). **Set CSS variable** sets `--name` on the target (the page root by default), so every rule using `var(--name)` follows: themes, scroll effects.

### Page CSS

In the CSS list, **Page CSS** (first in Unique with grapesjs-site-pages, else in Global) is the page's own GrapesJS styles as CSS — what the Style Manager wrote, and the other way round: typing in it replaces the rules, a change in the Style Manager shows up in the text. CSS items and blueprint rules are not part of it.

### Blueprint editor

| Action | How |
|---|---|
| Add a block | drag from the palette; right-click, double-click or Tab on the canvas |
| Connect | drag from a pin to a pin; drop on empty space to add a block that fits, already wired |
| Break wires | Alt + click a pin or a wire |
| Move the view / zoom | right-drag or Space + drag / mouse wheel; F fits |
| Select | click, Shift + click, drag a frame on empty space; Ctrl+A |
| Edit | Ctrl+C / V / X / D, Delete, Ctrl+Z / Y; C puts a comment around the selection |
| Pick a selector | the ⌖ button next to a selector field, then click the element in the page |

The editor opens over the whole GrapesJS UI. With [grapesjs-sidebar-tools](https://www.npmjs.com/package/grapesjs-sidebar-tools) 2.2+ it opens in a **document tab** instead (one tab per script, next to the page tabs): switch between the page and its scripts without leaving the editor, split the workspace to keep the page and the graph side by side, close a tab with `×` or **Done**. While you pick a selector, a tab that shares its area with the canvas steps aside to show the page. Open tabs come back after a reload. `workspaceTabs: false` keeps the full-screen editor.

Changes are saved to the script as you go. The **JavaScript** tab shows the exact output; clicking a `// n3 · …` line jumps to the block.

### Preview

Scripts never run while you edit. The GrapesJS **preview** (eye button, or ▶ in the Scripts view) loads the libraries, runs the page scripts and the component scripts in the canvas; leaving the preview stops them and re-renders the page from its components, so nothing they changed stays behind.

### Output

| Setting | Pros | Cons |
|---|---|---|
| **Separate file** (default, `scripts.js`) | cached by the browser; works with a strict CSP | one more file to upload next to the page |
| **Inline** | one HTML file, nothing else to upload | not cached separately; strict CSP needs `'unsafe-inline'` or a hash |
| **Minify** (terser) | smaller | harder to read in DevTools; terser is loaded from a CDN when on |
| **Obfuscate** (javascript-obfuscator) | hard to read | bigger and slower code; not real protection — the browser still runs it |

Template scripts limited to some pages go to their own file (`scripts-<page>.js`) linked only from those pages.

With *Add the tags to the exported HTML* on (default), `editor.getHtml()` carries the library tags and the script tags (or the inline code). Minify/obfuscate are async: `getHtml()` returns the processed code as soon as it is ready (it is prepared after each change); `editor.Scripts.exportPage()` / `exportSite()` always wait for it:

```js
const site = await editor.Scripts.exportSite();
// site.files: [{ name: 'scripts.js', code }], site.pages[pageId]: { libraries, scripts }
```

### Libraries

Add a library from the popular presets, by searching npm (files and SRI hashes through jsDelivr) or cdnjs, or by URL. Versions are always exact. CSS is loaded into the canvas while editing; JS only in the preview (or always, per library). With grapesjs-site-pages a library can be Unique: loaded only where its conditions hold (see *Kinds of scripts*) — not every library is needed on every page.

The npm registry, jsDelivr and cdnjs APIs are called from the browser. If a host does not answer cross-origin requests in your setup, use the bundled PHP proxy (whitelisted hosts, disk cache, stale copy on failure):

```js
pluginsOpts: { [scripts]: { libraries: { proxy: '/plugins/grapesjs-scripts/proxy/libs-proxy.php' } } }
```

Adding by URL always works.

### Component scripts

A component script defines a GrapesJS component type (`bp-…`): its HTML, CSS and parameters (shown as traits). The script runs inside each instance: **Root element** is the instance, **Component parameter** reads a trait value. The type and a block in the Block Manager are kept in step with the script; on export GrapesJS adds the script (`script-export` with `script-props`) to the page.

## Options

| Option | Default | |
|---|---|---|
| `panelId` | auto | Panel with the view buttons (found by its buttons' commands) |
| `sidebarContainer` | auto | Selector of the element the sidebar goes into |
| `nodes` | `[]` | Your own block definitions (same `type` replaces a built-in) |
| `labels` | `{}` | Plugin UI text overrides |
| `graphLabels` | `{}` | Editor text overrides by key (`ui.*`, `node.<type>`, `desc.<type>`, `cat.<id>`, `label.<English label>`, `diag.<code>`) |
| `injectCss` | `true` | Inject the plugin CSS |
| `storageKey` | `'scripts'` | Key in the project data |
| `libraries` | `{}` | `{ proxy, fetch, timeout }` for the library search |
| `output` | `{}` | `{ tools: { minify, obfuscate } }` your own functions, or `{ urls: { terser, obfuscator } }` |
| `preview` | `true` | Run the scripts in the GrapesJS preview |
| `exportHtml` | `true` | Wrap `editor.getHtml()` (see *Output*) |
| `blocksCategory` | "Scripts" | Block Manager category of component scripts |
| `workspaceTabs` | `true` | With grapesjs-sidebar-tools 2.2+: open the blueprint editor in a document tab (see *Blueprint editor*) |
| `sharedWithPages` | `true` | With grapesjs-site-pages 2.7+: keep the scripts once per site, not in every page (see *With grapesjs-site-pages*) |

### With grapesjs-site-pages

[grapesjs-site-pages](https://www.npmjs.com/package/grapesjs-site-pages) keeps every page as a whole GrapesJS project. Before 2.7 the scripts — kept in the project data — were copied into each page: a global script made on one page was missing on the others. With 2.7+ the plugin registers its `storageKey` as a **shared key**: the scripts are stored once (locally in the pages database, in remote mode in the site record on the server) and every page opened gets them. Existing per-page copies migrate on their own: the first page opened that has scripts gives them. The order of the two plugins in `plugins` does not matter; with an older pages nothing changes.

With pages 2.7+ the two plugins also link up:

- **Components both ways.** A component (blueprint or component JS) can take a pages *linked component* as the content of a new instance instead of its own HTML: *Content of a new instance* in the code editor and the new-script dialog, or the link button on a component blueprint. In pages, the "+" of Components offers our component types as a starting point (source `blueprints`).
- **Scripts & styles of a record.** Pages, layouts, templates and components get a `{}` button in the pages sidebar: it lists the Unique JS/CSS items and libraries with a checkbox each (checked — used on this record; for a layout — on every page in it; for a component — on every page that has it), the global ones, and creates new items for that record. A checkbox edits the item's conditions: checking adds "is <record>" (or removes "is not <record>"), unchecking the only condition switches the item off instead of making it global.

## API

`editor.Scripts`:

```ts
list(kind?), get(id), create(init), update(id, patchOrFn), rename(id, name), setEnabled(id, on), duplicate(id), remove(id)
build({ pageId, target, only }) // BuildResult: { code, blueprints, diagnostics, hasErrors }
codeOf(id)                      // JavaScript of one script
getSettings(), setSettings(patch)
libraries(), addLibrary(init), updateLibrary(id, patch), removeLibrary(id)
exportPage(pageId?), exportSite()
startPreview(), stopPreview()
addNode(def)
open(), openCreate(kind?), openCode(id?), openSettings(), openLibraryDialog(), edit(id) // → GraphEditor
getGraphEditor(), graphText(), registry, manager
```

**Commands:** `scripts:open`, `scripts:toggle`, `scripts:create` (`{ kind }`), `scripts:edit` (`{ id }`), `scripts:code` (`{ id }` or all), `scripts:build` (`{ pageId, target }`), `scripts:export` (`{ pageId }` or the site, Promise), `scripts:open-settings`, `scripts:add-library`.

**Events:** `scripts:change` (`{ type, id }`), `scripts:add`, `scripts:update`, `scripts:remove`, `scripts:settings`, `scripts:edit`, `scripts:preview` (`{ running }`).

## The blueprint library: @blueprintsjs

The model, the compiler, the 63 blocks and the graph editor live in the [@blueprintsjs](https://www.npmjs.com/org/blueprintsjs) packages, which work without GrapesJS; the style blocks are the plugin's own node module (`src/nodes`, exported as `grapesjsPlugin`). The plugin depends on `@blueprintsjs/core`, `/editor` and `/dom`; the UMD build of the plugin includes them, the ES build imports them.

```js
import { NodeRegistry } from '@blueprintsjs/core';
import { GraphEditor } from '@blueprintsjs/editor';
import { domPlugin, buildScript } from '@blueprintsjs/dom';
import { scriptEditor } from '@blueprintsjs/dom/editor';
import { grapesjsPlugin } from 'grapesjs-blueprints';

const registry = new NodeRegistry([], [domPlugin, grapesjsPlugin]);
const { code, diagnostics } = buildScript([blueprint], registry); // a self-starting ES5 script
new GraphEditor({ blueprint, registry, extensions: [scriptEditor()], onChange: (bp) => save(bp) }).mount();
```

Since 0.6.0 the plugin no longer re-exports the library (import it from `@blueprintsjs/*`); `VERSION` is the plugin's own (`PLUGIN_VERSION` stays as an alias).

- Writing your own blocks: [custom-nodes.md](https://github.com/shibisty/blueprintsjs/blob/master/docs/custom-nodes.md); register them with the `nodes` option or `editor.Scripts.addNode(def)`.
- Blueprint format: [schema.md](https://github.com/shibisty/blueprintsjs/blob/master/docs/schema.md); how the plugin stores scripts in the project: [docs/project-data.md](docs/project-data.md).
- Compiler, editor, translations: [blueprintsjs](https://github.com/shibisty/blueprintsjs#readme).

## Security

A blueprint is code that runs on the published site; the **JavaScript** block and **Set HTML** can do anything a script can. In a multi-user CMS only trusted roles should be allowed to save scripts — the server has to enforce it, the editor cannot. Generated literals are safe inside `<script>`; *Set text* never parses HTML. Libraries are pinned to exact versions and carry SRI hashes when the CDN gives them.

## Development

```bash
npm install
npm run typecheck
npm test            # vitest + jsdom, real GrapesJS
npm run build
npm run e2e         # headless Chrome: UI, editor, features, the article (CHROME=/path/to/chrome)
```


## Using it by name and changing options in the editor

This plugin follows the plugin contract of grapesjs-plugins-manager (its `docs/plugin-contract.md`): with the UMD bundle on the page it registers itself as `grapesjs-blueprints`, so it can be listed like an official plugin —

```js
grapesjs.init({
  plugins: ['grapesjs-blueprints'],
  pluginsOpts: { 'grapesjs-blueprints': { /* options */ } },
});
```

— and grapesjs-plugins-manager shows a form of its options (⚙ in the plugin list). The plugin function carries `meta` (id, version, option schema).

## More GrapesJS plugins of this family

They work together in one editor; take any of them on their own or all at once:

<!-- family:start — generated by `node repos.mjs readme` -->

| Plugin | What it does | Links |
| --- | --- | --- |
| **[grapesjs-plugins-manager](https://www.npmjs.com/package/grapesjs-plugins-manager)** | Switches plugins on/off, installs plugins from zip archives, edits plugin options live. | [npm](https://www.npmjs.com/package/grapesjs-plugins-manager) · [JSR](https://jsr.io/@shibisty/grapesjs-plugins-manager) · [GitHub](https://github.com/shibisty/grapesjs-plugins-manager) |
| **[grapesjs-sidebar-tools](https://www.npmjs.com/package/grapesjs-sidebar-tools)** | Dockable panels (Styles, Settings, Layers, Blocks, other plugins' views), device bar with size and zoom, document workspace with tabs. | [npm](https://www.npmjs.com/package/grapesjs-sidebar-tools) · [JSR](https://jsr.io/@shibisty/grapesjs-sidebar-tools) · [GitHub](https://github.com/shibisty/grapesjs-sidebar-tools) |
| **[grapesjs-site-pages](https://www.npmjs.com/package/grapesjs-site-pages)** | Pages, layouts, templates and linked components; per-page undo, copy/paste between pages, ZIP export/import, local storage or a REST server. | [npm](https://www.npmjs.com/package/grapesjs-site-pages) · [JSR](https://jsr.io/@shibisty/grapesjs-site-pages) · [GitHub](https://github.com/shibisty/grapesjs-pages) |
| **grapesjs-blueprints** (this one) | Visual scripts (node graphs compiled to plain JS), JavaScript and CSS of the site, CDN libraries. | [npm](https://www.npmjs.com/package/grapesjs-blueprints) · [JSR](https://jsr.io/@shibisty/grapesjs-blueprints) · [GitHub](https://github.com/shibisty/grapesjs-blueprints) |
| **[grapesjs-storage](https://www.npmjs.com/package/grapesjs-storage)** | Custom fields: templates of typed fields and the content records that fill them. | [npm](https://www.npmjs.com/package/grapesjs-storage) · [JSR](https://jsr.io/@shibisty/grapesjs-storage) · [GitHub](https://github.com/shibisty/grapesjs-storage) |
| **[grapesjs-forms](https://www.npmjs.com/package/grapesjs-forms)** | A form editor of its own; forms styled by the site's CSS, submissions to a REST API. | [npm](https://www.npmjs.com/package/grapesjs-forms) · [JSR](https://jsr.io/@shibisty/grapesjs-forms) · [GitHub](https://github.com/shibisty/grapesjs-forms) |
| **[grapesjs-fonts](https://www.npmjs.com/package/grapesjs-fonts)** | Fonts from Google Fonts, Fontshare, Fontsource and Bunny Fonts (Style Manager, text toolbar). | [npm](https://www.npmjs.com/package/grapesjs-fonts) · [JSR](https://jsr.io/@shibisty/grapesjs-fonts) · [GitHub](https://github.com/shibisty/grapesjs-fonts) |
| **[grapesjs-cloud-assets](https://www.npmjs.com/package/grapesjs-cloud-assets)** | Media from Dropbox, Google Drive, OneDrive, Box and S3-compatible storages. | [npm](https://www.npmjs.com/package/grapesjs-cloud-assets) · [JSR](https://jsr.io/@shibisty/grapesjs-cloud-assets) · [GitHub](https://github.com/shibisty/grapes-cloud) |
| **[grapesjs-darkreader](https://www.npmjs.com/package/grapesjs-darkreader)** | A generated dark or light theme of the site (Dark Reader), a theme toggle for visitors. | [npm](https://www.npmjs.com/package/grapesjs-darkreader) · [JSR](https://jsr.io/@shibisty/grapesjs-darkreader) · [GitHub](https://github.com/shibisty/grapesjs-darkreader) |
| **[grapesjs-context-menu](https://www.npmjs.com/package/grapesjs-context-menu)** | Right-click menu in the canvas and the Layer Manager, clickable hierarchy badge. | [npm](https://www.npmjs.com/package/grapesjs-context-menu) · [JSR](https://jsr.io/@shibisty/grapesjs-context-menu) · [GitHub](https://github.com/shibisty/grapesjs-context-menu) |
| **[grapesjs-export-jsx](https://www.npmjs.com/package/grapesjs-export-jsx)** | Exports the page as a React component (JSX + CSS). | [npm](https://www.npmjs.com/package/grapesjs-export-jsx) · [JSR](https://jsr.io/@shibisty/grapesjs-export-jsx) · [GitHub](https://github.com/shibisty/grapesjs-react) |
| **[grapesjs-ruler](https://www.npmjs.com/package/grapesjs-ruler)** | Rulers around the canvas, crosshair, draggable guides. | [npm](https://www.npmjs.com/package/grapesjs-ruler) · [JSR](https://jsr.io/@shibisty/grapesjs-ruler) · [GitHub](https://github.com/shibisty/grapesjs-ruler) |

Built on them: **[luna-studio](https://github.com/shibisty/luna-studio)** — the site editor with all these plugins as a local app: a site kept as a folder at localhost, archive export, editing a Luna dashboard's site directly; with an MCP server, so Claude can build the site in the editor.

<!-- family:end -->

## License

MIT

[![Patreon](https://c5.patreon.com/external/logo/become_a_patron_button.png)](https://www.patreon.com/cw/shibisty)

If this project helps you, consider supporting its development on Patreon ❤️
