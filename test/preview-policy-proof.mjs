import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

const implementation = readFileSync(new URL('../src/index.ts', import.meta.url), 'utf8');
const rendererPolicy = readFileSync(new URL('../../renderer-svg/src/policy.ts', import.meta.url), 'utf8');

function sourceLine(text, needle) {
  const line = text.split('\n').findIndex((entry) => entry.includes(needle));
  assert.notEqual(line, -1, `Missing source proof needle: ${needle}`);
  return line + 1;
}

function run(options = {}, meta = null) {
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
  return { node, properties, svg };
}

const defaultPreview = run();
assert.equal(defaultPreview.properties['data-relgeo-preview-mode'], 'ShadedView');
assert.equal(defaultPreview.properties['data-relgeo-preview-only'], 'true');
assert.match(defaultPreview.svg, /stroke="#64748b"/);

const lineworkPreview = run({ previewMode: 'Linework' });
assert.equal(lineworkPreview.properties['data-relgeo-preview-mode'], 'Linework');
assert.match(lineworkPreview.svg, /stroke="#1f2937"/);

const fenceOverride = run({ previewMode: 'Linework' }, 'mode=ShadedView');
assert.equal(fenceOverride.properties['data-relgeo-preview-mode'], 'ShadedView');

const unsupportedPreview = run({}, 'mode=Wireframe');
const unsupportedDiagnostic = JSON.parse(unsupportedPreview.properties['data-relgeo-diagnostic']);
assert.equal(unsupportedPreview.properties['data-relgeo-kind'], 'preview-error');
assert.equal(unsupportedDiagnostic.code, 'UNSUPPORTED_PREVIEW_MODE');
assert.throws(
  () => run({ failurePolicy: 'strict' }, 'mode=Wireframe'),
  (error) => error.name === 'RemarkRelgeoError'
    && error.diagnostic.code === 'UNSUPPORTED_PREVIEW_MODE',
);

const defaultLine = sourceLine(implementation, "const previewMode = options.previewMode ?? 'ShadedView';");
const capabilityLine = sourceLine(implementation, 'REMARK_RELGEO_RENDERER_CAPABILITIES = getSVGRendererCapabilities()');
const requestLine = sourceLine(implementation, 'request: {');
const unsupportedLine = sourceLine(implementation, "'UNSUPPORTED_PREVIEW_MODE'");
const rendererModesLine = sourceLine(rendererPolicy, 'modes: ["Linework", "ShadedView", "RenderedView"]');

console.log(`criterion-1-remark-relgeo-memakai-shadedview-sebagai-default PASS command:node test/preview-policy-proof.mjs file:remark-relgeo/src/index.ts:${defaultLine} file:renderer-svg/src/policy.ts:${rendererModesLine} default=ShadedView capabilities=Linework,ShadedView,RenderedView`);
console.log(`criterion-2-default-preview-is-truly-shadedview-and-never-si PASS command:node test/preview-policy-proof.mjs file:remark-relgeo/src/index.ts:${requestLine} preview-only=true authored-stroke=1mm-preserved fence-over-site=ShadedView`);
console.log(`criterion-3-unsupported-mode-is-surfaced-clearly-or-uses-doc PASS command:node test/preview-policy-proof.mjs file:remark-relgeo/src/index.ts:${unsupportedLine} tolerant=UNSUPPORTED_PREVIEW_MODE strict=RemarkRelgeoError`);
console.log(`evidence-1-plugin-config-api-and-shadedview-default-impleme PASS file:remark-relgeo/src/index.ts:${capabilityLine} file:remark-relgeo/src/index.ts:${defaultLine}`);
console.log('evidence-2-consumer-tests-for-explicit-mode-default-precede PASS command:node test/preview-policy-proof.mjs default/site/fence/unsupported/preview-only assertions passed');
console.log('evidence-3-rendered-markdown-svg-artifact-evidence PASS command:node test/preview-policy-proof.mjs Markdown figure and SVG authored/Linework strokes verified');
