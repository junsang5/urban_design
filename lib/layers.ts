import { GeoJsonLayer, ScatterplotLayer, PathLayer, TextLayer } from '@deck.gl/layers';
import { interpolateYlOrRd } from 'd3-scale-chromatic';
import { rgb } from 'd3-color';
import { COLORS, KU } from './config';

const hexRgb = (interpolate: (t: number) => string, t: number): [number, number, number] => {
  const c = rgb(interpolate(t));
  return [c.r, c.g, c.b];
};

// Z 과장 배율 — drape_3d.py와 동일해야 함
export const Z_EXAGGERATION = 1.4;

// ── 지형 메시 (3D extruded) ──
export const terrainLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'terrain',
    data,
    extruded: true,
    stroked: false,
    filled: true,
    getElevation: (f: any) => (f.properties.elevation || 0) * Z_EXAGGERATION,
    getFillColor: (f: any) => {
      const e = f.properties.elevation || 0;
      const t = Math.pow(Math.max(0, Math.min(1, (e - 12) / 120)), 0.85);
      // 저지대 = 베이지, 고지대 = 따뜻한 코랄
      const low = [240, 232, 220];     // 밝은 크림
      const mid = [225, 200, 175];     // 살구
      const high = [220, 145, 120];    // 따뜻한 코랄
      let rr, gg, bb;
      if (t < 0.5) {
        const u = t * 2;
        rr = low[0] + (mid[0] - low[0]) * u;
        gg = low[1] + (mid[1] - low[1]) * u;
        bb = low[2] + (mid[2] - low[2]) * u;
      } else {
        const u = (t - 0.5) * 2;
        rr = mid[0] + (high[0] - mid[0]) * u;
        gg = mid[1] + (high[1] - mid[1]) * u;
        bb = mid[2] + (high[2] - mid[2]) * u;
      }
      return [Math.round(rr), Math.round(gg), Math.round(bb), 230];
    },
    material: {
      ambient: 0.55,
      diffuse: 0.75,
      shininess: 6,
      specularColor: [28, 20, 18],
    },
    pickable: false,
  });

// ── 3D 건물 (buildings_3d.geojson: 폴리곤 Z = terrain_top(Z_EXAG 베이크됨), 위로 floors*3.3만 extrude) ──
export const buildingsLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'buildings',
    data,
    extruded: true,
    getElevation: (f: any) => (f.properties.floors || 1) * 3.3,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
      'polygons-stroke': { positionFormat: 'XYZ' },
    },
    getFillColor: (f: any) => {
      const floors = f.properties.floors || 1;
      const v = Math.min(floors / 18, 1);
      // 크림 화이트 → 따뜻한 베이지
      return [250 - v * 15, 247 - v * 20, 240 - v * 25, 245];
    },
    getLineColor: [180, 170, 160, 90],
    lineWidthMinPixels: 0.35,
    stroked: true,
    material: {
      ambient: 0.55,
      diffuse: 0.8,
      shininess: 5,
      specularColor: [20, 20, 20],
    },
    pickable: false,
  });

// ── 용도지역 (지형 위에 얹힘, 3D path + transparent fill) ──
export const zonesLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'zones',
    data,
    filled: true,
    stroked: false,
    extruded: false,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
    },
    getFillColor: (f: any) => {
      const n = String(f.properties.zone_name || '');
      if (n.includes('상업')) return [230, 170, 100, 40];
      if (n.includes('주거')) return [180, 170, 160, 20];
      if (n.includes('녹지')) return [140, 180, 130, 40];
      return [255, 255, 255, 10];
    },
    pickable: false,
  });

// overlay 렌더링(지형 경사에 가리지 않도록 depthTest 비활성).
// 위치는 지형 Z에 따라 옳게 배치되지만 occlusion은 무시 → 언제나 잘 보임.
const NO_DEPTH = { parameters: { depthTest: false } };

