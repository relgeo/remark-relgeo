declare module '@relgeo/core' {
  export function compileRelGeo(
    yaml: string,
    options?: {
      profile?: string;
      targetUnit?: 'px' | 'mm' | 'cm' | 'm' | 'in';
    }
  ): unknown;
}

declare module '@relgeo/renderer-svg' {
  export const SVG_RENDERER_CAPABILITIES: {
    readonly backend: '@relgeo/renderer-svg';
    readonly compatibilityLine: '0.5';
    readonly modes: readonly ['Linework', 'ShadedView', 'RenderedView'];
    readonly formats: readonly ['svg'];
    readonly screenSpacePolicies: readonly ['Static', 'Relative'];
    readonly targets: readonly ['scene', 'view', 'sheet'];
    readonly overlays: readonly ['anchors', 'labels', 'bounds', 'diagnostics'];
    readonly authoredPointShapes: readonly ['dot', 'cross', 'plus', 'circle', 'square', 'diamond'];
  };

  export type RenderMode = typeof SVG_RENDERER_CAPABILITIES.modes[number];

  export function getSVGRendererCapabilities(): typeof SVG_RENDERER_CAPABILITIES;

  export function renderToSVG(
    scene: unknown,
    options?: {
      padding?: number;
      sheetId?: string;
      request?: {
        mode?: RenderMode;
        preview?: {
          mode?: RenderMode;
          target?: { viewId?: string; sheetId?: string };
          frame?: { padding?: number };
        };
      };
    }
  ): string;
}
