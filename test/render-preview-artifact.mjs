import remarkRelgeo from '../dist/index.mjs';

const source = `version: 0.5
objects:
  panel:
    type: rect
    size: [80, 40]
    place:
      topLeft: [0, 0]
    meta:
      fill: "#e2e8f0"
      stroke: "#64748b"`;

function render(options = {}, meta = null) {
  const tree = {
    type: 'root',
    children: [{ type: 'code', lang: 'relgeo', meta, value: source }],
  };
  remarkRelgeo(options)(tree);
  const node = tree.children[0];
  const properties = node.data.hProperties;
  const svg = node.data.hChildren?.[0]?.properties?.src
    ? decodeURIComponent(node.data.hChildren[0].properties.src.split(',', 2)[1])
    : null;
  return {
    tag: node.data.hName,
    kind: properties['data-relgeo-kind'],
    mode: properties['data-relgeo-preview-mode'],
    previewOnly: properties['data-relgeo-preview-only'],
    renderer: properties['data-relgeo-renderer'],
    diagnostic: properties['data-relgeo-diagnostic']
      ? JSON.parse(properties['data-relgeo-diagnostic'])
      : null,
    svg: svg
      ? {
          startsWithSvg: /^<svg\s/.test(svg),
          hasAccessibleTitle: /<title>Rendered RelGeo preview<\/title>/.test(svg),
          authoredStroke: svg.match(/stroke="#64748b"/)?.[0] ?? null,
          lineworkStroke: svg.match(/stroke="#1f2937"/)?.[0] ?? null,
        }
      : null,
  };
}

console.log(JSON.stringify({
  defaultShadedView: render(),
  explicitLinework: render({}, 'mode=Linework'),
  unsupportedFenceMode: render({}, 'mode=Wireframe'),
}, null, 2));