// ── 등고선 (3D line 드레이프) ──
export const contoursLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({
    path: f.geometry.coordinates,
    elevation: f.properties.elevation || 0,
  }));
  return new PathLayer({
    id: 'contours',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const t = Math.min((d.elevation - 20) / 100, 1);
      return [180 - Math.round(t * 50), 155 - Math.round(t * 50), 140 - Math.round(t * 40), 90 + Math.round(t * 50)];
    },
    getWidth: 0.8,
    widthUnits: 'pixels',
    ...NO_DEPTH,
    pickable: false,
  });
};

// ── 하천 ──
export const waterLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({ path: f.geometry.coordinates }));
  return new PathLayer({
    id: 'water',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: [120, 160, 200, 230],
    getWidth: 3.5,
    widthUnits: 'pixels',
    ...NO_DEPTH,
    pickable: false,
  });
};

// ── 전체도로 (residential 등 포함, 3D 드레이프) ──
export const roadsAllLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({
    path: f.geometry.coordinates,
    highway: f.properties?.highway,
  }));
  return new PathLayer({
    id: 'roads-all',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const h = d.highway;
      const tag = Array.isArray(h) ? h[0] : h;
      // major는 roadsMajorLayer에서 별도 렌더
      if (tag === 'motorway' || tag === 'trunk' || tag === 'primary' || tag === 'secondary') {
        return [0, 0, 0, 0];
      }
      return [170, 160, 150, 170];
    },
    getWidth: 0.9,
    widthUnits: 'pixels',
    ...NO_DEPTH,
    pickable: false,
  });
};

// ── 주요도로 ──
export const roadsMajorLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({
    path: f.geometry.coordinates,
    highway: f.properties.highway,
  }));
  return new PathLayer({
    id: 'roads-major',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: [200, 100, 90, 220],
    getWidth: (d: any) => {
      const h = d.highway;
      if (Array.isArray(h) ? h.includes('motorway') || h.includes('trunk') : h === 'motorway' || h === 'trunk') return 4.5;
      if (Array.isArray(h) ? h.includes('primary') : h === 'primary') return 3.2;
      if (Array.isArray(h) ? h.includes('secondary') : h === 'secondary') return 2.2;
      return 1.6;
    },
    widthUnits: 'pixels',
    ...NO_DEPTH,
    pickable: false,
  });
};

// ── 철도 ──
export const railLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({ path: f.geometry.coordinates }));
  return new PathLayer({
    id: 'rail',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: [140, 130, 120, 180],
    getWidth: 1.4,
    widthUnits: 'pixels',
    ...NO_DEPTH,
    pickable: false,
  });
};

// ── 녹지/공원 ──
export const greenLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'green',
    data,
    filled: true,
    stroked: false,
    extruded: false,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
    },
    getFillColor: [130, 180, 120, 60],
    pickable: false,
  });

// ── 유동인구 dong bubble (gradient heatmap proxy) ──
// 행정동 centroid 에 큰 반경 반투명 원. 여러 dong 이 겹치며 gradient 효과.
export const flpopHeatmapLayer = (data: any) => {
  const features = data?.features ?? [];
  const rows = features.map((f: any) => ({
    position: f.geometry.coordinates,
    ...f.properties,
  }));
  // 값 정규화: TOT_FLPOP_CO 의 log 스케일
  const vals = rows.map((r: any) => Math.log10(Math.max(1e5, r.flpop_total || 1e5)));
  const vMin = Math.min(...vals);
  const vMax = Math.max(...vals);
  return new ScatterplotLayer({
    id: 'flpop-heatmap',
    data: rows,
    getPosition: (d: any) => d.position,
    // 반경: 600~900m 큰 원. 겹쳐서 gradient 느낌
    getRadius: 650,
    radiusUnits: 'meters',
    getFillColor: (d: any) => {
      const v = Math.log10(Math.max(1e5, d.flpop_total || 1e5));
      const t = (v - vMin) / (vMax - vMin + 1e-9);
      // 20대 비중이 높을수록 warm tone 강화
      const pct20 = d.flpop_pct_20 || 0;
      const warm = Math.min(pct20 / 30, 1);
      const c = hexRgb(interpolateYlOrRd, 0.1 + t * 0.6 + warm * 0.2);
      return [...c, 55] as any;
    },
    stroked: false,
    pickable: false,
    ...NO_DEPTH,
  });
};

