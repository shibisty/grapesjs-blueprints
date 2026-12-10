import { afterEach, describe, expect, it } from 'vitest';
import { validateBlueprint, type Blueprint } from '@blueprintsjs/core';
import { buildScript, SCRIPT } from '@blueprintsjs/dom';
import { GraphEditor, createText } from '@blueprintsjs/editor';
import { ru as editorRu } from '@blueprintsjs/editor/locales';
import { scriptEditor } from '@blueprintsjs/dom/editor';
import { ru as domRu } from '@blueprintsjs/dom/locales';
import { CSS_NODES, createGrapesRegistry, cssProperty, grapesjsPlugin, staticCss, withState } from '../src/nodes';
import { locales } from '../src/nodes/locales';

const registry = createGrapesRegistry();

function graph(nodes: [string, string, Record<string, unknown>?][], links: string[] = []): Blueprint {
  return {
    schema: 1,
    id: 'bp_test',
    name: 'Test',
    type: SCRIPT,
    kind: 'global',
    enabled: true,
    variables: [],
    nodes: nodes.map(([id, type, props], i) => ({ id, type, pos: [0, i * 100] as [number, number], ...(props ? { props } : {}) })),
    links: links.map((s) => {
      const [a, b] = s.split('>').map((x) => x.trim().split('.'));
      return { from: [a[0], a[1]] as [string, string], to: [b[0], b[1]] as [string, string] };
    }),
  } as Blueprint;
}

const shader = () =>
  graph(
    [
      ['base', 'css.color'],
      ['mix', 'css.mix'],
      ['pad', 'css.unit', { unit: 'rem' }],
      ['rule', 'css.rule', { selector: '.btn', properties: [{ id: 'backgroundColor', type: 'string' }, { id: 'padding', type: 'string' }, { id: '__brand', type: 'string' }] }],
      ['hover', 'css.rule', { selector: '.btn, .link', state: ':hover', media: '(min-width: 768px)', properties: [{ id: 'boxShadow', type: 'string' }] }],
      ['sh', 'css.shadow'],
      ['dk', 'css.shade'],
    ],
    ['base.value > mix.a', 'mix.value > rule.backgroundColor', 'pad.value > rule.padding', 'base.value > dk.color', 'dk.value > sh.color', 'sh.value > hover.boxShadow'],
  );

afterEach(() => {
  document.querySelectorAll('style[id^="bp-css-"]').forEach((e) => e.remove());
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('style');
});

describe('the node module of the editor (src/nodes)', () => {
  it('the plugin: a "style" category of script nodes', () => {
    expect(registry.plugins.map((p) => p.name)).toEqual(['dom', 'grapesjs']);
    expect(registry.category('style').color).toBe('#ad1457');
    const styles = registry.list(SCRIPT).filter((d) => d.category === 'style');
    expect(styles.map((d) => d.type).sort()).toEqual(CSS_NODES.map((d) => d.type).sort());
    expect(grapesjsPlugin.nodes!.every((d) => d.graph === SCRIPT)).toBe(true);
    expect(cssProperty('backgroundColor')).toBe('background-color');
    expect(cssProperty('__brand_main')).toBe('--brand-main');
    expect(withState('.a, .b', ':hover')).toBe('.a:hover, .b:hover');
  });

  it('every node has its Russian and Ukrainian title and description', () => {
    for (const lang of ['ru', 'uk']) {
      for (const d of CSS_NODES) {
        expect(locales[lang][`node.${d.type}`], `${lang} node.${d.type}`).toBeTruthy();
        expect(locales[lang][`desc.${d.type}`], `${lang} desc.${d.type}`).toBeTruthy();
      }
      expect(locales[lang]['cat.style']).toBeTruthy();
    }
  });

  it('static CSS: value nodes work out the rules ahead of time', () => {
    const res = staticCss(shader(), registry, document);
    expect(res.problems).toEqual([]);
    expect(res.rules).toHaveLength(2);
    // #3b82f6 mixed with #ffffff by .5; 16 rem; the shadow colour 20% lighter
    expect(res.rules[0].style).toEqual({ 'background-color': '#9dc1fb', padding: '16rem' });
    expect(res.rules[1].style['box-shadow']).toBe('0px 8px 24px 0px #629bf8');
    expect(res.css).toContain('.btn:hover, .link:hover {');
    expect(res.css).toContain('@media (min-width: 768px) {');
    // the source graph is not changed
    expect(shader().nodes.find((n) => n.id === 'rule')!.type).toBe('css.rule');
  });

  it('static CSS: a rule reading a runtime value is reported; a rule without a selector too', () => {
    const bp = graph(
      [
        ['ev', 'event.start'],
        ['get', 'dom.getAttribute', { name: 'x' }],
        ['rule', 'css.rule', { selector: '.a' }],
        ['nosel', 'css.rule'],
      ],
      ['ev.then > get.exec', 'get.value > rule.color'],
    );
    const res = staticCss(bp, registry, document);
    expect(res.rules).toEqual([]);
    expect(res.problems.map((p) => p.nodeId).sort()).toEqual(['nosel', 'rule']);
  });

  it('a static rule adds nothing to the page script', () => {
    const res = buildScript([shader() as any], registry, { target: 'preview' });
    expect(res.hasErrors).toBe(false);
    expect(res.code).not.toContain('background-color');
    // a graph of static rules alone is not "a script with no event"
    expect(validateBlueprint(shader(), registry).map((d) => d.code)).not.toContain('no-events');
    expect(validateBlueprint(graph([['c', 'css.color']]), registry).map((d) => d.code)).toContain('no-events');
  });

  it('runtime: "Apply styles" and "Set CSS variable" change styles while the page runs', () => {
    document.body.innerHTML = '<div class="box"></div>';
    const bp = graph(
      [
        ['ev', 'event.start'],
        ['hsl', 'css.hsl'],
        ['ap', 'css.apply', { selector: '.box', properties: [{ id: 'color', type: 'string' }] }],
        ['inl', 'css.apply', { properties: [{ id: 'marginTop', type: 'string' }] }],
        ['v', 'css.setVar', { name: 'brand' }],
      ],
      ['ev.then > ap.exec', 'hsl.value > ap.color', 'ap.then > inl.exec', 'inl.then > v.exec'],
    );
    bp.nodes.find((n) => n.id === 'v')!.props = { name: 'brand' };
    const res = buildScript([bp as any], registry, { target: 'preview' });
    expect(res.hasErrors).toBe(false);
    const stop = (new Function(`return (${res.code});`)() as (d: Document) => () => void)(document);
    expect(document.querySelector('style[id^="bp-css-"]')!.textContent).toMatch(/^\.box \{ color: #[0-9a-f]{6}; \}$/);
    stop();
  });

  it('in the editor: the "Styles" category in the palette, translated', () => {
    const t = createText(locales.ru, domRu, editorRu);
    const ed = new GraphEditor({ blueprint: shader() as any, registry, extensions: [scriptEditor()], t }).mount();
    const item = ed.root.querySelector('.bpe-pitem[data-type="css.rule"]');
    expect(item?.textContent).toContain('Применить к селектору');
    ed.destroy();
  });
});
