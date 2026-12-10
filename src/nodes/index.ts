/**
 * The node module of this editor: GrapesJS nodes for @blueprintsjs/dom scripts — the "Styles"
 * category (colours, lengths, gradients, shadows, CSS variables), static rules worked out ahead
 * of time ("Apply to selector" → page CSS) and runtime styles. DOM-free; uses only the
 * published @blueprintsjs/core and @blueprintsjs/dom.
 */
import { NodeRegistry, definePlugin, type BlueprintPlugin, type NodeDef } from '@blueprintsjs/core';
import { SCRIPT, domPlugin, type ScriptNodeDef } from '@blueprintsjs/dom';
import { CSS_NODES, STYLE_CATEGORY } from './style';

export { CSS_NODES, STYLE_CATEGORY, RULE_NODE, APPLY_NODE, cssProperty, withState, styleObject } from './style';
export { staticCss, staticCssText } from './static';
export type { StaticCss, StaticRule } from './static';

/** Header colour of the style nodes. */
export const STYLE_COLOR = '#ad1457';

/**
 * The GrapesJS plugin of script graphs: the "Styles" category and its nodes. Needs the scripting
 * plugin (`domPlugin`) in the same registry: its pin types and compiler.
 */
export const grapesjsPlugin: BlueprintPlugin = definePlugin({
  name: 'grapesjs',
  categories: [{ id: STYLE_CATEGORY, title: 'Styles', color: STYLE_COLOR }],
  nodes: CSS_NODES.map((n): NodeDef => ({ ...n, graph: n.graph ?? SCRIPT })),
});

/** A registry with the scripting nodes, the GrapesJS nodes and `extra` (same type replaces). */
export function createGrapesRegistry(extra: ScriptNodeDef[] = []): NodeRegistry {
  return new NodeRegistry(extra, [domPlugin, grapesjsPlugin]);
}