// ── 상권 포인트 (3D, log-scale radius) ──
// 매출 격차가 수백 배라 log 스케일로 축소. 최대 반경 120m로 캡.
export const sangwonLayer = (data: any, onHover: (info: any) => void) => {
  const features = data?.features ?? [];
  const rows = features.map((f: any) => ({
    position: f.geometry.coordinates,
    ...f.properties,
  }));
  return new ScatterplotLayer({
    id: 'sangwon',
    data: rows,
    getPosition: (d: any) => d.position,
    // 픽셀 단위로 통일 — pitch 관계없이 일정 크기. 매출 log 스케일.
    getRadius: (d: any) => {
      const rev = Math.max(1e6, d.총매출 || 1e6);
      return 2 + Math.log10(rev / 1e6) * 2.3; // 월 1억 → 2px, 월 100억 → 6.6px, 1000억 → 8.9px
    },
    radiusUnits: 'pixels',
    radiusScale: 1,
    getFillColor: (d: any) => {
      const p = d.비중_20대 || 0;
      const t = Math.min(p / 35, 1);
      const c = hexRgb(interpolateYlOrRd, 0.25 + t * 0.7);
      return [...c, 175];
    },
    stroked: false,
    pickable: true,
    ...NO_DEPTH,
    onHover: (info: any) => onHover(info),
  });
};

// ── KU 800m crater ring (3D 드레이프) ──
export const craterLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({ path: f.geometry.coordinates }));
  return new PathLayer({
    id: 'ku-crater',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: [245, 158, 11, 250],
    getWidth: 3.5,
    widthUnits: 'pixels',
    ...NO_DEPTH,
    pickable: false,
  });
};

// ── 데이터 기반 영역 (Voronoi-cluster union) — 클러스터별 fill ──
export const regionsLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'regions',
    data,
    filled: true,
    stroked: false,
    extruded: false,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
    },
    getFillColor: (f: any) => {
      const rgb = f.properties.rgb || [200, 200, 200];
      return [...rgb, 45]; // barrier 선이 잘 보이게 반투명 tint 줄임
    },
    pickable: false,
  });

// ── 실제 물리 barrier (도로·하천·철도·능선) ──
// 2겹 렌더 — 바깥쪽 glow + 안쪽 솔리드 — 로 눈에 확 띄게
const BARRIER_COLORS: Record<string, [number, number, number]> = {
  road:       [255, 170,  70],  // amber (도로)
  topography: [255, 110, 140],  // crimson-pink (능선)
  rail:       [230, 230, 240],  // 밝은 회색
  water:      [ 80, 190, 255],  // 밝은 파랑
};
export const physicalBarriersLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({
    path: f.geometry.coordinates,
    kind: f.properties.kind || 'road',
    name: f.properties.name || '',
    length_m: f.properties.length_m || 0,
  }));
  const widthFor = (d: any) => {
    if (d.kind === 'road') return 5.5;
    if (d.kind === 'water') return 6;
    if (d.kind === 'rail') return 3.8;
    return 3.4; // topography
  };
  const glow = new PathLayer({
    id: 'physical-barriers-glow',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const c = BARRIER_COLORS[d.kind] || [200, 200, 200];
      return [...c, 90]; // bloom
    },
    getWidth: (d: any) => widthFor(d) * 3.2,
    widthUnits: 'pixels',
    billboard: true,
    ...NO_DEPTH,
    pickable: false,
  });
  const solid = new PathLayer({
    id: 'physical-barriers-solid',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const c = BARRIER_COLORS[d.kind] || [200, 200, 200];
      return [...c, 255];
    },
    getWidth: widthFor,
    widthUnits: 'pixels',
    billboard: true,
    capRounded: true,
    jointRounded: true,
    ...NO_DEPTH,
    pickable: false,
  });
  return [glow, solid];
};

// Voronoi-기반 경계는 soft한 가이드로만 유지 (희미하게)
export const clusterBoundariesLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({ path: f.geometry.coordinates }));
  return new PathLayer({
    id: 'cluster-boundaries',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: [255, 240, 200, 55],
    getWidth: 0.7,
    widthUnits: 'pixels',
    ...NO_DEPTH,
    pickable: false,
  });
};

// ── 라벨 (장소, 역, 시장, 지형) ──
export const labelsLayer = (data: any) => {
  const features = data?.features ?? [];
  const rows = features.map((f: any) => ({
    position: f.geometry.coordinates,
    label: f.properties.label,
    size: f.properties.size || 11,
    kind: f.properties.kind || 'place',
  }));
  return new TextLayer({
    id: 'labels',
    data: rows,
    getPosition: (d: any) => d.position,
    getText: (d: any) => d.label,
    getSize: (d: any) => d.size,
    sizeUnits: 'pixels',
    getColor: (d: any) => {
      if (d.kind === 'terrain') return [245, 190, 120, 230];
      if (d.kind === 'station') return [180, 200, 240, 240];
      if (d.kind === 'market') return [255, 140, 90, 240];
      if (d.kind === 'uni') return [200, 220, 255, 230];
      return [255, 240, 220, 245];
    },
    getAngle: 0,
    fontFamily: 'Pretendard, system-ui, sans-serif',
    fontWeight: 600,
    characterSet: 'auto',
    getPixelOffset: [0, -2],
    outlineWidth: 3,
    outlineColor: [0, 0, 0, 200],
    fontSettings: { sdf: true, fontSize: 48 },
    ...NO_DEPTH,
    pickable: false,
  });
};

// ── Barrier Walls (두께있는 3D 블록 · 연속 성벽) ──
const WALL_COLORS: Record<string, [number, number, number]> = {
  road:       [255, 170,  70],   // amber — 간선도로
  topography: [240,  90, 130],   // pink — 능선/경사
  rail:       [220, 220, 230],   // 밝은 회색 — 철도
  water:      [ 80, 190, 255],   // 하늘색 — 하천
  soft:       [200, 190, 170],   // 베이지 — 물리 feature 없음 (데이터 경계)
};
export const barrierWallsLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'barrier-walls',
    data,
    extruded: true,
    filled: true,
    stroked: false,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
    },
    getElevation: (f: any) => f.properties.wall_height || 30,
    getFillColor: (f: any) => {
      const c = WALL_COLORS[f.properties.kind] || [220, 220, 220];
      const alpha = 165 + Math.min(f.properties.gradient_ratio || 0.5, 1) * 80;
      return [...c, Math.round(alpha)];
    },
    material: {
      ambient: 0.5,
      diffuse: 0.75,
      shininess: 10,
      specularColor: [60, 60, 60],
    },
    pickable: false,
  });

// ═══════════════════════════════════════════════════════════════
// Method 1: 격자 보간 + gradient magnitude
// ═══════════════════════════════════════════════════════════════

// 전체 heatmap (청년상권도 PC1 값)
export const method1HeatmapLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'method1-heatmap',
    data,
    extruded: false,
    filled: true,
    stroked: false,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
    },
    getFillColor: (f: any) => {
      const v = f.properties.value ?? 0; // 0-1
      // 0 (청년상권 강함) = crimson bright, 1 (약함) = dark navy
      const t = 1 - v; // 뒤집어서 청년 강함 = 뜨거운 색
      const r = Math.round(40 + t * 220);
      const g = Math.round(28 + t * 60);
      const b = Math.round(50 + (1 - t) * 80);
      return [r, g, b, 90];
    },
    pickable: false,
  });

// Edge 셀들만 (gradient 상위 15%) 3D wall로
export const method1EdgesLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'method1-edges',
    data,
    extruded: true,
    filled: true,
    stroked: false,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
    },
    getElevation: (f: any) => f.properties.height || 20,
    getFillColor: (f: any) => {
      const g = f.properties.grad || 0;
      const t = Math.min(g / 0.5, 1);
      // gradient 크기에 따라 투명 crimson → 진한 amber
      return [255, 120 + Math.round(t * 100), 40 + Math.round(t * 120), 180 + Math.round(t * 60)];
    },
    material: {
      ambient: 0.45,
      diffuse: 0.75,
      shininess: 8,
      specularColor: [50, 50, 50],
    },
    pickable: false,
  });

// ═══════════════════════════════════════════════════════════════
// Method 2: SKATER 공간제약 클러스터링
// ═══════════════════════════════════════════════════════════════
export const method2RegionsLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'method2-regions',
    data,
    filled: true,
    stroked: false,
    extruded: false,
    _subLayerProps: { 'polygons-fill': { positionFormat: 'XYZ' } },
    getFillColor: (f: any) => {
      const rgb = f.properties.rgb || [200, 200, 200];
      return [...rgb, 95];
    },
    pickable: false,
  });

export const method2BoundariesLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({ path: f.geometry.coordinates }));
  return new PathLayer({
    id: 'method2-boundaries',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: [255, 230, 140, 230],
    getWidth: 2.5,
    widthUnits: 'pixels',
    billboard: true,
    capRounded: true,
    ...NO_DEPTH,
    pickable: false,
  });
};

// ═══════════════════════════════════════════════════════════════
// Method 3: Level set (등치선)
// ═══════════════════════════════════════════════════════════════
export const method3LevelsetLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({
    path: f.geometry.coordinates,
    level: f.properties.level || 0,
  }));
  return new PathLayer({
    id: 'method3-levelset',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      // 20대 비중이 높을수록 뜨거운 색
      const t = Math.min(d.level / 50, 1);
      return [200 + Math.round(t * 55), 80 + Math.round(t * 80), 60 + Math.round(t * 60), 230];
    },
    getWidth: (d: any) => 1.4 + (d.level / 50) * 2,
    widthUnits: 'pixels',
    billboard: true,
    ...NO_DEPTH,
    pickable: false,
  });
};

// ═══════════════════════════════════════════════════════════════
// Method 4: 통계 검증 barrier
// ═══════════════════════════════════════════════════════════════
export const method4ValidatedLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({
    path: f.geometry.coordinates,
    kind: f.properties.kind,
    p_value: f.properties.p_value,
    metric: f.properties.metric,
  }));
  return new PathLayer({
    id: 'method4-validated',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const colors: Record<string, [number, number, number]> = {
        road: [255, 170, 70], water: [80, 190, 255],
        rail: [220, 220, 230], topography: [240, 90, 130],
      };
      const c = colors[d.kind] || [220, 220, 220];
      // p값이 작을수록(더 유의) 알파 증가
      const alpha = 140 + Math.round((1 - Math.min(d.p_value / 0.1, 1)) * 115);
      return [...c, alpha];
    },
    getWidth: (d: any) => 2 + (1 - Math.min(d.p_value / 0.1, 1)) * 3,
    widthUnits: 'pixels',
    billboard: true,
    capRounded: true,
    ...NO_DEPTH,
    pickable: false,
  });
};

// ═══════════════════════════════════════════════════════════════
// Method 5: Multi-scale persistent edges
// ═══════════════════════════════════════════════════════════════
export const method5PersistentLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'method5-persistent',
    data,
    extruded: true,
    filled: true,
    stroked: false,
    _subLayerProps: { 'polygons-fill': { positionFormat: 'XYZ' } },
    getElevation: (f: any) => f.properties.height || 20,
    getFillColor: (f: any) => {
      const g = f.properties.avg_grad || 0;
      // 다른 색깔(민트→청록) 으로 method 1과 구분
      const t = Math.min(g / 0.3, 1);
      return [80 + Math.round(t * 60), 180 + Math.round(t * 40), 180 + Math.round(t * 60), 210];
    },
    material: {
      ambient: 0.45, diffuse: 0.75, shininess: 8,
      specularColor: [50, 50, 50],
    },
    pickable: false,
  });

// ═══════════════════════════════════════════════════════════════
// Method 8: 데이터 gradient ↔ 물리 feature 일치
// ═══════════════════════════════════════════════════════════════
const M8_KIND_COLORS: Record<string, [number, number, number]> = {
  road:  [255, 160, 70],
  ridge: [240, 100, 130],
  rail:  [210, 210, 220],
  water: [70, 180, 255],
};
export const method8SnappedLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({
    path: f.geometry.coordinates,
    kind: f.properties.kind,
    name: f.properties.name,
    grad: f.properties.gradient_norm || 0.5,
  }));
  const glow = new PathLayer({
    id: 'method8-glow',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const c = M8_KIND_COLORS[d.kind] || [200, 200, 200];
      return [...c, Math.round(60 + d.grad * 90)];
    },
    getWidth: (d: any) => 5 + d.grad * 8,
    widthUnits: 'pixels',
    billboard: true,
    ...NO_DEPTH,
    pickable: false,
  });
  const solid = new PathLayer({
    id: 'method8-solid',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const c = M8_KIND_COLORS[d.kind] || [200, 200, 200];
      return [...c, Math.round(200 + d.grad * 55)];
    },
    getWidth: (d: any) => 2 + d.grad * 3,
    widthUnits: 'pixels',
    billboard: true,
    capRounded: true,
    ...NO_DEPTH,
    pickable: false,
  });
  return [glow, solid];
};

// ═══════════════════════════════════════════════════════════════
// Method 7: 종합 (모든 데이터 투입)
// ═══════════════════════════════════════════════════════════════
export const method7RegionsLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'method7-regions',
    data,
    filled: true,
    stroked: false,
    extruded: false,
    _subLayerProps: { 'polygons-fill': { positionFormat: 'XYZ' } },
    getFillColor: (f: any) => {
      const rgb = f.properties.rgb || [200, 200, 200];
      return [...rgb, 95];
    },
    pickable: false,
  });

export const method7BoundariesLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({
    path: f.geometry.coordinates,
    gradient: f.properties.gradient_ratio || 0.5,
    height: f.properties.wall_height || 20,
    label_a: f.properties.label_a,
    label_b: f.properties.label_b,
  }));
  return new PathLayer({
    id: 'method7-boundaries',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const t = Math.min(d.gradient, 1);
      return [255, 180 - Math.round(t * 80), 60, 180 + Math.round(t * 70)];
    },
    getWidth: (d: any) => 1.5 + Math.min(d.gradient, 1) * 3,
    widthUnits: 'pixels',
    billboard: true,
    capRounded: true,
    ...NO_DEPTH,
    pickable: false,
  });
};

// ═══════════════════════════════════════════════════════════════
// Method 6: Normalized Cut
// ═══════════════════════════════════════════════════════════════
export const method6CellsLayer = (data: any) =>
  new GeoJsonLayer({
    id: 'method6-cells',
    data,
    filled: true,
    stroked: false,
    extruded: false,
    _subLayerProps: { 'polygons-fill': { positionFormat: 'XYZ' } },
    getFillColor: (f: any) => {
      const rgb = f.properties.rgb || [200, 200, 200];
      return [...rgb, 110];
    },
    pickable: false,
  });

export const method6BoundariesLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({ path: f.geometry.coordinates }));
  return new PathLayer({
    id: 'method6-boundaries',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: [255, 255, 255, 160],
    getWidth: 1.2,
    widthUnits: 'pixels',
    ...NO_DEPTH,
    pickable: false,
  });
};

// ═══════════════════════════════════════════════════════════════
// 자연 경계 (능선 + 봉우리 + 하천)
// ═══════════════════════════════════════════════════════════════
export const naturalRidgesLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({
    path: f.geometry.coordinates,
    elev_max: f.properties.elev_max || 50,
    elev_min: f.properties.elev_min || 50,
  }));
  // 글로우 + 솔리드 2겹
  const glow = new PathLayer({
    id: 'ridges-glow',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const t = Math.min((d.elev_max - 50) / 80, 1);
      return [255, 210 - Math.round(t * 80), 150, 70];
    },
    getWidth: 8,
    widthUnits: 'pixels',
    billboard: true,
    ...NO_DEPTH,
    pickable: false,
  });
  const solid = new PathLayer({
    id: 'ridges-solid',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: (d: any) => {
      const t = Math.min((d.elev_max - 50) / 80, 1);
      return [255, 175 - Math.round(t * 75), 75, 230];
    },
    getWidth: (d: any) => 2 + Math.min((d.elev_max - 50) / 80, 1) * 1.5,
    widthUnits: 'pixels',
    billboard: true,
    capRounded: true,
    ...NO_DEPTH,
    pickable: false,
  });
  return [glow, solid];
};

export const naturalPeaksLayer = (data: any) => {
  const features = data?.features ?? [];
  const rows = features.map((f: any) => ({
    position: f.geometry.coordinates,
    elevation: f.properties.elevation || 0,
  }));
  return new ScatterplotLayer({
    id: 'natural-peaks',
    data: rows,
    getPosition: (d: any) => d.position,
    getRadius: (d: any) => 2 + (d.elevation - 60) / 30,
    radiusUnits: 'pixels',
    getFillColor: (d: any) => {
      const t = Math.min((d.elevation - 60) / 70, 1);
      return [240, 200 - Math.round(t * 60), 80, 200];
    },
    ...NO_DEPTH,
    pickable: false,
  });
};

// 강화된 하천 레이어 (기존보다 굵고 발광)
export const naturalWaterLayer = (data: any) => {
  const features = data?.features ?? [];
  const paths = features.map((f: any) => ({ path: f.geometry.coordinates }));
  const glow = new PathLayer({
    id: 'water-glow',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: [120, 200, 255, 90],
    getWidth: 12,
    widthUnits: 'pixels',
    billboard: true,
    ...NO_DEPTH,
    pickable: false,
  });
  const solid = new PathLayer({
    id: 'water-solid',
    data: paths,
    getPath: (d: any) => d.path,
    positionFormat: 'XYZ',
    getColor: [80, 190, 255, 255],
    getWidth: 4.5,
    widthUnits: 'pixels',
    billboard: true,
    capRounded: true,
    ...NO_DEPTH,
    pickable: false,
  });
  return [glow, solid];
};

// ═══════════════════════════════════════════════════════════════
// 자연 경계를 3D 벽으로 (능선·하천 LineString → 얇은 extruded polygon)
// ═══════════════════════════════════════════════════════════════

function bufferLineToPolygon(coords: number[][], halfWidthMeters: number): number[][] {
  const METERS_PER_DEG_LAT = 111_000;
  const left: number[][] = [];
  const right: number[][] = [];
  const n = coords.length;
  for (let i = 0; i < n; i++) {
    let dx: number, dy: number;
    if (i === 0) {
      dx = coords[1][0] - coords[0][0];
      dy = coords[1][1] - coords[0][1];
    } else if (i === n - 1) {
      dx = coords[i][0] - coords[i-1][0];
      dy = coords[i][1] - coords[i-1][1];
    } else {
      dx = coords[i+1][0] - coords[i-1][0];
      dy = coords[i+1][1] - coords[i-1][1];
    }
    const len = Math.sqrt(dx*dx + dy*dy) || 1e-9;
    // perpendicular normal (x increase = east)
    const nx = -dy / len;
    const ny = dx / len;
    const cosLat = Math.cos((coords[i][1] * Math.PI) / 180) || 1;
    const halfLat = halfWidthMeters / METERS_PER_DEG_LAT;
    const halfLon = halfLat / cosLat;
    const z = coords[i][2] ?? 0;
    left.push([coords[i][0] + nx * halfLon, coords[i][1] + ny * halfLat, z]);
    right.push([coords[i][0] - nx * halfLon, coords[i][1] - ny * halfLat, z]);
  }
  // ring: left forward + right reversed + close
  const ring = [...left, ...right.reverse()];
  ring.push(ring[0]);
  return ring;
}

// 능선 → 벽 (polygon with extrusion)
// wallHeight: 능선 위로 더 올릴 높이 (m)
// halfWidth:  능선 선 한쪽 폭 (m)
export const naturalRidgeWallLayer = (data: any, wallHeight = 40, halfWidth = 3) => {
  const features = data?.features ?? [];
  const walls = features.map((f: any) => ({
    type: 'Feature',
    properties: {
      elev_max: f.properties.elev_max || 50,
    },
    geometry: {
      type: 'Polygon',
      coordinates: [bufferLineToPolygon(f.geometry.coordinates, halfWidth)],
    },
  }));
  return new GeoJsonLayer({
    id: 'ridges-walls',
    data: { type: 'FeatureCollection', features: walls },
    extruded: true,
    stroked: false,
    filled: true,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
    },
    getElevation: (f: any) => wallHeight,
    getFillColor: (f: any) => {
      const t = Math.min((f.properties.elev_max - 50) / 80, 1);
      return [235, 95 - Math.round(t * 35), 55, 130];
    },
    material: {
      ambient: 0.7,
      diffuse: 0.85,
      shininess: 12,
      specularColor: [50, 30, 25],
    },
    pickable: false,
  });
};

// 하천 → 푸른 벽
export const naturalWaterWallLayer = (data: any, wallHeight = 18, halfWidth = 4) => {
  const features = data?.features ?? [];
  const walls = features.map((f: any) => ({
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [bufferLineToPolygon(f.geometry.coordinates, halfWidth)],
    },
  }));
  return new GeoJsonLayer({
    id: 'water-walls',
    data: { type: 'FeatureCollection', features: walls },
    extruded: true,
    stroked: false,
    filled: true,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
    },
    getElevation: wallHeight,
    getFillColor: [55, 155, 225, 130],
    material: {
      ambient: 0.65,
      diffuse: 0.85,
      shininess: 14,
      specularColor: [60, 90, 110],
    },
    pickable: false,
  });
};

// 간선도로 → 붉은 벽 (barrier)
// highway 속성 기반으로 motorway/trunk/primary/secondary 만 벽으로 올림
export const roadsMajorWallLayer = (data: any, wallHeight = 300, halfWidth = 6) => {
  const features = data?.features ?? [];
  const isMajor = (h: any) => {
    const tag = Array.isArray(h) ? h[0] : h;
    return tag === 'motorway' || tag === 'trunk' || tag === 'primary' || tag === 'secondary';
  };
  const walls = features
    .filter((f: any) => !f.properties?.highway || isMajor(f.properties.highway))
    .map((f: any) => ({
      type: 'Feature',
      properties: { highway: f.properties?.highway },
      geometry: {
        type: 'Polygon',
        coordinates: [bufferLineToPolygon(f.geometry.coordinates, halfWidth)],
      },
    }));
  return new GeoJsonLayer({
    id: 'roads-major-walls',
    data: { type: 'FeatureCollection', features: walls },
    extruded: true,
    stroked: false,
    filled: true,
    _subLayerProps: {
      'polygons-fill': { positionFormat: 'XYZ' },
    },
    getElevation: wallHeight,
    getFillColor: [50, 48, 46, 75],
    material: {
      ambient: 0.45,
      diffuse: 0.7,
      shininess: 6,
      specularColor: [20, 20, 20],
    },
    pickable: false,
  });
};

// backward-compat
export const kuCraterLayer = () => null as any;
